import { Download, Plus } from "lucide-react";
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

const INVOICES = [
  { id: "inv-1", invoiceNo: "INV-2026-0872", customer: "Zenith Mart Pvt. Ltd.", gstin: "27AAACZ3344G1Z9", taxable: 75000, gst: 13500, total: 88500, dueDate: "2026-12-26", status: "paid" },
  { id: "inv-2", invoiceNo: "INV-2026-0873", customer: "Deccan Retail Networks", gstin: "29AAACD1122E1Z4", taxable: 120763, gst: 21737, total: 142500, dueDate: "2027-01-10", status: "issued" },
  { id: "inv-3", invoiceNo: "INV-2026-0869", customer: "Skyline Logistics India", gstin: "06AAACS7788J1Z6", taxable: 182881, gst: 32919, total: 215800, dueDate: "2026-12-18", status: "overdue" },
];

export default function InvoicesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="GST Invoices"
        description="View tax invoices, GST breakdown, and settlement statuses. Server-side tax calculations are owned by the backend."
        breadcrumbs={[{ label: "Billing" }, { label: "GST Invoices" }]}
        actions={
          <>
            <Button variant="outline">
              <Download className="h-4 w-4" />
              Export GSTR
            </Button>
            <Button>
              <Plus className="h-4 w-4" />
              New Invoice
            </Button>
          </>
        }
      />

      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice No.</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>GSTIN</TableHead>
              <TableHead className="text-right">Taxable</TableHead>
              <TableHead className="text-right">GST</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {INVOICES.map((inv) => (
              <TableRow key={inv.id}>
                <TableCell className="font-medium text-slate-900">{inv.invoiceNo}</TableCell>
                <TableCell>{inv.customer}</TableCell>
                <TableCell className="font-mono text-xs text-slate-600">{inv.gstin}</TableCell>
                <TableCell className="text-right">{formatCurrency(inv.taxable)}</TableCell>
                <TableCell className="text-right text-slate-500">{formatCurrency(inv.gst)}</TableCell>
                <TableCell className="text-right font-semibold text-slate-900">
                  {formatCurrency(inv.total)}
                </TableCell>
                <TableCell className="text-slate-500">{formatDate(inv.dueDate)}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      inv.status === "paid"
                        ? "success"
                        : inv.status === "overdue"
                          ? "danger"
                          : "info"
                    }
                  >
                    {inv.status}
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
