import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  customType,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgSchema,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { uuidv7 } from 'uuidv7';
import {
  FEEDBACK_KINDS,
  FEEDBACK_PRIORITIES,
  FEEDBACK_STATUSES,
  MEMBER_PAYMENT_PURPOSES,
  MEMBER_STATUSES,
  PAYMENT_METHODS,
  PRICE_SOURCES,
  PREORDER_STATUSES,
  PRODUCT_KINDS,
  PRODUCT_STATUSES,
  SALE_CONDITIONS,
  SALE_MODES,
  STOCK_MOVEMENT_KINDS,
  UNITS,
  WALLET_ENTRY_KINDS,
} from '@episoft/shared';

// Target data model, spec §6. Tables of lots 0 to 3; later lots add theirs here.

export const app = pgSchema('app');

const id = () =>
  uuid('id')
    .primaryKey()
    .$defaultFn(() => uuidv7());
const tz = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });
const createdAt = () => tz('created_at').notNull().defaultNow();
const updatedAt = () =>
  tz('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());
/** A transaction id (pg_current_xact_id()), read as a decimal string. */
const xid8 = customType<{ data: string }>({ dataType: () => 'xid8' });

export const memberStatus = app.enum('member_status', MEMBER_STATUSES);

// --- Reference data -------------------------------------------------------

export const region = app.table('region', {
  id: id(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
});

export const commune = app.table(
  'commune',
  {
    id: id(),
    postcode: text('postcode').notNull(),
    name: text('name').notNull(),
    regionId: uuid('region_id').references(() => region.id),
    legacyCommuneId: integer('legacy_communeid').unique(),
  },
  (t) => [index('commune_postcode_idx').on(t.postcode)],
);

// --- Members and households (§6.2) ----------------------------------------

export const household = app.table(
  'household',
  {
    id: id(),
    number: integer('number').notNull().unique().generatedByDefaultAsIdentity(),
    referentMemberId: uuid('referent_member_id').references((): AnyPgColumn => member.id, {
      onDelete: 'set null',
    }),
    transferReference: text('transfer_reference'),
    notes: text('notes'),
    legacyAdhid: integer('legacy_adhid').unique(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('household_transfer_reference_uq')
      .on(t.transferReference)
      .where(sql`${t.transferReference} is not null`),
  ],
);

export const member = app.table(
  'member',
  {
    id: id(),
    number: integer('number').notNull().unique().generatedByDefaultAsIdentity(),
    householdId: uuid('household_id').references(() => household.id),
    lastName: text('last_name').notNull(),
    firstName: text('first_name').notNull(),
    street: text('street'),
    postcode: text('postcode'),
    communeId: uuid('commune_id').references(() => commune.id),
    phone: text('phone'),
    email: text('email'),
    status: memberStatus('status').notNull().default('NEW'),
    publicVisible: boolean('public_visible').notNull().default(false),
    newsletterOptInAt: tz('newsletter_opt_in_at'),
    /** R-EVO-40: the member asked not to receive the ticket e-mails. */
    ticketEmailOptOut: boolean('ticket_email_opt_out').notNull().default(false),
    /** R-EVO-44: when the member agreed to the use of their image (null: not given). */
    imageConsentAt: tz('image_consent_at'),
    username: text('username'),
    passwordHash: text('password_hash'),
    qrTokenHash: text('qr_token_hash'),
    /**
     * R-SES-07: the cashier's 4-digit code (PBKDF2, see till-pin.ts), checked on the till to change
     * the cashier without signing out. Named « password » so that the change capture masks it.
     * Never a way to sign in.
     */
    tillPasswordHash: text('till_password_hash'),
    tillPasswordSalt: text('till_password_salt'),
    legacyMbreid: integer('legacy_mbreid').unique(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('member_username_uq')
      .on(sql`lower(${t.username})`)
      .where(sql`${t.username} is not null`),
    uniqueIndex('member_email_uq')
      .on(sql`lower(${t.email})`)
      .where(sql`${t.email} is not null`),
    uniqueIndex('member_qr_token_hash_uq')
      .on(t.qrTokenHash)
      .where(sql`${t.qrTokenHash} is not null`),
    index('member_household_idx').on(t.householdId),
    check(
      'member_names_not_blank',
      sql`btrim(${t.lastName}) <> '' and btrim(${t.firstName}) <> ''`,
    ),
  ],
);

export const role = app.table('role', {
  code: text('code').primaryKey(),
  label: text('label').notNull(),
});

export const userRole = app.table(
  'user_role',
  {
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    roleCode: text('role_code')
      .notNull()
      .references(() => role.code),
  },
  (t) => [primaryKey({ columns: [t.memberId, t.roleCode] })],
);

// --- Authentication (§4.1) ------------------------------------------------

/**
 * R-SES-07: the server checked a cashier's code for the person who keeps the till. The id is the
 * proof the till then attaches to its tickets: a ticket is « code vérifié » only if the server
 * issued that proof (a till can claim anything, it cannot forge a row of this table).
 */
export const tillCashierProof = app.table(
  'till_cashier_proof',
  {
    id: id(),
    holderId: uuid('holder_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    cashierId: uuid('cashier_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    issuedAt: tz('issued_at').notNull().defaultNow(),
  },
  (t) => [index('till_cashier_proof_idx').on(t.holderId, t.cashierId, t.issuedAt)],
);

/** R-SES-07: wrong cashier codes, counted in the database (they survive a restart of the API). */
export const tillPinAttempt = app.table(
  'till_pin_attempt',
  {
    id: id(),
    cashierId: uuid('cashier_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    holderId: uuid('holder_id').references(() => member.id, { onDelete: 'set null' }),
    at: tz('at').notNull().defaultNow(),
  },
  (t) => [index('till_pin_attempt_idx').on(t.cashierId, t.at)],
);

/** Server-side sessions. `id` is the SHA-256 of the cookie token, never the token itself. */
export const session = app.table(
  'session',
  {
    id: text('id').primaryKey(),
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
    expiresAt: tz('expires_at').notNull(),
    lastSeenAt: tz('last_seen_at').notNull().defaultNow(),
    ip: text('ip'),
    userAgent: text('user_agent'),
    /** Admin impersonation: the member the administrator is acting as (audited). */
    actingAsId: uuid('acting_as_id').references(() => member.id, { onDelete: 'set null' }),
    /**
     * R-SES-07: someone else than the holder keeps the till with this session. Set, the session
     * reaches the till's routes only, until the holder types their password again.
     */
    tillCashierId: uuid('till_cashier_id').references(() => member.id, { onDelete: 'set null' }),
    loginLogId: uuid('login_log_id'),
  },
  (t) => [index('session_member_idx').on(t.memberId)],
);

/** R-AUTH-07, replaces `epidatas.logins`. Failed attempts are kept for R-AUTH-03. */
export const loginLog = app.table(
  'login_log',
  {
    id: id(),
    memberId: uuid('member_id').references(() => member.id, { onDelete: 'set null' }),
    username: text('username'),
    at: tz('at').notNull().defaultNow(),
    device: text('device'),
    ip: text('ip'),
    success: boolean('success').notNull(),
    logoutAt: tz('logout_at'),
    legacyLogid: integer('legacy_logid').unique(),
  },
  (t) => [
    index('login_log_username_at_idx').on(sql`lower(${t.username})`, t.at),
    index('login_log_member_at_idx').on(t.memberId, t.at),
  ],
);

/** R-AUTH-02. `id` is the SHA-256 of the token sent by e-mail. */
export const passwordResetToken = app.table('password_reset_token', {
  id: text('id').primaryKey(),
  memberId: uuid('member_id')
    .notNull()
    .references(() => member.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
  expiresAt: tz('expires_at').notNull(),
  usedAt: tz('used_at'),
});

// --- Cross-cutting (§6.2 "Transverse") ------------------------------------

export const setting = app.table('setting', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedBy: uuid('updated_by').references(() => member.id, { onDelete: 'set null' }),
  updatedAt: updatedAt(),
});

export const auditLog = app.table(
  'audit_log',
  {
    id: id(),
    at: tz('at').notNull().defaultNow(),
    actorId: uuid('actor_id').references(() => member.id, { onDelete: 'set null' }),
    /** Set while an administrator is impersonating this member: actorId stays the real person. */
    onBehalfOfId: uuid('on_behalf_of_id').references(() => member.id, { onDelete: 'set null' }),
    /**
     * R-SES-07: a till operation recorded in the name of its cashier (actorId) through the session
     * of someone else: the holder of that session.
     */
    viaSessionOfId: uuid('via_session_of_id').references(() => member.id, {
      onDelete: 'set null',
    }),
    action: text('action').notNull(),
    entity: text('entity').notNull(),
    entityId: text('entity_id'),
    before: jsonb('before'),
    after: jsonb('after'),
    ip: text('ip'),
    /** The database transaction: links the action to the rows it changed (data_change). */
    // Null for the entries written before migration 0024.
    xact: xid8('xact').default(sql`pg_current_xact_id()`),
    /** Set on an « annulation »: the action it undoes. */
    revertsId: uuid('reverts_id').references((): AnyPgColumn => auditLog.id),
  },
  (t) => [
    index('audit_log_at_idx').on(t.at),
    index('audit_log_entity_idx').on(t.entity, t.entityId),
    index('audit_log_actor_idx').on(t.actorId, t.at),
    index('audit_log_xact_idx').on(t.xact),
    index('audit_log_reverts_idx').on(t.revertsId),
  ],
);

/**
 * Every row inserted, changed or deleted in the schema, written by a database trigger (migration
 * 0024): complete even for changes made outside the application. Secrets are masked, binary
 * contents replaced by their size. Append-only, like audit_log.
 */
export const dataChange = app.table(
  'data_change',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    at: tz('at')
      .notNull()
      .default(sql`clock_timestamp()`),
    xact: xid8('xact')
      .notNull()
      .default(sql`pg_current_xact_id()`),
    tableName: text('table_name').notNull(),
    /** The primary key of the row, e.g. {"id": "…"}. */
    rowKey: jsonb('row_key').$type<Record<string, unknown>>(),
    /** I, U or D. */
    op: text('op').notNull(),
    /** Before: the whole row for D, only the changed columns for U. */
    old: jsonb('old').$type<Record<string, unknown>>(),
    /** After: the whole row for I, only the changed columns for U. */
    new: jsonb('new').$type<Record<string, unknown>>(),
    /** 'app', 'job:<name>'… ; null for a change made outside the application. */
    source: text('source'),
  },
  (t) => [
    index('data_change_xact_idx').on(t.xact),
    index('data_change_row_idx').on(t.tableName, t.rowKey),
    index('data_change_at_idx').on(t.at),
  ],
);

export const emailStatus = app.enum('email_status', ['PENDING', 'SENT', 'FAILED']);

export const emailOutbox = app.table(
  'email_outbox',
  {
    id: id(),
    to: text('to').notNull(),
    subject: text('subject').notNull(),
    html: text('html').notNull(),
    text: text('text'),
    attachments: jsonb('attachments'),
    /** Which mailbox sends it: the common one, or the one of the purchase orders (SIG-0017). */
    channel: text('channel').notNull().default('DEFAULT'),
    status: emailStatus('status').notNull().default('PENDING'),
    attempts: integer('attempts').notNull().default(0),
    lastError: text('last_error'),
    createdAt: createdAt(),
    sentAt: tz('sent_at'),
  },
  (t) => [
    index('email_outbox_pending_idx')
      .on(t.createdAt)
      .where(sql`${t.status} = 'PENDING'`),
  ],
);

// ===========================================================================
// Lot 1
// ===========================================================================

/** Money: numeric(12,2), returned as a decimal string. */
const money = (name: string) => numeric(name, { precision: 12, scale: 2 });
/** Purchase and unit prices keep 4 decimals (§6.3). */
const price4 = (name: string) => numeric(name, { precision: 12, scale: 4 });
const qty = (name: string) => numeric(name, { precision: 12, scale: 3 });
const bytea = customType<{ data: Buffer }>({ dataType: () => 'bytea' });

// --- Catalogue (§6.2) -----------------------------------------------------

export const productKind = app.enum('product_kind', PRODUCT_KINDS);
export const saleMode = app.enum('sale_mode', SALE_MODES);
export const unitEnum = app.enum('unit', UNITS);
export const saleCondition = app.enum('sale_condition', SALE_CONDITIONS);
export const productStatus = app.enum('product_status', PRODUCT_STATUSES);
export const priceSource = app.enum('price_source', PRICE_SOURCES);
export const stockMovementKind = app.enum('stock_movement_kind', STOCK_MOVEMENT_KINDS);

export const universe = app.table('universe', {
  id: id(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  sort: integer('sort').notNull().default(0),
});

/** The shelf ("rayon"). */
export const category = app.table(
  'category',
  {
    id: id(),
    universeId: uuid('universe_id')
      .notNull()
      .references(() => universe.id),
    code: text('code').notNull(),
    name: text('name').notNull(),
    sort: integer('sort').notNull().default(0),
    /** Q6: revenue account of the shelf; null means the default sales account. */
    salesAccountNumber: text('sales_account_number'),
    /** False keeps the whole shelf out of the online shop (products stay sold at the till). */
    shopVisible: boolean('shop_visible').notNull().default(true),
  },
  (t) => [uniqueIndex('category_universe_code_uq').on(t.universeId, t.code)],
);

/** Lot 1 keeps the supplier minimal; lot 2 completes it (§4.7). */
export const supplier = app.table('supplier', {
  id: id(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  contact: text('contact'),
  street: text('street'),
  postcode: text('postcode'),
  communeId: uuid('commune_id').references(() => commune.id),
  phone: text('phone'),
  email: text('email'),
  website: text('website'),
  priceListUrl: text('price_list_url'),
  active: boolean('active').notNull().default(true),
  publicNotes: text('public_notes'),
  privateNotes: text('private_notes'),
  referentMemberId: uuid('referent_member_id').references(() => member.id, {
    onDelete: 'set null',
  }),
  sendsPo: boolean('sends_po').notNull().default(false),
  /** Supplier account (401…). Becomes a foreign key to `account` in lot 3. */
  accountNumber: text('account_number'),
  minOrderAmount: money('min_order_amount'),
  /** Days between the invoice date and its due date (R-FAC-01). */
  paymentTermsDays: integer('payment_terms_days').notNull().default(30),
  /** Paid « à réception fin de mois »: due at the end of the month the invoice is entered. */
  payAtMonthEnd: boolean('pay_at_month_end').notNull().default(false),
  deliveryDay: text('delivery_day'),
  /** « Bio » claim (règlement UE 2018/848): the supplier's organic certificate. */
  organicCertNumber: text('organic_cert_number'),
  organicCertBody: text('organic_cert_body'),
  organicCertExpiry: date('organic_cert_expiry'),
  legacyFnrcode: text('legacy_fnrcode').unique(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Images and attachments (replaces `prodimg`). */
export const media = app.table('media', {
  id: id(),
  mime: text('mime').notNull(),
  bytes: bytea('bytes').notNull(),
  width: integer('width'),
  height: integer('height'),
  createdAt: createdAt(),
});

/** Till button tabs (replaces `imgtabs`, R-VTE-14). */
export const posTab = app.table('pos_tab', {
  id: id(),
  name: text('name').notNull(),
  sort: integer('sort').notNull().default(0),
  active: boolean('active').notNull().default(true),
  legacyTabid: integer('legacy_tabid').unique(),
  updatedAt: updatedAt(),
});

export const product = app.table(
  'product',
  {
    id: id(),
    code: text('code').notNull().unique(),
    name: text('name').notNull(),
    description: text('description'),
    kind: productKind('kind').notNull().default('GOODS'),
    saleMode: saleMode('sale_mode').notNull().default('UNIT'),
    unitQty: qty('unit_qty'),
    unit: unitEnum('unit'),
    saleCondition: saleCondition('sale_condition').notNull().default('ON_SITE'),
    categoryId: uuid('category_id').references(() => category.id),
    supplierId: uuid('supplier_id').references(() => supplier.id),
    supplierRef: text('supplier_ref'),
    qualities: text('qualities')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    vatRate: numeric('vat_rate', { precision: 5, scale: 2 }).notNull().default('0'),
    status: productStatus('status').notNull().default('ACTIVE'),
    purchasePriceExcl: price4('purchase_price_excl'),
    purchasePriceIncl: price4('purchase_price_incl'),
    /** Typed by hand like the two prices around it: never derived from them (spec R-PRD-04). */
    purchaseVatAmount: price4('purchase_vat_amount'),
    salePrice: money('sale_price').notNull().default('0'),
    minStock: qty('min_stock'),
    /** Cache of the sum of stock_movement.qty, updated in the same transaction (principle 6). */
    stockQty: qty('stock_qty').notNull().default('0'),
    /** R-STK-06: running weighted average unit cost excl. VAT (CMUP), 6 decimals; null until known. */
    avgCost: numeric('avg_cost', { precision: 14, scale: 6 }),
    /** False keeps this product out of the online shop (it stays sold at the till). */
    shopVisible: boolean('shop_visible').notNull().default(true),
    labelPending: boolean('label_pending').notNull().default(false),
    posTabId: uuid('pos_tab_id').references(() => posTab.id, { onDelete: 'set null' }),
    posSort: integer('pos_sort').notNull().default(0),
    posLabel: text('pos_label'),
    /** Food: allergens, ingredients and origin must be filled in (règlement UE 1169/2011). */
    isFood: boolean('is_food').notNull().default(false),
    /**
     * The supplier prints a lot number and a best-before date on the pack. False (bread, bakery,
     * loose goods): the receipt needs neither, a lot is created from the date and the supplier
     * (SIG-0015, SIG-0025).
     */
    lotPrinted: boolean('lot_printed').notNull().default(true),
    ingredients: text('ingredients'),
    /** null: not decided yet; NONE: « aucun allergène déclaré » chosen explicitly; LISTED: see `allergens`. */
    allergensDecision: text('allergens_decision'),
    allergens: text('allergens')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    /** « Peut contenir des traces de »: same codes as `allergens`. */
    allergenTraces: text('allergen_traces')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    origin: text('origin'),
    /** Family for which the origin is mandatory (fruit and vegetables, honey, meat…). */
    originFamily: text('origin_family'),
    /** Why the product can be called « local » (producer, place, distance). */
    localJustification: text('local_justification'),
    imageId: uuid('image_id').references(() => media.id, { onDelete: 'set null' }),
    createdOn: date('created_on'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('product_name_idx').on(t.name),
    index('product_updated_idx').on(t.updatedAt),
    check('product_sale_price_positive', sql`${t.salePrice} >= 0`),
  ],
);

export const productBarcode = app.table(
  'product_barcode',
  {
    ean: text('ean').primaryKey(),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id, { onDelete: 'cascade' }),
  },
  (t) => [index('product_barcode_product_idx').on(t.productId)],
);

export const priceHistory = app.table(
  'price_history',
  {
    id: id(),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id, { onDelete: 'cascade' }),
    at: tz('at').notNull().defaultNow(),
    purchasePriceExcl: price4('purchase_price_excl'),
    purchasePriceIncl: price4('purchase_price_incl'),
    salePrice: money('sale_price').notNull(),
    source: priceSource('source').notNull(),
    by: uuid('by').references(() => member.id, { onDelete: 'set null' }),
  },
  (t) => [index('price_history_product_idx').on(t.productId, t.at)],
);

/** Stock ledger: the stock of a product is the sum of its movements (principle 6). */
export const stockMovement = app.table(
  'stock_movement',
  {
    id: id(),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id),
    at: tz('at').notNull().defaultNow(),
    qty: qty('qty').notNull(),
    kind: stockMovementKind('kind').notNull(),
    unitCost: price4('unit_cost'),
    /** R-STK-06: the product's average cost after this movement (CMUP), the base of the valuation at a date. */
    avgCostAfter: numeric('avg_cost_after', { precision: 14, scale: 6 }),
    sourceType: text('source_type'),
    sourceId: text('source_id'),
    comment: text('comment'),
    by: uuid('by').references(() => member.id, { onDelete: 'set null' }),
  },
  (t) => [
    index('stock_movement_product_at_idx').on(t.productId, t.at),
    index('stock_movement_source_idx').on(t.sourceType, t.sourceId),
  ],
);

// --- Memberships, payments and cagnotte (§4.3) --------------------------------

export const paymentMethod = app.enum('payment_method', PAYMENT_METHODS);
export const memberPaymentPurpose = app.enum('member_payment_purpose', MEMBER_PAYMENT_PURPOSES);
export const walletEntryKind = app.enum('wallet_entry_kind', WALLET_ENTRY_KINDS);

/** R-ADH-01: configurable membership types. A duration of 0 months is the same day only. */
export const membershipType = app.table('membership_type', {
  id: id(),
  code: text('code').notNull().unique(),
  label: text('label').notNull(),
  price: money('price').notNull(),
  durationMonths: integer('duration_months').notNull(),
  /** Service product sold at the till for this membership (R-ADH-05). */
  productId: uuid('product_id')
    .unique()
    .references(() => product.id),
  active: boolean('active').notNull().default(true),
  sort: integer('sort').notNull().default(0),
  updatedAt: updatedAt(),
});

/** Replaces `adhpayements` for payments made outside a sale (§6.2). */
export const memberPayment = app.table(
  'member_payment',
  {
    id: id(),
    householdId: uuid('household_id')
      .notNull()
      .references(() => household.id),
    date: date('date').notNull(),
    amount: money('amount').notNull(),
    purpose: memberPaymentPurpose('purpose').notNull(),
    /** Null only for migrated payments whose mode is unknown. */
    method: paymentMethod('method'),
    cashSessionId: uuid('cash_session_id').references((): AnyPgColumn => cashSession.id),
    saleId: uuid('sale_id').references((): AnyPgColumn => sale.id),
    /** Transfer received on the bank account (R-CPT-09). */
    bankLineId: uuid('bank_line_id').references((): AnyPgColumn => bankLine.id, {
      onDelete: 'set null',
    }),
    comment: text('comment'),
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    legacyPayid: integer('legacy_payid').unique(),
  },
  (t) => [
    index('member_payment_household_idx').on(t.householdId, t.date),
    index('member_payment_session_idx').on(t.cashSessionId),
    check('member_payment_not_wallet', sql`${t.method} is distinct from 'WALLET'`),
  ],
);

export const membership = app.table(
  'membership',
  {
    id: id(),
    householdId: uuid('household_id')
      .notNull()
      .references(() => household.id),
    typeId: uuid('type_id')
      .notNull()
      .references(() => membershipType.id),
    startDate: date('start_date').notNull(),
    endDate: date('end_date').notNull(),
    amount: money('amount').notNull(),
    saleId: uuid('sale_id').references((): AnyPgColumn => sale.id),
    paymentId: uuid('payment_id').references(() => memberPayment.id),
    cancelledAt: tz('cancelled_at'),
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    legacyAdhid: integer('legacy_adhid').unique(),
  },
  (t) => [
    index('membership_household_idx').on(t.householdId, t.endDate),
    check('membership_dates', sql`${t.endDate} >= ${t.startDate}`),
  ],
);

/** R-CAG-01: the cagnotte is a ledger per household; the balance is the sum (R-CAG-03). */
export const walletEntry = app.table(
  'wallet_entry',
  {
    id: id(),
    householdId: uuid('household_id')
      .notNull()
      .references(() => household.id),
    at: tz('at').notNull().defaultNow(),
    amount: money('amount').notNull(),
    kind: walletEntryKind('kind').notNull(),
    paymentMethod: paymentMethod('payment_method'),
    saleId: uuid('sale_id').references((): AnyPgColumn => sale.id),
    paymentId: uuid('payment_id').references(() => memberPayment.id),
    /**
     * R-CAG-08: the top-up this entry cancels. A ledger line is never deleted (history_guard): a
     * top-up entered by mistake is cancelled by an entry of the opposite amount, once.
     */
    cancelsEntryId: uuid('cancels_entry_id').references((): AnyPgColumn => walletEntry.id),
    comment: text('comment'),
    /** R-CAG-04: overdraft beyond the limit, forced by this ADHERENTS user. */
    forcedBy: uuid('forced_by').references(() => member.id, { onDelete: 'set null' }),
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    legacyPayid: integer('legacy_payid').unique(),
  },
  (t) => [
    index('wallet_entry_household_idx').on(t.householdId, t.at),
    index('wallet_entry_created_idx').on(t.createdAt),
    uniqueIndex('wallet_entry_one_cancellation')
      .on(t.cancelsEntryId)
      .where(sql`${t.cancelsEntryId} is not null`),
    check('wallet_entry_amount_not_zero', sql`${t.amount} <> 0`),
    check(
      'wallet_entry_sign',
      sql`(${t.kind} in ('TOPUP', 'REFUND') and ${t.amount} > 0) or (${t.kind} = 'PURCHASE' and ${t.amount} < 0) or ${t.kind} = 'CORRECTION'`,
    ),
  ],
);

// --- Till: devices, sessions, sales (§4.4, §4.5, §8.3) -------------------------

export const cashSessionStatus = app.enum('cash_session_status', ['OPEN', 'CLOSED']);
/** R-TVA-07: the VAT regime of the association (see packages/shared/src/vat.ts). */
export const vatRegime = app.enum('vat_regime', ['LIABLE', 'FRANCHISE', 'EXEMPT']);

export const saleStatus = app.enum('sale_status', ['COMPLETED', 'CANCELLED']);

export const posDevice = app.table('pos_device', {
  id: id(),
  name: text('name').notNull().unique(),
  active: boolean('active').notNull().default(true),
  lastSyncAt: tz('last_sync_at'),
  /**
   * Audit KV2, C02/C04: what the till said at its last contact (a refresh of its data or a push):
   * when, and how many operations it still holds. A till that stopped answering while it held
   * operations may still be selling: validating an inventory without it asks for a confirmation.
   */
  lastContactAt: tz('last_contact_at'),
  pendingOps: integer('pending_ops').notNull().default(0),
  /**
   * Review of November 2026, F5: the last operation number the till says it created (announced at
   * each contact) and the highest the server has received. A gap means operations are on their way,
   * whatever count the till claims to hold.
   */
  announcedSeq: integer('announced_seq').notNull().default(0),
  receivedSeq: integer('received_seq').notNull().default(0),
  createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
  createdAt: createdAt(),
});

export const cashSession = app.table(
  'cash_session',
  {
    /** Generated on the device, so a session can be opened offline. */
    id: uuid('id').primaryKey(),
    deviceId: uuid('device_id')
      .notNull()
      .references(() => posDevice.id),
    openedBy: uuid('opened_by').references(() => member.id),
    openedAt: tz('opened_at').notNull(),
    openingFloat: money('opening_float').notNull(),
    closedBy: uuid('closed_by').references(() => member.id),
    closedAt: tz('closed_at'),
    status: cashSessionStatus('status').notNull().default('OPEN'),
    /** R-CPT-08: the draft VTE entry generated at closing. */
    entryId: uuid('entry_id').references((): AnyPgColumn => entry.id, { onDelete: 'set null' }),
    /** Legacy day reconstructed by the migration (§9.1). */
    legacyDate: date('legacy_date').unique(),
  },
  (t) => [
    // R-SES-05: one drawer, one closing: a single session is open at a time, for the whole shop.
    uniqueIndex('cash_session_one_open')
      .on(sql`(true)`)
      .where(sql`${t.status} = 'OPEN'`),
    index('cash_session_opened_idx').on(t.openedAt),
    // The float is declared by the till: the database refuses a negative one, whatever sent it.
    check('cash_session_opening_float_not_negative', sql`${t.openingFloat} >= 0`),
  ],
);

/**
 * R-SES-05: a till that opened its own session (offline) while another was open is attached to the
 * open one when its operation arrives: the sales it made under its own session id are found here.
 */
export const cashSessionAlias = app.table('cash_session_alias', {
  aliasId: uuid('alias_id').primaryKey(),
  sessionId: uuid('session_id')
    .notNull()
    .references(() => cashSession.id),
  createdAt: createdAt(),
});

/** R-SES-02: the closing count. Amounts are fixed at closing time. */
export const cashCount = app.table('cash_count', {
  sessionId: uuid('session_id')
    .primaryKey()
    .references(() => cashSession.id),
  /** Face value in cents → number of coins or notes. */
  denominations: jsonb('denominations').notNull(),
  countedCash: money('counted_cash').notNull(),
  expectedCash: money('expected_cash').notNull(),
  difference: money('difference').notNull(),
  bankDeposit: money('bank_deposit').notNull(),
  nextFloat: money('next_float').notNull(),
  chequesCount: integer('cheques_count').notNull().default(0),
  chequesTotal: money('cheques_total').notNull().default('0'),
  cardTotalDeclared: money('card_total_declared').notNull().default('0'),
  /** Totals by method and category at closing time, for the report. */
  summary: jsonb('summary').notNull(),
  comment: text('comment'),
});

export const sale = app.table(
  'sale',
  {
    /** Generated by the device: the idempotency key of the sale (§8.3). */
    id: uuid('id').primaryKey(),
    number: text('number').notNull().unique(),
    provisionalNumber: text('provisional_number'),
    deviceSeq: integer('device_seq'),
    deviceId: uuid('device_id').references(() => posDevice.id),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => cashSession.id),
    cashierId: uuid('cashier_id').references(() => member.id),
    memberId: uuid('member_id').references(() => member.id),
    householdId: uuid('household_id').references(() => household.id),
    soldAt: tz('sold_at').notNull(),
    total: money('total').notNull(),
    discountTotal: money('discount_total').notNull().default('0'),
    /** The VAT regime in force on the day of the ticket, kept as it was (R-TVA-07). */
    vatRegime: vatRegime('vat_regime').notNull().default('LIABLE'),
    status: saleStatus('status').notNull().default('COMPLETED'),
    cancelsSaleId: uuid('cancels_sale_id').references((): AnyPgColumn => sale.id),
    hasServices: boolean('has_services').notNull().default(false),
    emailSentAt: tz('email_sent_at'),
    /** R-SYNC-04 warnings recorded when the sale was accepted. */
    warnings: jsonb('warnings'),
    /** A manager looked at the warnings of this ticket (it no longer shows in « À surveiller »). */
    warningsReviewedAt: tz('warnings_reviewed_at'),
    createdAt: createdAt(),
    legacyRef: text('legacy_ref').unique(),
    /**
     * ADR 0016. The till's seal: rank in the register's gapless counter of documents, its own hash,
     * the hash it follows, and what the server found when it recomputed it (OK, ABSENT, INVALID,
     * GAP, BROKEN_LINK, DUPLICATE).
     */
    registerSeq: integer('register_seq'),
    tillHash: text('till_hash'),
    tillPrevHash: text('till_prev_hash'),
    tillSealStatus: text('till_seal_status'),
    /** The day whose closing counts this document: the day sold, or the first open day if later. */
    accountingDay: date('accounting_day')
      .notNull()
      .default(sql`'1970-01-01'`),
    /** A credit note: the ticket it gives back part of, why, and how the money went back. */
    returnsSaleId: uuid('returns_sale_id').references((): AnyPgColumn => sale.id),
    returnReason: text('return_reason'),
    refundMethod: paymentMethod('refund_method'),
  },
  (t) => [
    index('sale_session_idx').on(t.sessionId),
    index('sale_accounting_day_idx').on(t.accountingDay),
    index('sale_device_register_idx').on(t.deviceId, t.registerSeq),
    index('sale_returns_idx')
      .on(t.returnsSaleId)
      .where(sql`${t.returnsSaleId} is not null`),
    index('sale_household_idx').on(t.householdId, t.soldAt),
    index('sale_member_idx').on(t.memberId, t.soldAt),
    index('sale_sold_at_idx').on(t.soldAt),
    uniqueIndex('sale_one_cancellation')
      .on(t.cancelsSaleId)
      .where(sql`${t.cancelsSaleId} is not null`),
  ],
);

export const saleLine = app.table(
  'sale_line',
  {
    id: id(),
    saleId: uuid('sale_id')
      .notNull()
      .references(() => sale.id, { onDelete: 'cascade' }),
    lineNo: integer('line_no').notNull(),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id),
    label: text('label').notNull(),
    qty: qty('qty').notNull(),
    unitPrice: price4('unit_price').notNull(),
    catalogPrice: price4('catalog_price'),
    discount: money('discount').notNull().default('0'),
    lineTotal: money('line_total').notNull(),
    vatRate: numeric('vat_rate', { precision: 5, scale: 2 }).notNull().default('0'),
    /** ADR 0016: the line of the original ticket this credit-note line gives back. */
    returnsLineId: uuid('returns_line_id').references((): AnyPgColumn => saleLine.id),
  },
  (t) => [index('sale_line_sale_idx').on(t.saleId), index('sale_line_product_idx').on(t.productId)],
);

export const salePayment = app.table(
  'sale_payment',
  {
    id: id(),
    saleId: uuid('sale_id')
      .notNull()
      .references(() => sale.id, { onDelete: 'cascade' }),
    method: paymentMethod('method').notNull(),
    amount: money('amount').notNull(),
    tendered: money('tendered'),
    change: money('change'),
    /** R-CAG-05: change paid into the household's cagnotte instead of given back. */
    changeToWallet: boolean('change_to_wallet').notNull().default(false),
  },
  (t) => [
    index('sale_payment_sale_idx').on(t.saleId),
    // Audit KV2, C01: the change comes only from cash actually given, and never exceeds it. The
    // application checks it; the database refuses it too, so a bug cannot credit money from nothing.
    check('sale_payment_change_not_negative', sql`${t.change} is null or ${t.change} >= 0`),
    check(
      'sale_payment_change_within_cash',
      sql`${t.change} is null or ${t.tendered} is null or ${t.change} <= ${t.tendered} - ${t.amount}`,
    ),
    check(
      'sale_payment_change_to_wallet_is_cash',
      sql`not ${t.changeToWallet} or ${t.method} = 'CASH'`,
    ),
  ],
);

/**
 * ADR 0016: the chained, signed journal of the till's events (tickets, cancellations, credit
 * notes, sessions, reprints, closings). Gapless `seq`; each hash covers the previous one; the
 * signature (HMAC with a key the database does not hold) stops a rewrite of the whole chain.
 */
export const fiscalJournal = app.table(
  'fiscal_journal',
  {
    id: id(),
    seq: integer('seq').notNull().unique(),
    at: tz('at').notNull(),
    kind: text('kind').notNull(),
    /** What the entry is about: a ticket, a session, a closing… */
    refType: text('ref_type').notNull(),
    refId: uuid('ref_id').notNull(),
    /** The canonical fields frozen when the event happened (recomputable from the rows). */
    data: jsonb('data').notNull(),
    prevHash: text('prev_hash').notNull(),
    hash: text('hash').notNull(),
    signature: text('signature'),
  },
  (t) => [index('fiscal_journal_ref_idx').on(t.refType, t.refId)],
);

/** ADR 0016: day, month and year closings (« Z »), sealed, with the perpetual grand total. */
export const periodClosing = app.table(
  'period_closing',
  {
    id: id(),
    kind: text('kind').notNull(),
    periodStart: date('period_start').notNull(),
    periodEnd: date('period_end').notNull(),
    closedAt: tz('closed_at').notNull().defaultNow(),
    closedBy: uuid('closed_by').references(() => member.id),
    tickets: integer('tickets').notNull(),
    cancellations: integer('cancellations').notNull(),
    returns: integer('returns').notNull(),
    salesTotal: money('sales_total').notNull(),
    refundsTotal: money('refunds_total').notNull(),
    netTotal: money('net_total').notNull(),
    /** Perpetual grand total at the end of the period: it never decreases. */
    grandTotal: numeric('grand_total', { precision: 14, scale: 2 }).notNull(),
    /** byVat, byMethod, first and last numbers. */
    totals: jsonb('totals').notNull(),
    journalSeq: integer('journal_seq').notNull(),
  },
  (t) => [
    uniqueIndex('period_closing_one').on(t.kind, t.periodStart),
    check('period_closing_kind', sql`${t.kind} in ('DAY', 'MONTH', 'YEAR')`),
  ],
);

/** ADR 0016: every « DUPLICATA » printed, whoever printed it, wherever it was offline. */
export const ticketReprint = app.table(
  'ticket_reprint',
  {
    id: uuid('id').primaryKey(),
    saleId: uuid('sale_id')
      .notNull()
      .references(() => sale.id),
    /** Rank of the copy for this ticket (1 = the first duplicata). */
    copyNo: integer('copy_no').notNull(),
    at: tz('at').notNull(),
    cashierId: uuid('cashier_id').references(() => member.id),
    deviceId: uuid('device_id').references(() => posDevice.id),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('ticket_reprint_copy').on(t.saleId, t.copyNo)],
);

/** §8.3 idempotency: one row per operation pushed by a device; replays return `result`. */
export const syncReceipt = app.table('sync_receipt', {
  clientId: uuid('client_id').primaryKey(),
  deviceId: uuid('device_id')
    .notNull()
    .references(() => posDevice.id),
  kind: text('kind').notNull(),
  receivedAt: tz('received_at').notNull().defaultNow(),
  result: jsonb('result').notNull(),
});

/** Gapless counters for readable numbers (tickets per year, §5.2 and §5.7). */
export const numberCounter = app.table('number_counter', {
  key: text('key').primaryKey(),
  value: integer('value').notNull(),
});

/** R-CAG-03 balance per household; created by migration 0002. */
export const householdBalance = app
  .view('household_balance', {
    householdId: uuid('household_id').notNull(),
    balance: money('balance').notNull(),
    lastEntryAt: tz('last_entry_at'),
  })
  .existing();

/** R-ADH-04: one reminder per membership, so the daily job never sends it twice. */
export const membershipReminder = app.table('membership_reminder', {
  membershipId: uuid('membership_id')
    .primaryKey()
    .references(() => membership.id, { onDelete: 'cascade' }),
  sentAt: tz('sent_at').notNull().defaultNow(),
  to: text('to'),
});

// ===========================================================================
// Lot 2: supplies, receipts, invoices, inventory
// ===========================================================================

export const supplierPaymentMethod = app.enum('supplier_payment_method', [
  'CASH',
  'CHEQUE',
  'CARD',
  'TRANSFER',
  'DIRECT_DEBIT',
]);
export const purchaseOrderStatus = app.enum('purchase_order_status', [
  'DRAFT',
  'SENT',
  'PARTIAL',
  'RECEIVED',
  'CLOSED',
  'CANCELLED',
]);
/**
 * R-TVA-07: history of the VAT regime. A change takes effect on a date; past operations keep the
 * regime they were recorded with (`sale.vat_regime`, `supplier_invoice.vat_regime`). No row means
 * LIABLE (the migration inserts the first one).
 */
export const vatRegimeChange = app.table('vat_regime_change', {
  id: id(),
  effectiveFrom: date('effective_from').notNull().unique(),
  regime: vatRegime('regime').notNull(),
  createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
  createdAt: createdAt(),
});

export const supplierInvoiceStatus = app.enum('supplier_invoice_status', [
  'TO_PAY',
  'PAID',
  'CANCELLED',
]);
export const inventoryStatus = app.enum('inventory_status', ['OPEN', 'VALIDATED', 'CANCELLED']);

/** R-CMD-*: supplier purchase order; totals are recomputed from the lines. */
export const purchaseOrder = app.table(
  'purchase_order',
  {
    id: id(),
    number: text('number').notNull().unique(),
    supplierId: uuid('supplier_id')
      .notNull()
      .references(() => supplier.id),
    date: date('date').notNull(),
    status: purchaseOrderStatus('status').notNull().default('DRAFT'),
    comment: text('comment'),
    totalExcl: money('total_excl').notNull().default('0'),
    totalVat: money('total_vat').notNull().default('0'),
    totalIncl: money('total_incl').notNull().default('0'),
    sentAt: tz('sent_at'),
    sentTo: text('sent_to'),
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    legacyFnrcomid: integer('legacy_fnrcomid').unique(),
  },
  (t) => [
    index('purchase_order_supplier_idx').on(t.supplierId, t.date),
    index('purchase_order_status_idx').on(t.status),
  ],
);

export const purchaseOrderLine = app.table(
  'purchase_order_line',
  {
    id: id(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => purchaseOrder.id, { onDelete: 'cascade' }),
    lineNo: integer('line_no').notNull(),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id),
    qtyOrdered: qty('qty_ordered').notNull(),
    unitPriceExcl: price4('unit_price_excl').notNull(),
    vatRate: numeric('vat_rate', { precision: 5, scale: 2 }).notNull(),
    /** Sum of the received quantities (R-CMD-06). */
    qtyReceived: qty('qty_received').notNull().default('0'),
  },
  (t) => [
    index('purchase_order_line_order_idx').on(t.orderId),
    check('purchase_order_line_qty_positive', sql`${t.qtyOrdered} > 0`),
  ],
);

/** R-CMD-05: a receipt, with or without an order; its lines create PURCHASE_IN movements. */
export const goodsReceipt = app.table(
  'goods_receipt',
  {
    id: id(),
    number: text('number').notNull().unique(),
    orderId: uuid('order_id').references(() => purchaseOrder.id),
    supplierId: uuid('supplier_id')
      .notNull()
      .references(() => supplier.id),
    date: date('date').notNull(),
    receivedBy: uuid('received_by').references(() => member.id, { onDelete: 'set null' }),
    comment: text('comment'),
    createdAt: createdAt(),
    legacyFnrcomid: integer('legacy_fnrcomid').unique(),
  },
  (t) => [
    index('goods_receipt_supplier_idx').on(t.supplierId, t.date),
    index('goods_receipt_order_idx').on(t.orderId),
  ],
);

export const goodsReceiptLine = app.table(
  'goods_receipt_line',
  {
    id: id(),
    receiptId: uuid('receipt_id')
      .notNull()
      .references(() => goodsReceipt.id, { onDelete: 'cascade' }),
    lineNo: integer('line_no').notNull(),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id),
    qty: qty('qty').notNull(),
    unitPriceExcl: price4('unit_price_excl').notNull(),
    /**
     * TTC of the line, in euros, as recorded at reception (SIG-0026): what a shop receipt says, kept
     * to the cent. Null on the lines received before: their TTC is computed from the unit price.
     */
    lineIncl: numeric('line_incl', { precision: 12, scale: 2 }),
    vatRate: numeric('vat_rate', { precision: 5, scale: 2 }).notNull(),
    orderLineId: uuid('order_line_id').references(() => purchaseOrderLine.id, {
      onDelete: 'set null',
    }),
  },
  (t) => [
    index('goods_receipt_line_receipt_idx').on(t.receiptId),
    check('goods_receipt_line_qty_positive', sql`${t.qty} > 0`),
  ],
);

/** R-FAC-01: supplier invoice. The accounting entries (R-FAC-03/04) come with lot 3. */
export const supplierInvoice = app.table(
  'supplier_invoice',
  {
    id: id(),
    supplierId: uuid('supplier_id')
      .notNull()
      .references(() => supplier.id),
    pieceRef: text('piece_ref').notNull(),
    date: date('date').notNull(),
    dueDate: date('due_date').notNull(),
    totalExcl: money('total_excl').notNull(),
    totalVat: money('total_vat').notNull().default('0'),
    totalIncl: money('total_incl').notNull(),
    /** The VAT regime in force on the date of the invoice, kept as it was (R-TVA-07). */
    vatRegime: vatRegime('vat_regime').notNull().default('LIABLE'),
    status: supplierInvoiceStatus('status').notNull().default('TO_PAY'),
    paymentMethod: supplierPaymentMethod('payment_method'),
    paidAt: date('paid_at'),
    documentMediaId: uuid('document_media_id').references(() => media.id, { onDelete: 'set null' }),
    /** R-FAC-05: the J−3 alert is sent once. */
    dueReminderSentAt: tz('due_reminder_sent_at'),
    /** R-FAC-03/04: the purchase entry and the payment entry. */
    entryId: uuid('entry_id').references((): AnyPgColumn => entry.id, { onDelete: 'set null' }),
    paymentEntryId: uuid('payment_entry_id').references((): AnyPgColumn => entry.id, {
      onDelete: 'set null',
    }),
    /** Overrides the default purchase account (R-FAC-03). */
    expenseAccountNumber: text('expense_account_number'),
    comment: text('comment'),
    /** Lot D: an invoice entered by mistake is cancelled (never deleted): reason, date, counter entry. */
    cancelledAt: tz('cancelled_at'),
    cancelledBy: uuid('cancelled_by').references(() => member.id, { onDelete: 'set null' }),
    cancelReason: text('cancel_reason'),
    cancelEntryId: uuid('cancel_entry_id').references((): AnyPgColumn => entry.id, {
      onDelete: 'set null',
    }),
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    legacyFactid: integer('legacy_factid').unique(),
  },
  (t) => [
    // A cancelled invoice frees its piece number so that it can be entered again.
    uniqueIndex('supplier_invoice_piece_uq')
      .on(t.supplierId, t.pieceRef)
      .where(sql`${t.cancelledAt} is null`),
    index('supplier_invoice_due_idx').on(t.status, t.dueDate),
    check('supplier_invoice_due_after_date', sql`${t.dueDate} >= ${t.date}`),
  ],
);

/**
 * R-TVA-03: the breakdown of a supplier invoice by VAT rate. The totals of the invoice are the
 * sums of its lines (derived by the server). Legacy invoices carry one line with their totals, at
 * the standard rate nearest to VAT / HT ; amounts are checked by the API only (a legacy credit note
 * may be negative).
 */
export const supplierInvoiceVatLine = app.table(
  'supplier_invoice_vat_line',
  {
    id: id(),
    invoiceId: uuid('invoice_id')
      .notNull()
      .references(() => supplierInvoice.id, { onDelete: 'cascade' }),
    rate: numeric('rate', { precision: 5, scale: 2 }).notNull(),
    excl: money('excl').notNull(),
    vat: money('vat').notNull(),
  },
  (t) => [uniqueIndex('supplier_invoice_vat_line_rate_uq').on(t.invoiceId, t.rate)],
);

/** R-FAC-02: an invoice covers one or several receipts. */
export const invoiceReceipt = app.table(
  'invoice_receipt',
  {
    invoiceId: uuid('invoice_id')
      .notNull()
      .references(() => supplierInvoice.id, { onDelete: 'cascade' }),
    receiptId: uuid('receipt_id')
      .notNull()
      .references(() => goodsReceipt.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.invoiceId, t.receiptId] })],
);

export const creditNoteStatus = app.enum('supplier_credit_note_status', ['ACTIVE', 'CANCELLED']);

/** Lot D: supplier credit note (avoir), standalone or linked to the invoice it corrects. */
export const supplierCreditNote = app.table(
  'supplier_credit_note',
  {
    id: id(),
    supplierId: uuid('supplier_id')
      .notNull()
      .references(() => supplier.id),
    invoiceId: uuid('invoice_id').references(() => supplierInvoice.id),
    pieceRef: text('piece_ref').notNull(),
    date: date('date').notNull(),
    totalExcl: money('total_excl').notNull(),
    totalVat: money('total_vat').notNull().default('0'),
    totalIncl: money('total_incl').notNull(),
    status: creditNoteStatus('status').notNull().default('ACTIVE'),
    expenseAccountNumber: text('expense_account_number'),
    entryId: uuid('entry_id').references((): AnyPgColumn => entry.id, { onDelete: 'set null' }),
    cancelledAt: tz('cancelled_at'),
    cancelReason: text('cancel_reason'),
    cancelEntryId: uuid('cancel_entry_id').references((): AnyPgColumn => entry.id, {
      onDelete: 'set null',
    }),
    comment: text('comment'),
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('supplier_credit_note_piece_uq')
      .on(t.supplierId, t.pieceRef)
      .where(sql`${t.cancelledAt} is null`),
    index('supplier_credit_note_supplier_idx').on(t.supplierId, t.date),
    check('supplier_credit_note_positive', sql`${t.totalIncl} > 0`),
  ],
);

/** Lot D: an amount of a credit note offset against an invoice to pay (lettered at payment). */
export const supplierCreditAllocation = app.table(
  'supplier_credit_allocation',
  {
    id: id(),
    creditNoteId: uuid('credit_note_id')
      .notNull()
      .references(() => supplierCreditNote.id),
    invoiceId: uuid('invoice_id')
      .notNull()
      .references(() => supplierInvoice.id),
    amount: money('amount').notNull(),
    date: date('date').notNull(),
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [
    index('supplier_credit_allocation_invoice_idx').on(t.invoiceId),
    index('supplier_credit_allocation_note_idx').on(t.creditNoteId),
    check('supplier_credit_allocation_positive', sql`${t.amount} > 0`),
  ],
);

/** R-STK-04: inventory session, total or partial; the theoretical stock is frozen at opening. */
export const inventorySession = app.table('inventory_session', {
  id: id(),
  label: text('label').notNull(),
  /** { supplierId?, categoryId?, productIds? } — empty means the whole catalogue. */
  scope: jsonb('scope').notNull(),
  status: inventoryStatus('status').notNull().default('OPEN'),
  openedAt: tz('opened_at').notNull().defaultNow(),
  openedBy: uuid('opened_by').references(() => member.id, { onDelete: 'set null' }),
  validatedAt: tz('validated_at'),
  validatedBy: uuid('validated_by').references(() => member.id, { onDelete: 'set null' }),
  zeroUncounted: boolean('zero_uncounted').notNull().default(false),
  /** R-EVO-30: the till refuses new sales while this session is open. */
  freezeSales: boolean('freeze_sales').notNull().default(false),
  legacyDate: date('legacy_date').unique(),
});

export const inventoryLine = app.table(
  'inventory_line',
  {
    sessionId: uuid('session_id')
      .notNull()
      .references(() => inventorySession.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id),
    theoreticalQty: qty('theoretical_qty').notNull(),
    /** Null until counted; counts add up (R-STK-04 "saisie cumulative"). */
    countedQty: qty('counted_qty'),
    countedAt: tz('counted_at'),
    countedBy: uuid('counted_by').references(() => member.id, { onDelete: 'set null' }),
    unitCostExcl: price4('unit_cost_excl'),
    unitCostIncl: price4('unit_cost_incl'),
    /** Movement applied at validation (counted − theoretical, corrected by sales meanwhile). */
    adjustment: qty('adjustment'),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.productId] })],
);

