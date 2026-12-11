import { describe, expect, it } from 'vitest';
import { priceGap, receiptPayload, type ReceiveFormLine, sellsAtLoss } from './receipt-payload';

const line = (over: Partial<ReceiveFormLine> = {}): ReceiveFormLine => ({
  orderLineId: null,
  productId: 'p1',
  qty: '2',
  unitPriceExcl: '1.2',
  bestBefore: '',
  lotNumber: '',
  newSalePrice: '',
  updateProductPrice: false,
  belowCostReason: '',
  ...over,
});

describe('receiptPayload', () => {
  it('never asks to update the sheet unless the line is ticked', () => {
    const body = receiptPayload(
      [line(), line({ productId: 'p2', updateProductPrice: true })],
      '2026-11-15',
      false,
    );
    expect(body.lines.map((l) => l.updateProductPrice)).toEqual([false, true]);
  });
  it('drops lines without quantity and keeps the new sale prices of received lines', () => {
    const body = receiptPayload(
      [line({ qty: '0', newSalePrice: '3' }), line({ productId: 'p2', newSalePrice: '4,50' })],
      '2026-11-15',
      true,
    );
    expect(body.lines).toHaveLength(1);
    expect(body.closeOrder).toBe(true);
    expect(body.newSalePrices).toEqual({ p2: '4,50' });
  });
});

describe('receiptPayload: more than expected (SIG-0023)', () => {
  it('confirms the delivery in addition only on an ordered line that exceeds what is expected', () => {
    const body = receiptPayload(
      [
        line({ orderLineId: 'o1', qty: '9', remaining: '6' }),
        line({ orderLineId: 'o2', productId: 'p2', qty: '6', remaining: '6' }),
        line({ orderLineId: null, productId: 'p3', qty: '2', remaining: '—' }),
      ],
      '2026-12-11',
      false,
    );
    expect(body.lines.map((l) => l.confirmOver)).toEqual([true, false, false]);
  });
});

describe('priceGap', () => {
  it('gives the amount and the percentage against the reference', () => {
    expect(priceGap('1.0000', '1.1')).toEqual({ amount4: 1000, pct: 10 });
    expect(priceGap('2', '1.5')).toEqual({ amount4: -5000, pct: -25 });
  });
  it('is zero when equal, null without reference, no percentage from 0', () => {
    expect(priceGap('1', '1.0000')).toEqual({ amount4: 0, pct: 0 });
    expect(priceGap(null, '1')).toBeNull();
    expect(priceGap('0', '1')).toEqual({ amount4: 10000, pct: null });
  });
});

describe('sellsAtLoss (SIG-0003)', () => {
  const sheet = (patch: object) => ({
    ...line(),
    salePrice: '3.70',
    vatRate: '5.50',
    previousPrice: '3.50',
    unitPriceExcl: '4.10',
    ...patch,
  });
  it('asks for a reason when the sheet takes a price above the selling price', () => {
    expect(sellsAtLoss(sheet({ updateProductPrice: true }))).toBe(true);
    expect(sellsAtLoss(sheet({ updateProductPrice: true, newSalePrice: '4,50' }))).toBe(false);
    expect(sellsAtLoss(sheet({ newSalePrice: '4,00' }))).toBe(true);
  });
  it('asks nothing when the sheet does not change', () => {
    expect(sellsAtLoss(sheet({}))).toBe(false);
    expect(sellsAtLoss(sheet({ updateProductPrice: true, previousPrice: '4.1000' }))).toBe(false);
    expect(sellsAtLoss(sheet({ updateProductPrice: true, salePrice: '0.00' }))).toBe(false);
  });
});
