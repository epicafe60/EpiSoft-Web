import { z } from 'zod';
import {
  MEMBER_PAYMENT_METHODS,
  type ProductKind,
  type ProductStatus,
  type SaleMode,
  type Unit,
} from './catalog';
import type { MemberStatus } from './api';
import { PAYMENT_METHODS } from './pos';
import { CASHIER_CHECKS } from './till-pin';

// Till ↔ server contract (spec §8.3). Operations are created on the device, stored in
// its outbox, and pushed in deviceSeq order. The operation id is the idempotency key.

/** Decimal string with up to 2 decimals, e.g. "12.50" or "-3.00". */
const amount = z.string().regex(/^-?\d+(\.\d{1,2})?$/, 'Montant invalide.');
const quantity = z.string().regex(/^-?\d+(\.\d{1,3})?$/, 'Quantité invalide.');
const isoDateTime = z.string().datetime({ offset: true });

const base = {
  id: z.string().uuid(),
  deviceSeq: z.number().int().positive(),
};

/**
 * R-SES-07: how the till established the cashier of the operation: the signed-in person, a
 * cashier who typed their code, or a cashier only declared. Absent from an older till: SESSION.
 */
const cashierCheck = z.enum(CASHIER_CHECKS).optional();
/**
 * R-SES-07: the proof the server gave when it checked the cashier's code. Without a valid proof, a
 * cashier other than the person signed in is only declared, whatever `cashierCheck` claims.
 */
const cashierProof = z.string().uuid().optional();

/** ADR 0016: the seal the till puts on a ticket, a cancellation or a credit note (offline-proof). */
export const tillSealSchema = z.object({
  seq: z.number().int().positive(),
  prev: z.string().regex(/^[0-9a-f]{64}$/),
  hash: z.string().regex(/^[0-9a-f]{64}$/),
});
/** Absent from a till older than ADR 0016: the ticket is then recorded as « not sealed ». */
const seal = tillSealSchema.optional();

export const saleLineSchema = z.object({
  productId: z.string().uuid(),
  label: z.string().min(1).max(200),
  qty: quantity,
  /** Prices at the till have 2 decimals, like the catalogue. */
  unitPrice: amount,
  catalogPrice: amount.nullable(),
  discount: amount,
});
export type SaleLinePayload = z.infer<typeof saleLineSchema>;

export const salePaymentSchema = z.object({
  method: z.enum(PAYMENT_METHODS),
  amount,
  tendered: amount.nullable().optional(),
  change: amount.nullable().optional(),
  changeToWallet: z.boolean().optional(),
});
export type SalePaymentPayload = z.infer<typeof salePaymentSchema>;

export const saleOpSchema = z.object({
  ...base,
  kind: z.literal('SALE'),
  payload: z.object({
    sessionId: z.string().uuid(),
    cashierId: z.string().uuid(),
    cashierCheck,
    cashierProof,
    memberId: z.string().uuid().nullable(),
    soldAt: isoDateTime,
    provisionalNumber: z.string().max(40),
    seal,
    lines: z.array(saleLineSchema).min(1).max(500),
    payments: z.array(salePaymentSchema).min(1).max(20),
    total: amount,
    emailReceipt: z.boolean().default(false),
    /** R-CAG-04: ADHERENTS user who authorised an overdraft beyond the limit. */
    walletOverdraftForcedBy: z.string().uuid().nullable().optional(),
    /** R-PRE-03: pre-order collected with this ticket. */
    preorderId: z.string().uuid().nullable().optional(),
  }),
});

export const saleCancelOpSchema = z.object({
  ...base,
  kind: z.literal('SALE_CANCEL'),
  payload: z.object({
    /** Id of the cancellation sale, generated on the device. */
    cancelSaleId: z.string().uuid(),
    saleId: z.string().uuid(),
    sessionId: z.string().uuid(),
    cashierId: z.string().uuid(),
    cashierCheck,
    cashierProof,
    at: isoDateTime,
    provisionalNumber: z.string().max(40),
    seal,
    reason: z.string().max(300).optional(),
  }),
});

