import { z } from 'zod';
import { parseAmountToCents, centsToDecimal } from './money';
import { DEFAULT_ACCOUNTS } from './accounting';
import { DEFAULT_THRESHOLDS } from './controls';
import { brandingSchema, DEFAULT_BRANDING } from './branding';
import { DEFAULT_LEGAL_TEXTS, legalTextsSchema } from './legal';
import { DEFAULT_TIME_ZONE, isValidTimeZone } from './timezone';
import { DEFAULT_RETENTION, retentionSchema } from './retention';

// Settings editable in the app (spec §4.15 R-ADM-01). Each key has its own schema.
// Lot 0 covers the general settings; later lots add their keys here.

const amount = z
  .string()
  .trim()
  .refine((s) => parseAmountToCents(s) !== null, 'Montant invalide.')
  .transform((s) => centsToDecimal(parseAmountToCents(s)!));

const account = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Compte à 6 chiffres.');

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => (s === '' ? null : s))
    .nullable();

export const settingSchemas = {
  /** The name, the logo and the colour of the application (shown to everyone, signed in or not). */
  'app.branding': brandingSchema,
  /** The time zone of the shop: the day of a ticket, of a closing, of a statistic (IANA name). */
  'app.timezone': z.object({
    timeZone: z
      .string()
      .trim()
      .refine(isValidTimeZone, 'Fuseau horaire inconnu (exemple : Europe/Paris).'),
  }),
  /** Data retention (ADR 0017): durations per class, nightly purge, anonymisation, size alerts. */
  'data.retention': retentionSchema,
  'association.identity': z.object({
    name: z.string().trim().min(1, 'Nom requis.').max(200),
    street: optionalText(200),
    postcode: optionalText(10),
    city: optionalText(100),
    siren: optionalText(9).refine(
      (s) => s === null || /^\d{9}$/.test(s),
      'Le SIREN comporte 9 chiffres.',
    ),
    rna: optionalText(10).refine(
      (s) => s === null || /^W\d{9}$/.test(s),
      'Le RNA est de la forme W123456789.',
    ),
    email: optionalText(200),
    phone: optionalText(30),
  }),
  /** The two public pages (mentions légales, politique de confidentialité): texts written by the association. */
  'legal.texts': legalTextsSchema,
  /**
   * Information of the consumer on the food products (règlement UE 1169/2011): allergens, ingredients,
   * net quantity, origin. An option: off, nothing is asked, printed or shown about it.
   */
  'catalog.foodInfo': z.object({ enabled: z.boolean() }),
  /**
   * SIG-0006: percentage added to the PA TTC to propose a sale price on a new product sheet
   * (grey suggestion, never saved by itself). 10 % unless the team changes it.
   */
  'catalog.suggestedMargin': z.object({
    percent: amount.refine((s) => !s.startsWith('-'), 'Un pourcentage positif ou nul est attendu.'),
  }),
  'pos.defaultFloat': z.object({ amount }),
  // Q4 (open): default is no overdraft (0 €). Flagged in spec §11.3.
  'wallet.overdraftLimit': z.object({
    amount: amount.refine((s) => !s.startsWith('-'), 'Le découvert est un montant positif.'),
  }),
  'pos.sellToNonMembers': z.object({ enabled: z.boolean() }),
  'pos.options': z.object({
    /** R-VTE-09: transfer accepted as a payment method at the till. */
    allowTransfer: z.boolean(),
    /** R-VTE-07: line discounts allowed at the till. */
    discountsEnabled: z.boolean(),
    /** R-ADH-03: an expired membership blocks the sale instead of only warning. */
    membershipExpiredBlocking: z.boolean(),
    /** R-EVO-01: a member or a passing membership is required before the first line. */
    requireMemberFirst: z.boolean().default(true),
  }),
  /** R-VTE-04: in-store scale labels (prefix 20–29, 5-digit PLU, 5-digit value). */
  'pos.scaleBarcodes': z.object({
    enabled: z.boolean(),
    valueKind: z.enum(['PRICE', 'WEIGHT']),
  }),
  /** Online shop on/off: off, members can no longer browse or order (orders already placed stay). */
  'shop.enabled': z.object({ enabled: z.boolean() }),
  /** E-mail sending on/off: off, nothing leaves the server (the outbox keeps a trace). */
  'email.enabled': z.object({ enabled: z.boolean() }),
  /** R-ADH-04: e-mail reminder before a membership ends. */
  'membership.reminder': z.object({
    enabled: z.boolean(),
    daysBefore: z.number().int().min(1).max(60),
  }),
  /** R-STK-07: daily e-mail/push to the purchasing team about batches close to their date. */
  'stock.expiryAlert': z.object({
    enabled: z.boolean(),
    daysBefore: z.number().int().min(1).max(60),
  }),
  /** R-CAG-06: reminder to a household whose cagnotte runs low, at most once per `everyDays`. */
  'wallet.lowReminder': z.object({
    enabled: z.boolean(),
    threshold: amount.refine((s) => !s.startsWith('-') && s !== '0.00', 'Seuil positif attendu.'),
    everyDays: z.number().int().min(7).max(365),
  }),
  /** R-PRD-03 (open question Q2): target markup rate on the selling price, and rounding. */
  'catalog.pricing': z.object({
    targetMarkupPct: z.number().min(0).max(95),
    rounding: z.union([z.literal(1), z.literal(5), z.literal(10)]),
  }),
  /** R-PRD-06: A4 label sheets. */
  'labels.layout': z.object({ perPage: z.union([z.literal(24), z.literal(40)]) }),
  /**
   * The logo of the PDF documents: the image of the header of the e-mails (the default), or another
   * image of the library of images (a PNG or a JPEG: what a PDF can draw).
   */
  'documents.logo': z
    .object({
      source: z.enum(['EMAIL', 'IMAGE']),
      imageId: z.string().uuid().nullable(),
    })
    .refine((v) => v.source === 'EMAIL' || v.imageId !== null, {
      message: 'Choisissez une image.',
      path: ['imageId'],
    })
    .transform((v) => (v.source === 'EMAIL' ? { source: 'EMAIL' as const, imageId: null } : v)),
  /** R-ADM-01: the accounts used by the automatic entries (R-CPT-08..11). */
  'accounting.accounts': z.object({
    sales: account,
    purchases: account,
    cash: account,
    cheques: account,
    cards: account,
    bank: account,
    wallet: account,
    memberships: account,
    donations: account,
    otherIncome: account,
    cashShort: account,
    stock: account,
    stockVariation: account,
    surplus: account,
    deficit: account,
    // Added with the VAT breakdown (R-TVA-04): an older saved value takes these defaults and keeps
    // the accounts the administrators chose.
    vatCollected20: account.default(DEFAULT_ACCOUNTS.vatCollected20),
    vatCollected10: account.default(DEFAULT_ACCOUNTS.vatCollected10),
    vatCollected55: account.default(DEFAULT_ACCOUNTS.vatCollected55),
    vatCollected21: account.default(DEFAULT_ACCOUNTS.vatCollected21),
    vatDeductible: account.default(DEFAULT_ACCOUNTS.vatDeductible),
  }),
  /** R-SES-02 step 6: the closing report is sent to this address. */
  'pos.treasurerEmail': z.object({
    email: optionalText(200).refine(
      (s) => s === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s),
      'Courriel invalide.',
    ),
  }),
  /**
   * R-SES-07: the cashier changes on the till without signing out. With `requirePin`, the chosen
   * cashier confirms with their 4-digit code; without it, the cashier is only declared.
   */
  'pos.cashierSwitch': z.object({ requirePin: z.boolean() }),
  /** Alert thresholds: what the till, the API and the daily check call « unusual ». */
  // A threshold added by a later version is absent from what was saved before: it takes its
  // default, and the values the administrators chose are kept (never all dropped).
  'controls.thresholds': z.object(
    Object.fromEntries(
      Object.entries(DEFAULT_THRESHOLDS).map(([k, v]) => [
        k,
        z
          .number({ error: 'Nombre attendu.' })
          .min(0, 'Pas de valeur négative.')
          .max(100000)
          .default(v),
      ]),
    ) as Record<keyof typeof DEFAULT_THRESHOLDS, z.ZodDefault<z.ZodNumber>>,
  ),
} as const;