// ===========================================================================
// Lot 3: accounting
// ===========================================================================

export const fiscalYearStatus = app.enum('fiscal_year_status', ['OPEN', 'CLOSED']);
export const entryStatus = app.enum('entry_status', ['DRAFT', 'VALIDATED']);
export const normalSide = app.enum('normal_side', ['D', 'C', 'M']);
/** Payment mode of an entry (legacy MVTRGLT 0–5). */
export const entryMode = app.enum('entry_mode', [
  'CASH',
  'CHEQUE',
  'CARD',
  'TRANSFER',
  'DIRECT_DEBIT',
  'OTHER',
]);
export const bankRuleMatch = app.enum('bank_rule_match', ['CONTAINS', 'STARTS', 'REGEX']);
export const bankRuleDirection = app.enum('bank_rule_direction', ['IN', 'OUT', 'ANY']);
export const bankLineStatus = app.enum('bank_line_status', ['NEW', 'MATCHED']);
export const statementStatus = app.enum('statement_status', ['OPEN', 'CLOSED']);
export const depositKind = app.enum('deposit_kind', ['CASH', 'CHEQUES']);

/** R-CPT-03: fiscal years are objects; overlapping dates are refused by an exclusion constraint. */
export const fiscalYear = app.table(
  'fiscal_year',
  {
    id: id(),
    label: text('label').notNull(),
    startDate: date('start_date').notNull(),
    endDate: date('end_date').notNull(),
    status: fiscalYearStatus('status').notNull().default('OPEN'),
    closedAt: tz('closed_at'),
    closedBy: uuid('closed_by').references(() => member.id, { onDelete: 'set null' }),
    /** Lot D: once the general assembly has approved the accounts the year can never be reopened. */
    approvedOn: date('approved_on'),
    approvedAt: tz('approved_at'),
    approvedBy: uuid('approved_by').references(() => member.id, { onDelete: 'set null' }),
    approvalReference: text('approval_reference'),
    createdAt: createdAt(),
  },
  (t) => [check('fiscal_year_dates', sql`${t.endDate} >= ${t.startDate}`)],
);

