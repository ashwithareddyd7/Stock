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
import { formatCurrency, formatDate } from "@/lib/formatters";
import { MOCK_PURCHASE_ORDERS } from "@/mock-data/dashboard";

export default function PurchaseOrdersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Orders"
        description="Create, issue, and track incoming supplier purchase orders."
        breadcrumbs={[{ label: "Purchasing" }, { label: "Purchase Orders" }]}
        actions={
          <Button>
            <Plus className="h-4 w-4" />
            New Purchase Order
          </Button>
        }
      />

      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>PO Number</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Destination</TableHead>
              <TableHead>Expected Date</TableHead>
              <TableHead className="text-right">Total Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_PURCHASE_ORDERS.map((po) => (
              <TableRow key={po.id}>
                <TableCell className="font-medium text-slate-900">{po.poNumber}</TableCell>
                <TableCell>{po.supplierName}</TableCell>
                <TableCell>{po.warehouseName}</TableCell>
                <TableCell className="text-slate-500">{formatDate(po.expectedDate)}</TableCell>
                <TableCell className="text-right font-medium text-slate-900">
                  {formatCurrency(po.totalAmount)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      po.status === "received"
                        ? "success"
                        : po.status === "partial"
                          ? "warning"
                          : po.status === "sent"
                            ? "info"
                            : "default"
                    }
                  >
                    {po.status}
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
