import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { requireOrganization, requireSession } from "@/src/lib/auth/session";
import {
  ApiError,
  apiSuccessResponse,
  handleApiError,
  readJsonObject,
} from "@/src/lib/http/api-response";

/* eslint-disable @typescript-eslint/no-explicit-any */
type JsonObject = Record<string, unknown>;
type Row = Record<string, any>;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const adjustmentReasons = ["damaged", "expired", "found", "shrinkage", "audit_correction"];

function badRequest(message: string, field?: string): never {
  throw new ApiError(400, message, "VALIDATION_ERROR", field ? { [field]: [message] } : undefined);
}

function conflict(message: string): never {
  throw new ApiError(409, message, "CONFLICT");
}

function notFound(label = "Record"): never {
  throw new ApiError(404, `${label} not found.`, "NOT_FOUND");
}

function identifier(value: unknown, field: string): string {
  if (typeof value !== "string" || !uuidPattern.test(value)) badRequest(`${field} must be a valid identifier.`, field);
  return value;
}

function text(value: unknown, field: string, optional = false): string {
  if (optional && value === undefined) return "";
  if (typeof value !== "string" || !value.trim()) badRequest(`${field} is required.`, field);
  return value.trim();
}

function dateValue(value: unknown, field: string): Date {
  if (typeof value !== "string" || !value.trim()) badRequest(`${field} must be a valid date.`, field);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) badRequest(`${field} must be a valid date.`, field);
  return date;
}

function positiveInt(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
    badRequest(`${field} must be a positive whole number.`, field);
  }
  return value;
}

function signedInt(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value === 0) {
    badRequest(`${field} must be a non-zero whole number.`, field);
  }
  return value;
}

function positiveAmount(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    badRequest(`${field} must be a positive amount.`, field);
  }
  return Math.round(value * 100) / 100;
}

function decimal(value: unknown): number {
  if (value === null || value === undefined) return 0;
  return Number(value);
}

function iso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

function queryPagination(request: NextRequest) {
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page") || 1) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(request.nextUrl.searchParams.get("pageSize") || 50) || 50));
  return { page, pageSize };
}

function queryFilter(request: NextRequest) {
  return {
    search: request.nextUrl.searchParams.get("search")?.trim() || "",
    status: request.nextUrl.searchParams.get("status")?.trim() || "",
    sortBy: request.nextUrl.searchParams.get("sortBy")?.trim() || "",
    sortOrder: request.nextUrl.searchParams.get("sortOrder") === "asc" ? "asc" : "desc",
  };
}

function ensureItems(value: unknown, name: string): JsonObject[] {
  if (!Array.isArray(value) || value.length === 0) badRequest(`${name} must contain at least one item.`, name);
  const seen = new Set<string>();
  return value.map((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) badRequest(`${name}[${index}] must be an object.`, name);
    const item = entry as JsonObject;
    const productId = identifier(item.productId, `${name}[${index}].productId`);
    if (seen.has(productId)) badRequest(`${name} cannot contain duplicate products.`, name);
    seen.add(productId);
    return { ...item, productId };
  });
}

async function bodyObject(request: NextRequest): Promise<JsonObject> {
  const body = await readJsonObject(request);
  if (!body) badRequest("Request body must be valid JSON object.");
  return body;
}

async function scoped<T>(request: NextRequest, action: (organizationId: string, session: Awaited<ReturnType<typeof requireSession>>) => Promise<T>) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    return apiSuccessResponse(request, await action(organizationId, session));
  } catch (error) {
    return handleApiError(request, error);
  }
}

function inventoryShape(item: Row) {
  return {
    id: item.id,
    productId: item.productId,
    sku: item.product.sku,
    productName: item.product.name,
    category: item.product.category?.name ?? "",
    warehouseId: item.warehouseId,
    warehouseName: item.warehouse.name,
    binLocation: item.binLocation,
    onHand: item.onHand,
    reserved: item.reserved,
    available: item.available,
    reorderLevel: item.product.reorderLevel,
    unitCost: decimal(item.unitCost),
    stockValue: decimal(item.stockValue),
    status: item.status,
    lastCountedAt: iso(item.lastCountedAt),
  };
}

function ledgerShape(entry: Row) {
  return {
    id: entry.id,
    reference: entry.reference,
    timestamp: entry.timestamp.toISOString(),
    sku: entry.product.sku,
    productName: entry.product.name,
    warehouseName: entry.warehouse.name,
    type: entry.type,
    quantityChange: entry.quantityChange,
    balanceAfter: entry.balanceAfter,
    actor: entry.actor,
    ...(entry.notes ? { notes: entry.notes } : {}),
  };
}

function transferShape(t: Row) {
  return {
    id: t.id,
    transferNo: t.transferNo,
    fromWarehouse: t.fromWarehouse.name,
    toWarehouse: t.toWarehouse.name,
    itemsCount: t.itemsCount,
    totalQty: t.totalQty,
    status: t.status,
    requestedBy: t.requestedBy,
    scheduledDate: t.scheduledDate.toISOString(),
  };
}

function countShape(c: Row) {
  return {
    id: c.id,
    countNo: c.countNo,
    warehouseName: c.warehouse.name,
    scope: c.scope,
    skusCounted: c.skusCounted,
    totalSkus: c.totalSkus,
    varianceCount: c.varianceCount,
    status: c.status,
    assignedTo: c.assignedTo,
    scheduledDate: c.scheduledDate.toISOString(),
  };
}

function adjustmentShape(a: Row) {
  return {
    id: a.id,
    adjustmentNo: a.adjustmentNo,
    warehouseName: a.warehouse.name,
    sku: a.product.sku,
    productName: a.product.name,
    reason: a.reason,
    quantityChange: a.quantityChange,
    status: a.status,
    createdAt: a.createdAt.toISOString(),
    createdBy: a.createdBy,
  };
}

