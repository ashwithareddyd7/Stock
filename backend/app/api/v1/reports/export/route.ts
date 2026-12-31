import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiError } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { csvResponse, toNumber, withTenant } from "@/src/lib/phase2-api";

const exportTypes = ["valuation", "low-stock", "sales", "gst", "ledger"] as const;

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  return withTenant(request, async (organizationId) => {
    const type = request.nextUrl.searchParams.get("type");
    if (!type || !exportTypes.includes(type as (typeof exportTypes)[number])) {
      throw new ApiError(400, "A supported export type is required.", "VALIDATION_ERROR", {
        type: ["Expected valuation, low-stock, sales, gst, or ledger"],
      });
    }

    if (type === "valuation" || type === "low-stock") {
      const products = await prisma.product.findMany({
        where: {
          organizationId,
          status: { not: "archived" },
          ...(type === "low-stock"
            ? { OR: [{ status: "low_stock" }, { status: "out_of_stock" }, { reorderLevel: { gt: 0 } }] }
            : {}),
        },
        include: { category: { select: { name: true } } },
        orderBy: { name: "asc" },
      });
      const filtered = type === "low-stock"
        ? products.filter((p) => p.status === "low_stock" || p.status === "out_of_stock" || (p.reorderLevel > 0 && p.available <= p.reorderLevel))
        : products;
      return csvResponse(request, `${type}.csv`, [
        type === "low-stock"
          ? ["SKU", "Product", "Category", "On hand", "Available", "Reorder level", "Status"]
          : ["SKU", "Product", "Category", "On hand", "Reserved", "Available", "Cost price", "Stock value"],
        ...filtered.map((p) =>
          type === "low-stock"
            ? [p.sku, p.name, p.category?.name ?? "", p.onHand, p.available, p.reorderLevel, p.status]
            : [p.sku, p.name, p.category?.name ?? "", p.onHand, p.reserved, p.available, toNumber(p.costPrice), Math.round(toNumber(p.costPrice) * p.onHand * 100) / 100]
        ),
      ]);
    }

    if (type === "sales") {
      const orders = await prisma.salesOrder.findMany({
        where: { organizationId },
        include: { customer: { select: { name: true } } },
        orderBy: { orderDate: "desc" },
      });
      return csvResponse(request, "sales.csv", [
        ["Order", "Customer", "Order date", "Items", "Total", "Payment status", "Status"],
        ...orders.map((order) => [order.orderNo, order.customer.name, order.orderDate, order.itemCount, toNumber(order.totalAmount), order.paymentStatus, order.status]),
      ]);
    }

    if (type === "gst") {
      const invoices = await prisma.invoice.findMany({
        where: { organizationId },
        include: { salesOrder: { include: { customer: { select: { name: true, gstin: true } } } } },
        orderBy: { createdAt: "desc" },
      });
      return csvResponse(request, "gst.csv", [
        ["Invoice", "Customer", "GSTIN", "Taxable", "GST", "Total", "Due date", "Status"],
        ...invoices.map((invoice) => [
          invoice.invoiceNo,
          invoice.salesOrder.customer.name,
          invoice.salesOrder.customer.gstin,
          toNumber(invoice.taxable),
          toNumber(invoice.gst),
          toNumber(invoice.total),
          invoice.dueDate,
          invoice.status,
        ]),
      ]);
    }

    const entries = await prisma.stockLedgerEntry.findMany({
      where: { organizationId },
      include: { product: { select: { sku: true, name: true } }, warehouse: { select: { name: true } } },
      orderBy: { timestamp: "desc" },
    });
    return csvResponse(request, "ledger.csv", [
      ["Reference", "Timestamp", "SKU", "Product", "Warehouse", "Type", "Quantity change", "Balance after", "Actor", "Notes"],
      ...entries.map((entry) => [entry.reference, entry.timestamp, entry.product.sku, entry.product.name, entry.warehouse.name, entry.type, entry.quantityChange, entry.balanceAfter, entry.actor, entry.notes ?? ""]),
    ]);
  });
}
