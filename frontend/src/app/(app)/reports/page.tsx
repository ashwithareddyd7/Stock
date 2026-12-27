import { Download } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { StockChart } from "@/components/dashboard/stock-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MOCK_DASHBOARD_DATA } from "@/mock-data/dashboard";

const REPORT_TEMPLATES = [
  { name: "Stock Valuation Summary", description: "Closing stock value grouped by warehouse and category." },
  { name: "Reorder & Aging Report", description: "Slow-moving SKUs and items below minimum threshold." },
  { name: "GST Sales Register", description: "Invoice-level taxable value and GST summary for filing." },
  { name: "Purchase Order Fulfillment", description: "Supplier lead times and partial receipt variance." },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Operational analytics and export-ready report templates."
        breadcrumbs={[{ label: "Operations" }, { label: "Reports" }]}
        actions={
          <Button variant="outline">
            <Download className="h-4 w-4" />
            Export Summary
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <SalesChart data={MOCK_DASHBOARD_DATA.salesSeries} />
        <StockChart data={MOCK_DASHBOARD_DATA.stockByCategory} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {REPORT_TEMPLATES.map((tpl) => (
          <Card key={tpl.name}>
            <CardHeader>
              <CardTitle>{tpl.name}</CardTitle>
              <CardDescription>{tpl.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" />
                Download CSV (Preview)
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
