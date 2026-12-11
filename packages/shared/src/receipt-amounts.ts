import { centsToDecimal, parseAmountToCents } from './money';
import { parseQtyToMilli } from './pos';
import { orderLineTotals, parsePrice4, price4ToDecimal } from './supplies';
import { divRoundCents, exclOfInclCents, normalizeVatRate } from './vat';

// The amounts of a received line, in one place (R-TVA-02). The VAT is never typed: it comes from
// the rate of the product, by the single calculation of vat.ts. A line can be keyed in excluding
// VAT (the supplier's invoice) or including VAT (a shop receipt): either way the three amounts
// are computed, and the TTC of the line, in cents, is what the stock keeps.

export interface ReceiptLineAmounts {
  /** Unit price excl. VAT, in ten-thousandths of a euro. */
  unitExcl4: number;
  lineExclCents: number;
  lineVatCents: number;
  lineInclCents: number;
}

/** Keyed in excl. VAT: HT of the line rounded to the cent, VAT on that HT, TTC = HT + VAT. */
export function receiptAmountsFromUnitExcl(
  qtyMilli: number,
  unitExcl4: number,
  vatRate: string,
): ReceiptLineAmounts {
  const t = orderLineTotals({ qtyMilli, unitPriceExcl4: unitExcl4, vatRate });
  return {
    unitExcl4,
    lineExclCents: t.exclCents,
    lineVatCents: t.vatCents,
    lineInclCents: t.inclCents,
  };
}

/**
 * Keyed in incl. VAT (the TTC of the line, as on a shop receipt): the TTC is the legal amount and
 * stays as typed; HT = round(TTC / (1 + rate)), VAT = TTC - HT, so the three always add up.
 * The unit price excl. VAT is the HT of the line divided by the quantity.
 */
export function receiptAmountsFromLineIncl(
  qtyMilli: number,
  lineInclCents: number,
  vatRate: string,
): ReceiptLineAmounts {
  const lineExclCents = exclOfInclCents(lineInclCents, vatRate);
  return {
    unitExcl4: qtyMilli > 0 ? divRoundCents(lineExclCents * 100_000, qtyMilli) : 0,
    lineExclCents,
    lineVatCents: lineInclCents - lineExclCents,
    lineInclCents,
  };
}

/** Keyed in as a unit price incl. VAT: the line TTC is quantity x unit TTC, to the cent. */
export function receiptAmountsFromUnitIncl(
  qtyMilli: number,
  unitIncl4: number,
  vatRate: string,
): ReceiptLineAmounts {
  return receiptAmountsFromLineIncl(
    qtyMilli,
    divRoundCents(qtyMilli * unitIncl4, 100_000),
    vatRate,
  );
}

/** What the server records for a line: the TTC of the line when it was keyed in, else from the HT. */
export function receiptLineAmounts(
  l: { qty: string; unitPriceExcl: string; lineIncl?: string | null },
  vatRate: string,
): ReceiptLineAmounts | null {
  const qtyMilli = parseQtyToMilli(l.qty);
  if (qtyMilli === null || qtyMilli <= 0 || normalizeVatRate(vatRate) === null) return null;
  if (l.lineIncl) {
    const cents = parseAmountToCents(l.lineIncl);
    return cents === null || cents < 0
      ? null
      : receiptAmountsFromLineIncl(qtyMilli, cents, vatRate);
  }
  const unit4 = parsePrice4(l.unitPriceExcl);
  return unit4 === null || unit4 < 0 ? null : receiptAmountsFromUnitExcl(qtyMilli, unit4, vatRate);
}

export interface ReceiptFields {
  qty: string;
  unitPriceExcl: string;
  unitPriceIncl: string;
  lineIncl: string;
}

/** As a field shows an amount: at least 2 decimals, no useless trailing zero. */
const shown = (p4: number) => price4ToDecimal(p4).replace(/0{1,2}$/, '');

/**
 * What the reception screen fills in while one of the three amounts of a line is typed: the other
 * two follow (PA HT unitaire, PA TTC unitaire, TTC de la ligne). The field being typed is never
 * rewritten. Returns the fields to change; nothing while a value is not complete.
 */
export function fillReceiptAmounts(
  v: ReceiptFields,
  typed: keyof ReceiptFields,
  vatRate: string,
): Partial<Pick<ReceiptFields, 'unitPriceExcl' | 'unitPriceIncl' | 'lineIncl'>> {
  const qtyMilli = parseQtyToMilli(v.qty || '0');
  if (qtyMilli === null || qtyMilli <= 0 || normalizeVatRate(vatRate) === null) return {};
  const unitIncl = (a: ReceiptLineAmounts) =>
    shown(divRoundCents(a.lineInclCents * 100_000, qtyMilli));
  if (typed === 'lineIncl') {
    const cents = parseAmountToCents(v.lineIncl);
    if (cents === null || cents < 0) return {};
    const a = receiptAmountsFromLineIncl(qtyMilli, cents, vatRate);
    return { unitPriceExcl: shown(a.unitExcl4), unitPriceIncl: unitIncl(a) };
  }
  if (typed === 'unitPriceIncl') {
    const incl4 = parsePrice4(v.unitPriceIncl);
    if (incl4 === null || incl4 < 0) return {};
    const a = receiptAmountsFromUnitIncl(qtyMilli, incl4, vatRate);
    return { unitPriceExcl: shown(a.unitExcl4), lineIncl: centsToDecimal(a.lineInclCents) };
  }
  // The unit price excl. VAT (or the quantity, which keeps it) gives the other two.
  const excl4 = parsePrice4(v.unitPriceExcl);
  if (excl4 === null || excl4 < 0) return {};
  const a = receiptAmountsFromUnitExcl(qtyMilli, excl4, vatRate);
  return { unitPriceIncl: unitIncl(a), lineIncl: centsToDecimal(a.lineInclCents) };
}

/** The amounts of a stored line: its recorded TTC when it has one, else computed from its unit HT. */
export function receiptLineTotals(l: {
  qty: string;
  unitPriceExcl: string;
  vatRate: string;
  lineIncl?: string | null;
}): ReceiptLineAmounts {
  const qtyMilli = parseQtyToMilli(l.qty) ?? 0;
  const incl = l.lineIncl ? parseAmountToCents(l.lineIncl) : null;
  return incl !== null
    ? receiptAmountsFromLineIncl(qtyMilli, incl, l.vatRate)
    : receiptAmountsFromUnitExcl(qtyMilli, parsePrice4(l.unitPriceExcl) ?? 0, l.vatRate);
}

/** Totals of the lines of a receipt: sums of the amounts of each line (TTC as recorded). */
export function receiptTotals(
  lines: readonly {
    qty: string;
    unitPriceExcl: string;
    vatRate: string;
    lineIncl?: string | null;
  }[],
): { exclCents: number; vatCents: number; inclCents: number } {
  return lines.map(receiptLineTotals).reduce(
    (t, a) => ({
      exclCents: t.exclCents + a.lineExclCents,
      vatCents: t.vatCents + a.lineVatCents,
      inclCents: t.inclCents + a.lineInclCents,
    }),
    { exclCents: 0, vatCents: 0, inclCents: 0 },
  );
}
