import { describe, expect, it } from 'vitest';
import {
  memberCreateSchema,
  memberPatchSchema,
  productCreateSchema,
  productPatchSchema,
  purchaseAmountsFromExcl,
  fillPurchaseAmounts,
  purchasePriceIncl,
  purchasePricesProblem,
  walletCorrectionSchema,
} from './forms';

const member = {
  lastName: ' Dupont ',
  firstName: 'Marie',
  street: '',
  postcode: '60240',
  communeId: null,
  phone: '',
  email: 'marie@example.org',
  status: 'ACTIVE',
  publicVisible: false,
  newsletter: true,
  username: 'Marie_DUPONT',
  householdId: null,
};

describe('member forms (R-MBR-01, R-MBR-09)', () => {
  it('normalises empty strings to null and trims', () => {
    const m = memberCreateSchema.parse(member);
    expect(m).toMatchObject({ lastName: 'Dupont', street: null, phone: null });
  });

  it('validates e-mail and postcode', () => {
    expect(memberCreateSchema.safeParse({ ...member, email: 'x' }).success).toBe(false);
    expect(memberCreateSchema.safeParse({ ...member, postcode: '602240' }).success).toBe(false);
  });

  it('a patch only carries the fields present', () => {
    const p = memberPatchSchema.parse({
      phone: '06 00 00 00 00',
      updatedAt: '2026-10-03T10:00:00Z',
    });
    expect(Object.keys(p).sort()).toEqual(['phone', 'updatedAt']);
  });

  it('a patch never fills in a default value (zod 4: consent and shop visibility kept)', () => {
    const at = '2026-10-03T10:00:00Z';
    expect(memberPatchSchema.parse({ updatedAt: at })).toEqual({ updatedAt: at });
    expect(productPatchSchema.parse({ name: 'Pain', updatedAt: at })).toEqual({
      name: 'Pain',
      updatedAt: at,
    });
    // An explicit value is still taken, and still validated.
    expect(memberPatchSchema.parse({ imageConsent: true, updatedAt: at }).imageConsent).toBe(true);
    expect(productPatchSchema.safeParse({ shopVisible: 'oui', updatedAt: at }).success).toBe(false);
  });
});

describe('product form (R-PRD-01, R-PRD-04)', () => {
  const p = {
    name: 'Chips',
    description: '',
    kind: 'GOODS',
    saleMode: 'UNIT',
    unitQty: '0,155',
    unit: 'KG',
    saleCondition: 'ON_SITE',
    categoryId: null,
    supplierId: null,
    supplierRef: '',
    qualities: ['LOCAL'],
    localJustification: 'Ferme Durand, Montjavoult, 5 km',
    vatRate: '5.50',
    status: 'ACTIVE',
    purchasePriceExcl: '1,2',
    salePrice: '2,5',
    minStock: null,
    eans: ['3168930167983'],
    posTabId: null,
    posLabel: '',
    posSort: 0,
  };

  it('normalises amounts and quantities', () => {
    expect(productCreateSchema.parse(p)).toMatchObject({
      unitQty: '0.155',
      purchasePriceExcl: '1.2000',
      salePrice: '2.50',
    });
  });

  it('refuses an EAN with a wrong check digit', () => {
    expect(productCreateSchema.safeParse({ ...p, eans: ['3168930167984'] }).success).toBe(false);
  });

  it('R-PRD-04: HT, VAT amount and TTC are kept as typed when they are consistent', () => {
    const r = productCreateSchema.parse({
      ...p,
      purchasePriceExcl: '1,20',
      purchaseVatAmount: '0,066',
      purchasePriceIncl: '1,266',
    });
    expect(r).toMatchObject({
      purchasePriceExcl: '1.2000',
      purchaseVatAmount: '0.0660',
      purchasePriceIncl: '1.2660',
    });
  });

  it('R-PRD-04: inconsistent purchase amounts are refused', () => {
    const bad = (o: object) => productCreateSchema.safeParse({ ...p, ...o }).success;
    // TTC that is not HT + VAT.
    expect(
      bad({ purchasePriceExcl: '1,20', purchaseVatAmount: '9,5', purchasePriceIncl: '0,3333' }),
    ).toBe(false);
    expect(
      bad({ purchasePriceExcl: '1,20', purchaseVatAmount: '0,066', purchasePriceIncl: '1,28' }),
    ).toBe(false);
    // TTC below HT, VAT amount that is not HT x the rate of the product (R-TVA-02).
    expect(bad({ purchasePriceExcl: '1,20', purchasePriceIncl: '1' })).toBe(false);
    expect(
      bad({ purchasePriceExcl: '1', purchaseVatAmount: '0,5', purchasePriceIncl: '1,5' }),
    ).toBe(false);
    expect(
      bad({ purchasePriceExcl: '1', purchaseVatAmount: '0,2', purchasePriceIncl: '1,2' }),
    ).toBe(false);
    // 20 % on a product at 20 % is fine; HT alone is fine.
    expect(
      bad({
        vatRate: '20.00',
        purchasePriceExcl: '1',
        purchaseVatAmount: '0,2',
        purchasePriceIncl: '1,2',
      }),
    ).toBe(true);
    // R-PRD-04: the VAT amount must match the rate of the product, exactly.
    expect(
      bad({ purchasePriceExcl: '1', purchaseVatAmount: '0,2', purchasePriceIncl: '1,2' }),
    ).toBe(false);
    expect(bad({ purchasePriceExcl: '1' })).toBe(true);
  });

  it('R-PRD-04: the three purchase amounts are optional (a service has none)', () => {
    const r = productCreateSchema.parse({ ...p, purchasePriceExcl: null });
    expect(r.purchasePriceExcl).toBeNull();
    expect(r.purchaseVatAmount).toBeUndefined();
    expect(r.purchasePriceIncl).toBeUndefined();
    expect(productCreateSchema.safeParse({ ...p, purchasePriceIncl: 'abc' }).success).toBe(false);
  });

  it('suggests PA TTC from PA HT and VAT (bulk grid only)', () => {
    expect(purchasePriceIncl('1.20', '5.50')).toBe('1.2660');
    expect(purchasePriceIncl('10', '20.00')).toBe('12.0000');
  });
});