export const account = app.table(
  'account',
  {
    id: id(),
    number: text('number').notNull().unique(),
    label: text('label').notNull(),
    normalSide: normalSide('normal_side').notNull().default('D'),
    active: boolean('active').notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [check('account_number_six_digits', sql`${t.number} ~ '^[0-9]{6}$'`)],
);

export const journal = app.table('journal', {
  id: id(),
  code: text('code').notNull().unique(),
  label: text('label').notNull(),
  sort: integer('sort').notNull().default(0),
  active: boolean('active').notNull().default(true),
});

/** R-CPT-04/05: an entry is a draft until validated; the number is given at validation. */
export const entry = app.table(
  'entry',
  {
    id: id(),
    journalId: uuid('journal_id')
      .notNull()
      .references(() => journal.id),
    fiscalYearId: uuid('fiscal_year_id')
      .notNull()
      .references(() => fiscalYear.id),
    /** Per journal and fiscal year; null while a draft. */
    number: integer('number'),
    date: date('date').notNull(),
    pieceRef: text('piece_ref'),
    label: text('label').notNull(),
    mode: entryMode('mode'),
    status: entryStatus('status').notNull().default('DRAFT'),
    /** Origin of an automatic entry (session, invoice, invoice_payment, bank_line, deposit, closing_*). */
    sourceType: text('source_type'),
    sourceId: text('source_id'),
    reversesEntryId: uuid('reverses_entry_id').references((): AnyPgColumn => entry.id),
    validatedAt: tz('validated_at'),
    validatedBy: uuid('validated_by').references(() => member.id, { onDelete: 'set null' }),
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    legacyMvtnum: integer('legacy_mvtnum').unique(),
  },
  (t) => [
    uniqueIndex('entry_number_uq')
      .on(t.journalId, t.fiscalYearId, t.number)
      .where(sql`${t.number} is not null`),
    uniqueIndex('entry_source_uq')
      .on(t.sourceType, t.sourceId)
      .where(sql`${t.sourceType} is not null and ${t.sourceId} is not null`),
    index('entry_date_idx').on(t.date),
    index('entry_year_journal_idx').on(t.fiscalYearId, t.journalId),
    check('entry_validated_has_number', sql`${t.status} = 'DRAFT' or ${t.number} is not null`),
  ],
);

/** R-CPT-14: one record per bank statement being reconciled (or per legacy month). */
export const reconciliation = app.table('reconciliation', {
  id: id(),
  /** Set after the statement table below; null for the migrated monthly "pointage". */
  statementId: uuid('statement_id'),
  label: text('label').notNull(),
  doneAt: tz('done_at').notNull().defaultNow(),
  doneBy: uuid('done_by').references(() => member.id, { onDelete: 'set null' }),
});

export const entryLine = app.table(
  'entry_line',
  {
    id: id(),
    entryId: uuid('entry_id')
      .notNull()
      .references(() => entry.id, { onDelete: 'cascade' }),
    lineNo: integer('line_no').notNull(),
    accountId: uuid('account_id')
      .notNull()
      .references(() => account.id),
    label: text('label').notNull(),
    debit: money('debit').notNull().default('0'),
    credit: money('credit').notNull().default('0'),
    reconciliationId: uuid('reconciliation_id').references(() => reconciliation.id, {
      onDelete: 'set null',
    }),
    /** R-FAC-04: links an invoice line and its payment line. */
    letteringCode: text('lettering_code'),
    letteredOn: date('lettered_on'),
  },
  (t) => [
    index('entry_line_entry_idx').on(t.entryId),
    index('entry_line_account_idx').on(t.accountId),
    index('entry_line_lettering_idx').on(t.letteringCode),
    check(
      'entry_line_amounts',
      sql`${t.debit} >= 0 and ${t.credit} >= 0 and (${t.debit} = 0 or ${t.credit} = 0)`,
    ),
  ],
);

// --- Templates ("guides", R-CPT-06) ---------------------------------------------------

export const entryTemplateCategory = app.table('entry_template_category', {
  code: text('code').primaryKey(),
  label: text('label').notNull(),
  sort: integer('sort').notNull().default(0),
});

export const entryTemplate = app.table('entry_template', {
  id: id(),
  categoryCode: text('category_code').references(() => entryTemplateCategory.code),
  journalId: uuid('journal_id')
    .notNull()
    .references(() => journal.id),
  label: text('label').notNull(),
  mode: entryMode('mode'),
  active: boolean('active').notNull().default(true),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  legacyGuinum: integer('legacy_guinum').unique(),
});

export const entryTemplateLine = app.table(
  'entry_template_line',
  {
    id: id(),
    templateId: uuid('template_id')
      .notNull()
      .references(() => entryTemplate.id, { onDelete: 'cascade' }),
    lineNo: integer('line_no').notNull(),
    accountId: uuid('account_id')
      .notNull()
      .references(() => account.id),
    label: text('label').notNull(),
    /** Fixed amounts; both null means "to enter". */
    debit: money('debit'),
    credit: money('credit'),
  },
  (t) => [index('entry_template_line_idx').on(t.templateId)],
);

// --- Bank (R-CPT-12..15) -------------------------------------------------------------------

export const bankAccount = app.table('bank_account', {
  id: id(),
  label: text('label').notNull(),
  iban: text('iban'),
  /** The 512… account of the books. */
  accountId: uuid('account_id')
    .notNull()
    .references(() => account.id),
  active: boolean('active').notNull().default(true),
});

export const bankStatement = app.table(
  'bank_statement',
  {
    id: id(),
    bankAccountId: uuid('bank_account_id')
      .notNull()
      .references(() => bankAccount.id),
    fileName: text('file_name').notNull(),
    fileHash: text('file_hash').notNull(),
    format: text('format').notNull(),
    periodStart: date('period_start'),
    periodEnd: date('period_end'),
    openingBalance: money('opening_balance').notNull(),
    closingBalance: money('closing_balance').notNull(),
    importedAt: tz('imported_at').notNull().defaultNow(),
    importedBy: uuid('imported_by').references(() => member.id, { onDelete: 'set null' }),
    status: statementStatus('status').notNull().default('OPEN'),
    closedAt: tz('closed_at'),
    closedBy: uuid('closed_by').references(() => member.id, { onDelete: 'set null' }),
  },
  (t) => [uniqueIndex('bank_statement_file_uq').on(t.bankAccountId, t.fileHash)],
);

export const bankRule = app.table(
  'bank_rule',
  {
    id: id(),
    priority: integer('priority').notNull().default(100),
    label: text('label').notNull(),
    pattern: text('pattern').notNull(),
    matchType: bankRuleMatch('match_type').notNull().default('CONTAINS'),
    direction: bankRuleDirection('direction').notNull().default('ANY'),
    minAmount: money('min_amount'),
    maxAmount: money('max_amount'),
    counterAccountId: uuid('counter_account_id').references(() => account.id),
    journalId: uuid('journal_id').references(() => journal.id),
    mode: entryMode('mode'),
    labelTemplate: text('label_template'),
    /** R-CPT-09: money in from a household transfer: top-up of the cagnotte. */
    householdMatch: boolean('household_match').notNull().default(false),
    supplierId: uuid('supplier_id').references(() => supplier.id, { onDelete: 'set null' }),
    active: boolean('active').notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [index('bank_rule_priority_idx').on(t.priority)],
);

export const bankLine = app.table(
  'bank_line',
  {
    id: id(),
    statementId: uuid('statement_id')
      .notNull()
      .references(() => bankStatement.id, { onDelete: 'cascade' }),
    bankAccountId: uuid('bank_account_id')
      .notNull()
      .references(() => bankAccount.id),
    fitid: text('fitid'),
    fingerprint: text('fingerprint').notNull(),
    date: date('date').notNull(),
    /** Signed: positive is money in. */
    amount: money('amount').notNull(),
    label: text('label').notNull(),
    memo: text('memo'),
    status: bankLineStatus('status').notNull().default('NEW'),
    /** The 512 entry line this bank line is reconciled with. */
    entryLineId: uuid('entry_line_id').references(() => entryLine.id, { onDelete: 'set null' }),
    ruleId: uuid('rule_id').references(() => bankRule.id, { onDelete: 'set null' }),
  },
  (t) => [
    uniqueIndex('bank_line_fitid_uq')
      .on(t.bankAccountId, t.fitid)
      .where(sql`${t.fitid} is not null`),
    uniqueIndex('bank_line_fingerprint_uq').on(t.bankAccountId, t.fingerprint),
    index('bank_line_statement_idx').on(t.statementId),
  ],
);

/** R-SES-04: deposits at the bank (cash or cheques), replacing `remcheques`. */
export const cashDeposit = app.table('cash_deposit', {
  id: id(),
  date: date('date').notNull(),
  kind: depositKind('kind').notNull(),
  amount: money('amount').notNull(),
  bankAccountId: uuid('bank_account_id')
    .notNull()
    .references(() => bankAccount.id),
  /** Cheques of the slip: [{ drawer, bank, amount }]. */
  chequeList: jsonb('cheque_list'),
  comment: text('comment'),
  entryId: uuid('entry_id').references(() => entry.id, { onDelete: 'set null' }),
  createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
  createdAt: createdAt(),
  legacyRef: text('legacy_ref').unique(),
});

// --- Pre-orders (R-PRE-01..03) -------------------------------------------------------------

export const preorderStatus = app.enum('preorder_status', PREORDER_STATUSES);

/** A customer's order, placed from the online cart and collected (and paid) at the till. */
export const preorder = app.table(
  'preorder',
  {
    id: id(),
    number: text('number').notNull().unique(),
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id),
    householdId: uuid('household_id').references(() => household.id),
    status: preorderStatus('status').notNull().default('SUBMITTED'),
    /** Desired pick-up date (R-PRE-01). */
    pickupDate: date('pickup_date').notNull(),
    comment: text('comment'),
    /** Set when the order is turned into a till ticket (R-PRE-03). */
    saleId: uuid('sale_id').references(() => sale.id, { onDelete: 'set null' }),
    /** The member, or the volunteer who keyed it in for them. */
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('preorder_member_idx').on(t.memberId, t.createdAt),
    index('preorder_status_idx').on(t.status, t.pickupDate),
  ],
);

export const preorderLine = app.table(
  'preorder_line',
  {
    id: id(),
    preorderId: uuid('preorder_id')
      .notNull()
      .references(() => preorder.id, { onDelete: 'cascade' }),
    lineNo: integer('line_no').notNull(),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id),
    label: text('label').notNull(),
    qty: qty('qty').notNull(),
    /** Catalogue price when ordered, for information: the till charges the price of the day. */
    unitPrice: money('unit_price').notNull(),
  },
  (t) => [
    index('preorder_line_order_idx').on(t.preorderId),
    index('preorder_line_product_idx').on(t.productId),
    check('preorder_line_qty_positive', sql`${t.qty} > 0`),
  ],
);

