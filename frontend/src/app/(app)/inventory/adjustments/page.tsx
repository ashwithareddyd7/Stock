import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { MOCK_ADJUSTMENTS } from "@/mock-data/inventory";

export default function AdjustmentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Adjustments"
        description="Log damage, shrinkage, found stock, and audit correction approvals."
        breadcrumbs={[{ label: "Inventory" }, { label: "Adjustments" }]}
        actions={
          <Button>
            <Plus className="h-4 w-4" />
            New Adjustment
          </Button>
        }
      />

      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Adjustment No.</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Warehouse</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead className="text-right">Qty Change</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_ADJUSTMENTS.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium text-slate-900">{a.adjustmentNo}</TableCell>
                <TableCell>
                  <p className="font-medium text-slate-900">{a.productName}</p>
                  <p className="text-xs text-slate-500">{a.sku}</p>
                </TableCell>
                <TableCell>{a.warehouseName}</TableCell>
                <TableCell className="capitalize">{a.reason.replace("_", " ")}</TableCell>
                <TableCell
                  className={`text-right font-semibold ${
                    a.quantityChange >= 0 ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {a.quantityChange > 0 ? `+${a.quantityChange}` : a.quantityChange}
                </TableCell>
                <TableCell className="text-slate-500">{formatDate(a.createdAt)}</TableCell>
                <TableCell>
                  <Badge variant={a.status === "approved" ? "success" : "warning"}>
                    {a.status}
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