function orderShape(o: Row) {
  return {
    id: o.id,
    orderNo: o.orderNo,
    customerName: o.customer.name,
    customerEmail: o.customer.email,
    warehouseName: o.warehouse.name,
    itemCount: o.itemCount,
    totalAmount: decimal(o.totalAmount),
    paymentStatus: o.paymentStatus,
    status: o.status,
    orderDate: o.orderDate.toISOString(),
  };
}

function purchaseOrderShape(o: Row) {
  return {
    id: o.id,
    poNumber: o.poNumber,
    supplierName: o.supplier.name,
    warehouseName: o.warehouse.name,
    itemCount: o.itemCount,
    totalAmount: decimal(o.totalAmount),
    status: o.status,
    expectedDate: o.expectedDate.toISOString(),
  };
}

function receiptShape(r: Row) {
  return {
    id: r.id,
    grnNo: r.grnNo,
    poNo: r.purchaseOrder.poNumber,
    supplier: r.purchaseOrder.supplier.name,
    warehouse: r.warehouse?.name ?? r.purchaseOrder.warehouse.name,
    receivedQty: r.receivedQty,
    date: r.date.toISOString(),
    status: r.status,
  };
}

function billShape(b: Row) {
  return {
    id: b.id,
    billNo: b.billNo,
    supplier: b.supplier.name,
    amount: decimal(b.amount),
    dueDate: b.dueDate.toISOString(),
    status: b.status,
  };
}

function invoiceShape(i: Row) {
  return {
    id: i.id,
    invoiceNo: i.invoiceNo,
    customer: i.salesOrder.customer.name,
    gstin: i.salesOrder.customer.gstin,
    taxable: decimal(i.taxable),
    gst: decimal(i.gst),
    total: decimal(i.total),
    dueDate: i.dueDate.toISOString(),
    status: i.status,
  };
}

function paymentShape(p: Row) {
  return {
    id: p.id,
    receiptNo: p.receiptNo,
    invoiceNo: p.invoice.invoiceNo,
    customer: p.invoice.salesOrder.customer.name,
    method: p.method,
    amount: decimal(p.amount),
    date: p.date.toISOString(),
    status: p.status,
  };
}

function creditNoteShape(c: Row) {
  return {
    id: c.id,
    noteNo: c.noteNo,
    invoiceNo: c.invoice.invoiceNo,
    customer: c.invoice.salesOrder.customer.name,
    reason: c.reason,
    amount: decimal(c.amount),
    date: c.date.toISOString(),
    status: c.status,
  };
}

function returnShape(r: Row) {
  return {
    id: r.id,
    rmaNo: r.rmaNo,
    orderNo: r.salesOrder.orderNo,
    customer: r.salesOrder.customer.name,
    items: r.items.map((item: Row) => ({
      productId: item.productId,
      productName: item.product.name,
      sku: item.product.sku,
      quantity: item.quantity,
    })),
    disposition: r.disposition,
    date: r.date.toISOString(),
    status: r.status,
  };
}

const includeOrder = { customer: true, warehouse: true };
const includePurchaseOrder = { supplier: true, warehouse: true };
const includeReceipt = { purchaseOrder: { include: { supplier: true, warehouse: true } }, warehouse: true };
const includeInvoice = { salesOrder: { include: { customer: true } } };
const includePayment = { invoice: { include: { salesOrder: { include: { customer: true } } } } };
const includeCreditNote = includePayment;
const includeReturn = { salesOrder: { include: { customer: true } }, items: { include: { product: true } } };

async function scopedProducts(organizationId: string, ids: string[]) {
  const products = await prisma.product.findMany({ where: { organizationId, id: { in: ids } } });
  if (products.length !== ids.length) notFound("Product");
  return products as Row[];
}

async function scopedWarehouse(organizationId: string, id: string) {
  const value = await prisma.warehouse.findFirst({ where: { organizationId, id } });
  if (!value) notFound("Warehouse");
  return value;
}

async function scopedEntity(model: any, organizationId: string, id: string, label: string) {
  const value = await model.findFirst({ where: { organizationId, id } });
  if (!value) notFound(label);
  return value as Row;
}

function stockState(onHand: number, reserved: number, reorderLevel: number) {
  const available = onHand - reserved;
  return {
    available,
    status: available <= 0 ? "out_of_stock" : available <= reorderLevel ? "low_stock" : "in_stock",
    stockValue: Math.round(onHand * 100) / 100,
  };
}

async function upsertInventory(tx: any, organizationId: string, product: Row, warehouseId: string, delta: number, reserveDelta = 0) {
  const current = await tx.inventoryItem.findUnique({
    where: { organizationId_productId_warehouseId: { organizationId, productId: product.id, warehouseId } },
  });
  const onHand = (current?.onHand ?? 0) + delta;
  const reserved = (current?.reserved ?? 0) + reserveDelta;
  if (onHand < 0 || reserved < 0 || reserved > onHand) conflict("The stock change would result in insufficient available inventory.");
  const state = stockState(onHand, reserved, product.reorderLevel);
  const value = Math.round(onHand * decimal(current?.unitCost ?? product.costPrice) * 100) / 100;
  const item = await tx.inventoryItem.upsert({
    where: { organizationId_productId_warehouseId: { organizationId, productId: product.id, warehouseId } },
    create: {
      organizationId, productId: product.id, warehouseId, onHand, reserved, available: state.available,
      unitCost: product.costPrice, stockValue: value, status: state.status,
    },
    update: { onHand, reserved, available: state.available, stockValue: value, status: state.status },
  });
  const aggregateAvailable = product.available + delta - reserveDelta;
  await tx.product.update({
    where: { id: product.id, organizationId },
    data: {
      onHand: { increment: delta }, reserved: { increment: reserveDelta },
      available: { increment: delta - reserveDelta },
      status: aggregateAvailable <= 0 ? "out_of_stock" : aggregateAvailable <= product.reorderLevel ? "low_stock" : "active",
      warehouseName: (await tx.warehouse.findFirst({ where: { id: warehouseId, organizationId } }))?.name ?? "Unassigned",
    },
  });
  return item;
}