// --- Saved reports and imports (R-STA-05, R-IMP-01..04) ------------------------------------

/** A named, read-only report: a kind of the fixed library plus its filters. Never free SQL. */
export const savedReport = app.table(
  'saved_report',
  {
    id: id(),
    name: text('name').notNull(),
    kind: text('kind').notNull(),
    params: jsonb('params').notNull().default({}),
    /** Visible to every STATS user; otherwise only to its author. */
    shared: boolean('shared').notNull().default(false),
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [index('saved_report_author_idx').on(t.createdBy)],
);

/** R-IMP-04: who imported which file, when, with what outcome. */
export const importLog = app.table(
  'import_log',
  {
    id: id(),
    kind: text('kind').notNull(),
    fileName: text('file_name').notNull(),
    fileHash: text('file_hash').notNull(),
    summary: jsonb('summary').notNull().default({}),
    createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [index('import_log_kind_idx').on(t.kind, t.createdAt)],
);

/** Remembered matches between a file and the app: supplier names, column headers. */
export const importMapping = app.table(
  'import_mapping',
  {
    id: id(),
    kind: text('kind').notNull(),
    sourceKey: text('source_key').notNull(),
    target: text('target').notNull(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex('import_mapping_uq').on(t.kind, t.sourceKey)],
);

// --- Customer reviews (shop) -----------------------------------------------------------------

/** A member's rating and comment on a product; shown once a PRODUITS user approves it. */
export const productReview = app.table(
  'product_review',
  {
    id: id(),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id, { onDelete: 'cascade' }),
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    status: text('status').notNull().default('PENDING'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('product_review_uq').on(t.productId, t.memberId),
    index('product_review_status_idx').on(t.status, t.createdAt),
    check('product_review_rating', sql`${t.rating} between 1 and 5`),
  ],
);

/** R-STK-07: dated batches (best-before date) to watch; informational, the ledger stays the stock truth. */
export const productBatch = app.table(
  'product_batch',
  {
    id: id(),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id, { onDelete: 'cascade' }),
    bestBefore: date('best_before').notNull(),
    qty: qty('qty').notNull(),
    note: text('note'),
    createdAt: createdAt(),
    by: uuid('by').references(() => member.id, { onDelete: 'set null' }),
  },
  (t) => [
    index('product_batch_date_idx').on(t.bestBefore),
    check('product_batch_qty', sql`${t.qty} > 0`),
  ],
);

/**
 * Traceability (règlement CE 178/2002, art. 18): the supplier lot received, with its best-before
 * date. What was sold from it is not recorded at the till; it is estimated by FEFO (see
 * packages/shared/src/traceability.ts).
 */
export const productLot = app.table(
  'product_lot',
  {
    id: id(),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id),
    supplierId: uuid('supplier_id').references(() => supplier.id),
    receiptId: uuid('receipt_id').references(() => goodsReceipt.id),
    receiptLineId: uuid('receipt_line_id').references(() => goodsReceiptLine.id),
    lotNumber: text('lot_number').notNull(),
    /** DLC or DDM; null for what carries none (fresh fruit and vegetables). */
    bestBefore: date('best_before'),
    qty: qty('qty').notNull(),
    receivedOn: date('received_on').notNull(),
    createdAt: createdAt(),
    by: uuid('by').references(() => member.id, { onDelete: 'set null' }),
  },
  (t) => [
    index('product_lot_product_idx').on(t.productId, t.receivedOn),
    index('product_lot_number_idx').on(t.lotNumber),
    check('product_lot_qty', sql`${t.qty} > 0`),
  ],
);

/**
 * RGPD: what a member agreed to or refused, with the date, the version of the text shown and the
 * way it was collected. Append-only: a withdrawal is a new row, the current choice is the latest.
 */
export const consent = app.table(
  'consent',
  {
    id: id(),
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    purpose: text('purpose').notNull(),
    granted: boolean('granted').notNull(),
    textVersion: text('text_version').notNull(),
    channel: text('channel').notNull(),
    at: tz('at').notNull().defaultNow(),
    recordedBy: uuid('recorded_by').references(() => member.id, { onDelete: 'set null' }),
  },
  (t) => [index('consent_member_idx').on(t.memberId, t.purpose, t.at)],
);

/** R-CPT-20: yearly budget of an expense or income account, compared with the books in the reports. */
export const budgetLine = app.table(
  'budget_line',
  {
    id: id(),
    fiscalYearId: uuid('fiscal_year_id')
      .notNull()
      .references(() => fiscalYear.id, { onDelete: 'cascade' }),
    accountId: uuid('account_id')
      .notNull()
      .references(() => account.id),
    amount: money('amount').notNull(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('budget_line_uq').on(t.fiscalYearId, t.accountId),
    check('budget_line_amount', sql`${t.amount} >= 0`),
  ],
);

/** One row per job and day: a daily job runs once even if the server restarts. */
export const jobRun = app.table(
  'job_run',
  {
    name: text('name').notNull(),
    day: date('day').notNull(),
    at: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.name, t.day] })],
);

