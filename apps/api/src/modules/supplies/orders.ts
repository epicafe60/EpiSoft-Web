import ExcelJS from 'exceljs';
import { and, asc, desc, eq, gte, inArray, lte, ne, sql, type SQL } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  commune,
  goodsReceipt,
  goodsReceiptLine,
  invoiceReceipt,
  member,
  priceHistory,
  product,
  productBatch,
  productLot,
  purchaseOrder,
  purchaseOrderLine,
  supplier,
  supplierInvoice,
  type Db,
  type Tx,
} from '@episoft/db';
import {
  centsToDecimal,
  formatDocNumber,
  inclFromExcl4,
  milliToDecimal,
  orderCreateSchema,
  orderLineTotals,
  orderSchema,
  orderSendSchema,
  orderTotals,
  parsePrice4,
  parseQtyToMilli,
  salePriceProblem,
  purchaseAmountsFromExcl,
  purchasePriceFlag,
  purchasePricesProblem,
  price4ToDecimal,
  receiptAmountsFromUnitExcl,
  receiptCorrectionSchema,
  receiptLineAmounts,
  autoLotNumber,
  receiptLotProblem,
  receiptTotals,
  receiptSchema,
  suggestedOrderQtyMilli,
  formatQty,
  type Settings,
  shopFormat,
} from '@episoft/shared';
import type { Config } from '../../config';
import { audit } from '../../lib/audit';
import { shopYear, toShopDate } from '../../lib/dates';
import { pdfAttachment, queueEmail } from '../../lib/mail';
import { renderPlainDraft, renderPlainEmail } from '../../lib/email-render';
import { drawOrderSheet, prepareOrderSheet, type OrderSheet } from '../../lib/order-sheet';
import { loadPdfConfig, loadPdfLogo } from '../../lib/pdf-template';
import { render } from '../../lib/pdf';
import { badRequest, conflict, notFound } from '../../lib/problem';
import { loadSettings } from '../admin/settings-store';
import { nextNumber } from '../pos/numbers';
import { reservedByProduct } from '../preorders/routes';
import { recordMovement } from '../stock/ledger';

const idParams = { params: z.object({ id: z.string().uuid() }) };
export const PO_STATUS_LABELS = {
  DRAFT: 'Brouillon',
  SENT: 'Envoyée',
  PARTIAL: 'Partiellement reçue',
  RECEIVED: 'Reçue',
  CLOSED: 'Soldée',
  CANCELLED: 'Annulée',
} as const;

async function recomputeTotals(tx: Tx, orderId: string) {
  const lines = await tx
    .select()
    .from(purchaseOrderLine)
    .where(eq(purchaseOrderLine.orderId, orderId));
  const t = orderTotals(
    lines.map((l) => ({
      qtyMilli: parseQtyToMilli(l.qtyOrdered)!,
      unitPriceExcl4: parsePrice4(l.unitPriceExcl)!,
      vatRate: l.vatRate,
    })),
  );
  await tx
    .update(purchaseOrder)
    .set({
      totalExcl: centsToDecimal(t.exclCents),
      totalVat: centsToDecimal(t.vatCents),
      totalIncl: centsToDecimal(t.inclCents),
    })
    .where(eq(purchaseOrder.id, orderId));
}

/** Replaces the lines of a draft order. R-CMD-02: quantity 0 removes the line. */
async function writeLines(
  tx: Tx,
  orderId: string,
  lines: { productId: string; qty: string; unitPriceExcl: string }[],
) {
  await tx.delete(purchaseOrderLine).where(eq(purchaseOrderLine.orderId, orderId));
  const kept = lines.filter((l) => parseQtyToMilli(l.qty)! > 0);
  if (kept.length) {
    const prods = await tx
      .select({ id: product.id, vatRate: product.vatRate })
      .from(product)
      .where(
        inArray(
          product.id,
          kept.map((l) => l.productId),
        ),
      );
    const vat = new Map(prods.map((p) => [p.id, p.vatRate]));
    await tx.insert(purchaseOrderLine).values(
      kept.map((l, i) => {
        if (!vat.has(l.productId)) throw badRequest('Produit inconnu.');
        return {
          orderId,
          lineNo: i + 1,
          productId: l.productId,
          qtyOrdered: l.qty,
          unitPriceExcl: l.unitPriceExcl,
          vatRate: vat.get(l.productId)!,
        };
      }),
    );
  }
  await recomputeTotals(tx, orderId);
}

/**
 * « Quantité dernière commande »: for each product, the quantity of the most recent order of this
 * supplier that contained it (by order date, then creation), leaving out the current order and
 * the cancelled ones. Products never ordered before are absent from the map.
 */
export async function lastOrderedQty(
  db: Db | Tx,
  supplierId: string,
  exceptOrderId: string,
  productIds: string[],
) {
  const last = new Map<string, string>();
  if (!productIds.length) return last;
  const rows = await db
    .select({ productId: purchaseOrderLine.productId, qty: purchaseOrderLine.qtyOrdered })
    .from(purchaseOrderLine)
    .innerJoin(purchaseOrder, eq(purchaseOrder.id, purchaseOrderLine.orderId))
    .where(
      and(
        eq(purchaseOrder.supplierId, supplierId),
        ne(purchaseOrder.id, exceptOrderId),
        ne(purchaseOrder.status, 'CANCELLED'),
        inArray(purchaseOrderLine.productId, productIds),
      ),
    )
    .orderBy(
      desc(purchaseOrder.date),
      desc(purchaseOrder.createdAt),
      desc(purchaseOrderLine.lineNo),
    );
  for (const r of rows) if (!last.has(r.productId)) last.set(r.productId, r.qty);
  return last;
}