async function addLedger(tx: any, organizationId: string, productId: string, warehouseId: string, reference: string, type: string, quantityChange: number, balanceAfter: number, actor: string, notes?: string) {
  return tx.stockLedgerEntry.create({
    data: { organizationId, productId, warehouseId, reference, type, quantityChange, balanceAfter, actor, ...(notes ? { notes } : {}) },
  });
}

async function listRows(model: any, request: NextRequest, organizationId: string, include: object, searchableFields: string[], sortableFields: string[], mapper: (row: Row) => unknown, statuses?: string[]) {
  const { search, status, sortBy, sortOrder } = queryFilter(request);
  const { page, pageSize } = queryPagination(request);
  const where: Row = { organizationId };
  if (status && statuses && !statuses.includes(status)) badRequest("status is invalid.", "status");
  if (status) where.status = status;
  if (search) where.OR = searchableFields.map((field) => ({ [field]: { contains: search, mode: "insensitive" } }));
  const orderBy = sortBy && sortableFields.includes(sortBy) ? { [sortBy]: sortOrder } : { createdAt: "desc" };
  const rows = await model.findMany({ where, include, orderBy, skip: (page - 1) * pageSize, take: pageSize });
  return rows.map(mapper);
}

function reference(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`;
}

async function createTransfer(request: NextRequest, organizationId: string, session: Awaited<ReturnType<typeof requireSession>>) {
  const body = await bodyObject(request);
  const fromWarehouseId = identifier(body.fromWarehouseId, "fromWarehouseId");
  const toWarehouseId = identifier(body.toWarehouseId, "toWarehouseId");
  if (fromWarehouseId === toWarehouseId) badRequest("Source and destination warehouses must differ.");
  await Promise.all([scopedWarehouse(organizationId, fromWarehouseId), scopedWarehouse(organizationId, toWarehouseId)]);
  const items = ensureItems(body.items, "items").map((item, index) => ({
    productId: item.productId as string,
    quantity: positiveInt(item.quantity, `items[${index}].quantity`),
  }));
  await scopedProducts(organizationId, items.map((item) => item.productId));
  const row = await prisma.stockTransfer.create({
    data: {
      organizationId,
      transferNo: reference("ST"),
      fromWarehouseId,
      toWarehouseId,
      itemsCount: items.length,
      totalQty: items.reduce((sum, item) => sum + item.quantity, 0),
      requestedBy: session.user.fullName,
      scheduledDate: dateValue(body.scheduledDate, "scheduledDate"),
      items: { create: items },
    },
    include: { fromWarehouse: true, toWarehouse: true, items: true },
  });
  return transferShape(row);
}

async function transitionTransfer(request: NextRequest, organizationId: string, idValue: unknown, transition: "dispatch" | "receive", actor: string) {
  const id = identifier(idValue, "id");
  return prisma.$transaction(async (tx: any) => {
    const row = await tx.stockTransfer.findFirst({
      where: { id, organizationId },
      include: { items: { include: { product: true } }, fromWarehouse: true, toWarehouse: true },
    });
    if (!row) notFound("Stock transfer");
    if (transition === "dispatch") {
      if (row.status !== "draft") conflict("Only draft transfers can be dispatched.");
      for (const line of row.items) {
        const current = await tx.inventoryItem.findUnique({
          where: { organizationId_productId_warehouseId: { organizationId, productId: line.productId, warehouseId: row.fromWarehouseId } },
        });
        if (!current || current.available < line.quantity) conflict(`Insufficient stock for ${line.product.sku}.`);
        const updated = await upsertInventory(tx, organizationId, line.product, row.fromWarehouseId, -line.quantity);
        await addLedger(tx, organizationId, line.productId, row.fromWarehouseId, row.transferNo, "TRANSFER_OUT", -line.quantity, updated.onHand, actor);
      }
      await tx.stockTransfer.update({ where: { id, organizationId }, data: { status: "in_transit" } });
    } else {
      if (row.status !== "in_transit") conflict("Only in-transit transfers can be received.");
      for (const line of row.items) {
        const updated = await upsertInventory(tx, organizationId, line.product, row.toWarehouseId, line.quantity);
        await addLedger(tx, organizationId, line.productId, row.toWarehouseId, row.transferNo, "TRANSFER_IN", line.quantity, updated.onHand, actor);
      }
      await tx.stockTransfer.update({ where: { id, organizationId }, data: { status: "completed" } });
    }
    const updated = await tx.stockTransfer.findFirst({
      where: { id, organizationId }, include: { fromWarehouse: true, toWarehouse: true },
    });
    return transferShape(updated);
  });
}

async function createStockCount(request: NextRequest, organizationId: string) {
  const body = await bodyObject(request);
  const warehouseId = identifier(body.warehouseId, "warehouseId");
  await scopedWarehouse(organizationId, warehouseId);
  const scheduledDate = dateValue(body.scheduledDate, "scheduledDate");
  const scope = body.scope;
  if (!["full", "cycle", "category"].includes(String(scope))) badRequest("scope must be full, cycle, or category.", "scope");
  let productIds: string[] = [];
  let categoryId: string | null = null;
  if (scope === "cycle") {
    if (!Array.isArray(body.productIds) || body.productIds.length === 0) badRequest("productIds are required for cycle counts.", "productIds");
    productIds = body.productIds.map((value, index) => identifier(value, `productIds[${index}]`));
    await scopedProducts(organizationId, productIds);
  } else if (scope === "category") {
    categoryId = identifier(body.categoryId, "categoryId");
    await scopedEntity(prisma.category, organizationId, categoryId, "Category");
  }
  const totalSkus = scope === "cycle" ? productIds.length : scope === "category"
    ? await prisma.product.count({ where: { organizationId, categoryId } })
    : await prisma.product.count({ where: { organizationId } });
  const row = await prisma.stockCountSession.create({
    data: {
      organizationId,
      countNo: reference("SC"),
      warehouseId,
      scope: scope as any,
      productIds,
      categoryId,
      totalSkus,
      assignedTo: typeof body.assignedTo === "string" ? body.assignedTo.trim() : "",
      scheduledDate,
    },
    include: { warehouse: true },
  });
  return countShape(row);
}

async function completeStockCount(organizationId: string, idValue: unknown) {
  const id = identifier(idValue, "id");
  const row = await prisma.stockCountSession.findFirst({ where: { id, organizationId }, include: { warehouse: true } });
  if (!row) notFound("Stock count");
  if (row.status === "completed") conflict("Stock count is already completed.");
  const counted = await prisma.inventoryItem.count({
    where: {
      organizationId, warehouseId: row.warehouseId,
      ...(row.scope === "cycle" ? { productId: { in: row.productIds } } : {}),
      ...(row.scope === "category" && row.categoryId ? { product: { organizationId, categoryId: row.categoryId } } : {}),
    },
  });
  const updated = await prisma.stockCountSession.update({
    where: { id, organizationId },
    data: { status: "completed", skusCounted: counted },
    include: { warehouse: true },
  });
  return countShape(updated);
}

async function createAdjustment(request: NextRequest, organizationId: string, session: Awaited<ReturnType<typeof requireSession>>) {
  const body = await bodyObject(request);
  const warehouseId = identifier(body.warehouseId, "warehouseId");
  const productId = identifier(body.productId, "productId");
  await Promise.all([scopedWarehouse(organizationId, warehouseId), scopedProducts(organizationId, [productId])]);
  if (typeof body.reason !== "string" || !adjustmentReasons.includes(body.reason)) badRequest("reason is invalid.", "reason");
  const row = await prisma.stockAdjustment.create({
    data: {
      organizationId, adjustmentNo: reference("ADJ"), warehouseId, productId,
      reason: body.reason as any,
      quantityChange: signedInt(body.quantityChange, "quantityChange"),
      notes: typeof body.notes === "string" ? body.notes.trim() : null,
      createdBy: session.user.fullName,
    },
    include: { warehouse: true, product: true },
  });
  return adjustmentShape(row);
}

async function transitionAdjustment(request: NextRequest, organizationId: string, idValue: unknown, transition: "approve" | "reject", actor: string) {
  const id = identifier(idValue, "id");
  const body = transition === "reject" ? await bodyObject(request) : {};
  if (body.reason !== undefined && typeof body.reason !== "string") badRequest("reason must be a string.", "reason");
  return prisma.$transaction(async (tx: any) => {
    const row = await tx.stockAdjustment.findFirst({ where: { id, organizationId }, include: { product: true } });
    if (!row) notFound("Stock adjustment");
    if (row.status !== "pending") conflict("Only pending adjustments can be reviewed.");
    if (transition === "reject") {
      const updated = await tx.stockAdjustment.update({
        where: { id, organizationId },
        data: { status: "rejected", ...(typeof body.reason === "string" && body.reason.trim() ? { notes: body.reason.trim() } : {}) },
        include: { warehouse: true, product: true },
      });
      return adjustmentShape(updated);
    }
    const item = await upsertInventory(tx, organizationId, row.product, row.warehouseId, row.quantityChange);
    await addLedger(
      tx, organizationId, row.productId, row.warehouseId, row.adjustmentNo,
      row.quantityChange > 0 ? "ADJUSTMENT_ADD" : "ADJUSTMENT_SUBTRACT",
      row.quantityChange, item.onHand, actor, row.notes ?? undefined,
    );
    const updated = await tx.stockAdjustment.update({
      where: { id, organizationId }, data: { status: "approved" }, include: { warehouse: true, product: true },
    });
    return adjustmentShape(updated);
  });
}

async function createSalesOrder(request: NextRequest, organizationId: string) {
  const body = await bodyObject(request);
  const customerId = identifier(body.customerId, "customerId");
  const warehouseId = identifier(body.warehouseId, "warehouseId");
  const [customer, warehouse] = await Promise.all([
    scopedEntity(prisma.customer, organizationId, customerId, "Customer"),
    scopedWarehouse(organizationId, warehouseId),
  ]);
  if (customer.status !== "active" || warehouse.status !== "active") conflict("Customer and warehouse must be active.");
  const items = ensureItems(body.items, "items").map((line, index) => ({
    productId: line.productId as string,
    quantity: positiveInt(line.quantity, `items[${index}].quantity`),
  }));
  const products = await scopedProducts(organizationId, items.map((line) => line.productId));
  const productById = new Map(products.map((product) => [product.id, product]));
  const amount = items.reduce((sum, line) => sum + line.quantity * decimal(productById.get(line.productId)?.sellingPrice), 0);
  return prisma.$transaction(async (tx: any) => {
    for (const line of items) {
      const product = productById.get(line.productId);
      if (!product) notFound("Product");
      const current = await tx.inventoryItem.findUnique({
        where: { organizationId_productId_warehouseId: { organizationId, productId: line.productId, warehouseId } },
      });
      if (!current || current.available < line.quantity) conflict(`Insufficient stock for ${product.sku}.`);
      await upsertInventory(tx, organizationId, product, warehouseId, 0, line.quantity);
    }
    const row = await tx.salesOrder.create({
      data: {
        organizationId, orderNo: reference("SO"), customerId, warehouseId,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        totalAmount: Math.round(amount * 100) / 100,
        items: { create: items.map((line) => {
          const unitPrice = decimal(productById.get(line.productId)?.sellingPrice);
          return { ...line, unitPrice, lineTotal: Math.round(unitPrice * line.quantity * 100) / 100 };
        }) },
      },
      include: includeOrder,
    });
    return orderShape(row);
  });
}

async function transitionSalesOrder(organizationId: string, idValue: unknown, transition: "confirm" | "dispatch" | "cancel", actor: string, request: NextRequest) {
  const id = identifier(idValue, "id");
  const body = transition === "cancel" ? await bodyObject(request) : {};
  if (body.reason !== undefined && typeof body.reason !== "string") badRequest("reason must be a string.", "reason");
  return prisma.$transaction(async (tx: any) => {
    const row = await tx.salesOrder.findFirst({
      where: { id, organizationId },
      include: { items: { include: { product: true } }, customer: true, warehouse: true },
    });
    if (!row) notFound("Sales order");
    if (transition === "confirm") {
      if (row.status !== "draft") conflict("Only draft orders can be confirmed.");
      await tx.salesOrder.update({ where: { id, organizationId }, data: { status: "confirmed" } });
    } else if (transition === "dispatch") {
      if (!["confirmed", "picking"].includes(row.status)) conflict("Only confirmed orders can be dispatched.");
      for (const line of row.items) {
        const current = await tx.inventoryItem.findUnique({
          where: { organizationId_productId_warehouseId: { organizationId, productId: line.productId, warehouseId: row.warehouseId } },
        });
        if (!current || current.reserved < line.quantity || current.onHand < line.quantity) conflict(`Reserved stock is unavailable for ${line.product.sku}.`);
        const item = await upsertInventory(tx, organizationId, line.product, row.warehouseId, -line.quantity, -line.quantity);
        await addLedger(tx, organizationId, line.productId, row.warehouseId, row.orderNo, "SALES_DISPATCH", -line.quantity, item.onHand, actor);
      }
      await tx.salesOrder.update({ where: { id, organizationId }, data: { status: "shipped" } });
    } else {
      if (["shipped", "delivered", "cancelled"].includes(row.status)) conflict("This order cannot be cancelled.");
      for (const line of row.items) {
        await upsertInventory(tx, organizationId, line.product, row.warehouseId, 0, -line.quantity);
      }
      await tx.salesOrder.update({ where: { id, organizationId }, data: { status: "cancelled" } });
    }
    const updated = await tx.salesOrder.findFirst({ where: { id, organizationId }, include: includeOrder });
    return orderShape(updated);
  });
}

async function createPurchaseOrder(request: NextRequest, organizationId: string) {
  const body = await bodyObject(request);
  const supplierId = identifier(body.supplierId, "supplierId");
  const warehouseId = identifier(body.warehouseId, "warehouseId");
  const [supplier, warehouse] = await Promise.all([
    scopedEntity(prisma.supplier, organizationId, supplierId, "Supplier"),
    scopedWarehouse(organizationId, warehouseId),
  ]);
  if (supplier.status === "inactive" || warehouse.status === "inactive") conflict("Supplier and warehouse must be active.");
  const items = ensureItems(body.items, "items").map((line, index) => ({
    productId: line.productId as string,
    quantity: positiveInt(line.quantity, `items[${index}].quantity`),
    unitCost: positiveAmount(line.unitCost, `items[${index}].unitCost`),
  }));
  await scopedProducts(organizationId, items.map((item) => item.productId));
  const total = items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
  const row = await prisma.purchaseOrder.create({
    data: {
      organizationId, poNumber: reference("PO"), supplierId, warehouseId,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      totalAmount: Math.round(total * 100) / 100,
      expectedDate: dateValue(body.expectedDate, "expectedDate"),
      items: { create: items.map(({ productId, quantity, unitCost }) => ({ productId, quantity, unitCost, lineTotal: Math.round(quantity * unitCost * 100) / 100 })) },
    },
    include: includePurchaseOrder,
  });
  return purchaseOrderShape(row);
}

async function sendPurchaseOrder(organizationId: string, idValue: unknown) {
  const id = identifier(idValue, "id");
  const row = await prisma.purchaseOrder.findFirst({ where: { id, organizationId } });
  if (!row) notFound("Purchase order");
  if (row.status !== "draft") conflict("Only draft purchase orders can be sent.");
  const updated = await prisma.purchaseOrder.update({ where: { id, organizationId }, data: { status: "sent" }, include: includePurchaseOrder });
  return purchaseOrderShape(updated);
}

async function createGoodsReceipt(request: NextRequest, organizationId: string, session: Awaited<ReturnType<typeof requireSession>>) {
  const body = await bodyObject(request);
  const purchaseOrderId = identifier(body.purchaseOrderId, "purchaseOrderId");
  const po = await prisma.purchaseOrder.findFirst({
    where: { id: purchaseOrderId, organizationId },
    include: { items: { include: { product: true } }, supplier: true, warehouse: true },
  });
  if (!po) notFound("Purchase order");
  if (["draft", "cancelled", "received"].includes(po.status)) conflict("Purchase order is not open for receiving.");
  const items = ensureItems(body.items, "items").map((line, index) => ({
    productId: line.productId as string,
    receivedQty: positiveInt(line.receivedQty, `items[${index}].receivedQty`),
  }));
  const poItems = new Map(po.items.map((line: Row) => [line.productId, line]));
  const alreadyReceived = await prisma.goodsReceiptItem.findMany({
    where: { goodsReceipt: { organizationId, purchaseOrderId } },
    select: { productId: true, receivedQty: true },
  });
  const receivedByProduct = new Map<string, number>();
  for (const line of alreadyReceived) receivedByProduct.set(line.productId, (receivedByProduct.get(line.productId) ?? 0) + line.receivedQty);
  for (const line of items) {
    const poLine = poItems.get(line.productId);
    if (!poLine) badRequest("Receipt contains a product not present on the purchase order.");
    if ((receivedByProduct.get(line.productId) ?? 0) + line.receivedQty > poLine.quantity) conflict(`Received quantity exceeds the order quantity for ${poLine.product.sku}.`);
  }
  const total = items.reduce((sum, line) => sum + line.receivedQty, 0);
  return prisma.$transaction(async (tx: any) => {
    const receipt = await tx.goodsReceipt.create({
      data: {
        organizationId, grnNo: reference("GRN"), purchaseOrderId, warehouseId: po.warehouseId,
        receivedQty: total, date: dateValue(body.date, "date"), status: "posted",
        items: { create: items },
      },
    });
    for (const line of items) {
      const poLine = poItems.get(line.productId);
      if (!poLine) badRequest("Receipt contains a product not present on the purchase order.");
      const product = poLine.product;
      const updated = await upsertInventory(tx, organizationId, product, po.warehouseId, line.receivedQty);
      await addLedger(tx, organizationId, line.productId, po.warehouseId, receipt.grnNo, "PURCHASE_RECEIPT", line.receivedQty, updated.onHand, session.user.fullName);
    }
    const currentTotals = new Map(receivedByProduct);
    for (const line of items) currentTotals.set(line.productId, (currentTotals.get(line.productId) ?? 0) + line.receivedQty);
    const fullyReceived = po.items.every((line: Row) => (currentTotals.get(line.productId) ?? 0) >= line.quantity);
    await tx.purchaseOrder.update({ where: { id: purchaseOrderId, organizationId }, data: { status: fullyReceived ? "received" : "partial" } });
    const fullReceipt = await tx.goodsReceipt.findFirst({ where: { id: receipt.id, organizationId }, include: includeReceipt });
    return receiptShape(fullReceipt);
  });
}

async function createSupplierBill(request: NextRequest, organizationId: string) {
  const body = await bodyObject(request);
  const supplierId = identifier(body.supplierId, "supplierId");
  await scopedEntity(prisma.supplier, organizationId, supplierId, "Supplier");
  let purchaseOrderId: string | null = null;
  if (body.purchaseOrderId !== undefined) {
    purchaseOrderId = identifier(body.purchaseOrderId, "purchaseOrderId");
    const po = await scopedEntity(prisma.purchaseOrder, organizationId, purchaseOrderId, "Purchase order");
    if (po.supplierId !== supplierId) badRequest("Purchase order does not belong to this supplier.", "purchaseOrderId");
  }
  const row = await prisma.supplierBill.create({
    data: {
      organizationId,
      billNo: text(body.billNo, "billNo"),
      supplierId,
      purchaseOrderId,
      amount: positiveAmount(body.amount, "amount"),
      dueDate: dateValue(body.dueDate, "dueDate"),
    },
    include: { supplier: true },
  });
  return billShape(row);
}

async function createInvoice(request: NextRequest, organizationId: string) {
  const body = await bodyObject(request);
  const salesOrderId = identifier(body.salesOrderId, "salesOrderId");
  const order = await prisma.salesOrder.findFirst({
    where: { id: salesOrderId, organizationId },
    include: { items: { include: { product: true } }, customer: true },
  });
  if (!order) notFound("Sales order");
  if (!["shipped", "delivered"].includes(order.status)) conflict("Only dispatched sales orders can be invoiced.");
  const taxable = order.items.reduce((sum: number, line: Row) => sum + decimal(line.lineTotal), 0);
  const gst = order.items.reduce((sum: number, line: Row) => {
    const productRate = decimal(line.product.gstRate);
    return sum + (decimal(line.lineTotal) * productRate) / 100;
  }, 0);
  const roundedGst = Math.round(gst * 100) / 100;
  const row = await prisma.invoice.create({
    data: {
      organizationId,
      invoiceNo: reference("INV"),
      salesOrderId,
      taxable: Math.round(taxable * 100) / 100,
      gst: roundedGst,
      total: Math.round((taxable + roundedGst) * 100) / 100,
      dueDate: dateValue(body.dueDate, "dueDate"),
    },
    include: includeInvoice,
  });
  return invoiceShape(row);
}

async function cancelInvoice(request: NextRequest, organizationId: string, idValue: unknown) {
  const id = identifier(idValue, "id");
  const body = await bodyObject(request);
  if (body.reason !== undefined && typeof body.reason !== "string") badRequest("reason must be a string.", "reason");
  const invoice = await prisma.invoice.findFirst({
    where: { id, organizationId },
    include: { payments: true, creditNotes: true },
  });
  if (!invoice) notFound("Invoice");
  if (invoice.status === "cancelled") conflict("Invoice is already cancelled.");
  if (invoice.payments.length || invoice.creditNotes.length) conflict("An invoice with payments or credit notes cannot be cancelled.");
  const updated = await prisma.invoice.update({ where: { id, organizationId }, data: { status: "cancelled" }, include: includeInvoice });
  return invoiceShape(updated);
}

async function createPayment(request: NextRequest, organizationId: string) {
  const body = await bodyObject(request);
  const invoiceId = identifier(body.invoiceId, "invoiceId");
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, organizationId },
    include: { payments: true, creditNotes: true },
  });
  if (!invoice) notFound("Invoice");
  if (invoice.status === "cancelled") conflict("Payments cannot be added to a cancelled invoice.");
  const amount = positiveAmount(body.amount, "amount");
  const paid = invoice.payments.reduce((sum: number, payment: Row) => sum + decimal(payment.amount), 0);
  const credits = invoice.creditNotes.filter((note: Row) => note.status !== "void").reduce((sum: number, note: Row) => sum + decimal(note.amount), 0);
  if (paid + credits + amount > decimal(invoice.total) + 0.00001) conflict("Payment exceeds the invoice balance.");
  const row = await prisma.$transaction(async (tx: any) => {
    const payment = await tx.paymentRecord.create({
      data: {
        organizationId,
        receiptNo: reference("RCT"),
        invoiceId,
        method: text(body.method, "method"),
        amount,
        date: dateValue(body.date, "date"),
        status: "settled",
      },
      include: includePayment,
    });
    if (paid + amount + credits >= decimal(invoice.total) - 0.00001) {
      await tx.invoice.update({ where: { id: invoiceId, organizationId }, data: { status: "paid" } });
      await tx.salesOrder.update({ where: { id: invoice.salesOrderId, organizationId }, data: { paymentStatus: "paid" } });
    } else {
      await tx.salesOrder.update({ where: { id: invoice.salesOrderId, organizationId }, data: { paymentStatus: "partial" } });
    }
    return payment;
  });
  return paymentShape(row);
}

async function createCreditNote(request: NextRequest, organizationId: string) {
  const body = await bodyObject(request);
  const invoiceId = identifier(body.invoiceId, "invoiceId");
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, organizationId },
    include: { payments: true, creditNotes: true },
  });
  if (!invoice) notFound("Invoice");
  if (invoice.status === "cancelled") conflict("Credit notes cannot be added to a cancelled invoice.");
  const amount = positiveAmount(body.amount, "amount");
  const existing = invoice.creditNotes.filter((note: Row) => note.status !== "void").reduce((sum: number, note: Row) => sum + decimal(note.amount), 0);
  const paid = invoice.payments.reduce((sum: number, payment: Row) => sum + decimal(payment.amount), 0);
  if (existing + paid + amount > decimal(invoice.total) + 0.00001) conflict("Credit note exceeds the available invoice balance.");
  const row = await prisma.creditNote.create({
    data: {
      organizationId, noteNo: reference("CN"), invoiceId,
      reason: text(body.reason, "reason"), amount, status: "applied",
    },
    include: includeCreditNote,
  });
  return creditNoteShape(row);
}

async function createReturn(request: NextRequest, organizationId: string) {
  const body = await bodyObject(request);
  const salesOrderId = identifier(body.orderId, "orderId");
  const order = await prisma.salesOrder.findFirst({
    where: { id: salesOrderId, organizationId },
    include: { items: true },
  });
  if (!order) notFound("Sales order");
  if (["draft", "cancelled"].includes(order.status)) conflict("Only fulfilled orders can be returned.");
  const items = ensureItems(body.items, "items").map((line, index) => ({
    productId: line.productId as string,
    quantity: positiveInt(line.quantity, `items[${index}].quantity`),
  }));
  const orderItems = new Map(order.items.map((line: Row) => [line.productId, line]));
  const previousReturns = await prisma.returnItem.findMany({
    where: { returnRecord: { organizationId, salesOrderId } },
    select: { productId: true, quantity: true },
  });
  const returned = new Map<string, number>();
  for (const line of previousReturns) returned.set(line.productId, (returned.get(line.productId) ?? 0) + line.quantity);
  for (const line of items) {
    const original = orderItems.get(line.productId);
    if (!original) badRequest("Return contains a product not present on the order.");
    if ((returned.get(line.productId) ?? 0) + line.quantity > original.quantity) conflict(`Return quantity exceeds the order quantity for product ${line.productId}.`);
  }
  await scopedProducts(organizationId, items.map((item) => item.productId));
  const row = await prisma.returnRecord.create({
    data: {
      organizationId,
      rmaNo: reference("RMA"),
      salesOrderId,
      reason: text(body.reason, "reason"),
      disposition: "restock",
      items: { create: items },
    },
    include: includeReturn,
  });
  return returnShape(row);
}

async function completeReturn(organizationId: string, idValue: unknown, actor: string) {
  const id = identifier(idValue, "id");
  return prisma.$transaction(async (tx: any) => {
    const row = await tx.returnRecord.findFirst({
      where: { id, organizationId },
      include: { items: { include: { product: true } }, salesOrder: true },
    });
    if (!row) notFound("Return");
    if (row.status !== "in_review") conflict("Only returns under review can be completed.");
    if (row.disposition !== "restock") conflict("Return disposition does not permit restocking.");
    for (const line of row.items) {
      const item = await upsertInventory(tx, organizationId, line.product, row.salesOrder.warehouseId, line.quantity);
      await addLedger(tx, organizationId, line.productId, row.salesOrder.warehouseId, row.rmaNo, "RETURN_IN", line.quantity, item.onHand, actor, row.reason);
    }
    const updated = await tx.returnRecord.update({
      where: { id, organizationId }, data: { status: "completed" }, include: includeReturn,
    });
    return returnShape(updated);
  });
}

export async function phase3(request: NextRequest, operation: string, params: { id?: string } = {}) {
  return scoped(request, async (organizationId, session) => {
    const actor = session.user.fullName;
    switch (operation) {
      case "inventory.list": {
        const { search, status, sortBy, sortOrder } = queryFilter(request);
        const { page, pageSize } = queryPagination(request);
        const where: Row = { organizationId };
        if (status && !["in_stock", "low_stock", "out_of_stock"].includes(status)) badRequest("status is invalid.", "status");
        if (status) where.status = status;
        if (search) where.OR = [
          { product: { name: { contains: search, mode: "insensitive" } } },
          { product: { sku: { contains: search, mode: "insensitive" } } },
          { warehouse: { name: { contains: search, mode: "insensitive" } } },
        ];
        const allowed = ["createdAt", "updatedAt", "onHand", "available", "stockValue", "status"];
        const rows = await prisma.inventoryItem.findMany({
          where, include: { product: { include: { category: true } }, warehouse: true },
          orderBy: sortBy && allowed.includes(sortBy) ? { [sortBy]: sortOrder } : { updatedAt: "desc" },
          skip: (page - 1) * pageSize, take: pageSize,
        });
        return rows.map(inventoryShape);
      }
      case "inventory.ledger": {
        const { search, status: type, sortBy, sortOrder } = queryFilter(request);
        const { page, pageSize } = queryPagination(request);
        const where: Row = { organizationId };
        if (type) {
          const types = ["PURCHASE_RECEIPT", "SALES_DISPATCH", "TRANSFER_IN", "TRANSFER_OUT", "ADJUSTMENT_ADD", "ADJUSTMENT_SUBTRACT", "RETURN_IN"];
          if (!types.includes(type)) badRequest("status is invalid.", "status");
          where.type = type;
        }
        if (search) where.OR = [
          { reference: { contains: search, mode: "insensitive" } },
          { product: { name: { contains: search, mode: "insensitive" } } },
          { product: { sku: { contains: search, mode: "insensitive" } } },
        ];
        const allowed = ["timestamp", "quantityChange", "balanceAfter", "reference", "type"];
        const rows = await prisma.stockLedgerEntry.findMany({
          where, include: { product: true, warehouse: true },
          orderBy: sortBy && allowed.includes(sortBy) ? { [sortBy]: sortOrder } : { timestamp: "desc" },
          skip: (page - 1) * pageSize, take: pageSize,
        });
        return rows.map(ledgerShape);
      }
      case "inventory.transfers.list":
        return (await prisma.stockTransfer.findMany({
          where: { organizationId }, include: { fromWarehouse: true, toWarehouse: true }, orderBy: { createdAt: "desc" },
        })).map(transferShape);
      case "inventory.transfers.create":
        return createTransfer(request, organizationId, session);
      case "inventory.transfers.dispatch":
      case "inventory.transfers.receive":
        return transitionTransfer(request, organizationId, params.id, operation.endsWith("dispatch") ? "dispatch" : "receive", actor);
      case "inventory.counts.list":
        return (await prisma.stockCountSession.findMany({
          where: { organizationId }, include: { warehouse: true }, orderBy: { createdAt: "desc" },
        })).map(countShape);
      case "inventory.counts.create":
        return createStockCount(request, organizationId);
      case "inventory.counts.complete":
        return completeStockCount(organizationId, params.id);
      case "inventory.adjustments.list":
        return (await prisma.stockAdjustment.findMany({
          where: { organizationId }, include: { warehouse: true, product: true }, orderBy: { createdAt: "desc" },
        })).map(adjustmentShape);
      case "inventory.adjustments.create":
        return createAdjustment(request, organizationId, session);
      case "inventory.adjustments.approve":
      case "inventory.adjustments.reject":
        return transitionAdjustment(request, organizationId, params.id, operation.endsWith("approve") ? "approve" : "reject", actor);
      case "sales.orders.list":
        return listRows(
          prisma.salesOrder, request, organizationId, includeOrder,
          ["orderNo", "status", "paymentStatus"], ["orderNo", "status", "paymentStatus", "createdAt"],
          orderShape, ["draft", "confirmed", "picking", "shipped", "delivered", "cancelled"],
        );
      case "sales.orders.create":
        return createSalesOrder(request, organizationId);
      case "sales.orders.confirm":
      case "sales.orders.dispatch":
      case "sales.orders.cancel":
        return transitionSalesOrder(organizationId, params.id, operation.split(".").pop() as "confirm" | "dispatch" | "cancel", actor, request);
      case "purchasing.orders.list":
        return listRows(
          prisma.purchaseOrder, request, organizationId, includePurchaseOrder,
          ["poNumber", "status"], ["poNumber", "status", "createdAt"],
          purchaseOrderShape, ["draft", "sent", "partial", "received", "cancelled"],
        );
      case "purchasing.orders.create":
        return createPurchaseOrder(request, organizationId);
      case "purchasing.orders.send":
        return sendPurchaseOrder(organizationId, params.id);
      case "purchasing.receipts.list":
        return (await prisma.goodsReceipt.findMany({
          where: { organizationId }, include: includeReceipt, orderBy: { date: "desc" },
        })).map(receiptShape);
      case "purchasing.receipts.create":
        return createGoodsReceipt(request, organizationId, session);
      case "purchasing.bills.list":
        return (await prisma.supplierBill.findMany({
          where: { organizationId }, include: { supplier: true }, orderBy: { createdAt: "desc" },
        })).map(billShape);
      case "purchasing.bills.create":
        return createSupplierBill(request, organizationId);
      case "billing.invoices.list":
        return listRows(
          prisma.invoice, request, organizationId, includeInvoice,
          ["invoiceNo", "status"], ["invoiceNo", "status", "createdAt"],
          invoiceShape, ["paid", "issued", "overdue", "cancelled"],
        );
      case "billing.invoices.create":
        return createInvoice(request, organizationId);
      case "billing.invoices.cancel":
        return cancelInvoice(request, organizationId, params.id);
      case "billing.payments.list":
        return (await prisma.paymentRecord.findMany({
          where: { organizationId }, include: includePayment, orderBy: { date: "desc" },
        })).map(paymentShape);
      case "billing.payments.create":
        return createPayment(request, organizationId);
      case "billing.creditNotes.list":
        return (await prisma.creditNote.findMany({
          where: { organizationId }, include: includeCreditNote, orderBy: { date: "desc" },
        })).map(creditNoteShape);
      case "billing.creditNotes.create":
        return createCreditNote(request, organizationId);
      case "returns.list":
        return (await prisma.returnRecord.findMany({
          where: { organizationId }, include: includeReturn, orderBy: { date: "desc" },
        })).map(returnShape);
      case "returns.create":
        return createReturn(request, organizationId);
      case "returns.complete":
        return completeReturn(organizationId, params.id, actor);
      default:
        throw new ApiError(500, "Unsupported API operation.", "INTERNAL_ERROR");
    }
  });
}


