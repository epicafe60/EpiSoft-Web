import type {
  Allergen,
  OriginFamily,
  MemberPaymentMethod,
  MemberPaymentPurpose,
  MemberStatus,
  PaymentMethod,
  ProductKind,
  ProductStatus,
  Quality,
  RoleCode,
  SaleCondition,
  SaleMode,
  Unit,
  WalletEntryKind,
} from '@episoft/shared';

// Shapes returned by the API for the back-office pages.

export interface MemberListItem {
  id: string;
  number: number;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  status: MemberStatus;
  householdId: string | null;
  householdNumber: number | null;
  isReferent: boolean | null;
  balance: string | null;
  membershipEnd: string | null;
}

export interface MemberDetail {
  id: string;
  number: number;
  householdId: string | null;
  lastName: string;
  firstName: string;
  street: string | null;
  postcode: string | null;
  communeId: string | null;
  phone: string | null;
  email: string | null;
  status: MemberStatus;
  publicVisible: boolean;
  newsletter: boolean;
  /** Cagnotte of the household, to warn before archiving someone who still has money in it. */
  householdBalance: string | null;
  newsletterOptInAt: string | null;
  ticketEmailOptOut: boolean;
  imageConsent: boolean;
  imageConsentAt: string | null;
  username: string | null;
  hasPassword: boolean;
  /** R-SES-07: the cashier has chosen a code. */
  hasTillPin?: boolean;
  hasQr: boolean;
  roles: RoleCode[];
  createdAt: string;
  updatedAt: string;
}

export interface Commune {
  id: string;
  postcode: string;
  name: string;
}

export interface MembershipTypeRow {
  id: string;
  code: string;
  label: string;
  price: string;
  durationMonths: number;
  productId: string | null;
  active: boolean;
  sort: number;
}

export interface HouseholdDetail {
  id: string;
  number: number;
  referentMemberId: string | null;
  transferReference: string | null;
  notes: string | null;
  updatedAt: string;
  balance: string;
  members: {
    id: string;
    number: number;
    firstName: string;
    lastName: string;
    status: MemberStatus;
    email: string | null;
    phone: string | null;
  }[];
  memberships: {
    id: string;
    type: string;
    startDate: string;
    endDate: string;
    amount: string;
    saleId: string | null;
    cancelledAt: string | null;
  }[];
  wallet: {
    id: string;
    at: string;
    amount: string;
    kind: WalletEntryKind;
    paymentMethod: PaymentMethod | null;
    saleId: string | null;
    saleNumber: string | null;
    comment: string | null;
    forced: boolean;
    cancellable: boolean;
    byName: string | null;
  }[];
  payments: {
    id: string;
    date: string;
    amount: string;
    purpose: MemberPaymentPurpose;
    method: MemberPaymentMethod | null;
    comment: string | null;
  }[];
}

export interface SaleListItem {
  id: string;
  number: string;
  provisionalNumber: string | null;
  soldAt: string;
  total: string;
  status: 'COMPLETED' | 'CANCELLED';
  cancelsSaleId: string | null;
  memberName: string | null;
  memberId: string | null;
  sessionId: string;
  /** The till that made the sale (administration only: the cashier is what people know). */
  deviceName: string | null;
  cashierName: string | null;
  warnings: { code: string; message: string }[] | null;
  payments: { method: PaymentMethod; amount: string }[];
}

export interface SaleDetail extends Omit<SaleListItem, 'payments'> {
  cashierName: string | null;
  emailSentAt: string | null;
  cancelledBy: { id: string; number: string } | null;
  lines: {
    id: string;
    lineNo: number;
    productId: string;
    label: string;
    qty: string;
    unitPrice: string;
    catalogPrice: string | null;
    discount: string;
    lineTotal: string;
  }[];
  payments: {
    id: string;
    method: PaymentMethod;
    amount: string;
    tendered: string | null;
    change: string | null;
    changeToWallet: boolean;
  }[];
}

export interface ProductListItem {
  id: string;
  code: string;
  name: string;
  kind: ProductKind;
  status: ProductStatus;
  salePrice: string;
  stockQty: string;
  minStock: string | null;
  saleMode: SaleMode;
  unit: Unit | null;
  labelPending: boolean;
  categoryName: string | null;
  supplierName: string | null;
  imageId: string | null;
  qualities: Quality[];
  unitQty: string | null;
  isFood: boolean;
  ingredients: string | null;
  allergensDecision: 'NONE' | 'LISTED' | null;
  allergens: Allergen[];
  allergenTraces: Allergen[];
  origin: string | null;
  localJustification: string | null;
  organic: 'NO_SUPPLIER' | 'MISSING' | 'EXPIRED' | 'VALID';
}

export interface ProductDetail {
  id: string;
  code: string;
  name: string;
  description: string | null;
  kind: ProductKind;
  saleMode: SaleMode;
  unitQty: string | null;
  unit: Unit | null;
  saleCondition: SaleCondition;
  shopVisible: boolean;
  categoryId: string | null;
  supplierId: string | null;
  supplierRef: string | null;
  qualities: Quality[];
  vatRate: string;
  status: ProductStatus;
  purchasePriceExcl: string | null;
  purchasePriceIncl: string | null;
  purchaseVatAmount: string | null;
  salePrice: string;
  minStock: string | null;
  stockQty: string;
  labelPending: boolean;
  posTabId: string | null;
  posSort: number;
  posLabel: string | null;
  imageId: string | null;
  eans: string[];
  hasSales: boolean;
  isFood: boolean;
  lotPrinted: boolean;
  ingredients: string | null;
  allergensDecision: 'NONE' | 'LISTED' | null;
  allergens: Allergen[];
  allergenTraces: Allergen[];
  origin: string | null;
  originFamily: OriginFamily | null;
  localJustification: string | null;
  organic: 'NO_SUPPLIER' | 'MISSING' | 'EXPIRED' | 'VALID';
  priceHistory: {
    id: string;
    at: string;
    purchasePriceExcl: string | null;
    salePrice: string;
    source: string;
  }[];
  updatedAt: string;
}

export interface CatalogRefs {
  /** The association asks for allergens, ingredients and origin on food (an option). */
  foodInfo: boolean;
  /** Margin in % on the PA TTC proposed as a sale price on a new sheet (SIG-0006). */
  suggestedMarginPercent: string;
  universes: { id: string; code: string; name: string; sort: number }[];
  categories: {
    id: string;
    universeId: string;
    code: string;
    name: string;
    sort: number;
    shopVisible: boolean;
  }[];
  suppliers: { id: string; code: string; name: string; active: boolean }[];
  posTabs: { id: string; name: string; sort: number; active: boolean }[];
}
