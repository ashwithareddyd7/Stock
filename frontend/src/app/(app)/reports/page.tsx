"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { StockChart } from "@/components/dashboard/stock-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  QueryEmptyState,
  QueryErrorState,
  QueryLoadingSkeleton,
} from "@/components/ui/query-state";
import { useServiceQuery } from "@/hooks/use-service-query";
import { USE_MOCK_DATA } from "@/lib/constants";
import { inventoryService } from "@/services/inventory.service";
import { productsService } from "@/services/products.service";
import { reportsService } from "@/services/reports.service";

export default function ReportsPage() {
  const overview = useServiceQuery(
    () => reportsService.getDashboardOverview(),
    "Unable to load report overview."
  );
  const stock = useServiceQuery(
    () => inventoryService.listStock(),
    "Unable to load inventory valuation data."
  );
  const lowStock = useServiceQuery(
    () => productsService.listLowStock(),
    "Unable to load low stock report data."
  );

  const monthlyRows = (overview.data?.salesSeries ?? []).map((pt) => [
    pt.month,
    pt.sales,
    pt.purchases,
    pt.orders,
  ]);

  const valuationRows = (stock.data ?? []).map((item) => [
    item.sku,
    item.productName,
    item.warehouseName,
    item.onHand,
    item.reserved,
    item.available,
    item.unitCost,
    item.stockValue,
  ]);

  const reorderRows = (lowStock.data ?? []).map((p) => [
    p.sku,
    p.name,
    p.warehouseName,
    p.available,
    p.reorderLevel,
    p.status,
  ]);

  const reportTemplates = [
    {
      name: "Stock Valuation Summary",
      description: "Closing stock value grouped by warehouse and SKU.",
      filename: "stock-valuation-preview.csv",
      headers: ["SKU", "Product", "Warehouse", "On Hand", "Reserved", "Available", "Unit Cost", "Stock Value"],
      rows: valuationRows,
    },
    {
      name: "Reorder & Low Stock Report",
      description: "Items currently at or below configured reorder thresholds.",
      filename: "low-stock-reorder-preview.csv",
      headers: ["SKU", "Product", "Warehouse", "Available", "Reorder Level", "Status"],
      rows: reorderRows,
    },
    {
      name: "Monthly Sales & Purchasing",
      description: "Monthly turnover comparison across sales and purchases.",
      filename: "sales-purchasing-summary-preview.csv",
      headers: ["Month", "Sales (INR)", "Purchases (INR)", "Orders"],
      rows: monthlyRows,
    },
    {
      name: "Category Stock Breakdown",
      description: "Available vs. reserved units aggregated by category.",
      filename: "category-stock-preview.csv",
      headers: ["Category", "Available", "Reserved"],
      rows: (overview.data?.stockByCategory ?? []).map((c) => [c.category, c.available, c.reserved]),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description={
          USE_MOCK_DATA
            ? "Operational analytics and export-ready report previews (mock service mode)."
            : "Operational analytics and export-ready reports."
        }
        breadcrumbs={[{ label: "Operations" }, { label: "Reports" }]}
        actions={
          <ExportCsvButton
            label="Export Summary"
            filename="monthly-summary-preview.csv"
            headers={["Month", "Sales (INR)", "Purchases (INR)", "Orders"]}
            rows={monthlyRows}
          />
        }
      />

      {overview.loading ? (
        <Card>
          <QueryLoadingSkeleton rows={6} />
        </Card>
      ) : overview.error ? (
        <Card>
          <QueryErrorState message={overview.error} onRetry={overview.retry} />
        </Card>
      ) : !overview.data ? (
        <Card>
          <QueryEmptyState title="No report data available" />
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <SalesChart data={overview.data.salesSeries} />
          <StockChart data={overview.data.stockByCategory} />
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {reportTemplates.map((tpl) => (
          <Card key={tpl.name}>
            <CardHeader>
              <CardTitle>{tpl.name}</CardTitle>
              <CardDescription>{tpl.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <ExportCsvButton
                label="Download CSV (Preview)"
                filename={tpl.filename}
                headers={tpl.headers}
                rows={tpl.rows}
                size="sm"
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