export type SettingKey = keyof typeof settingSchemas;
export type SettingValue<K extends SettingKey> = z.output<(typeof settingSchemas)[K]>;
export type Settings = { [K in SettingKey]: SettingValue<K> };

export const SETTING_KEYS = Object.keys(settingSchemas) as SettingKey[];

export const SETTING_DEFAULTS: Settings = {
  'app.branding': { ...DEFAULT_BRANDING },
  'app.timezone': { timeZone: DEFAULT_TIME_ZONE },
  'data.retention': DEFAULT_RETENTION,
  'association.identity': {
    name: 'Épicafé de Montjavoult',
    street: null,
    postcode: null,
    city: 'Montjavoult',
    siren: null,
    rna: null,
    email: null,
    phone: null,
  },
  'legal.texts': { ...DEFAULT_LEGAL_TEXTS },
  'catalog.foodInfo': { enabled: false },
  'catalog.suggestedMargin': { percent: '10.00' },
  'pos.defaultFloat': { amount: '0.00' },
  'wallet.overdraftLimit': { amount: '0.00' },
  'pos.sellToNonMembers': { enabled: true },
  'pos.options': {
    allowTransfer: false,
    discountsEnabled: false,
    membershipExpiredBlocking: false,
    requireMemberFirst: true,
  },
  'pos.treasurerEmail': { email: null },
  'pos.cashierSwitch': { requirePin: true },
  'shop.enabled': { enabled: true },
  'email.enabled': { enabled: true },
  'membership.reminder': { enabled: false, daysBefore: 15 },
  'stock.expiryAlert': { enabled: true, daysBefore: 7 },
  'wallet.lowReminder': { enabled: false, threshold: '5.00', everyDays: 30 },
  'accounting.accounts': { ...DEFAULT_ACCOUNTS },
  'catalog.pricing': { targetMarkupPct: 25, rounding: 5 },
  'labels.layout': { perPage: 24 },
  'documents.logo': { source: 'EMAIL', imageId: null },
  'pos.scaleBarcodes': { enabled: false, valueKind: 'PRICE' },
  'controls.thresholds': { ...DEFAULT_THRESHOLDS },
};

export function isSettingKey(key: string): key is SettingKey {
  return Object.hasOwn(settingSchemas, key);
}
