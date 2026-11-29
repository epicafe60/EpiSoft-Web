import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import {
  CARRY_DECISIONS,
  commune,
  consent,
  createDb,
  createPool,
  emailAsset,
  feedbackComment,
  feedbackTicket,
  member,
  membershipType,
  migrateAndSeed,
  numberCounter,
  product,
  runCarryOver,
  setting,
  userRole,
  type Db,
} from '@episoft/db';

// docs/plan-mise-en-production.md, step 2: a fresh legacy import completed with what exists only in
// the database in use. Two real databases: « from » in use, « to » as the import leaves it.

const NAMES = ['carry_from', 'carry_to'] as const;
const urlOf = (database: string) => {
  const u = new URL(inject('databaseUrl'));
  u.pathname = `/${database}`;
  return u.toString();
};
const pools: ReturnType<typeof createPool>[] = [];
const open = (database: string) => {
  const pool = createPool(urlOf(database), 2, 'legacy');
  pools.push(pool);
  return createDb(pool);
};

describe('carry-over into a fresh legacy import', () => {
  let from: Db;
  let to: Db;
  const ids = { author: '', appOnly: '', targetAuthor: '', image: '' };

  beforeAll(async () => {
    const admin = open(new URL(inject('databaseUrl')).pathname.slice(1));
    for (const name of NAMES) {
      await admin.execute(sql.raw(`drop database if exists ${name} with (force)`));
      await admin.execute(sql.raw(`create database ${name}`));
      const db = open(name);
      await db.execute(sql`create schema app`);
      await db.execute(sql.raw(`alter database ${name} set search_path = app, public`));
    }
    from = open('carry_from');
    to = open('carry_to');
    await migrateAndSeed(from);
    await migrateAndSeed(to);
    await seedSource();
    await seedImport();
  }, 120_000);

  afterAll(async () => {
    for (const p of pools) await p.end();
  });

  async function seedSource() {
    const [town] = await from
      .insert(commune)
      .values({ postcode: '44380', name: 'Pornichet' })
      .returning();
    const [author] = await from
      .insert(member)
      .values({
        number: 5,
        legacyMbreid: 5,
        firstName: 'Ancienne',
        lastName: 'Fiche',
        username: 'Choisi_ICI',
        passwordHash: 'hash-5',
        ticketEmailOptOut: true,
      })
      .returning();
    // Created here only, with a number the legacy software has since given to somebody else.
    const [appOnly] = await from
      .insert(member)
      .values({
        number: 6,
        firstName: 'Compte',
        lastName: 'Web',
        username: 'Compte_WEB',
        passwordHash: 'hash-web',
        communeId: town!.id,
      })
      .returning();
    await from.insert(member).values({ number: 7, firstName: 'Essai', lastName: 'Sans compte' });
    ids.author = author!.id;
    ids.appOnly = appOnly!.id;
    await from.insert(userRole).values([
      { memberId: author!.id, roleCode: 'ADMIN' },
      { memberId: author!.id, roleCode: 'CAISSE' },
      { memberId: appOnly!.id, roleCode: 'CAISSE' },
    ]);
    await from.insert(consent).values({
      memberId: author!.id,
      purpose: 'IMAGE',
      granted: true,
      textVersion: '1',
      channel: 'STAFF',
    });
    const [image] = await from
      .insert(emailAsset)
      .values({ name: 'logo', mime: 'image/png', bytes: Buffer.from('png'), createdBy: author!.id })
      .returning();
    ids.image = image!.id;
    await from.insert(setting).values([
      { key: 'catalog.pricing', value: { targetMarkupPct: 10, rounding: 5 } },
      { key: 'documents.logo', value: { source: 'IMAGE', imageId: image!.id } },
      { key: 'email.enabled', value: { enabled: true } },
      { key: 'pos.defaultFloat', value: { amount: '1.00' }, updatedBy: author!.id },
    ]);
    await from
      .update(membershipType)
      .set({ price: '3.00' })
      .where(eq(membershipType.code, 'PASSING'));
    await from
      .insert(product)
      .values({ code: '99001', name: 'Créé ici', salePrice: '1.00', status: 'ACTIVE' });
    const [ticket] = await from
      .insert(feedbackTicket)
      .values({
        number: 9,
        kind: 'BUG',
        module: 'membres',
        title: 'Commune',
        description: 'Bloquée',
        authorId: appOnly!.id,
      })
      .returning();
    await from
      .insert(feedbackComment)
      .values({ ticketId: ticket!.id, authorId: author!.id, fromTeam: true, body: 'Corrigé' });
    await from.insert(numberCounter).values({ key: 'feedback', value: 9 });
  }

  /** What the legacy import leaves: the same people under other identifiers. */
  async function seedImport() {
    const [author] = await to
      .insert(member)
      .values({
        number: 5,
        legacyMbreid: 5,
        firstName: 'Fiche',
        lastName: 'Reprise',
        username: 'Ancien_LOGIN',
      })
      .returning();
    await to
      .insert(member)
      .values({ number: 6, legacyMbreid: 6, firstName: 'Nouvelle', lastName: 'Adhésion' });
    ids.targetAuthor = author!.id;
    await to.insert(setting).values({ key: 'pos.defaultFloat', value: { amount: '234.21' } });
  }

  const reports = (db: Db) => db.select().from(feedbackTicket);

  it('has a decision for every table of the schema', async () => {
    const rows = await to.execute<{ t: string }>(
      sql`select table_name as t from information_schema.tables
          where table_schema = 'app' and table_type = 'BASE TABLE' and table_name <> '__drizzle_migrations'`,
    );
    const tables = rows.rows.map((r) => r.t).sort();
    expect(Object.keys(CARRY_DECISIONS).sort()).toEqual(tables);
  });

  it('writes nothing on a dry run, and refuses the wrong direction', async () => {
    const report = await runCarryOver(from, to, { emails: 'off', dryRun: true });
    expect(report.counts.find((c) => c.what === 'signalements')?.carried).toBe(1);
    expect(await reports(to)).toHaveLength(0);
    // « from » has no legacy import to complete: it already holds reports.
    await expect(runCarryOver(to, from, { emails: 'off' })).rejects.toThrow(/signalements/);
    await expect(runCarryOver(from, from, { emails: 'off' })).rejects.toThrow(/même/);
  });

  it('carries the reports, the settings and the accounts; the legacy sheets prevail', async () => {
    const report = await runCarryOver(from, to, { emails: 'off' });

    const people = new Map((await to.select().from(member)).map((m) => [m.id, m]));
    expect(people.get(ids.targetAuthor)).toMatchObject({
      firstName: 'Fiche',
      username: 'Choisi_ICI',
      passwordHash: 'hash-5',
      ticketEmailOptOut: true,
    });
    // The account made here keeps its identifier and takes a free number.
    const web = people.get(ids.appOnly)!;
    expect(web).toMatchObject({ username: 'Compte_WEB', passwordHash: 'hash-web' });
    expect(web.number).toBeGreaterThan(7);
    expect([...people.values()].map((m) => m.lastName)).not.toContain('Sans compte');
    const [town] = await to.select().from(commune).where(eq(commune.id, web.communeId!));
    expect(town!.name).toBe('Pornichet');

    // The accounts keep their access; a role the legacy software does not give is pointed out.
    const roles = await to.select().from(userRole);
    expect(roles.map((r) => `${r.memberId}:${r.roleCode}`).sort()).toEqual(
      [`${ids.targetAuthor}:ADMIN`, `${ids.targetAuthor}:CAISSE`, `${ids.appOnly}:CAISSE`].sort(),
    );
    expect(report.warnings.join('\n')).toContain('rôle CAISSE gardé');

    const settings = new Map((await to.select().from(setting)).map((r) => [r.key, r.value]));
    expect(settings.get('catalog.pricing')).toEqual({ targetMarkupPct: 10, rounding: 5 });
    expect(settings.get('documents.logo')).toEqual({ source: 'IMAGE', imageId: ids.image });
    expect(settings.get('pos.defaultFloat')).toEqual({ amount: '234.21' });
    expect(settings.get('email.enabled')).toEqual({ enabled: false });
    const [logo] = await to.select().from(emailAsset).where(eq(emailAsset.id, ids.image));
    expect(logo!.createdBy).toBe(ids.targetAuthor);
    expect((await to.select().from(consent))[0]!.memberId).toBe(ids.targetAuthor);

    const [passing] = await to
      .select()
      .from(membershipType)
      .where(eq(membershipType.code, 'PASSING'));
    expect(passing!.price).toBe('3.00');
    const [service] = await to.select().from(product).where(eq(product.id, passing!.productId!));
    expect(service!.salePrice).toBe('3.00');

    const [ticket] = await reports(to);
    expect(ticket).toMatchObject({ number: 9, title: 'Commune', authorId: ids.appOnly });
    expect((await to.select().from(feedbackComment))[0]!.authorId).toBe(ids.targetAuthor);
    expect(await to.select().from(numberCounter).where(eq(numberCounter.key, 'feedback'))).toEqual([
      { key: 'feedback', value: 9 },
    ]);

    // A product made here is listed, never copied.
    expect(report.products.map((p) => p.code)).toContain('99001');
    expect(await to.select().from(product).where(eq(product.code, '99001'))).toHaveLength(0);
  });

  it('refuses to be played twice', async () => {
    await expect(runCarryOver(from, to, { emails: 'off' })).rejects.toThrow(/déjà/);
  });
});