export async function orderDetail(db: Db | Tx, id: string) {
  const o = await db.query.purchaseOrder.findFirst({ where: eq(purchaseOrder.id, id) });
  if (!o) return null;
  const s = await db.query.supplier.findFirst({ where: eq(supplier.id, o.supplierId) });
  // The city of the supplier is the commune it is linked to; its postcode is the 5 digits.
  const city = s?.communeId
    ? (await db.query.commune.findFirst({ where: eq(commune.id, s.communeId) }))?.name
    : null;
  const lines = await db
    .select({
      id: purchaseOrderLine.id,
      lineNo: purchaseOrderLine.lineNo,
      productId: purchaseOrderLine.productId,
      code: product.code,
      name: product.name,
      supplierRef: product.supplierRef,
      qtyOrdered: purchaseOrderLine.qtyOrdered,
      qtyReceived: purchaseOrderLine.qtyReceived,
      unitPriceExcl: purchaseOrderLine.unitPriceExcl,
      vatRate: purchaseOrderLine.vatRate,
      salePrice: product.salePrice,
      purchasePriceExcl: product.purchasePriceExcl,
      stockQty: product.stockQty,
      isFood: product.isFood,
      lotPrinted: product.lotPrinted,
    })
    .from(purchaseOrderLine)
    .innerJoin(product, eq(product.id, purchaseOrderLine.productId))
    .where(eq(purchaseOrderLine.orderId, id))
    .orderBy(purchaseOrderLine.lineNo);
  const last = await lastOrderedQty(
    db,
    o.supplierId,
    o.id,
    lines.map((l) => l.productId),
  );
  const receipts = await db
    .select({
      id: goodsReceipt.id,
      number: goodsReceipt.number,
      date: goodsReceipt.date,
      byFirst: member.firstName,
      byLast: member.lastName,
    })
    .from(goodsReceipt)
    .leftJoin(member, eq(member.id, goodsReceipt.receivedBy))
    .where(eq(goodsReceipt.orderId, id))
    .orderBy(goodsReceipt.date);
  return {
    ...o,
    supplier: s
      ? {
          id: s.id,
          code: s.code,
          name: s.name,
          email: s.email,
          minOrderAmount: s.minOrderAmount,
          street: s.street,
          postcode: s.postcode,
          city: city ?? null,
          phone: s.phone,
        }
      : null,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    sentAt: o.sentAt?.toISOString() ?? null,
    lines: lines.map((l) => {
      const t = orderLineTotals({
        qtyMilli: parseQtyToMilli(l.qtyOrdered)!,
        unitPriceExcl4: parsePrice4(l.unitPriceExcl)!,
        vatRate: l.vatRate,
      });
      return {
        ...l,
        lastOrderedQty: last.get(l.productId) ?? null,
        totalExcl: centsToDecimal(t.exclCents),
      };
    }),
    // R-EVO-11: who keyed in the received quantities.
    receipts: receipts.map((r) => ({
      id: r.id,
      number: r.number,
      date: r.date,
      receivedByName: r.byFirst ? `${r.byFirst} ${r.byLast}` : null,
    })),
  };
}

/** R-CMD-03: the purchase order PDF, with coherent HT / VAT / TTC totals. */
export async function orderPdf(db: Db | Tx, id: string): Promise<Buffer> {
  const o = await orderDetail(db, id);
  if (!o) throw notFound('Commande introuvable.');
  const settings = await loadSettings(db);
  const logo = await loadPdfLogo(db);
  const { config } = await loadPdfConfig(db, 'purchase_order');
  // Amounts have a comma and no currency sign: the header of the column says what it is.
  const money = (cents: number) => centsToDecimal(cents).replace('.', ',');
  const sheet: OrderSheet = {
    identity: settings['association.identity'],
    number: o.number,
    date: o.date.split('-').reverse().join('/'),
    supplier: o.supplier
      ? {
          name: o.supplier.name,
          street: o.supplier.street ?? '',
          postcodeCity: [o.supplier.postcode, o.supplier.city].filter(Boolean).join(' '),
          phone: o.supplier.phone ?? '',
          email: o.supplier.email ?? '',
        }
      : null,
    lines: o.lines.map((l) => {
      const excl4 = parsePrice4(l.unitPriceExcl)!;
      const qtyMilli = parseQtyToMilli(l.qtyOrdered)!;
      const t = orderLineTotals({ qtyMilli, unitPriceExcl4: excl4, vatRate: l.vatRate });
      return {
        ref: l.supplierRef ?? '',
        code: l.code ?? '',
        name: l.name,
        unitExcl: money(Math.round(excl4 / 100)),
        vat: `${Number(l.vatRate)} %`.replace('.', ','),
        unitIncl: money(Math.round(inclFromExcl4(excl4, l.vatRate) / 100)),
        qty: formatQty(qtyMilli),
        totalExcl: money(t.exclCents),
        totalIncl: money(t.inclCents),
      };
    }),
    totalExcl: money(Math.round(Number(o.totalExcl) * 100)),
    totalVat: money(Math.round(Number(o.totalVat) * 100)),
    totalIncl: money(Math.round(Number(o.totalIncl) * 100)),
    comment: o.comment,
    logo,
  };
  return render((doc) => drawOrderSheet(doc, prepareOrderSheet(sheet, config)));
}

async function supplierCode(tx: Tx, supplierId: string): Promise<string> {
  const [s] = await tx
    .select({ code: supplier.code })
    .from(supplier)
    .where(eq(supplier.id, supplierId));
  return s?.code ?? 'FOURN';
}