/**
 * Size of the database, taken once a week and around every purge (ADR 0017): the growth curve of
 * Administration › Base de données. Technical, not captured by the journal of changes.
 */
export const dbSizeSnapshot = app.table(
  'db_size_snapshot',
  {
    id: id(),
    at: tz('at').notNull().defaultNow(),
    totalBytes: bigint('total_bytes', { mode: 'number' }).notNull(),
    /** [{ name, totalBytes, tableBytes, indexBytes, rows }] for the biggest tables. */
    tables: jsonb('tables').notNull(),
    /** weekly | before_purge | after_purge */
    reason: text('reason').notNull(),
  },
  (t) => [index('db_size_snapshot_at_idx').on(t.at)],
);

/** Last low-cagnotte reminder sent to a household (R-CAG-06). */
export const walletLowNotice = app.table('wallet_low_notice', {
  householdId: uuid('household_id')
    .primaryKey()
    .references(() => household.id, { onDelete: 'cascade' }),
  at: tz('at').notNull().defaultNow(),
});

/** Web Push subscription of a browser (one member may have several devices). */
export const pushSubscription = app.table(
  'push_subscription',
  {
    id: id(),
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    endpoint: text('endpoint').notNull().unique(),
    p256dh: text('p256dh').notNull(),
    auth: text('auth').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('push_subscription_member_idx').on(t.memberId)],
);

