"use client";

import { BarChart3, FileSpreadsheet, PackageCheck, TrendingUp } from "lucide-react";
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
      icon: FileSpreadsheet,
      headers: ["SKU", "Product", "Warehouse", "On Hand", "Reserved", "Available", "Unit Cost", "Stock Value"],
      rows: valuationRows,
      loading: stock.loading,
      error: stock.error,
      retry: stock.retry,
      hasData: valuationRows.length > 0,
    },
    {
      name: "Reorder & Low Stock Report",
      description: "Items currently at or below configured reorder thresholds.",
      filename: "low-stock-reorder-preview.csv",
      icon: PackageCheck,
      headers: ["SKU", "Product", "Warehouse", "Available", "Reorder Level", "Status"],
      rows: reorderRows,
      loading: lowStock.loading,
      error: lowStock.error,
      retry: lowStock.retry,
      hasData: reorderRows.length > 0,
    },
    {
      name: "Monthly Sales & Purchasing",
      description: "Monthly turnover comparison across sales and purchases.",
      filename: "sales-purchasing-summary-preview.csv",
      icon: TrendingUp,
      headers: ["Month", "Sales (INR)", "Purchases (INR)", "Orders"],
      rows: monthlyRows,
      loading: overview.loading,
      error: overview.error,
      retry: overview.retry,
      hasData: monthlyRows.length > 0,
    },
    {
      name: "Category Stock Breakdown",
      description: "Available vs. reserved units aggregated by category.",
      filename: "category-stock-preview.csv",
      icon: BarChart3,
      headers: ["Category", "Available", "Reserved"],
      rows: (overview.data?.stockByCategory ?? []).map((c) => [c.category, c.available, c.reserved]),
      loading: overview.loading,
      error: overview.error,
      retry: overview.retry,
      hasData: (overview.data?.stockByCategory.length ?? 0) > 0,
    },
  ];

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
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
            disabled={overview.loading || !!overview.error || monthlyRows.length === 0}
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
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SalesChart data={overview.data.salesSeries} />
          </div>
          <div className="lg:col-span-4">
            <StockChart data={overview.data.stockByCategory} />
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {reportTemplates.map((tpl) => {
          const Icon = tpl.icon;
          return (
            <Card key={tpl.name} className="hover:border-[#CBD5E1] transition-colors">
              <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-[#3730A3]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <CardTitle className="text-[15px] font-semibold text-[#0F172A]">
                      {tpl.name}
                    </CardTitle>
                    <CardDescription className="mt-1 text-[13px] text-[#64748B]">
                      {tpl.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-2">
                {tpl.loading ? (
                  <p className="text-xs text-[#64748B]">Loading report data...</p>
                ) : tpl.error ? (
                  <QueryErrorState message={tpl.error} onRetry={tpl.retry} />
                ) : !tpl.hasData ? (
                  <QueryEmptyState
                    title="No report data available"
                    description="There are no rows to export."
                  />
                ) : (
                  <p className="text-xs text-[#64748B] tabular-nums">
                    {tpl.rows.length} rows ready
                  </p>
                )}
                <ExportCsvButton
                  label="Download CSV"
                  filename={tpl.filename}
                  headers={tpl.headers}
                  rows={tpl.rows}
                  size="sm"
                  disabled={tpl.loading || !!tpl.error || !tpl.hasData}
                />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