export interface ReceiptInput {
  supplierId: string;
  orderId: string | null;
  date: string;
  comment: string | null;
  lines: {
    orderLineId: string | null;
    productId: string;
    qty: string;
    unitPriceExcl: string;
    /** TTC of the line when keyed in from a shop receipt: the unit price excl. VAT follows. */
    lineIncl?: string | null;
    bestBefore?: string | null;
    lotNumber?: string | null;
    /** Only a line that asks for it updates the product sheet (PA HT, VAT, PA TTC). */
    updateProductPrice?: boolean;
    /** The reason of an exceptional sale below the purchase price. */
    belowCostReason?: string | null;
    /** More than ordered was delivered and the person confirmed it (SIG-0023). */
    confirmOver?: boolean;
  }[];
  closeOrder: boolean;
  newSalePrices: Record<string, string>;
}

/**
 * R-CMD-05: a receipt and, in the same transaction, the PURCHASE_IN movements (stock is
 * incremented, never overwritten) and the accepted selling prices. The product sheet purchase
 * price changes only on the lines that carry `updateProductPrice` (the real cost always stays on
 * the receipt line and the movement unit cost).
 */
export async function recordReceipt(
  tx: Tx,
  input: ReceiptInput,
  by: string,
  req?: Parameters<typeof audit>[1],
): Promise<{ id: string; number: string; warnings: string[] }> {
  const thresholds = (await loadSettings(tx))['controls.thresholds'];
  const warnings: string[] = [];
  let orderChanged = false;
  // The same order line cannot be received twice in one receipt.
  const seenLines = new Set<string>();
  for (const [i, l] of input.lines.entries()) {
    if (!l.orderLineId) continue;
    if (seenLines.has(l.orderLineId))
      throw badRequest('Une même ligne de commande apparaît deux fois dans la réception.', [
        {
          path: `lines.${i}.orderLineId`,
          message: 'Cette ligne de commande est déjà dans la réception.',
        },
      ]);
    seenLines.add(l.orderLineId);
  }
  const year = shopYear(new Date(`${input.date}T12:00:00Z`));
  const number = formatDocNumber('RC', year, await nextNumber(tx, `receipt:${year}`));
  const [r] = await tx
    .insert(goodsReceipt)
    .values({
      number,
      orderId: input.orderId,
      supplierId: input.supplierId,
      date: input.date,
      receivedBy: by,
      comment: input.comment,
    })
    .returning();
  const prods = await tx
    .select()
    .from(product)
    .where(
      inArray(
        product.id,
        input.lines.map((l) => l.productId),
      ),
    );
  const byId = new Map(prods.map((p) => [p.id, p]));
  for (const [i, keyed] of input.lines.entries()) {
    const p = byId.get(keyed.productId);
    if (!p) throw badRequest('Produit inconnu.');
    // R-TVA-02: the amounts of the line come from one calculation. A TTC keyed in (shop receipt)
    // is kept to the cent and gives the unit price excl. VAT; otherwise the TTC follows from it.
    const amounts = receiptLineAmounts(keyed, p.vatRate);
    if (!amounts)
      throw badRequest(`${p.name} : montant de la ligne invalide.`, [
        { path: `lines.${i}.unitPriceExcl`, message: 'Montant invalide.' },
      ]);
    const l = { ...keyed, unitPriceExcl: price4ToDecimal(amounts.unitExcl4) };
    // The purchase price is about to be replaced: say so when it jumps, or when it is 0.
    const nextPrice4 = parsePrice4(l.unitPriceExcl)!;
    if (nextPrice4 === 0) warnings.push(`${p.name} : prix d’achat à 0 €.`);
    const flag = purchasePriceFlag(
      p.purchasePriceExcl === null ? null : parsePrice4(p.purchasePriceExcl),
      nextPrice4,
      thresholds,
    );
    if (flag.flagged)
      warnings.push(
        `${p.name} : prix d’achat ${p.purchasePriceExcl} → ${l.unitPriceExcl} (${flag.pct! > 0 ? '+' : ''}${Math.round(flag.pct!)} %).`,
      );
    if (l.orderLineId) {
      const [ol] = await tx
        .select()
        .from(purchaseOrderLine)
        .where(eq(purchaseOrderLine.id, l.orderLineId));
      if (!ol || ol.orderId !== input.orderId || ol.productId !== l.productId)
        throw badRequest('Ligne de commande incohérente.');
      const receivedAfter = parseQtyToMilli(ol.qtyReceived)! + parseQtyToMilli(l.qty)!;
      const over = receivedAfter > parseQtyToMilli(ol.qtyOrdered)!;
      if (over && !l.confirmOver)
        throw badRequest(
          `${p.name} : la quantité reçue dépasse la quantité commandée (${ol.qtyOrdered} commandé, ${ol.qtyReceived} déjà reçu). Confirmez la livraison en plus pour mettre la commande à jour.`,
          [
            {
              path: `lines.${i}.qty`,
              message: `Au plus ${milliToDecimal(parseQtyToMilli(ol.qtyOrdered)! - parseQtyToMilli(ol.qtyReceived)!)} restant à recevoir, sauf livraison en plus confirmée.`,
            },
          ],
        );
      // Delivered in addition: the order follows what really came (its total is recomputed below).
      if (over) {
        orderChanged = true;
        warnings.push(
          `${p.name} : ${milliToDecimal(receivedAfter - parseQtyToMilli(ol.qtyOrdered)!)} reçu en plus de la commande (${ol.qtyOrdered} commandé).`,
        );
      }
      await tx
        .update(purchaseOrderLine)
        .set({
          qtyReceived: sql`${purchaseOrderLine.qtyReceived} + ${l.qty}::numeric`,
          ...(over ? { qtyOrdered: milliToDecimal(receivedAfter) } : {}),
        })
        .where(eq(purchaseOrderLine.id, l.orderLineId));
    }
    // Règlement CE 178/2002: a food product comes in with its supplier lot number and its date.
    const lotProblem = receiptLotProblem(p, {
      lotNumber: l.lotNumber ?? null,
      bestBefore: l.bestBefore ?? null,
    });
    if (lotProblem) throw badRequest(lotProblem);
    const [line] = await tx
      .insert(goodsReceiptLine)
      .values({
        receiptId: r!.id,
        lineNo: i + 1,
        productId: p.id,
        qty: l.qty,
        unitPriceExcl: l.unitPriceExcl,
        lineIncl: centsToDecimal(amounts.lineInclCents),
        vatRate: p.vatRate,
        orderLineId: l.orderLineId,
      })
      .returning({ id: goodsReceiptLine.id });
    // Nothing printed on the pack (bread, bakery, loose goods): the lot is the day and the supplier.
    const typedLot = l.lotNumber?.trim() || null;
    const lotNumber =
      typedLot ??
      (p.kind === 'GOODS' && p.isFood && !p.lotPrinted
        ? autoLotNumber(input.date, await supplierCode(tx, input.supplierId))
        : null);
    if (p.kind === 'GOODS' && lotNumber)
      await tx.insert(productLot).values({
        productId: p.id,
        supplierId: input.supplierId,
        receiptId: r!.id,
        receiptLineId: line!.id,
        lotNumber,
        bestBefore: l.bestBefore ?? null,
        qty: l.qty,
        receivedOn: input.date,
        by,
      });
    if (p.kind === 'GOODS' && l.bestBefore)
      await tx.insert(productBatch).values({
        productId: p.id,
        bestBefore: l.bestBefore,
        qty: l.qty,
        note: `Réception ${number}`,
        by,
      });
    if (p.kind === 'GOODS') {
      await recordMovement(tx, {
        productId: p.id,
        qtyMilli: parseQtyToMilli(l.qty)!,
        kind: 'PURCHASE_IN',
        unitCost: l.unitPriceExcl,
        sourceType: 'receipt',
        sourceId: r!.id,
        by,
      });
    }
    // Accepted selling price, and the purchase price of the sheet only when the line asks for it
    // (R-PRD-05 history, R-PRD-06 labels). The three amounts stay coherent with the VAT rate.
    const newSale = input.newSalePrices[p.id];
    const pvChanged = newSale !== undefined && newSale !== p.salePrice;
    const sheetAmounts = l.updateProductPrice
      ? purchaseAmountsFromExcl(l.unitPriceExcl, p.vatRate)
      : null;
    if (l.updateProductPrice) {
      const problem = sheetAmounts
        ? purchasePricesProblem({ ...sheetAmounts, vatRate: p.vatRate })
        : 'Prix d’achat invalide.';
      if (problem)
        throw badRequest(problem, [{ path: `lines.${i}.unitPriceExcl`, message: problem }]);
    }
    const paChanged =
      sheetAmounts !== null &&
      (sheetAmounts.purchasePriceExcl !== p.purchasePriceExcl ||
        sheetAmounts.purchaseVatAmount !== p.purchaseVatAmount ||
        sheetAmounts.purchasePriceIncl !== p.purchasePriceIncl);
    // Art. L442-5: the rule of the product sheet holds here too, for a new selling price as for a
    // purchase price that reaches the sheet. A product with no selling price is not judged on it.
    const priced = pvChanged || (paChanged && Number(p.salePrice) > 0);
    const price = {
      kind: p.kind,
      salePrice: pvChanged ? newSale! : p.salePrice,
      purchasePriceExcl: l.unitPriceExcl,
      vatRate: p.vatRate,
    };
    const belowCost = priced ? salePriceProblem(price) : null;
    const refusal = priced
      ? salePriceProblem({ ...price, belowCostReason: l.belowCostReason })
      : null;
    if (refusal)
      throw badRequest(`${p.name} : ${refusal.message}`, [
        {
          path: pvChanged ? `newSalePrices.${p.id}` : `lines.${i}.belowCostReason`,
          message: refusal.message,
        },
      ]);
    if (paChanged || pvChanged) {
      const [after] = await tx
        .update(product)
        .set({
          ...(paChanged ? sheetAmounts : {}),
          ...(pvChanged ? { salePrice: newSale, labelPending: true } : {}),
        })
        .where(eq(product.id, p.id))
        .returning();
      await tx.insert(priceHistory).values({
        productId: p.id,
        purchasePriceExcl: after!.purchasePriceExcl,
        purchasePriceIncl: after!.purchasePriceIncl,
        salePrice: after!.salePrice,
        source: 'RECEIPT',
        by,
      });
      if (req)
        await audit(tx, req, {
          action: 'product.update',
          entity: 'product',
          entityId: p.id,
          before: {
            purchasePriceExcl: p.purchasePriceExcl,
            purchaseVatAmount: p.purchaseVatAmount,
            purchasePriceIncl: p.purchasePriceIncl,
            salePrice: p.salePrice,
          },
          after: {
            purchasePriceExcl: after!.purchasePriceExcl,
            purchaseVatAmount: after!.purchaseVatAmount,
            purchasePriceIncl: after!.purchasePriceIncl,
            salePrice: after!.salePrice,
            name: p.name,
            receipt: number,
            ...(belowCost ? { belowCostReason: l.belowCostReason } : {}),
          },
        });
    }
  }
  if (input.orderId) {
    const lines = await tx
      .select()
      .from(purchaseOrderLine)
      .where(eq(purchaseOrderLine.orderId, input.orderId));
    const complete = lines.every(
      (ol) => parseQtyToMilli(ol.qtyReceived)! >= parseQtyToMilli(ol.qtyOrdered)!,
    );
    const status = input.closeOrder ? 'CLOSED' : complete ? 'RECEIVED' : 'PARTIAL';
    await tx.update(purchaseOrder).set({ status }).where(eq(purchaseOrder.id, input.orderId));
    if (orderChanged) await recomputeTotals(tx, input.orderId);
  }
  return { id: r!.id, number, warnings };
}