/** ADR 0016 §5: return of some lines of a ticket, as a credit note linked to it. */
export const saleReturnOpSchema = z.object({
  ...base,
  kind: z.literal('SALE_RETURN'),
  payload: z.object({
    /** Id of the credit note, generated on the device. */
    returnSaleId: z.string().uuid(),
    saleId: z.string().uuid(),
    sessionId: z.string().uuid(),
    cashierId: z.string().uuid(),
    cashierCheck,
    cashierProof,
    at: isoDateTime,
    provisionalNumber: z.string().max(40),
    seal,
    reason: z.string().trim().min(3).max(300),
    /** One method for the whole refund; the server checks it against what was paid. */
    refundMethod: z.enum(PAYMENT_METHODS),
    /** Back in stock (true) or written off as a loss (false). */
    restock: z.boolean(),
    /** Lines of the original ticket (1-based rank) and the quantity given back. */
    lines: z
      .array(z.object({ lineNo: z.number().int().positive(), qty: quantity }))
      .min(1)
      .max(500),
  }),
});

/** ADR 0016 §4: a ticket was printed again (« DUPLICATA »). */
export const ticketReprintOpSchema = z.object({
  ...base,
  kind: z.literal('TICKET_REPRINT'),
  payload: z.object({
    saleId: z.string().uuid(),
    sessionId: z.string().uuid(),
    cashierId: z.string().uuid(),
    cashierCheck,
    cashierProof,
    at: isoDateTime,
  }),
});

export const walletTopupOpSchema = z.object({
  ...base,
  kind: z.literal('WALLET_TOPUP'),
  payload: z.object({
    sessionId: z.string().uuid(),
    cashierId: z.string().uuid(),
    cashierCheck,
    cashierProof,
    householdId: z.string().uuid(),
    amount,
    method: z.enum(MEMBER_PAYMENT_METHODS),
    at: isoDateTime,
    emailReceipt: z.boolean().default(false),
  }),
});

export const sessionOpenOpSchema = z.object({
  ...base,
  kind: z.literal('SESSION_OPEN'),
  payload: z.object({
    /** The session id, generated on the device so sales can be made offline (R-SES-01). */
    sessionId: z.string().uuid(),
    openedBy: z.string().uuid(),
    openedAt: isoDateTime,
    openingFloat: amount,
  }),
});

export const syncOpSchema = z.discriminatedUnion('kind', [
  sessionOpenOpSchema,
  saleOpSchema,
  saleCancelOpSchema,
  saleReturnOpSchema,
  ticketReprintOpSchema,
  walletTopupOpSchema,
]);
export type SyncOp = z.infer<typeof syncOpSchema>;
export type SyncOpKind = SyncOp['kind'];

export const syncPushSchema = z.object({
  deviceId: z.string().uuid(),
  ops: z.array(syncOpSchema).min(1).max(200),
});

export interface SyncWarning {
  code: string;
  message: string;
  /** « blocking »: a rule of the association was broken by a sale that already happened. */
  severity?: 'blocking';
}

export interface SyncResult {
  id: string;
  status: 'OK' | 'REJECTED';
  /** Final number of a sale (R-SYNC-05). */
  number?: string;
  /**
   * Answer to SESSION_OPEN (R-SES-05): the session the till must use. It is the one the till
   * opened, or the session already open that it was attached to.
   */
  sessionId?: string;
  warnings: SyncWarning[];
  error?: string;
}

// --- Snapshot (R-OFF-02) --------------------------------------------------------

export interface SnapshotProduct {
  id: string;
  code: string;
  name: string;
  kind: ProductKind;
  saleMode: SaleMode;
  unit: Unit | null;
  unitQty: string | null;
  status: ProductStatus;
  salePrice: string;
  vatRate: string;
  eans: string[];
  posTabId: string | null;
  posSort: number;
  posLabel: string | null;
  imageId: string | null;
  /** Membership type sold by this product (R-ADH-05), if any. */
  membershipTypeId: string | null;
}

