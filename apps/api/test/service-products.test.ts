import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { product } from '@episoft/db';
import { createUser, login, setupTestApp } from './helpers';

// A product of type « service » (a membership, a donation) is sold one at a time, in euros: no
// quantity and no unit of weight or volume, whatever the form, a file or a client sends.

let t: Awaited<ReturnType<typeof setupTestApp>>;
let h: Record<string, string>;
beforeAll(async () => {
  t = await setupTestApp();
});
afterAll(() => t.close());
beforeEach(async () => {
  await t.reset();
  h = await login(t.app, (await createUser(t.db, { roles: ['PRODUITS'] })).username!);
});

let n = 900000;
const body = (over: Record<string, unknown> = {}) => ({
  name: 'Produit de test',
  description: '',
  kind: 'GOODS',
  saleMode: 'WEIGHT',
  unitQty: '500',
  unit: 'G',
  saleCondition: 'ON_SITE',
  shopVisible: true,
  categoryId: null,
  supplierId: null,
  supplierRef: '',
  qualities: [],
  vatRate: '5.50',
  status: 'ACTIVE',
  purchasePriceExcl: null,
  salePrice: '10.00',
  minStock: null,
  eans: [],
  posTabId: null,
  posLabel: '',
  posSort: 0,
  code: String(++n),
  ...over,
});

const create = async (over: Record<string, unknown> = {}) => {
  const res = await t.app.inject({
    method: 'POST',
    url: '/api/v1/products',
    headers: h,
    payload: body(over),
  });
  expect(res.statusCode).toBe(200);
  return res.json() as { id: string; code: string };
};
const row = async (id: string) => (await t.db.select().from(product).where(eq(product.id, id)))[0]!;
const detail = async (id: string) =>
  (await t.app.inject({ url: `/api/v1/products/${id}`, headers: h })).json();
const patch = (id: string, updatedAt: string, payload: Record<string, unknown>) =>
  t.app.inject({
    method: 'PATCH',
    url: `/api/v1/products/${id}`,
    headers: h,
    payload: { ...payload, updatedAt },
  });

describe('creating a service', () => {
  it('is saved one at a time with a quantity of 1 and no unit, whatever was sent', async () => {
    const { id } = await create({ kind: 'SERVICE', name: 'Cotisation' });
    const p = await row(id);
    expect(p).toMatchObject({ kind: 'SERVICE', saleMode: 'UNIT', unit: null });
    expect(Number(p.unitQty)).toBe(1);
  });

  it('leaves the choices of a goods product alone', async () => {
    const { id } = await create({ kind: 'GOODS', name: 'Lentilles en vrac' });
    const p = await row(id);
    expect(p).toMatchObject({ kind: 'GOODS', saleMode: 'WEIGHT', unit: 'G' });
    expect(Number(p.unitQty)).toBe(500);
  });

  it('does not need a quantity or a unit to be sent', async () => {
    const { id } = await create({
      kind: 'SERVICE',
      name: 'Don',
      saleMode: 'UNIT',
      unitQty: null,
      unit: null,
    });
    expect(Number((await row(id)).unitQty)).toBe(1);
  });
});

describe('purchase prices: the VAT is computed, never typed (R-PRD-04, R-TVA-02)', () => {
  it('keeps HT, VAT amount and TTC as given, and refuses amounts that do not add up', async () => {
    const { id } = await create({
      purchasePriceExcl: '4.10',
      purchaseVatAmount: '0.2255',
      purchasePriceIncl: '4.3255',
    });
    expect(await row(id)).toMatchObject({
      purchasePriceExcl: '4.1000',
      purchaseVatAmount: '0.2255',
      purchasePriceIncl: '4.3255',
    });
    const before = await detail(id);
    expect((await patch(id, before.updatedAt, { purchasePriceIncl: '1.5' })).statusCode).toBe(400);
    expect((await patch(id, before.updatedAt, { purchaseVatAmount: '7' })).statusCode).toBe(400);
  });

  it('changing the VAT rate never recomputes the amounts: an inconsistent rate is refused (R-TVA-02)', async () => {
    const { id } = await create({
      purchasePriceExcl: '4.10',
      purchaseVatAmount: '0.2255',
      purchasePriceIncl: '4.3255',
    });
    const before = await detail(id);
    expect(
      (await patch(id, before.updatedAt, { vatRate: '20.00', purchasePriceExcl: '5' })).statusCode,
    ).toBe(400);
    const refused = await patch(id, before.updatedAt, { vatRate: '20.00' });
    expect(refused.statusCode).toBe(400);
    expect(refused.json().detail ?? refused.body).toMatch(/taux/);
    const res = await patch(id, before.updatedAt, {
      vatRate: '20.00',
      purchaseVatAmount: '0.82',
      purchasePriceIncl: '4.92',
    });
    expect(res.statusCode).toBe(200);
    expect(await row(id)).toMatchObject({
      purchasePriceExcl: '4.1000',
      purchaseVatAmount: '0.8200',
      purchasePriceIncl: '4.9200',
    });
  });

  it('lets the TTC be set to the cent from a shop receipt, with before and after in the audit log', async () => {
    const { id } = await create({ purchasePriceExcl: '4.10', purchasePriceIncl: '4.3255' });
    const before = await detail(id);
    const res = await patch(id, before.updatedAt, {
      purchasePriceIncl: '4.33',
      purchaseVatAmount: '0.2255',
    });
    expect(res.statusCode).toBe(200);
    expect(await row(id)).toMatchObject({
      purchasePriceIncl: '4.3300',
      purchaseVatAmount: '0.2255',
    });
    const { rows } = await t.db.execute<{
      before: Record<string, unknown>;
      after: Record<string, unknown>;
    }>(
      sql`select before, after from app.audit_log where action = 'product.update' and entity_id = ${id} order by at desc limit 1`,
    );
    const log = rows[0];
    expect(log!.before).toMatchObject({ purchasePriceIncl: '4.3255', purchaseVatAmount: null });
    expect(log!.after).toMatchObject({ purchasePriceIncl: '4.3300', purchaseVatAmount: '0.2255' });
  });

  it('a product without any purchase price stays possible', async () => {
    const { id } = await create({ kind: 'SERVICE', name: 'Don', purchasePriceExcl: null });
    expect(await row(id)).toMatchObject({
      purchasePriceExcl: null,
      purchaseVatAmount: null,
      purchasePriceIncl: null,
    });
  });
});