export const orderRoutes: FastifyPluginAsyncZod<{ db: Db; config: Config }> = async (
  app,
  { db },
) => {
  const appros = { preHandler: app.requireRoles('APPROS') };
  const readers = { preHandler: app.requireRoles('APPROS', 'COMPTA') };

  const listQuery = z.object({
    supplierId: z.string().uuid().optional(),
    status: z.enum(['DRAFT', 'SENT', 'PARTIAL', 'RECEIVED', 'CLOSED', 'CANCELLED']).optional(),
    from: z.string().date().optional(),
    to: z.string().date().optional(),
  });
  const listOrders = async (q: z.infer<typeof listQuery>) => {
    const f: SQL[] = [];
    if (q.supplierId) f.push(eq(purchaseOrder.supplierId, q.supplierId));
    if (q.status) f.push(eq(purchaseOrder.status, q.status));
    if (q.from) f.push(gte(purchaseOrder.date, q.from));
    if (q.to) f.push(lte(purchaseOrder.date, q.to));
    return db
      .select({
        id: purchaseOrder.id,
        number: purchaseOrder.number,
        date: purchaseOrder.date,
        status: purchaseOrder.status,
        supplierId: purchaseOrder.supplierId,
        supplierName: supplier.name,
        totalExcl: purchaseOrder.totalExcl,
        totalVat: purchaseOrder.totalVat,
        totalIncl: purchaseOrder.totalIncl,
        comment: purchaseOrder.comment,
      })
      .from(purchaseOrder)
      .innerJoin(supplier, eq(supplier.id, purchaseOrder.supplierId))
      .where(and(...f))
      .orderBy(desc(purchaseOrder.date), desc(purchaseOrder.number))
      .limit(1000);
  };

  /** R-CMD-08: filterable list with totals. */
  app.get('/purchase-orders', { ...readers, schema: { querystring: listQuery } }, async (req) =>
    listOrders(req.query),
  );

  app.get(
    '/purchase-orders.xlsx',
    { ...readers, schema: { querystring: listQuery } },
    async (req, reply) => {
      const rows = await listOrders(req.query);
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('Commandes');
      ws.columns = [
        { header: 'N°', key: 'number', width: 16 },
        { header: 'Date', key: 'date', width: 12 },
        { header: 'Fournisseur', key: 'supplierName', width: 32 },
        { header: 'État', key: 'status', width: 20 },
        { header: 'Total HT', key: 'totalExcl', width: 12, style: { numFmt: '#,##0.00 €' } },
        { header: 'TVA', key: 'totalVat', width: 10, style: { numFmt: '#,##0.00 €' } },
        { header: 'Total TTC', key: 'totalIncl', width: 12, style: { numFmt: '#,##0.00 €' } },
      ];
      ws.getRow(1).font = { bold: true };
      for (const r of rows)
        ws.addRow({
          ...r,
          status: PO_STATUS_LABELS[r.status],
          totalExcl: Number(r.totalExcl),
          totalVat: Number(r.totalVat),
          totalIncl: Number(r.totalIncl),
        });
      const buf = await wb.xlsx.writeBuffer();
      return reply
        .header('content-disposition', 'attachment; filename="commandes.xlsx"')
        .type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        .send(Buffer.from(buf));
    },
  );

  /** R-CMD-01: a new order is prefilled with the supplier's active products to reorder. */
  app.post('/purchase-orders', { ...appros, schema: { body: orderCreateSchema } }, async (req) => {
    const b = req.body;
    return db.transaction(async (tx) => {
      const s = await tx.query.supplier.findFirst({ where: eq(supplier.id, b.supplierId) });
      if (!s) throw notFound('Fournisseur introuvable.');
      const date = b.date ?? toShopDate(new Date());
      const year = Number(date.slice(0, 4));
      const number = formatDocNumber('CF', year, await nextNumber(tx, `po:${year}`));
      const [o] = await tx
        .insert(purchaseOrder)
        .values({
          number,
          supplierId: s.id,
          date,
          comment: b.comment ?? null,
          createdBy: req.user!.id,
        })
        .returning();
      // « Qté Commande » starts at 0 on every reference: the draft has no line until one is typed.
      const lines = b.lines ?? [];
      await writeLines(tx, o!.id, lines);
      await audit(tx, req, {
        action: 'order.create',
        entity: 'purchase_order',
        entityId: o!.id,
        after: { number, supplier: s.code },
      });
      return { id: o!.id, number };
    });
  });

  app.get('/purchase-orders/:id', { ...readers, schema: idParams }, async (req) => {
    const o = await orderDetail(db, req.params.id);
    if (!o) throw notFound('Commande introuvable.');
    return o;
  });

  /**
   * R-EVO-10: every active reference of the order's supplier, with its stock, minimum stock and
   * the suggested quantity, to order from the full list and not only from what is under the minimum.
   */
  app.get(
    '/purchase-orders/:id/supplier-products',
    { ...readers, schema: idParams },
    async (req) => {
      const [o] = await db.select().from(purchaseOrder).where(eq(purchaseOrder.id, req.params.id));
      if (!o) throw notFound('Commande introuvable.');
      const prods = await db
        .select()
        .from(product)
        .where(
          and(
            eq(product.supplierId, o.supplierId),
            inArray(product.status, ['ACTIVE', 'ON_ORDER']),
            eq(product.kind, 'GOODS'),
          ),
        )
        .orderBy(asc(product.name));
      const reserved = await reservedByProduct(
        db,
        prods.map((p) => p.id),
      );
      const last = await lastOrderedQty(
        db,
        o.supplierId,
        o.id,
        prods.map((p) => p.id),
      );
      return prods.map((p) => ({
        productId: p.id,
        lastOrderedQty: last.get(p.id) ?? null,
        code: p.code,
        name: p.name,
        unit: p.unit,
        stockQty: p.stockQty,
        minStock: p.minStock,
        purchasePriceExcl: p.purchasePriceExcl ?? '0',
        vatRate: p.vatRate,
        suggestedQty: milliToDecimal(
          suggestedOrderQtyMilli(
            p.minStock === null ? null : parseQtyToMilli(p.minStock),
            parseQtyToMilli(p.stockQty)!,
            reserved.get(p.id) ?? 0,
          ),
        ),
      }));
    },
  );

  /** Lines, date and comment of a draft (R-CMD-02, R-CMD-07). */
  app.put(
    '/purchase-orders/:id',
    { ...appros, schema: { ...idParams, body: orderSchema } },
    async (req) =>
      db.transaction(async (tx) => {
        const [o] = await tx
          .select()
          .from(purchaseOrder)
          .where(eq(purchaseOrder.id, req.params.id))
          .for('update');
        if (!o) throw notFound('Commande introuvable.');
        if (o.status !== 'DRAFT') throw conflict('Seule une commande en brouillon est modifiable.');
        if (req.body.date || req.body.comment !== undefined)
          await tx
            .update(purchaseOrder)
            .set({
              ...(req.body.date ? { date: req.body.date } : {}),
              ...(req.body.comment !== undefined ? { comment: req.body.comment } : {}),
            })
            .where(eq(purchaseOrder.id, o.id));
        await writeLines(tx, o.id, req.body.lines);
        await audit(tx, req, {
          action: 'order.update',
          entity: 'purchase_order',
          entityId: o.id,
          after: { lines: req.body.lines.length },
        });
        return orderDetail(tx, o.id);
      }),
  );

  app.delete('/purchase-orders/:id', { ...appros, schema: idParams }, async (req, reply) => {
    await db.transaction(async (tx) => {
      const [o] = await tx
        .select()
        .from(purchaseOrder)
        .where(eq(purchaseOrder.id, req.params.id))
        .for('update');
      if (!o) throw notFound('Commande introuvable.');
      // R-EVO-12: a cancelled order (never received) can be deleted too.
      if (o.status !== 'DRAFT' && o.status !== 'CANCELLED')
        throw conflict('Seule une commande en brouillon ou annulée peut être supprimée.');
      await tx.delete(purchaseOrder).where(eq(purchaseOrder.id, o.id));
      await audit(tx, req, {
        action: 'order.delete',
        entity: 'purchase_order',
        entityId: o.id,
        before: { number: o.number },
      });
    });
    return reply.status(204).send();
  });

  app.post('/purchase-orders/:id/cancel', { ...appros, schema: idParams }, async (req) =>
    db.transaction(async (tx) => {
      const [o] = await tx
        .select()
        .from(purchaseOrder)
        .where(eq(purchaseOrder.id, req.params.id))
        .for('update');
      if (!o) throw notFound('Commande introuvable.');
      if (o.status !== 'DRAFT' && o.status !== 'SENT')
        throw conflict('Une commande déjà reçue ne peut pas être annulée.');
      await tx.update(purchaseOrder).set({ status: 'CANCELLED' }).where(eq(purchaseOrder.id, o.id));
      await audit(tx, req, { action: 'order.cancel', entity: 'purchase_order', entityId: o.id });
      return { ok: true };
    }),
  );

  app.get('/purchase-orders/:id/pdf', { ...readers, schema: idParams }, async (req, reply) => {
    const pdf = await orderPdf(db, req.params.id);
    const o = await db.query.purchaseOrder.findFirst({
      where: eq(purchaseOrder.id, req.params.id),
      columns: { number: true },
    });
    return reply
      .header('content-disposition', `inline; filename="${o!.number}.pdf"`)
      .type('application/pdf')
      .send(pdf);
  });

  /** The wording proposed in the sending window: the « Commande fournisseur » e-mail, filled in. */
  app.get('/purchase-orders/:id/mail-draft', { ...appros, schema: idParams }, async (req) => {
    const o = await db.query.purchaseOrder.findFirst({
      where: eq(purchaseOrder.id, req.params.id),
      columns: { number: true },
    });
    if (!o) throw notFound('Commande introuvable.');
    return renderPlainDraft(db, 'purchase_order', {
      numero: o.number,
      date: shopFormat('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }).format(new Date()),
    });
  });

  /** R-CMD-04: e-mailed with the PDF attached; the order becomes "sent". */
  app.post(
    '/purchase-orders/:id/send',
    { ...appros, schema: { ...idParams, body: orderSendSchema } },
    async (req) =>
      db.transaction(async (tx) => {
        const [o] = await tx
          .select()
          .from(purchaseOrder)
          .where(eq(purchaseOrder.id, req.params.id))
          .for('update');
        if (!o) throw notFound('Commande introuvable.');
        if (o.status !== 'DRAFT' && o.status !== 'SENT')
          throw conflict('Cette commande n’est plus à envoyer.');
        const [{ n }] = (await tx
          .select({ n: sql<number>`count(*)::int` })
          .from(purchaseOrderLine)
          .where(eq(purchaseOrderLine.orderId, o.id))) as [{ n: number }];
        if (!n) throw badRequest('La commande est vide.');
        const pdf = await orderPdf(tx, o.id);
        // The text typed in the window, inside the common layout (header, footer) of the e-mails.
        const mail = await renderPlainEmail(tx, req.body.subject, req.body.message);
        await queueEmail(tx, {
          channel: 'ORDERS',
          to: req.body.to,
          subject: mail.subject,
          text: mail.text,
          html: mail.html,
          attachments: [...mail.attachments, pdfAttachment(`${o.number}.pdf`, pdf)],
        });
        await tx
          .update(purchaseOrder)
          .set({ status: 'SENT', sentAt: new Date(), sentTo: req.body.to })
          .where(eq(purchaseOrder.id, o.id));
        await audit(tx, req, {
          action: 'order.send',
          entity: 'purchase_order',
          entityId: o.id,
          after: { to: req.body.to },
        });
        return { ok: true };
      }),
  );

  /** R-CMD-05/06: receive all or part of an order. */
  app.post(
    '/purchase-orders/:id/receipts',
    { ...appros, schema: { ...idParams, body: receiptSchema } },
    async (req) =>
      db.transaction(async (tx) => {
        const [o] = await tx
          .select()
          .from(purchaseOrder)
          .where(eq(purchaseOrder.id, req.params.id))
          .for('update');
        if (!o) throw notFound('Commande introuvable.');
        if (!['SENT', 'PARTIAL', 'DRAFT'].includes(o.status))
          throw conflict('Cette commande ne peut plus être réceptionnée.');
        const r = await recordReceipt(
          tx,
          {
            supplierId: o.supplierId,
            orderId: o.id,
            date: req.body.date ?? toShopDate(new Date()),
            comment: req.body.comment ?? null,
            lines: req.body.lines,
            closeOrder: req.body.closeOrder,
            newSalePrices: req.body.newSalePrices,
          },
          req.user!.id,
          req,
        );
        await audit(tx, req, {
          action: 'receipt.create',
          entity: 'purchase_order',
          entityId: o.id,
          after: {
            receipt: r.number,
            lines: req.body.lines.length,
            close: req.body.closeOrder,
            warnings: r.warnings,
          },
        });
        return r;
      }),
  );

  /** R-CMD-06: close an order without waiting for the remaining quantities. */
  app.post('/purchase-orders/:id/close', { ...appros, schema: idParams }, async (req) =>
    db.transaction(async (tx) => {
      const [o] = await tx
        .select()
        .from(purchaseOrder)
        .where(eq(purchaseOrder.id, req.params.id))
        .for('update');
      if (!o) throw notFound('Commande introuvable.');
      if (o.status !== 'PARTIAL' && o.status !== 'SENT')
        throw conflict('Seule une commande envoyée ou partiellement reçue peut être soldée.');
      await tx.update(purchaseOrder).set({ status: 'CLOSED' }).where(eq(purchaseOrder.id, o.id));
      await audit(tx, req, { action: 'order.close', entity: 'purchase_order', entityId: o.id });
      return { ok: true };
    }),
  );

  /** A receipt without an order (direct delivery). */
  app.post(
    '/receipts',
    { ...appros, schema: { body: receiptSchema.extend({ supplierId: z.string().uuid() }) } },
    async (req) =>
      db.transaction(async (tx) => {
        if (req.body.lines.some((l) => l.orderLineId))
          throw badRequest('Réception hors commande : pas de ligne de commande.');
        const r = await recordReceipt(
          tx,
          {
            supplierId: req.body.supplierId,
            orderId: null,
            date: req.body.date ?? toShopDate(new Date()),
            comment: req.body.comment ?? null,
            lines: req.body.lines,
            closeOrder: false,
            newSalePrices: req.body.newSalePrices,
          },
          req.user!.id,
          req,
        );
        await audit(tx, req, {
          action: 'receipt.create',
          entity: 'supplier',
          entityId: req.body.supplierId,
          after: { receipt: r.number, warnings: r.warnings },
        });
        return r;
      }),
  );

  /**
   * R-EVO-11: a manager corrects the quantities and prices of a validated receipt. The stock
   * follows through a CORRECTION movement, the order lines are recounted, the change is audited.
   * Refused once an invoice that includes this receipt is paid.
   */
  app.post(
    '/receipts/:id/correct',
    { ...appros, schema: { ...idParams, body: receiptCorrectionSchema } },
    async (req) =>
      db.transaction(async (tx) => {
        const [r] = await tx
          .select()
          .from(goodsReceipt)
          .where(eq(goodsReceipt.id, req.params.id))
          .for('update');
        if (!r) throw notFound('Réception introuvable.');
        const [paid] = await tx
          .select({ n: sql<number>`count(*)::int` })
          .from(invoiceReceipt)
          .innerJoin(supplierInvoice, eq(supplierInvoice.id, invoiceReceipt.invoiceId))
          .where(and(eq(invoiceReceipt.receiptId, r.id), eq(supplierInvoice.status, 'PAID')));
        if (paid!.n > 0)
          throw conflict('Une facture réglée inclut cette réception : elle n’est plus modifiable.');
        const lines = await tx
          .select()
          .from(goodsReceiptLine)
          .where(eq(goodsReceiptLine.receiptId, r.id));
        const changes: { lineId: string; before: object; after: object }[] = [];
        for (const c of req.body.lines) {
          const l = lines.find((x) => x.id === c.lineId);
          if (!l) throw badRequest('Ligne de réception inconnue.');
          const deltaMilli = parseQtyToMilli(c.qty)! - parseQtyToMilli(l.qty)!;
          const priceChanged = parsePrice4(c.unitPriceExcl) !== parsePrice4(l.unitPriceExcl);
          if (deltaMilli === 0 && !priceChanged) continue;
          const [p] = await tx.select().from(product).where(eq(product.id, l.productId));
          if (!p) throw badRequest('Produit inconnu.');
          await tx
            .update(goodsReceiptLine)
            .set({
              qty: c.qty,
              unitPriceExcl: c.unitPriceExcl,
              // The TTC of the line follows the corrected quantity and price (R-TVA-02).
              lineIncl: centsToDecimal(
                receiptAmountsFromUnitExcl(
                  parseQtyToMilli(c.qty)!,
                  parsePrice4(c.unitPriceExcl)!,
                  l.vatRate,
                ).lineInclCents,
              ),
            })
            .where(eq(goodsReceiptLine.id, l.id));
          // The lot of this line follows the corrected quantity (traceability).
          if (deltaMilli !== 0 && parseQtyToMilli(c.qty)! > 0)
            await tx
              .update(productLot)
              .set({ qty: c.qty })
              .where(eq(productLot.receiptLineId, l.id));
          if (p.kind === 'GOODS' && deltaMilli !== 0)
            await recordMovement(tx, {
              productId: p.id,
              qtyMilli: deltaMilli,
              kind: 'CORRECTION',
              unitCost: c.unitPriceExcl,
              sourceType: 'receipt',
              sourceId: r.id,
              comment: `Correction de la réception ${r.number}`,
              by: req.user!.id,
            });
          if (l.orderLineId && deltaMilli !== 0)
            await tx
              .update(purchaseOrderLine)
              .set({
                qtyReceived: sql`${purchaseOrderLine.qtyReceived} + ${milliToDecimal(deltaMilli)}::numeric`,
              })
              .where(eq(purchaseOrderLine.id, l.orderLineId));
          // The sheet price follows (three coherent amounts) only if it still carries the receipt price.
          if (
            priceChanged &&
            parsePrice4(p.purchasePriceExcl ?? '0') === parsePrice4(l.unitPriceExcl)
          ) {
            const [after] = await tx
              .update(product)
              .set(purchaseAmountsFromExcl(c.unitPriceExcl, p.vatRate)!)
              .where(eq(product.id, p.id))
              .returning();
            await tx.insert(priceHistory).values({
              productId: p.id,
              purchasePriceExcl: after!.purchasePriceExcl,
              purchasePriceIncl: after!.purchasePriceIncl,
              salePrice: after!.salePrice,
              source: 'RECEIPT',
              by: req.user!.id,
            });
          }
          changes.push({
            lineId: l.id,
            before: { qty: l.qty, unitPriceExcl: l.unitPriceExcl },
            after: { qty: c.qty, unitPriceExcl: c.unitPriceExcl },
          });
        }
        if (r.orderId) {
          const [o] = await tx.select().from(purchaseOrder).where(eq(purchaseOrder.id, r.orderId));
          if (o && (o.status === 'PARTIAL' || o.status === 'RECEIVED')) {
            const ols = await tx
              .select()
              .from(purchaseOrderLine)
              .where(eq(purchaseOrderLine.orderId, o.id));
            const complete = ols.every(
              (ol) => parseQtyToMilli(ol.qtyReceived)! >= parseQtyToMilli(ol.qtyOrdered)!,
            );
            await tx
              .update(purchaseOrder)
              .set({ status: complete ? 'RECEIVED' : 'PARTIAL' })
              .where(eq(purchaseOrder.id, o.id));
          }
        }
        await audit(tx, req, {
          action: 'receipt.correct',
          entity: 'goods_receipt',
          entityId: r.id,
          after: { number: r.number, comment: req.body.comment ?? null, changes },
        });
        return { id: r.id, changed: changes.length };
      }),
  );

  app.get('/receipts/:id', { ...readers, schema: idParams }, async (req) => {
    const r = await db.query.goodsReceipt.findFirst({ where: eq(goodsReceipt.id, req.params.id) });
    if (!r) throw notFound('Réception introuvable.');
    const lines = await db
      .select({
        id: goodsReceiptLine.id,
        productId: goodsReceiptLine.productId,
        name: product.name,
        code: product.code,
        qty: goodsReceiptLine.qty,
        unitPriceExcl: goodsReceiptLine.unitPriceExcl,
        lineIncl: goodsReceiptLine.lineIncl,
        vatRate: goodsReceiptLine.vatRate,
      })
      .from(goodsReceiptLine)
      .innerJoin(product, eq(product.id, goodsReceiptLine.productId))
      .where(eq(goodsReceiptLine.receiptId, r.id))
      .orderBy(goodsReceiptLine.lineNo);
    // The TTC recorded at reception counts, so that the total is the one of the shop receipt.
    const t = receiptTotals(lines);
    // R-EVO-11: who keyed the quantities in.
    const by = r.receivedBy
      ? await db.query.member.findFirst({
          where: eq(member.id, r.receivedBy),
          columns: { firstName: true, lastName: true },
        })
      : null;
    return {
      ...r,
      receivedByName: by ? `${by.firstName} ${by.lastName}` : null,
      createdAt: r.createdAt.toISOString(),
      lines,
      totalExcl: centsToDecimal(t.exclCents),
      totalVat: centsToDecimal(t.vatCents),
      totalIncl: centsToDecimal(t.inclCents),
    };
  });

  /** Pricing rules for the receipt screen (R-CMD-05 suggested price, R-PRD-03). */
  app.get(
    '/catalog/pricing',
    { preHandler: app.requireRoles('APPROS', 'PRODUITS') },
    async (): Promise<Settings['catalog.pricing']> => (await loadSettings(db))['catalog.pricing'],
  );
};