export interface SnapshotMember {
  id: string;
  number: number;
  firstName: string;
  lastName: string;
  householdId: string | null;
  status: MemberStatus;
  /** SHA-256 of the badge token only (R-SYNC-06). */
  qrTokenHash: string | null;
  isCashier: boolean;
  hasEmail: boolean;
  /** R-SES-07: the cashier has chosen a code (checked by the server only). Cashiers only. */
  hasTillPin?: boolean;
}

export interface SnapshotHousehold {
  id: string;
  number: number;
  balance: string;
  membershipEnd: string | null;
}

export interface SnapshotMembershipType {
  id: string;
  code: string;
  label: string;
  price: string;
  durationMonths: number;
  productId: string | null;
  active: boolean;
}

export interface SnapshotPosTab {
  id: string;
  name: string;
  sort: number;
  active: boolean;
}

export interface TillSettings {
  overdraftLimit: string;
  sellToNonMembers: boolean;
  defaultFloat: string;
  allowTransfer: boolean;
  discountsEnabled: boolean;
  membershipExpiredBlocking: boolean;
  /** R-EVO-01: absent in an old snapshot, which counts as true. */
  requireMemberFirst?: boolean;
  /** R-EVO-30: an inventory freezes the sales; absent in an old snapshot. */
  salesFrozen?: boolean;
  /** R-EVO-06: every session open in the shop, to join one instead of opening another drawer. */
  /** Alert thresholds of the administration (absent in an old snapshot: the defaults apply). */
  thresholds?: import('./controls').Thresholds;
  openSessions?: { id: string; openedAt: string; openingFloat: string; deviceName: string }[];
  /** R-VTE-04: null when scale labels are not decoded. */
  scaleBarcodes: 'PRICE' | 'WEIGHT' | null;
  associationName: string;
  /**
   * R-TVA-05: what the ticket prints (works offline). Absent from an older snapshot: no address,
   * no SIREN, liable (an empty history is LIABLE too).
   */
  vatRegimes?: import('./vat').VatRegimeChange[];
  associationAddress?: string | null;
  associationSiren?: string | null;
  /** R-SES-07: the chosen cashier types their code. Absent from an older snapshot: true. */
  cashierPinRequired?: boolean;
}

/**
 * What a till does with a snapshot. The identifiers of the products and the members belong to a
 * database: when the server answers from another one (rebuilt, restored), what the till holds
 * points at nothing (« Produit inconnu »), and an incremental refresh would only add to it.
 */
export function snapshotPlan(
  known: string | null | undefined,
  snap: { dbId?: string | undefined; full: boolean },
): {
  /** The answer is incremental but this database is new to the till: ask again, in full. */
  refetchFull: boolean;
  /** Empty the replicated data before writing the answer. */
  reset: boolean;
  /** Drop the tickets in progress: their lines name products of the other database. */
  dropDrafts: boolean;
} {
  // An older server says nothing: nothing to compare.
  if (!snap.dbId || snap.dbId === known)
    return { refetchFull: false, reset: false, dropDrafts: false };
  return {
    refetchFull: !snap.full,
    reset: true,
    // First time with this version (nothing remembered): the tickets in progress are still good.
    dropDrafts: !!known,
  };
}

export interface Snapshot {
  /** Pass back as `since` for the next incremental refresh. */
  cursor: string;
  /** The database that answers: it changes when the server's database is rebuilt or restored. */
  dbId?: string;
  full: boolean;
  serverTime: string;
  products: SnapshotProduct[];
  members: SnapshotMember[];
  /** Always complete: balances and membership ends are small and must be exact. */
  households: SnapshotHousehold[];
  membershipTypes: SnapshotMembershipType[];
  posTabs: SnapshotPosTab[];
  settings: TillSettings;
}
