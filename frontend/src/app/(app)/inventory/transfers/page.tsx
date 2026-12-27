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
import { MOCK_TRANSFERS } from "@/mock-data/inventory";

export default function TransfersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Transfers"
        description="Move inventory safely between warehouses with in-transit tracking."
        breadcrumbs={[{ label: "Inventory" }, { label: "Transfers" }]}
        actions={
          <Button>
            <Plus className="h-4 w-4" />
            New Transfer
          </Button>
        }
      />

      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transfer No.</TableHead>
              <TableHead>From</TableHead>
              <TableHead>To</TableHead>
              <TableHead className="text-right">Items / Qty</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_TRANSFERS.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium text-slate-900">{t.transferNo}</TableCell>
                <TableCell>{t.fromWarehouse}</TableCell>
                <TableCell>{t.toWarehouse}</TableCell>
                <TableCell className="text-right">
                  {t.itemsCount} SKUs ({t.totalQty} units)
                </TableCell>
                <TableCell className="text-slate-500">{formatDate(t.scheduledDate)}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      t.status === "completed"
                        ? "success"
                        : t.status === "in_transit"
                          ? "info"
                          : "default"
                    }
                  >
                    {t.status.replace("_", " ")}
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