describe('changing a product', () => {
  it('turning a goods product into a service fixes its terms', async () => {
    const { id } = await create({ name: 'Au poids' });
    const before = await detail(id);
    expect((await patch(id, before.updatedAt, { kind: 'SERVICE' })).statusCode).toBe(200);
    const p = await row(id);
    expect(p).toMatchObject({ kind: 'SERVICE', saleMode: 'UNIT', unit: null });
    expect(Number(p.unitQty)).toBe(1);
  });

  it('a service refuses to take a unit back, even when asked for one', async () => {
    const { id } = await create({ kind: 'SERVICE', name: 'Adhésion' });
    const before = await detail(id);
    const res = await patch(id, before.updatedAt, { unit: 'KG', unitQty: '2', saleMode: 'WEIGHT' });
    expect(res.statusCode).toBe(200);
    const p = await row(id);
    expect(p).toMatchObject({ saleMode: 'UNIT', unit: null });
    expect(Number(p.unitQty)).toBe(1);
  });

  it('turning a service back into goods lets the terms be chosen again', async () => {
    const { id } = await create({ kind: 'SERVICE', name: 'Redevient un produit' });
    const before = await detail(id);
    const res = await patch(id, before.updatedAt, {
      kind: 'GOODS',
      saleMode: 'VOLUME',
      unitQty: '75',
      unit: 'ML',
    });
    expect(res.statusCode).toBe(200);
    const p = await row(id);
    expect(p).toMatchObject({ kind: 'GOODS', saleMode: 'VOLUME', unit: 'ML' });
    expect(Number(p.unitQty)).toBe(75);
  });

  it('changing something else on a service does not touch its terms', async () => {
    const { id } = await create({ kind: 'SERVICE', name: 'Cotisation' });
    const before = await detail(id);
    expect((await patch(id, before.updatedAt, { salePrice: '12.00' })).statusCode).toBe(200);
    const p = await row(id);
    expect(p.salePrice).toBe('12.00');
    expect(p).toMatchObject({ saleMode: 'UNIT', unit: null });
  });
});

describe('saving a product sheet with nothing to write (SIG-0021)', () => {
  it('accepts a save without any change, and a save of the barcodes alone', async () => {
    const { id } = await create({ kind: 'GOODS', name: 'Sans changement' });
    const first = await row(id);

    // Nothing changed: no error, the sheet stays as it was.
    const none = await patch(id, first.updatedAt.toISOString(), {});
    expect(none.statusCode, none.body).toBe(200);
    expect((await row(id)).name).toBe('Sans changement');

    // Only the barcodes changed: they are kept, and the sheet is dated again.
    const ean = await patch(id, first.updatedAt.toISOString(), { eans: ['3017620422003'] });
    expect(ean.statusCode, ean.body).toBe(200);
    expect((await detail(id)).eans).toEqual(['3017620422003']);
    expect((await row(id)).updatedAt.getTime()).toBeGreaterThan(first.updatedAt.getTime());
  });
});

describe('the VAT amount is never accepted if it is not the computed one (SIG-0026)', () => {
  it('refuses a VAT one cent away from HT x rate', async () => {
    // 4.10 at 5.5 % is 0.2255: 0.23 used to pass with the one-cent tolerance.
    const res = await t.app.inject({
      method: 'POST',
      url: '/api/v1/products',
      headers: h,
      payload: body({
        purchasePriceExcl: '4.10',
        purchaseVatAmount: '0.23',
        purchasePriceIncl: '4.33',
      }),
    });
    expect(res.statusCode).toBe(400);
    expect(res.body).toMatch(/se calcule/);
  });
});
