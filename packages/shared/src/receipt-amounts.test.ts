import { describe, expect, it } from 'vitest';
import {
  fillReceiptAmounts,
  receiptAmountsFromLineIncl,
  receiptAmountsFromUnitExcl,
  receiptAmountsFromUnitIncl,
  receiptLineAmounts,
} from './receipt-amounts';

// SIG-0026: a shop receipt in TTC is keyed in at reception; the three amounts always add up (R-TVA-02).
describe('receipt line amounts', () => {
  it('keeps the TTC of the line as typed, HT = TTC / (1 + rate), VAT = TTC - HT', () => {
    // 2.000 x 3.00 TTC at 5.5 %: 6.00 TTC, HT 5.69, VAT 0.31.
    const a = receiptAmountsFromLineIncl(2000, 600, '5.50');
    expect(a).toMatchObject({ lineInclCents: 600, lineExclCents: 569, lineVatCents: 31 });
    expect(a.lineExclCents + a.lineVatCents).toBe(a.lineInclCents);
    // The unit HT is the HT of the line over the quantity: 5.69 / 2 = 2.845.
    expect(a.unitExcl4).toBe(28_450);
  });

  it('always adds up, whatever the TTC and the rate', () => {
    for (const rate of ['0.00', '2.10', '5.50', '10.00', '20.00'])
      for (let cents = 1; cents <= 3000; cents += 37) {
        const a = receiptAmountsFromLineIncl(3000, cents, rate);
        expect(a.lineExclCents + a.lineVatCents).toBe(cents);
        expect(a.lineVatCents).toBeGreaterThanOrEqual(0);
      }
  });

  it('computes the line from a unit TTC: quantity x unit TTC, to the cent', () => {
    // 3 x 1.99 TTC = 5.97 TTC at 20 %: HT 4.98, VAT 0.99.
    expect(receiptAmountsFromUnitIncl(3000, 19_900, '20.00')).toMatchObject({
      lineInclCents: 597,
      lineExclCents: 498,
      lineVatCents: 99,
    });
  });

  it('computes the TTC of a line keyed in excl. VAT as before (HT rounded, VAT on that HT)', () => {
    expect(receiptAmountsFromUnitExcl(1500, 41_000, '5.50')).toMatchObject({
      lineExclCents: 615,
      lineVatCents: 34,
      lineInclCents: 649,
      unitExcl4: 41_000,
    });
  });

  it('is what the server records: the TTC of the line when given, else the HT', () => {
    expect(
      receiptLineAmounts({ qty: '2', unitPriceExcl: '9.99', lineIncl: '6.00' }, '5.50'),
    ).toMatchObject({
      lineInclCents: 600,
    });
    expect(receiptLineAmounts({ qty: '2', unitPriceExcl: '3.00' }, '10.00')).toMatchObject({
      lineInclCents: 660,
    });
    expect(receiptLineAmounts({ qty: '0', unitPriceExcl: '3.00' }, '10.00')).toBeNull();
    expect(receiptLineAmounts({ qty: '2', unitPriceExcl: '3.00' }, '7.00')).toBeNull();
  });
});

describe('fillReceiptAmounts', () => {
  const base = { qty: '2', unitPriceExcl: '', unitPriceIncl: '', lineIncl: '' };
  it('fills the unit TTC and the TTC of the line from the unit HT', () => {
    expect(
      fillReceiptAmounts({ ...base, unitPriceExcl: '3.00' }, 'unitPriceExcl', '10.00'),
    ).toEqual({
      unitPriceIncl: '3.30',
      lineIncl: '6.60',
    });
  });
  it('fills the HT and the unit TTC from the TTC of the line, and the HT and the line from the unit TTC', () => {
    expect(fillReceiptAmounts({ ...base, lineIncl: '6.60' }, 'lineIncl', '10.00')).toEqual({
      unitPriceExcl: '3.00',
      unitPriceIncl: '3.30',
    });
    expect(
      fillReceiptAmounts({ ...base, unitPriceIncl: '3.30' }, 'unitPriceIncl', '10.00'),
    ).toEqual({
      unitPriceExcl: '3.00',
      lineIncl: '6.60',
    });
  });
  it('fills nothing while the quantity or the amount is not usable', () => {
    expect(fillReceiptAmounts({ ...base, qty: '', lineIncl: '6.60' }, 'lineIncl', '10.00')).toEqual(
      {},
    );
    expect(fillReceiptAmounts({ ...base, lineIncl: 'abc' }, 'lineIncl', '10.00')).toEqual({});
  });
});
