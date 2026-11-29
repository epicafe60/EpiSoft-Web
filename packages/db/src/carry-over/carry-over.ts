/**
 * Restart from a fresh legacy import (docs/plan-mise-en-production.md, step 2): copies, from the
 * database in use into the freshly imported one, what exists only in EpiSoft-Web: the reports
 * (« signalements »), the settings and templates, the accounts and passwords.
 *
 * - The database in use is read in one read-only transaction.
 * - The new database is written in one transaction; a dry run rolls it back.
 * - People are matched on their legacy number; the legacy software prevails on their sheet.
 */
import { asc, count, eq, isNull, sql } from 'drizzle-orm';
import type { Db, Tx } from '../index';
import { LEGACY_MANAGED_ROLES } from '../legacy/transform';
import * as s from '../schema';

export interface CarryOptions {
  /** « off » (a simulation): the new database sends no e-mail. « keep »: the setting in use. */
  emails: 'off' | 'keep';
}

export interface CarryReport {
  counts: { what: string; carried: number; note: string }[];
  /** What could not be carried as it was: to be read before the switch. */
  warnings: string[];
  /** Products of the database in use that the import does not give back as they are (not copied). */
  products: { code: string; name: string; difference: string }[];
}

/** The settings that come from the legacy software. */
const LEGACY_SETTINGS = new Set(['pos.defaultFloat']);

const lower = (v: string | null) => v?.toLowerCase() ?? null;
const fullName = (m: { firstName: string; lastName: string }) => `${m.firstName} ${m.lastName}`;

/** Refuses a wrong direction: the target must be a freshly imported database, not one in use. */
async function checkDatabases(from: Tx, to: Tx): Promise<void> {
  const name = async (tx: Tx) =>
    ((await tx.execute(sql`select current_database() as d`)).rows[0] as { d: string }).d;
  const migrations = async (tx: Tx) =>
    (
      (await tx.execute(sql`select count(*)::int as n from app.__drizzle_migrations`)).rows[0] as {
        n: number;
      }
    ).n;
  if ((await name(from)) === (await name(to)))
    throw new Error('La base source et la base cible sont la même.');
  if ((await migrations(from)) !== (await migrations(to)))
    throw new Error('Les deux bases n’ont pas le même schéma : appliquez les migrations.');
  const [imported] = await to
    .select({ n: count() })
    .from(s.member)
    .where(sql`${s.member.legacyMbreid} is not null`);
  if (!imported!.n)
    throw new Error('L’import de l’ancien logiciel n’a pas été fait sur la base cible.');
  const [used] = await to.select({ n: count() }).from(s.sale).where(isNull(s.sale.legacyRef));
  const [journal] = await to.select({ n: count() }).from(s.fiscalJournal);
  if (used!.n || journal!.n)
    throw new Error('La base cible a déjà servi (tickets saisis dans l’application) : refus.');
  const [reports] = await to.select({ n: count() }).from(s.feedbackTicket);
  if (reports!.n)
    throw new Error('La base cible contient déjà des signalements : la reprise a déjà été faite.');
}

