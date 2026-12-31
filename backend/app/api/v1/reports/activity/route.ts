import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { apiSuccessResponse } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { withTenant } from "@/src/lib/phase2-api";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  return withTenant(request, async (organizationId) => {
    const [ledger, orders, purchaseOrders] = await Promise.all([
      prisma.stockLedgerEntry.findMany({
        where: { organizationId },
        include: { product: { select: { name: true, sku: true } }, warehouse: { select: { name: true } } },
        orderBy: { timestamp: "desc" },
        take: 30,
      }),
      prisma.salesOrder.findMany({
        where: { organizationId },
        include: { customer: { select: { name: true } } },
        orderBy: { orderDate: "desc" },
        take: 20,
      }),
      prisma.purchaseOrder.findMany({
        where: { organizationId },
        include: { supplier: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
    ]);

    const items = [
      ...ledger.map((entry) => {
        const type =
          entry.type === "PURCHASE_RECEIPT" ? "purchase" :
          entry.type === "SALES_DISPATCH" ? "sale" :
          entry.type === "TRANSFER_IN" || entry.type === "TRANSFER_OUT" ? "transfer" :
          "adjustment";
        return {
          id: entry.id,
          title: `${entry.type.replace(/_/g, " ")} — ${entry.product.name}`,
          description: `${entry.quantityChange > 0 ? "+" : ""}${entry.quantityChange} ${entry.product.sku} at ${entry.warehouse.name}`,
          timestamp: entry.timestamp.toISOString(),
          type,
          actor: entry.actor,
        };
      }),
      ...orders.map((order) => ({
        id: order.id,
        title: `Sales order ${order.orderNo}`,
        description: `Order for ${order.customer.name}`,
        timestamp: order.orderDate.toISOString(),
        type: "sale" as const,
        actor: order.customer.name,
      })),
      ...purchaseOrders.map((order) => ({
        id: order.id,
        title: `Purchase order ${order.poNumber}`,
        description: `Order with ${order.supplier.name}`,
        timestamp: order.createdAt.toISOString(),
        type: "purchase" as const,
        actor: order.supplier.name,
      })),
    ];
    items.sort((left, right) => right.timestamp.localeCompare(left.timestamp));
    return apiSuccessResponse(request, items.slice(0, 30));
  });
}