/** An integrity warning the treasurer has looked at and accepted (legacy data, known gap…). */
export const integrityAck = app.table(
  'integrity_ack',
  {
    checkId: text('check_id').notNull(),
    ref: text('ref').notNull(),
    note: text('note'),
    by: uuid('by').references(() => member.id, { onDelete: 'set null' }),
    at: tz('at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.checkId, t.ref] })],
);

/** Products a member keeps at hand in the shop window. */
export const productFavorite = app.table(
  'product_favorite',
  {
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => product.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.memberId, t.productId] })],
);

// --- Protections and monitoring (docs/evols, plan « protections ») ----------------------------

/**
 * An operation a till sent and the server refused (never recorded as a sale). Kept so that
 * nothing is lost silently: an administrator sees it, the cashier can enter the ticket again.
 */
export const syncRejection = app.table(
  'sync_rejection',
  {
    id: id(),
    deviceId: uuid('device_id').references(() => posDevice.id, { onDelete: 'set null' }),
    opId: text('op_id').notNull(),
    kind: text('kind').notNull(),
    payload: jsonb('payload').notNull(),
    reason: text('reason').notNull(),
    at: tz('at').notNull().defaultNow(),
    acknowledgedAt: tz('acknowledged_at'),
    acknowledgedBy: uuid('acknowledged_by').references(() => member.id, { onDelete: 'set null' }),
  },
  (t) => [uniqueIndex('sync_rejection_op_uq').on(t.opId), index('sync_rejection_at_idx').on(t.at)],
);

