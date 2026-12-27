import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/formatters";
import { MOCK_STOCK_COUNTS } from "@/mock-data/inventory";

export default function StockCountsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Counts"
        description="Schedule cycle counts, track physical progress, and review inventory variances."
        breadcrumbs={[{ label: "Inventory" }, { label: "Stock Counts" }]}
        actions={
          <PendingApiActionButton
            label="Schedule Count"
            dialogTitle="Schedule Stock Count"
            description="Creating physical/cycle count sessions requires the backend inventory API."
            endpointContract="POST /api/v1/inventory/stock-counts"
          />
        }
      />

      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Count No.</TableHead>
              <TableHead>Warehouse</TableHead>
              <TableHead>Scope</TableHead>
              <TableHead className="text-right">Progress</TableHead>
              <TableHead className="text-right">Variances</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_STOCK_COUNTS.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium text-slate-900">{c.countNo}</TableCell>
                <TableCell>{c.warehouseName}</TableCell>
                <TableCell className="capitalize">{c.scope}</TableCell>
                <TableCell className="text-right">
                  {c.skusCounted} / {c.totalSkus}
                </TableCell>
                <TableCell className="text-right font-medium text-slate-900">
                  {c.varianceCount}
                </TableCell>
                <TableCell className="text-slate-500">{formatDate(c.scheduledDate)}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      c.status === "completed"
                        ? "success"
                        : c.status === "review"
                          ? "warning"
                          : "info"
                    }
                  >
                    {c.status.replace("_", " ")}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>
    </div>
  );
}
