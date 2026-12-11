import { randomBytes } from 'node:crypto';
import ExcelJS from 'exceljs';
import { and, asc, desc, eq, ilike, ne, or, sql, type AnyColumn, type SQL } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  commune,
  household,
  householdBalance,
  loginLog,
  member,
  memberPayment,
  membership,
  membershipType,
  product,
  sale,
  session,
  userRole,
  walletEntry,
  type Db,
  type Tx,
} from '@episoft/db';
import {
  communeCreateSchema,
  CORRECTION_ADMIN_THRESHOLD_CENTS,
  hasAnyRole,
  decimalToCents,
  householdPatchSchema,
  MEMBER_STATUSES,
  memberCreateSchema,
  memberDuplicates,
  membershipCreateSchema,
  membershipPeriod,
  membershipTypePatchSchema,
  memberPatchSchema,
  normalizeSearch,
  sha256Hex,
  walletCorrectionSchema,
  walletTopupSchema,
  type ConsentPurpose,
  type PaymentMethod,
} from '@episoft/shared';
import type { Config } from '../../config';
import { audit } from '../../lib/audit';
import { toShopDate, tzSql } from '../../lib/dates';
import { anonymizeMember } from './anonymize';
import { afterIdentityChange, checkIdentityChange } from '../../lib/identity';
import { badRequest, conflict, notFound } from '../../lib/problem';
import { consentHistory, recordConsent } from '../compliance/consents';
import { loadSettings } from '../admin/settings-store';
import { currentMembershipEnd, lockedBalanceCents } from '../pos/wallet';
import { sendTopupReceipt } from '../pos/sync-service';

/** R-MBR-05: random badge token of 20 characters (≥ 15). Only its hash is stored. */
function newQrToken(): string {
  return randomBytes(15).toString('base64url');
}

const idParams = { params: z.object({ id: z.string().uuid() }) };

/** Accent-insensitive comparison without the unaccent extension (ADR 0001 §6). */
export const fold = (col: SQL | AnyColumn) =>
  sql`translate(lower(${col}), 'àâäáãåçéèêëíìîïñóòôöõúùûüýÿœ', 'aaaaaaceeeeiiiinooooouuuuyyo')`;

function assertFresh(current: Date, expected: string) {
  // §8.1 optimistic concurrency: the client sends the updatedAt it loaded.
  if (current.toISOString() !== new Date(expected).toISOString()) {
    throw conflict('La fiche a été modifiée entre-temps. Rechargez-la avant d’enregistrer.');
  }
}