/** One row per run of the integrity checks: history and trend, not only the last result. */
export const integrityRun = app.table('integrity_run', {
  id: id(),
  at: tz('at').notNull().defaultNow(),
  errors: integer('errors').notNull(),
  warnings: integer('warnings').notNull(),
  durationMs: integer('duration_ms').notNull(),
  /** Check id → number of offending rows (only the failing ones). */
  failing: jsonb('failing').notNull(),
});

/** Unexpected server errors, grouped by fingerprint, with the reference given to the user. */
export const errorLog = app.table(
  'error_log',
  {
    id: id(),
    fingerprint: text('fingerprint').notNull(),
    message: text('message').notNull(),
    route: text('route'),
    count: integer('count').notNull().default(1),
    firstAt: tz('first_at').notNull().defaultNow(),
    lastAt: tz('last_at').notNull().defaultNow(),
    lastRef: text('last_ref').notNull(),
    lastMemberId: uuid('last_member_id').references(() => member.id, { onDelete: 'set null' }),
    notifiedAt: tz('notified_at'),
    acknowledgedAt: tz('acknowledged_at'),
  },
  (t) => [uniqueIndex('error_log_fingerprint_uq').on(t.fingerprint)],
);

/** Reports sent by the backup scripts (dump, restore test). */
export const backupRun = app.table('backup_run', {
  id: id(),
  kind: text('kind').notNull(), // BACKUP | RESTORE_TEST
  ok: boolean('ok').notNull(),
  sizeBytes: integer('size_bytes'),
  checksum: text('checksum'),
  verified: boolean('verified').notNull().default(false),
  offsite: boolean('offsite').notNull().default(false),
  detail: text('detail'),
  at: tz('at').notNull().defaultNow(),
});

