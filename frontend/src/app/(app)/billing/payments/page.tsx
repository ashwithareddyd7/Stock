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

const PAYMENTS = [
  { id: "pay-1", receiptNo: "PAY-2026-0512", invoiceNo: "INV-2026-0872", customer: "Zenith Mart Pvt. Ltd.", method: "NEFT", amount: 88500, date: "2026-12-26", status: "settled" },
  { id: "pay-2", receiptNo: "PAY-2026-0511", invoiceNo: "INV-2026-0871", customer: "Kaveri Distributors", method: "UPI", amount: 32000, date: "2026-12-25", status: "settled" },
  { id: "pay-3", receiptNo: "PAY-2026-0510", invoiceNo: "INV-2026-0870", customer: "Metro Mart Wholesale", method: "Bank Transfer", amount: 47900, date: "2026-12-24", status: "pending" },
];

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Track received customer payments and reconciliation statuses."
        breadcrumbs={[{ label: "Billing" }, { label: "Payments" }]}
        actions={
          <Button>
            <Plus className="h-4 w-4" />
            Record Payment
          </Button>
        }
      />

      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Receipt No.</TableHead>
              <TableHead>Invoice</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PAYMENTS.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium text-slate-900">{p.receiptNo}</TableCell>
                <TableCell className="font-mono text-xs text-slate-600">{p.invoiceNo}</TableCell>
                <TableCell>{p.customer}</TableCell>
                <TableCell>{p.method}</TableCell>
                <TableCell className="text-slate-500">{formatDate(p.date)}</TableCell>
                <TableCell className="text-right font-semibold text-slate-900">
                  {formatCurrency(p.amount)}
                </TableCell>
                <TableCell>
                  <Badge variant={p.status === "settled" ? "success" : "warning"}>
                    {p.status}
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