export const memberRoutes: FastifyPluginAsyncZod<{ db: Db; config: Config }> = async (
  app,
  { db },
) => {
  const adherents = { preHandler: app.requireRoles('ADHERENTS') };

  // --- Reference lists ---------------------------------------------------------------

  app.get('/communes', async () =>
    db
      .select({ id: commune.id, postcode: commune.postcode, name: commune.name })
      .from(commune)
      .orderBy(commune.name),
  );

  // A supplier or a member lives in a town that is not in the list yet: it is added here.
  app.post(
    '/communes',
    { preHandler: app.requireRoles('ADHERENTS', 'APPROS'), schema: { body: communeCreateSchema } },
    async (req) =>
      db.transaction(async (tx) => {
        const name = req.body.name.replace(/\s+/g, ' ');
        const same = await tx
          .select({ id: commune.id })
          .from(commune)
          .where(
            and(
              eq(commune.postcode, req.body.postcode),
              sql`lower(${commune.name}) = lower(${name})`,
            ),
          );
        if (same.length) throw conflict('Cette commune existe déjà avec ce code postal.');
        const [c] = await tx
          .insert(commune)
          .values({ postcode: req.body.postcode, name })
          .returning({ id: commune.id, postcode: commune.postcode, name: commune.name });
        await audit(tx, req, {
          action: 'commune.create',
          entity: 'commune',
          entityId: c!.id,
          after: c,
        });
        return c;
      }),
  );

  app.get('/membership-types', async () =>
    db.select().from(membershipType).orderBy(membershipType.sort),
  );

  app.put(
    '/membership-types/:id',
    {
      preHandler: app.requireRoles('ADMIN'),
      schema: { ...idParams, body: membershipTypePatchSchema },
    },
    async (req) =>
      db.transaction(async (tx) => {
        const [before] = await tx
          .select()
          .from(membershipType)
          .where(eq(membershipType.id, req.params.id));
        if (!before) throw notFound('Type d’adhésion inconnu.');
        const [after] = await tx
          .update(membershipType)
          .set(req.body)
          .where(eq(membershipType.id, req.params.id))
          .returning();
        // The till sells the membership through its service product: same price (R-ADH-05).
        if (after!.productId) {
          await tx
            .update(product)
            .set({ salePrice: after!.price, name: `Adhésion ${after!.label.toLowerCase()}` })
            .where(eq(product.id, after!.productId));
        }
        await audit(tx, req, {
          action: 'membership_type.update',
          entity: 'membership_type',
          entityId: before.id,
          before,
          after,
        });
        return after;
      }),
  );

  // --- Members (R-MBR-01, R-MBR-06) ---------------------------------------------------

  app.get(
    '/members',
    {
      preHandler: app.requireRoles('ADHERENTS', 'CAISSE'),
      schema: {
        querystring: z.object({
          q: z.string().max(100).optional(),
          status: z.enum(MEMBER_STATUSES).optional(),
          limit: z.coerce.number().int().min(1).max(500).default(100),
        }),
      },
    },
    async (req) => {
      const f: SQL[] = [];
      const q = req.query.q ? normalizeSearch(req.query.q) : '';
      if (q) {
        const like = `%${q}%`;
        f.push(
          or(
            sql`${fold(member.lastName)} like ${like}`,
            sql`${fold(member.firstName)} like ${like}`,
            sql`${fold(sql`${member.firstName} || ' ' || ${member.lastName}`)} like ${like}`,
            sql`${fold(sql`${member.lastName} || ' ' || ${member.firstName}`)} like ${like}`,
            ilike(member.email, like),
            sql`regexp_replace(coalesce(${member.phone}, ''), '\\D', '', 'g') like ${'%' + q.replace(/\D/g, '') + '%'} and ${q.replace(/\D/g, '').length >= 4}`,
            /^\d+$/.test(q) ? eq(member.number, Number(q)) : undefined,
            // A scanned badge (R-MBR-06: search by QR).
            q.length >= 10
              ? eq(member.qrTokenHash, await sha256Hex(req.query.q!.trim()))
              : undefined,
          )!,
        );
      }
      f.push(
        req.query.status ? eq(member.status, req.query.status) : ne(member.status, 'ARCHIVED'),
      );
      const rows = await db
        .select({
          id: member.id,
          number: member.number,
          firstName: member.firstName,
          lastName: member.lastName,
          email: member.email,
          phone: member.phone,
          status: member.status,
          householdId: member.householdId,
          householdNumber: household.number,
          isReferent: sql<boolean>`${household.referentMemberId} = ${member.id}`,
          balance: householdBalance.balance,
          membershipEnd: sql<
            string | null
          >`(select max(end_date) from app.membership x where x.household_id = ${member.householdId} and x.cancelled_at is null)`,
        })
        .from(member)
        .leftJoin(household, eq(household.id, member.householdId))
        .leftJoin(householdBalance, eq(householdBalance.householdId, member.householdId))
        .where(and(...f))
        .orderBy(asc(member.lastName), asc(member.firstName))
        .limit(req.query.limit);
      return rows;
    },
  );

  /**
   * Members who may be the same person (same name once accents and case are ignored, or the same
   * phone number): a warning while a card is being filled in, never a refusal.
   */
  app.get(
    '/members/duplicates',
    {
      ...adherents,
      schema: {
        querystring: z.object({
          firstName: z.string().max(100).default(''),
          lastName: z.string().max(100).default(''),
          phone: z.string().max(30).optional(),
          exceptId: z.string().uuid().optional(),
        }),
      },
    },
    async (req) => {
      const { firstName, lastName, phone, exceptId } = req.query;
      if (!firstName.trim() && !phone) return [];
      const rows = await db
        .select({
          id: member.id,
          number: member.number,
          firstName: member.firstName,
          lastName: member.lastName,
          phone: member.phone,
          email: member.email,
          status: member.status,
        })
        .from(member)
        .where(ne(member.status, 'ARCHIVED'));
      return memberDuplicates(
        { id: exceptId, firstName, lastName, phone: phone ?? null, email: null },
        rows,
      )
        .slice(0, 5)
        .map((m) => ({ id: m.id, number: m.number, firstName: m.firstName, lastName: m.lastName }));
    },
  );

  /** R-EVO-44: the member list with the consents (image, newsletter, ticket e-mails), in Excel. */
  app.get(
    '/members.xlsx',
    { ...adherents, config: { rateLimit: { max: 10, timeWindow: '1 minute' } } },
    async (req, reply) => {
      const rows = await db
        .select({
          number: member.number,
          lastName: member.lastName,
          firstName: member.firstName,
          email: member.email,
          phone: member.phone,
          status: member.status,
          household: household.number,
          imageConsentAt: member.imageConsentAt,
          newsletterOptInAt: member.newsletterOptInAt,
          ticketEmailOptOut: member.ticketEmailOptOut,
          balance: householdBalance.balance,
          membershipEnd: sql<
            string | null
          >`(select max(end_date) from app.membership x where x.household_id = ${member.householdId} and x.cancelled_at is null)`,
        })
        .from(member)
        .leftJoin(household, eq(household.id, member.householdId))
        .leftJoin(householdBalance, eq(householdBalance.householdId, member.householdId))
        .where(ne(member.status, 'ARCHIVED'))
        .orderBy(asc(member.lastName), asc(member.firstName));
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('Adhérents');
      ws.columns = [
        { header: 'N°', key: 'number', width: 8 },
        { header: 'Nom', key: 'lastName', width: 22 },
        { header: 'Prénom', key: 'firstName', width: 18 },
        { header: 'Courriel', key: 'email', width: 30 },
        { header: 'Téléphone', key: 'phone', width: 16 },
        { header: 'Statut', key: 'status', width: 12 },
        { header: 'Foyer', key: 'household', width: 8 },
        { header: 'Fin d’adhésion', key: 'membershipEnd', width: 14 },
        { header: 'Cagnotte', key: 'balance', width: 12, style: { numFmt: '#,##0.00 €' } },
        { header: 'Droit à l’image', key: 'image', width: 16 },
        { header: 'Lettre d’information', key: 'newsletter', width: 18 },
        { header: 'Tickets par courriel', key: 'tickets', width: 18 },
      ];
      ws.getRow(1).font = { bold: true };
      for (const r of rows)
        ws.addRow({
          ...r,
          balance: r.balance === null ? null : Number(r.balance),
          image: r.imageConsentAt ? `Oui (${toShopDate(r.imageConsentAt)})` : 'Non renseigné',
          newsletter: r.newsletterOptInAt ? 'Oui' : 'Non',
          tickets: r.ticketEmailOptOut ? 'Non' : r.email ? 'Oui' : '—',
        });
      const buf = await wb.xlsx.writeBuffer();
      // Personal data of every member: who took it is kept.
      await audit(db, req, {
        action: 'member.export_all',
        entity: 'member',
        after: { rows: rows.length },
      });
      return reply
        .header('content-disposition', 'attachment; filename="adherents.xlsx"')
        .type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        .send(Buffer.from(buf));
    },
  );

  app.get('/members/:id', { ...adherents, schema: idParams }, async (req) => {
    const m = await db.query.member.findFirst({ where: eq(member.id, req.params.id) });
    if (!m) throw notFound('Membre introuvable.');
    const roles = await db
      .select({ code: userRole.roleCode })
      .from(userRole)
      .where(eq(userRole.memberId, m.id));
    const { passwordHash, qrTokenHash, tillPasswordHash, tillPasswordSalt: _s, ...rest } = m;
    return {
      ...rest,
      newsletter: m.newsletterOptInAt !== null,
      householdBalance: m.householdId
        ? ((
            await db
              .select({ balance: householdBalance.balance })
              .from(householdBalance)
              .where(eq(householdBalance.householdId, m.householdId))
          )[0]?.balance ?? '0.00')
        : null,
      imageConsent: m.imageConsentAt !== null,
      imageConsentAt: m.imageConsentAt?.toISOString() ?? null,
      hasPassword: passwordHash !== null,
      // R-SES-07: whether the cashier has chosen a code (never the code itself).
      hasTillPin: tillPasswordHash !== null,
      hasQr: qrTokenHash !== null,
      roles: roles.map((r) => r.code),
      newsletterOptInAt: m.newsletterOptInAt?.toISOString() ?? null,
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt.toISOString(),
    };
  });

  app.post('/members', { ...adherents, schema: { body: memberCreateSchema } }, async (req) => {
    const { householdId, newsletter, imageConsent, privacyNoticeGiven, ...fields } = req.body;
    if (!privacyNoticeGiven)
      throw badRequest(
        'Confirmez que la personne a pris connaissance de la politique de confidentialité (case à cocher).',
      );
    const token = newQrToken();
    const created = await db.transaction(async (tx) => {
      await assertUniqueContacts(tx, fields.username, fields.email, null);
      let hid = householdId;
      if (hid) {
        if (!(await tx.query.household.findFirst({ where: eq(household.id, hid) })))
          throw badRequest('Foyer inconnu.');
      } else {
        const [h] = await tx.insert(household).values({}).returning({ id: household.id });
        hid = h!.id;
      }
      const [m] = await tx
        .insert(member)
        .values({
          ...fields,
          householdId: hid,
          newsletterOptInAt: newsletter ? new Date() : null,
          imageConsentAt: imageConsent ? new Date() : null,
          qrTokenHash: await sha256Hex(token),
        })
        .returning();
      if (!householdId)
        await tx.update(household).set({ referentMemberId: m!.id }).where(eq(household.id, hid));
      await audit(tx, req, {
        action: 'member.create',
        entity: 'member',
        entityId: m!.id,
        after: { ...fields, householdId: hid },
      });
      // RGPD: what the person agreed to, with the date and the way it was collected.
      const asked: [ConsentPurpose, boolean][] = [
        ['DATA_PROCESSING', true],
        ['NEWSLETTER', !!newsletter],
        ['IMAGE_RIGHTS', !!imageConsent],
        ['EMAIL_RECEIPTS', !fields.ticketEmailOptOut],
      ];
      for (const [purpose, granted] of asked)
        await recordConsent(tx, req, {
          memberId: m!.id,
          purpose,
          granted,
          channel: 'STAFF_FORM',
        });
      return m!;
    });
    // The badge token is shown once, to print the badge (R-MBR-05).
    return {
      id: created.id,
      number: created.number,
      householdId: created.householdId,
      qrToken: token,
    };
  });

  app.patch(
    '/members/:id',
    { ...adherents, schema: { ...idParams, body: memberPatchSchema } },
    async (req) => {
      const { updatedAt, newsletter, imageConsent, ...fields } = req.body;
      return db.transaction(async (tx) => {
        const [before] = await tx
          .select()
          .from(member)
          .where(eq(member.id, req.params.id))
          .for('update');
        if (!before) throw notFound('Membre introuvable.');
        assertFresh(before.updatedAt, updatedAt);
        await assertUniqueContacts(tx, fields.username, fields.email, before.id);
        const identity = await checkIdentityChange(tx, req.user!.roles, before, fields);
        const set: Partial<typeof member.$inferInsert> = { ...fields };
        // R-MBR-08: consent is dated when given, cleared when withdrawn.
        if (newsletter !== undefined && newsletter !== (before.newsletterOptInAt !== null)) {
          set.newsletterOptInAt = newsletter ? new Date() : null;
        }
        // R-EVO-44: same for the image consent.
        if (imageConsent !== undefined && imageConsent !== (before.imageConsentAt !== null)) {
          set.imageConsentAt = imageConsent ? new Date() : null;
        }
        if (fields.householdId && fields.householdId !== before.householdId) {
          if (
            !(await tx.query.household.findFirst({ where: eq(household.id, fields.householdId) }))
          )
            throw badRequest('Foyer inconnu.');
          if (before.householdId) await handOverReferent(tx, before.householdId, before.id);
        }
        if (fields.status === 'INACTIVE' || fields.status === 'ARCHIVED') {
          // Deactivation closes the member's sessions at once.
          await tx.delete(session).where(eq(session.memberId, before.id));
        }
        // A save with nothing to write (the sheet was not changed) is not an error.
        const [after] = Object.keys(set).length
          ? await tx.update(member).set(set).where(eq(member.id, before.id)).returning()
          : [before];
        const changed = Object.keys(set) as (keyof typeof before)[];
        const nowAsked: [ConsentPurpose, boolean | undefined][] = [
          ['NEWSLETTER', newsletter],
          ['IMAGE_RIGHTS', imageConsent],
          [
            'EMAIL_RECEIPTS',
            fields.ticketEmailOptOut === undefined ? undefined : !fields.ticketEmailOptOut,
          ],
        ];
        for (const [purpose, granted] of nowAsked)
          if (granted !== undefined)
            await recordConsent(tx, req, {
              memberId: before.id,
              purpose,
              granted,
              channel: 'STAFF_FORM',
            });
        await audit(tx, req, {
          action: 'member.update',
          entity: 'member',
          entityId: before.id,
          before: Object.fromEntries(changed.map((k) => [k, before[k]])),
          after: Object.fromEntries(changed.map((k) => [k, after![k]])),
        });
        await afterIdentityChange(tx, before, identity);
        return { id: after!.id, updatedAt: after!.updatedAt.toISOString() };
      });
    },
  );

  app.post('/members/:id/qr', { ...adherents, schema: idParams }, async (req) => {
    const token = newQrToken();
    await db.transaction(async (tx) => {
      const [m] = await tx
        .update(member)
        .set({ qrTokenHash: await sha256Hex(token) })
        .where(eq(member.id, req.params.id))
        .returning({ id: member.id });
      if (!m) throw notFound('Membre introuvable.');
      await audit(tx, req, { action: 'member.qr_regenerate', entity: 'member', entityId: m.id });
    });
    return { qrToken: token };
  });

  /** R-MBR-08: everything held about a member, as JSON. */
  app.get('/members/:id/export', { ...adherents, schema: idParams }, async (req, reply) => {
    const m = await db.query.member.findFirst({ where: eq(member.id, req.params.id) });
    if (!m) throw notFound('Membre introuvable.');
    const {
      passwordHash: _p,
      qrTokenHash: _q,
      tillPasswordHash: _t,
      tillPasswordSalt: _s,
      ...data
    } = m;
    const roles = await db
      .select({ code: userRole.roleCode })
      .from(userRole)
      .where(eq(userRole.memberId, m.id));
    const sales = await db
      .select({ number: sale.number, soldAt: sale.soldAt, total: sale.total })
      .from(sale)
      .where(eq(sale.memberId, m.id))
      .orderBy(desc(sale.soldAt));
    const logins = await db
      .select({ at: loginLog.at, success: loginLog.success, ip: loginLog.ip })
      .from(loginLog)
      .where(eq(loginLog.memberId, m.id))
      .orderBy(desc(loginLog.at));
    const hh = m.householdId ? await householdDetail(db, m.householdId) : null;
    const consents = await consentHistory(db, m.id);
    await audit(db, req, { action: 'member.export', entity: 'member', entityId: m.id });
    void reply.header('content-disposition', `attachment; filename="membre-${m.number}.json"`);
    return {
      exportedAt: new Date().toISOString(),
      member: data,
      roles: roles.map((r) => r.code),
      household: hh,
      sales,
      logins,
      consents,
    };
  });

  /** R-MBR-08: anonymisation at archiving; amounts are kept for the accounts. */
  app.post(
    '/members/:id/anonymize',
    { preHandler: app.requireRoles('ADMIN'), schema: idParams },
    async (req) => {
      await db.transaction(async (tx) => {
        const [m] = await tx
          .select()
          .from(member)
          .where(eq(member.id, req.params.id))
          .for('update');
        if (!m) throw notFound('Membre introuvable.');
        await anonymizeMember(tx, m, () =>
          audit(tx, req, { action: 'member.anonymize', entity: 'member', entityId: m.id }),
        );
      });
      return { ok: true };
    },
  );

  // --- Households (R-MBR-02, R-MBR-07) -------------------------------------------------

  app.get('/households/:id', { ...adherents, schema: idParams }, async (req) => {
    const d = await householdDetail(db, req.params.id);
    if (!d) throw notFound('Foyer introuvable.');
    return d;
  });

  app.patch(
    '/households/:id',
    { ...adherents, schema: { ...idParams, body: householdPatchSchema } },
    async (req) => {
      const { updatedAt, ...fields } = req.body;
      return db.transaction(async (tx) => {
        const [before] = await tx
          .select()
          .from(household)
          .where(eq(household.id, req.params.id))
          .for('update');
        if (!before) throw notFound('Foyer introuvable.');
        assertFresh(before.updatedAt, updatedAt);
        if (fields.referentMemberId) {
          const m = await tx.query.member.findFirst({
            where: and(eq(member.id, fields.referentMemberId), eq(member.householdId, before.id)),
          });
          if (!m) throw badRequest('Le référent doit être un membre du foyer.');
        }
        if (fields.transferReference) {
          const dup = await tx.query.household.findFirst({
            where: and(
              eq(household.transferReference, fields.transferReference),
              ne(household.id, before.id),
            ),
          });
          if (dup)
            throw conflict(
              `Cette référence de virement est déjà utilisée par le foyer n° ${dup.number}.`,
            );
        }
        const [after] = await tx
          .update(household)
          .set(fields)
          .where(eq(household.id, before.id))
          .returning();
        await audit(tx, req, {
          action: 'household.update',
          entity: 'household',
          entityId: before.id,
          before,
          after,
        });
        return { id: after!.id, updatedAt: after!.updatedAt.toISOString() };
      });
    },
  );

  /** Back-office top-up (R-CAG-01, R-CAG-06). Not tied to a till session. */
  app.post(
    '/households/:id/wallet/topup',
    { ...adherents, schema: { ...idParams, body: walletTopupSchema } },
    async (req) => {
      const b = req.body;
      return db.transaction(async (tx) => {
        const h = await tx.query.household.findFirst({ where: eq(household.id, req.params.id) });
        if (!h) throw notFound('Foyer introuvable.');
        const before = await lockedBalanceCents(tx, h.id);
        const at = new Date();
        const [pay] = await tx
          .insert(memberPayment)
          .values({
            householdId: h.id,
            date: b.date ?? toShopDate(at),
            amount: b.amount,
            purpose: 'TOPUP',
            method: b.method,
            comment: b.comment ?? null,
            createdBy: req.user!.id,
          })
          .returning();
        const [entry] = await tx
          .insert(walletEntry)
          .values({
            householdId: h.id,
            at,
            amount: b.amount,
            kind: 'TOPUP',
            paymentMethod: b.method,
            paymentId: pay!.id,
            comment: b.comment ?? null,
            createdBy: req.user!.id,
          })
          .returning();
        await audit(tx, req, {
          action: 'wallet.topup',
          entity: 'household',
          entityId: h.id,
          after: { amount: b.amount, method: b.method },
        });
        if (b.emailReceipt)
          await sendTopupReceipt(tx, h.id, h.referentMemberId, {
            at,
            amountCents: decimalToCents(b.amount),
            beforeCents: before,
            method: b.method as PaymentMethod,
          });
        return { id: entry!.id };
      });
    },
  );

  app.post(
    '/households/:id/wallet/correction',
    { ...adherents, schema: { ...idParams, body: walletCorrectionSchema } },
    async (req) =>
      db.transaction(async (tx) => {
        const h = await tx.query.household.findFirst({ where: eq(household.id, req.params.id) });
        if (!h) throw notFound('Foyer introuvable.');
        // Separation of duties: nobody corrects the cagnotte of their own household.
        const [self] = await tx
          .select({ householdId: member.householdId })
          .from(member)
          .where(eq(member.id, req.user!.id));
        if (self?.householdId === h.id)
          throw badRequest('Vous ne pouvez pas corriger la cagnotte de votre propre foyer.', [
            { path: 'amount', message: 'Demandez à une autre personne de faire cette correction.' },
          ]);
        // A large correction needs an administrator (second pair of eyes).
        const cents = decimalToCents(req.body.amount);
        if (
          Math.abs(cents) > CORRECTION_ADMIN_THRESHOLD_CENTS &&
          !hasAnyRole(req.user!.roles, ['ADMIN'])
        )
          throw badRequest(
            'Une correction de plus de 100 € doit être faite par un administrateur.',
            [{ path: 'amount', message: 'Montant réservé aux administrateurs (plus de 100 €).' }],
          );
        const before = await lockedBalanceCents(tx, h.id);
        if (cents < 0) {
          const overdraft = decimalToCents(
            (await loadSettings(tx))['wallet.overdraftLimit'].amount,
          );
          if (before + cents < -overdraft)
            throw badRequest(
              'Cette correction ferait descendre la cagnotte sous le découvert autorisé.',
              [
                {
                  path: 'amount',
                  message: 'Le solde deviendrait inférieur au découvert autorisé.',
                },
              ],
            );
        }
        const [entry] = await tx
          .insert(walletEntry)
          .values({
            householdId: h.id,
            amount: req.body.amount,
            kind: 'CORRECTION',
            comment: req.body.comment,
            createdBy: req.user!.id,
          })
          .returning();
        await audit(tx, req, {
          action: 'wallet.correction',
          entity: 'household',
          entityId: h.id,
          before: { balanceCents: before },
          after: { amount: req.body.amount, comment: req.body.comment },
        });
        return { id: entry!.id };
      }),
  );

  /** Membership paid at the back office (R-ADH-02). */
  app.post(
    '/households/:id/memberships',
    { ...adherents, schema: { ...idParams, body: membershipCreateSchema } },
    async (req) => {
      const b = req.body;
      return db.transaction(async (tx) => {
        const h = await tx.query.household.findFirst({ where: eq(household.id, req.params.id) });
        if (!h) throw notFound('Foyer introuvable.');
        const type = await tx.query.membershipType.findFirst({
          where: eq(membershipType.id, b.typeId),
        });
        if (!type) throw badRequest('Type d’adhésion inconnu.');
        const date = b.date ?? toShopDate(new Date());
        const amount = b.amount ?? type.price;
        // The amount is the price of the type; another amount is an exception for an administrator, with a reason.
        if (decimalToCents(amount) !== decimalToCents(type.price)) {
          if (!hasAnyRole(req.user!.roles, ['ADMIN']))
            throw badRequest('Le montant d’une adhésion est le tarif du type choisi.', [
              {
                path: 'amount',
                message: `Le tarif est de ${type.price} € ; seul un administrateur peut déroger.`,
              },
            ]);
          if (!b.reason)
            throw badRequest('Indiquez le motif de ce montant différent du tarif.', [
              { path: 'reason', message: 'Motif requis pour un montant différent du tarif.' },
            ]);
        }
        const [pay] = await tx
          .insert(memberPayment)
          .values({
            householdId: h.id,
            date,
            amount,
            purpose: 'MEMBERSHIP',
            method: b.method,
            createdBy: req.user!.id,
          })
          .returning();
        const period = membershipPeriod(
          date,
          type.durationMonths,
          await currentMembershipEnd(tx, h.id),
        );
        const [ms] = await tx
          .insert(membership)
          .values({
            householdId: h.id,
            typeId: type.id,
            startDate: period.start,
            endDate: period.end,
            amount,
            paymentId: pay!.id,
            createdBy: req.user!.id,
          })
          .returning();
        await audit(tx, req, {
          action: 'membership.create',
          entity: 'household',
          entityId: h.id,
          after: b.reason ? { ...ms, reason: b.reason } : ms,
        });
        return ms;
      });
    },
  );
};