export async function carryOver(from: Tx, to: Tx, options: CarryOptions): Promise<CarryReport> {
  await checkDatabases(from, to);
  const report: CarryReport = { counts: [], warnings: [], products: [] };
  const counted = (what: string, carried: number, note = '') =>
    report.counts.push({ what, carried, note });
  const warn = (message: string) => report.warnings.push(message);

  const communeIds = await carryCommunes();
  const memberIds = await carryPeople();
  const person = (id: string | null) => (id === null ? null : (memberIds.get(id) ?? null));
  await carryImagesAndTemplates();
  await carrySettings();
  await carryMembershipTypes();
  await carryRecords();
  await carryReports();
  await listProductDifferences();
  return report;

  // --- Towns added in the application ------------------------------------------------------

  async function carryCommunes(): Promise<Map<string, string>> {
    const ids = new Map<string, string>();
    const targets = await to.select().from(s.commune);
    const key = (c: { postcode: string; name: string }) => `${c.postcode}|${c.name.toLowerCase()}`;
    const byLegacy = new Map(
      targets.filter((c) => c.legacyCommuneId !== null).map((c) => [c.legacyCommuneId!, c.id]),
    );
    const byKey = new Map(targets.map((c) => [key(c), c.id]));
    const regionCodes = new Map(
      (await from.select().from(s.region)).map((r) => [r.id, r.code] as const),
    );
    const regions = new Map((await to.select().from(s.region)).map((r) => [r.code, r.id] as const));
    let added = 0;
    for (const c of await from.select().from(s.commune)) {
      const known =
        c.legacyCommuneId !== null ? byLegacy.get(c.legacyCommuneId) : byKey.get(key(c));
      if (known) {
        ids.set(c.id, known);
        continue;
      }
      if (c.legacyCommuneId !== null) continue; // gone from the legacy software
      const regionId = c.regionId ? (regions.get(regionCodes.get(c.regionId)!) ?? null) : null;
      await to.insert(s.commune).values({ ...c, regionId });
      byKey.set(key(c), c.id);
      ids.set(c.id, c.id);
      added++;
    }
    counted('communes', added, 'ajoutées dans EpiSoft-Web');
    return ids;
  }

  // --- People: accounts, passwords, roles ---------------------------------------------------

  async function carryPeople(): Promise<Map<string, string>> {
    const ids = new Map<string, string>();
    const sources = await from.select().from(s.member).orderBy(asc(s.member.number));
    const targets = await to.select().from(s.member);
    const byLegacy = new Map(
      targets.filter((m) => m.legacyMbreid !== null).map((m) => [m.legacyMbreid!, m]),
    );
    const roles = async (tx: Tx) => {
      const map = new Map<string, string[]>();
      for (const r of await tx.select().from(s.userRole))
        map.set(r.memberId, [...(map.get(r.memberId) ?? []), r.roleCode]);
      return map;
    };
    const sourceRoles = await roles(from);
    const targetRoles = await roles(to);
    const authors = new Set<string>();
    for (const t of await from.select({ a: s.feedbackTicket.authorId }).from(s.feedbackTicket))
      if (t.a) authors.add(t.a);
    for (const c of await from.select({ a: s.feedbackComment.authorId }).from(s.feedbackComment))
      if (c.a) authors.add(c.a);

    const usernames = new Map(
      targets.filter((m) => m.username).map((m) => [lower(m.username)!, m.id]),
    );
    const emails = new Set(targets.map((m) => lower(m.email)).filter(Boolean));
    const qrHashes = new Set(targets.map((m) => m.qrTokenHash).filter(Boolean));
    const numbers = new Set(targets.map((m) => m.number));
    let nextNumber = Math.max(0, ...numbers, ...sources.map((m) => m.number)) + 1;
    const households = new Map(
      (await to.select().from(s.household))
        .filter((h) => h.legacyAdhid !== null)
        .map((h) => [h.legacyAdhid!, h.id]),
    );
    const sourceHouseholds = new Map(
      (await from.select().from(s.household)).map((h) => [h.id, h.legacyAdhid]),
    );

    let passwords = 0;
    let created = 0;
    let granted = 0;
    for (const m of sources) {
      const mine = sourceRoles.get(m.id) ?? [];
      const hasAccount = !!m.passwordHash || mine.length > 0 || authors.has(m.id);
      const target = m.legacyMbreid === null ? undefined : byLegacy.get(m.legacyMbreid);

      if (target) {
        ids.set(m.id, target.id);
        let username = target.username;
        if (m.username && lower(m.username) !== lower(target.username)) {
          const holder = usernames.get(lower(m.username)!);
          if (holder && holder !== target.id)
            warn(
              `${fullName(m)} : identifiant « ${m.username} » déjà pris, « ${target.username ?? 'aucun'} » est gardé.`,
            );
          else {
            usernames.set(lower(m.username)!, target.id);
            username = m.username;
          }
        }
        let qrTokenHash = target.qrTokenHash;
        if (!qrTokenHash && m.qrTokenHash && !qrHashes.has(m.qrTokenHash)) {
          qrTokenHash = m.qrTokenHash;
          qrHashes.add(m.qrTokenHash);
        }
        await to
          .update(s.member)
          .set({
            username,
            qrTokenHash,
            passwordHash: m.passwordHash,
            tillPasswordHash: m.tillPasswordHash,
            tillPasswordSalt: m.tillPasswordSalt,
            ticketEmailOptOut: m.ticketEmailOptOut,
            imageConsentAt: m.imageConsentAt,
            // The legacy software says who receives the newsletter; the date of the consent is kept.
            newsletterOptInAt: target.newsletterOptInAt
              ? (m.newsletterOptInAt ?? target.newsletterOptInAt)
              : null,
          })
          .where(eq(s.member.id, target.id));
        if (m.passwordHash) passwords++;
        // An account keeps the access it has here; what the legacy software gives stays too.
        const held = targetRoles.get(target.id) ?? [];
        for (const code of mine.filter((r) => !held.includes(r))) {
          await to.insert(s.userRole).values({ memberId: target.id, roleCode: code });
          granted++;
          if ((LEGACY_MANAGED_ROLES as readonly string[]).includes(code))
            warn(`${fullName(m)} : rôle ${code} gardé, absent de l’ancien logiciel (à vérifier).`);
        }
        continue;
      }

      if (m.legacyMbreid !== null) {
        if (hasAccount)
          warn(`${fullName(m)} (n° ${m.number}) : compte non repris, absent de l’ancien logiciel.`);
        continue;
      }
      if (!hasAccount) continue; // a sheet created for a trial

      const username = m.username && !usernames.has(lower(m.username)!) ? m.username : null;
      const email = m.email && !emails.has(lower(m.email)) ? m.email : null;
      const qrTokenHash = m.qrTokenHash && !qrHashes.has(m.qrTokenHash) ? m.qrTokenHash : null;
      if (username !== m.username)
        warn(`${fullName(m)} : identifiant « ${m.username} » déjà pris, compte sans identifiant.`);
      if (email !== m.email)
        warn(`${fullName(m)} : courriel déjà porté par une autre fiche (doublon à vérifier).`);
      const number = numbers.has(m.number) ? nextNumber++ : m.number;
      numbers.add(number);
      if (username) usernames.set(lower(username)!, m.id);
      if (email) emails.add(lower(email)!);
      const legacyHousehold = m.householdId ? sourceHouseholds.get(m.householdId) : null;
      await to.insert(s.member).values({
        ...m,
        number,
        username,
        email,
        qrTokenHash,
        householdId: legacyHousehold ? (households.get(legacyHousehold) ?? null) : null,
        communeId: m.communeId ? (communeIds.get(m.communeId) ?? null) : null,
      });
      ids.set(m.id, m.id);
      created++;
      if (m.passwordHash) passwords++;
      for (const code of mine) {
        await to.insert(s.userRole).values({ memberId: m.id, roleCode: code });
        granted++;
      }
    }
    await to.execute(
      sql`select setval(pg_get_serial_sequence('app.member', 'number'), greatest((select max(number) from app.member), 1))`,
    );
    counted('comptes créés dans EpiSoft-Web', created);
    counted('mots de passe', passwords);
    counted('rôles ajoutés', granted);
    return ids;
  }

  // --- Images and templates -----------------------------------------------------------------

  async function carryImagesAndTemplates() {
    const images = await from.select().from(s.emailAsset);
    // The migrations put the default logo in every database: the same identifier, updated.
    for (const i of images) {
      const values = { ...i, createdBy: person(i.createdBy) };
      await to
        .insert(s.emailAsset)
        .values(values)
        .onConflictDoUpdate({ target: s.emailAsset.id, set: values });
    }
    counted('images', images.length);

    const layouts = await from.select().from(s.emailLayout);
    for (const l of layouts) {
      const values = { ...l, updatedBy: person(l.updatedBy) };
      await to
        .insert(s.emailLayout)
        .values(values)
        .onConflictDoUpdate({ target: s.emailLayout.id, set: values });
    }
    const emails = await from.select().from(s.emailTemplate);
    for (const t of emails) {
      const values = { ...t, updatedBy: person(t.updatedBy) };
      await to
        .insert(s.emailTemplate)
        .values(values)
        .onConflictDoUpdate({ target: s.emailTemplate.key, set: values });
    }
    const pdfs = await from.select().from(s.pdfTemplate);
    for (const t of pdfs) {
      const values = { ...t, updatedBy: person(t.updatedBy) };
      await to
        .insert(s.pdfTemplate)
        .values(values)
        .onConflictDoUpdate({ target: s.pdfTemplate.key, set: values });
    }
    counted('modèles', layouts.length + emails.length + pdfs.length, 'courriels et documents');
  }

  // --- Settings -----------------------------------------------------------------------------

  async function carrySettings() {
    const write = async (values: typeof s.setting.$inferInsert) => {
      await to
        .insert(s.setting)
        .values(values)
        .onConflictDoUpdate({ target: s.setting.key, set: values });
    };
    const rows = (await from.select().from(s.setting)).filter((r) => !LEGACY_SETTINGS.has(r.key));
    for (const r of rows) await write({ ...r, updatedBy: person(r.updatedBy) });
    counted('réglages', rows.length, 'le fond de caisse vient de l’ancien logiciel');
    if (options.emails === 'off') {
      await write({ key: 'email.enabled', value: { enabled: false } });
      counted('envoi des courriels', 0, 'désactivé dans la nouvelle base');
    }

    // The automatic entries use accounts chosen in the settings: they have to exist.
    const chosen = rows.find((r) => r.key === 'accounting.accounts')?.value as
      Record<string, string> | undefined;
    let accounts = 0;
    for (const a of await from.select().from(s.account)) {
      if (!chosen || !Object.values(chosen).includes(a.number)) continue;
      const added = await to
        .insert(s.account)
        .values(a)
        .onConflictDoNothing({ target: s.account.number })
        .returning({ id: s.account.id });
      accounts += added.length;
    }
    counted('comptes comptables', accounts, 'choisis dans les réglages et absents de l’import');
  }

  async function carryMembershipTypes() {
    let changed = 0;
    for (const t of await from.select().from(s.membershipType)) {
      const [target] = await to
        .select()
        .from(s.membershipType)
        .where(eq(s.membershipType.code, t.code));
      if (!target) {
        warn(`Type d’adhésion « ${t.label} » créé dans EpiSoft-Web : à recréer.`);
        continue;
      }
      await to
        .update(s.membershipType)
        .set({
          label: t.label,
          price: t.price,
          durationMonths: t.durationMonths,
          active: t.active,
          sort: t.sort,
        })
        .where(eq(s.membershipType.id, target.id));
      // The till sells the membership through its service product: same price (R-ADH-05).
      if (target.productId && (target.price !== t.price || target.label !== t.label))
        await to
          .update(s.product)
          .set({ salePrice: t.price, name: `Adhésion ${t.label.toLowerCase()}` })
          .where(eq(s.product.id, target.productId));
      changed++;
    }
    counted('types d’adhésion', changed);
  }

  // --- Consents, saved reports, import mappings ----------------------------------------------

  async function carryRecords() {
    let consents = 0;
    for (const c of await from.select().from(s.consent)) {
      const memberId = person(c.memberId);
      if (!memberId) continue;
      await to.insert(s.consent).values({ ...c, memberId, recordedBy: person(c.recordedBy) });
      consents++;
    }
    counted('consentements', consents);
    const saved = await from.select().from(s.savedReport);
    for (const r of saved)
      await to.insert(s.savedReport).values({ ...r, createdBy: person(r.createdBy) });
    counted('états enregistrés', saved.length);
    const mappings = await from.select().from(s.importMapping);
    for (const m of mappings) await to.insert(s.importMapping).values(m).onConflictDoNothing();
    counted('correspondances d’import', mappings.length);
  }

  // --- Reports (« signalements ») ------------------------------------------------------------

  async function carryReports() {
    const tickets = await from
      .select()
      .from(s.feedbackTicket)
      .orderBy(asc(s.feedbackTicket.number));
    for (const t of tickets) {
      const authorId = person(t.authorId);
      if (t.authorId && !authorId) warn(`SIG-${t.number} : auteur non repris.`);
      await to.insert(s.feedbackTicket).values({ ...t, authorId });
    }
    const comments = await from.select().from(s.feedbackComment);
    for (const c of comments)
      await to.insert(s.feedbackComment).values({ ...c, authorId: person(c.authorId) });
    // The numbering goes on.
    const [counter] = await from
      .select()
      .from(s.numberCounter)
      .where(eq(s.numberCounter.key, 'feedback'));
    if (counter)
      await to
        .insert(s.numberCounter)
        .values(counter)
        .onConflictDoUpdate({ target: s.numberCounter.key, set: { value: counter.value } });
    counted('signalements', tickets.length);
    counted('échanges des signalements', comments.length);
  }

  // --- What the team may want to type again --------------------------------------------------

  async function listProductDifferences() {
    const columns = {
      code: s.product.code,
      name: s.product.name,
      salePrice: s.product.salePrice,
      status: s.product.status,
    };
    const targets = new Map((await to.select(columns).from(s.product)).map((p) => [p.code, p]));
    for (const p of await from.select(columns).from(s.product).orderBy(asc(s.product.code))) {
      const t = targets.get(p.code);
      const difference = !t
        ? 'absent de l’ancien logiciel'
        : [
            p.name !== t.name ? `nom « ${t.name} » dans l’ancien` : '',
            p.salePrice !== t.salePrice ? `prix ${p.salePrice} ici, ${t.salePrice} repris` : '',
            p.status !== t.status ? `statut ${p.status} ici, ${t.status} repris` : '',
          ]
            .filter(Boolean)
            .join(' ; ');
      if (difference) report.products.push({ code: p.code, name: p.name, difference });
    }
  }
}

class Rollback extends Error {}

/** The whole operation: the source read-only, the target in one transaction. */
export async function runCarryOver(
  source: Db,
  target: Db,
  options: CarryOptions & { dryRun?: boolean },
): Promise<CarryReport> {
  let report: CarryReport | undefined;
  await source.transaction(
    async (from) => {
      try {
        await target.transaction(async (to) => {
          report = await carryOver(from, to, options);
          if (options.dryRun) throw new Rollback();
        });
      } catch (e) {
        if (!(e instanceof Rollback)) throw e;
      }
    },
    { isolationLevel: 'repeatable read', accessMode: 'read only' },
  );
  return report!;
}
