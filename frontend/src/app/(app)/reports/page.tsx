import { PageHeader } from "@/components/layout/page-header";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { StockChart } from "@/components/dashboard/stock-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MOCK_DASHBOARD_DATA } from "@/mock-data/dashboard";
import { MOCK_INVENTORY_ITEMS } from "@/mock-data/inventory";
import { MOCK_LOW_STOCK_PRODUCTS } from "@/mock-data/products";

export default function ReportsPage() {
  const monthlyRows = MOCK_DASHBOARD_DATA.salesSeries.map((pt) => [
    pt.month,
    pt.sales,
    pt.purchases,
    pt.orders,
  ]);

  const valuationRows = MOCK_INVENTORY_ITEMS.map((item) => [
    item.sku,
    item.productName,
    item.warehouseName,
    item.onHand,
    item.reserved,
    item.available,
    item.unitCost,
    item.stockValue,
  ]);

  const reorderRows = MOCK_LOW_STOCK_PRODUCTS.map((p) => [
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
      rows: MOCK_DASHBOARD_DATA.stockByCategory.map((c) => [c.category, c.available, c.reserved]),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Operational analytics and export-ready report previews (mock data)."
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

      <div className="grid gap-4 xl:grid-cols-2">
        <SalesChart data={MOCK_DASHBOARD_DATA.salesSeries} />
        <StockChart data={MOCK_DASHBOARD_DATA.stockByCategory} />
      </div>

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