describe('cagnotte correction (R-CAG-08)', () => {
  it('needs a reason and a non-zero amount', () => {
    expect(
      walletCorrectionSchema.safeParse({ amount: '-5', comment: 'erreur de saisie' }).success,
    ).toBe(true);
    expect(walletCorrectionSchema.safeParse({ amount: '0', comment: 'erreur' }).success).toBe(
      false,
    );
    expect(walletCorrectionSchema.safeParse({ amount: '5', comment: '' }).success).toBe(false);
  });
});

describe('messages written by zod itself', () => {
  it('are in French (they are shown next to the fields)', async () => {
    const { supplierSchema } = await import('./index');
    const r = supplierSchema.safeParse({ name: 'x'.repeat(201) });
    const text = JSON.stringify(r.success ? [] : r.error.issues.map((i) => i.message));
    expect(text).not.toMatch(/Too big|expected string/);
    expect(text).toMatch(/caract/i);
  });
});

describe('purchaseAmountsFromExcl (R-PRD-04)', () => {
  it('builds HT, VAT and TTC at the rate of the product, always coherent', () => {
    expect(purchaseAmountsFromExcl('5.4', '5.50')).toEqual({
      purchasePriceExcl: '5.4000',
      purchaseVatAmount: '0.2970',
      purchasePriceIncl: '5.6970',
    });
    for (const rate of ['0', '2.10', '5.50', '10', '20'])
      for (const excl of ['0', '0.0001', '1.2345', '99.9999']) {
        const a = purchaseAmountsFromExcl(excl, rate)!;
        expect(purchasePricesProblem(a)).toBeNull();
      }
  });
  it('is null for an invalid price', () => {
    expect(purchaseAmountsFromExcl('abc', '20')).toBeNull();
    expect(purchaseAmountsFromExcl('-1', '20')).toBeNull();
  });
});

const filledFrom120 = { purchaseVatAmount: '0.066', purchasePriceIncl: '1.266' };

describe('fillPurchaseAmounts (R-PRD-04, SIG-0002)', () => {
  const sheet = (p: Partial<Parameters<typeof fillPurchaseAmounts>[0]>) => ({
    purchasePriceExcl: '1,20',
    purchaseVatAmount: '',
    purchasePriceIncl: '',
    vatRate: '5.50',
    ...p,
  });
  it('fills the VAT and the PA TTC from the PA HT and the rate', () => {
    const filled = filledFrom120;
    expect(fillPurchaseAmounts(sheet({}), 'purchasePriceExcl')).toEqual(filled);
    expect(fillPurchaseAmounts(sheet({ vatRate: '20.00' }), 'vatRate')).toEqual({
      purchaseVatAmount: '0.24',
      purchasePriceIncl: '1.44',
    });
  });
  it('computes the PA HT and the VAT from a PA TTC typed (shop receipt), never the other way', () => {
    // 1.27 TTC at 5.5 %: HT 1.2038, VAT 0.0662.
    expect(fillPurchaseAmounts(sheet({ purchasePriceIncl: '1,27' }), 'purchasePriceIncl')).toEqual({
      purchasePriceExcl: '1.2038',
      purchaseVatAmount: '0.0662',
    });
    // A VAT amount is not typed: if it comes, it is replaced by the computed one.
    expect(fillPurchaseAmounts(sheet({ purchaseVatAmount: '0,07' }), 'purchaseVatAmount')).toEqual(
      filledFrom120,
    );
  });
  it('leaves the sheet alone while a value is unfinished or impossible', () => {
    expect(fillPurchaseAmounts(sheet({ purchasePriceExcl: '1,' }), 'purchasePriceExcl')).toEqual(
      {},
    );
    expect(fillPurchaseAmounts(sheet({ purchasePriceExcl: '' }), 'vatRate')).toEqual({});
    expect(fillPurchaseAmounts(sheet({ purchasePriceIncl: '1,' }), 'purchasePriceIncl')).toEqual(
      {},
    );
  });
  it('empties the derived amounts with the PA HT', () => {
    expect(fillPurchaseAmounts(sheet({ purchasePriceExcl: ' ' }), 'purchasePriceExcl')).toEqual({
      purchaseVatAmount: '',
      purchasePriceIncl: '',
    });
  });
  it('is always accepted by the server', () => {
    for (const excl of ['0.0001', '1.2', '3.15', '999.9999'])
      for (const vatRate of ['0.00', '2.10', '5.50', '10.00', '20.00']) {
        const v = sheet({ purchasePriceExcl: excl, vatRate });
        const filled = { ...v, ...fillPurchaseAmounts(v, 'purchasePriceExcl') };
        expect(purchasePricesProblem(filled)).toBeNull();
      }
  });
  it('is also accepted when the PA TTC is typed, whatever the amount and the rate', () => {
    for (const vatRate of ['0.00', '2.10', '5.50', '10.00', '20.00'])
      for (let cents = 1; cents <= 5000; cents += 13) {
        const incl = (cents / 100).toFixed(2);
        const v = sheet({ purchasePriceExcl: '', purchasePriceIncl: incl, vatRate });
        const filled = { ...v, ...fillPurchaseAmounts(v, 'purchasePriceIncl') };
        expect(purchasePricesProblem(filled), `${incl} à ${vatRate} %`).toBeNull();
      }
  });
});
