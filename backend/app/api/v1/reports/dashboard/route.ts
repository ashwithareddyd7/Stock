import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { apiSuccessResponse } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { toNumber, withTenant } from "@/src/lib/phase2-api";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  return withTenant(request, async (organizationId) => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const chartStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const [products, salesOrders, purchaseOrders, pendingPurchaseOrders] = await Promise.all([
      prisma.product.findMany({
        where: { organizationId, status: { not: "archived" } },
        select: {
          costPrice: true,
          onHand: true,
          reserved: true,
          available: true,
          reorderLevel: true,
          status: true,
          category: { select: { name: true } },
        },
      }),
      prisma.salesOrder.findMany({
        where: { organizationId, status: { not: "cancelled" } },
        select: { totalAmount: true, orderDate: true },
      }),
      prisma.purchaseOrder.findMany({
        where: { organizationId, createdAt: { gte: chartStart } },
        select: { totalAmount: true, createdAt: true },
      }),
      prisma.purchaseOrder.count({
        where: { organizationId, status: { in: ["draft", "sent", "partial"] } },
      }),
    ]);

    const sales = new Map<string, { sales: number; orders: number }>();
    for (const order of salesOrders) {
      const month = `${order.orderDate.getFullYear()}-${String(order.orderDate.getMonth() + 1).padStart(2, "0")}`;
      const entry = sales.get(month) ?? { sales: 0, orders: 0 };
      entry.sales += toNumber(order.totalAmount);
      entry.orders += 1;
      sales.set(month, entry);
    }
    const purchases = new Map<string, number>();
    for (const order of purchaseOrders) {
      const month = `${order.createdAt.getFullYear()}-${String(order.createdAt.getMonth() + 1).padStart(2, "0")}`;
      purchases.set(month, (purchases.get(month) ?? 0) + toNumber(order.totalAmount));
    }
    const salesSeries = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const salesData = sales.get(month) ?? { sales: 0, orders: 0 };
      return {
        month: date.toLocaleString("en", { month: "short", year: "numeric" }),
        sales: Math.round(salesData.sales * 100) / 100,
        purchases: Math.round((purchases.get(month) ?? 0) * 100) / 100,
        orders: salesData.orders,
      };
    });

    const currentKey = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, "0")}`;
    const previousKey = `${previousMonthStart.getFullYear()}-${String(previousMonthStart.getMonth() + 1).padStart(2, "0")}`;
    const currentSales = sales.get(currentKey)?.sales ?? 0;
    const previousSales = sales.get(previousKey)?.sales ?? 0;
    const monthlyGrowthPercent =
      previousSales === 0
        ? currentSales > 0 ? 100 : 0
        : Math.round(((currentSales - previousSales) / previousSales) * 10000) / 100;

    const stockByCategory = new Map<string, { available: number; reserved: number }>();
    let totalStockValue = 0;
    let availableStock = 0;
    let reservedStock = 0;
    let lowStockItems = 0;
    for (const product of products) {
      totalStockValue += toNumber(product.costPrice) * product.onHand;
      availableStock += product.available;
      reservedStock += product.reserved;
      if (
        product.status === "low_stock" ||
        product.status === "out_of_stock" ||
        (product.reorderLevel > 0 && product.available <= product.reorderLevel)
      ) {
        lowStockItems += 1;
      }
      const categoryName = product.category?.name ?? "Uncategorized";
      const totals = stockByCategory.get(categoryName) ?? { available: 0, reserved: 0 };
      totals.available += product.available;
      totals.reserved += product.reserved;
      stockByCategory.set(categoryName, totals);
    }

    return apiSuccessResponse(request, {
      summary: {
        totalProducts: products.length,
        totalStockValue: Math.round(totalStockValue * 100) / 100,
        availableStock,
        reservedStock,
        lowStockItems,
        totalSales: Math.round(
          salesOrders.reduce((total, order) => total + toNumber(order.totalAmount), 0) * 100
        ) / 100,
        pendingPurchaseOrders,
        monthlyGrowthPercent,
      },
      salesSeries,
      stockByCategory: [...stockByCategory.entries()].map(([category, quantities]) => ({
        category,
        ...quantities,
      })),
    });
  });
}