async function assertUniqueContacts(
  tx: Tx,
  username: string | null | undefined,
  email: string | null | undefined,
  selfId: string | null,
) {
  const clash = async (col: typeof member.username | typeof member.email, value: string) =>
    tx.query.member.findFirst({
      where: and(sql`lower(${col}) = lower(${value})`, selfId ? ne(member.id, selfId) : undefined),
    });
  if (username && (await clash(member.username, username)))
    throw conflict('Cet identifiant est déjà utilisé.');
  if (email && (await clash(member.email, email)))
    throw conflict('Ce courriel est déjà utilisé par un autre membre.');
}

/** A member leaving a household: the referent role passes to another member, if any. */
async function handOverReferent(tx: Tx, householdId: string, leavingId: string) {
  const h = await tx.query.household.findFirst({ where: eq(household.id, householdId) });
  if (h?.referentMemberId !== leavingId) return;
  const other = await tx.query.member.findFirst({
    where: and(eq(member.householdId, householdId), ne(member.id, leavingId)),
  });
  await tx
    .update(household)
    .set({ referentMemberId: other?.id ?? null })
    .where(eq(household.id, householdId));
}

/** R-MBR-07: the "360°" view of a household. */
export async function householdDetail(db: Db | Tx, id: string) {
  const h = await db.query.household.findFirst({ where: eq(household.id, id) });
  if (!h) return null;
  const members = await db
    .select({
      id: member.id,
      number: member.number,
      firstName: member.firstName,
      lastName: member.lastName,
      status: member.status,
      email: member.email,
      phone: member.phone,
    })
    .from(member)
    .where(eq(member.householdId, id))
    .orderBy(member.number);
  const [bal] = await db
    .select()
    .from(householdBalance)
    .where(eq(householdBalance.householdId, id));
  const memberships = await db
    .select({
      id: membership.id,
      type: membershipType.label,
      startDate: membership.startDate,
      endDate: membership.endDate,
      amount: membership.amount,
      saleId: membership.saleId,
      cancelledAt: membership.cancelledAt,
    })
    .from(membership)
    .innerJoin(membershipType, eq(membershipType.id, membership.typeId))
    .where(eq(membership.householdId, id))
    .orderBy(desc(membership.endDate));
  const wallet = await db
    .select({
      id: walletEntry.id,
      at: walletEntry.at,
      amount: walletEntry.amount,
      kind: walletEntry.kind,
      paymentMethod: walletEntry.paymentMethod,
      saleId: walletEntry.saleId,
      saleNumber: sale.number,
      comment: walletEntry.comment,
      forced: sql<boolean>`${walletEntry.forcedBy} is not null`,
      // R-CAG-08: back-office top-up of today, not from the till.
      cancellable: sql<boolean>`${walletEntry.kind} = 'TOPUP' and ${walletEntry.saleId} is null and ${walletEntry.paymentId} is not null
        and (${walletEntry.createdAt} at time zone ${tzSql()})::date = (now() at time zone ${tzSql()})::date
        and not exists (select 1 from app.member_payment p where p.id = ${walletEntry.paymentId} and p.cash_session_id is not null)
        and not exists (select 1 from app.wallet_entry c where c.cancels_entry_id = ${walletEntry.id})`,
      byName: sql<
        string | null
      >`(select first_name || ' ' || last_name from app.member x where x.id = ${walletEntry.createdBy})`,
    })
    .from(walletEntry)
    .leftJoin(sale, eq(sale.id, walletEntry.saleId))
    .where(eq(walletEntry.householdId, id))
    .orderBy(desc(walletEntry.at), desc(walletEntry.id))
    .limit(500);
  const payments = await db
    .select()
    .from(memberPayment)
    .where(eq(memberPayment.householdId, id))
    .orderBy(desc(memberPayment.date))
    .limit(200);
  return {
    id: h.id,
    number: h.number,
    referentMemberId: h.referentMemberId,
    transferReference: h.transferReference,
    notes: h.notes,
    updatedAt: h.updatedAt.toISOString(),
    balance: bal?.balance ?? '0.00',
    members,
    memberships: memberships.map((m) => ({
      ...m,
      cancelledAt: m.cancelledAt?.toISOString() ?? null,
    })),
    wallet: wallet.map((w) => ({ ...w, at: w.at.toISOString() })),
    payments: payments.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() })),
  };
}