/** Balance of every household at the end of each day, to detect an unexplained drift. */
export const walletSnapshot = app.table(
  'wallet_snapshot',
  {
    day: date('day').notNull(),
    householdId: uuid('household_id')
      .notNull()
      .references(() => household.id, { onDelete: 'cascade' }),
    balance: money('balance').notNull(),
  },
  (t) => [primaryKey({ columns: [t.day, t.householdId] })],
);

// --- Signalements (bugs and ideas reported by the users) ---------------------------------------

export const feedbackKind = app.enum('feedback_kind', FEEDBACK_KINDS);
export const feedbackStatus = app.enum('feedback_status', FEEDBACK_STATUSES);
export const feedbackPriority = app.enum('feedback_priority', FEEDBACK_PRIORITIES);

/** A bug or an idea, reported from any screen by a signed-in person; handled by the administrators. */
export const feedbackTicket = app.table(
  'feedback_ticket',
  {
    id: id(),
    /** Continuous numbering (number_counter 'feedback'), shown as SIG-0001. */
    number: integer('number').notNull().unique(),
    kind: feedbackKind('kind').notNull(),
    /** A key of FEEDBACK_MODULES. */
    module: text('module').notNull(),
    screen: text('screen').notNull().default(''),
    title: text('title').notNull(),
    description: text('description').notNull(),
    /** Steps to reproduce (required for a bug). */
    steps: text('steps').notNull().default(''),
    status: feedbackStatus('status').notNull().default('NEW'),
    priority: feedbackPriority('priority').notNull().default('NORMAL'),
    authorId: uuid('author_id').references(() => member.id, { onDelete: 'set null' }),
    /** Where the report was made (page, browser, window size): never typed values. */
    context: jsonb('context').notNull().default({}),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    closedAt: tz('closed_at'),
  },
  (t) => [
    index('feedback_ticket_status_idx').on(t.status, t.createdAt),
    index('feedback_ticket_author_idx').on(t.authorId, t.createdAt),
  ],
);

export const feedbackComment = app.table(
  'feedback_comment',
  {
    id: id(),
    ticketId: uuid('ticket_id')
      .notNull()
      .references(() => feedbackTicket.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id').references(() => member.id, { onDelete: 'set null' }),
    /** A reply of the team (an administrator) rather than a message of the author. */
    fromTeam: boolean('from_team').notNull().default(false),
    body: text('body').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('feedback_comment_ticket_idx').on(t.ticketId, t.createdAt)],
);

// --- E-mail templates ---------------------------------------------------------------------------

/**
 * The wording of an e-mail edited by the administrators. No row: the wording of the application
 * (packages/shared/src/email-templates.ts). Deleting the row puts the original back.
 */
export const emailTemplate = app.table('email_template', {
  key: text('key').primaryKey(),
  subject: text('subject').notNull(),
  /** HTML of the body, cleaned by the server when it is saved. */
  bodyHtml: text('body_html').notNull(),
  updatedBy: uuid('updated_by').references(() => member.id, { onDelete: 'set null' }),
  updatedAt: tz('updated_at').notNull().defaultNow(),
});

/** An image of the library of the e-mails (logo, header, footer), embedded in the messages. */
export const emailAsset = app.table('email_asset', {
  id: id(),
  name: text('name').notNull(),
  mime: text('mime').notNull(),
  bytes: bytea('bytes').notNull(),
  createdBy: uuid('created_by').references(() => member.id, { onDelete: 'set null' }),
  createdAt: createdAt(),
});

/** The header, the footer and the colour common to every e-mail: one row. */
export const emailLayout = app.table(
  'email_layout',
  {
    id: integer('id').primaryKey().default(1),
    headerImageId: uuid('header_image_id').references(() => emailAsset.id, {
      onDelete: 'set null',
    }),
    headerAlt: text('header_alt').notNull().default(''),
    footerHtml: text('footer_html').notNull(),
    accentColor: text('accent_color').notNull(),
    updatedBy: uuid('updated_by').references(() => member.id, { onDelete: 'set null' }),
    updatedAt: tz('updated_at').notNull().defaultNow(),
  },
  (t) => [check('email_layout_single_row', sql`${t.id} = 1`)],
);

// --- PDF templates ---------------------------------------------------------------------------------

/**
 * What an administrator changed in a PDF document (header and footer texts, the columns of its
 * table): one row per document. No row: the wording of the application
 * (packages/shared/src/pdf-templates.ts). Deleting the row puts the original back.
 */
export const pdfTemplate = app.table('pdf_template', {
  key: text('key').primaryKey(),
  /** zones (cleaned HTML), columns, labels, logo: validated by pdfTemplateSaveSchema. */
  config: jsonb('config').notNull(),
  updatedBy: uuid('updated_by').references(() => member.id, { onDelete: 'set null' }),
  updatedAt: tz('updated_at').notNull().defaultNow(),
});
