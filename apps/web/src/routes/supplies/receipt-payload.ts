import {
  centsToDecimal,
  parseAmountToCents,
  parsePrice4,
  parseQtyToMilli,
  salePriceProblem,
} from '@episoft/shared';

// What the reception screen sends. Pure, so it is tested without the screen.

export interface ReceiveFormLine {
  orderLineId: string | null;
  productId: string;
  qty: string;
  unitPriceExcl: string;
  /** TTC of the line, sent only when it was keyed in (a shop receipt): it is what counts. */
  lineIncl?: string;
  keyedIncl?: boolean;
  /** What the order still expects of this line (« — » for a product that was not ordered). */
  remaining?: string;
  bestBefore: string;
  /** Supplier lot number (compulsory for food). */
  lotNumber: string;
  newSalePrice: string;
  /** « Mettre à jour la fiche produit »: unchecked by default, never implied. */
  updateProductPrice: boolean;
  /** Why the product will sell below the received price. */
  belowCostReason: string;
}

/**
 * Only the lines with a quantity are received. `updateProductPrice` is sent on every line, true
 * only when the person ticked it: otherwise the server never touches the product sheet.
 */
export function receiptPayload(lines: ReceiveFormLine[], date: string, closeOrder: boolean) {
  const received = lines.filter((l) => (parseQtyToMilli(l.qty || '0') ?? 0) > 0);
  return {
    date,
    closeOrder,
    lines: received.map((l) => ({
      orderLineId: l.orderLineId,
      productId: l.productId,
      qty: l.qty,
      unitPriceExcl: l.unitPriceExcl,
      lineIncl: l.keyedIncl && l.lineIncl ? l.lineIncl : null,
      bestBefore: l.bestBefore || null,
      lotNumber: l.lotNumber.trim() || null,
      // More than expected on an ordered line: the checked box of the dialog is the confirmation.
      confirmOver:
        l.orderLineId !== null &&
        (parseQtyToMilli(l.qty) ?? 0) > (parseQtyToMilli(l.remaining ?? '') ?? Infinity),
      updateProductPrice: l.updateProductPrice === true,
      belowCostReason: l.belowCostReason.trim() || null,
    })),
    newSalePrices: Object.fromEntries(
      received.filter((l) => l.newSalePrice).map((l) => [l.productId, l.newSalePrice]),
    ),
  };
}

/**
 * True when what the line changes on the product sheet (its selling price, or its purchase price)
 * leaves it sold below the received price: a reason is then asked, as the server does.
 */
export function sellsAtLoss(
  l: ReceiveFormLine & { salePrice: string; vatRate: string; previousPrice: string | null },
): boolean {
  const current = parseAmountToCents(l.salePrice) ?? 0;
  const next = l.newSalePrice ? parseAmountToCents(l.newSalePrice) : null;
  const pvChanged = next !== null && next !== current;
  const paChanged =
    l.updateProductPrice && parsePrice4(l.unitPriceExcl) !== parsePrice4(l.previousPrice);
  if (!pvChanged && !(paChanged && current > 0)) return false;
  return (
    salePriceProblem({
      kind: 'GOODS',
      salePrice: centsToDecimal(pvChanged ? next : current),
      purchasePriceExcl: l.unitPriceExcl,
      vatRate: l.vatRate,
    }) !== null
  );
}

/** The gap between a reference price and the received one: amount (4 decimals) and percent. */
export function priceGap(
  reference: string | null,
  received: string,
): { amount4: number; pct: number | null } | null {
  const next = parsePrice4(received || '0');
  if (next === null) return null;
  const ref = reference === null ? null : parsePrice4(reference);
  if (ref === null) return null;
  if (next === ref) return { amount4: 0, pct: 0 };
  return {
    amount4: next - ref,
    pct: ref === 0 ? null : Math.round(((next - ref) / ref) * 1000) / 10,
  };
}
