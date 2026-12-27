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

const CREDIT_NOTES = [
  { id: "cn-1", noteNo: "CN-2026-0048", invoiceNo: "INV-2026-0854", customer: "Deccan Retail Networks", reason: "Returned damaged units", amount: 8400, date: "2026-12-22", status: "applied" },
  { id: "cn-2", noteNo: "CN-2026-0049", invoiceNo: "INV-2026-0861", customer: "Kaveri Distributors", reason: "Billing discount adjustment", amount: 4200, date: "2026-12-26", status: "open" },
];

export default function CreditNotesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Credit Notes"
        description="Manage issued credit memos linked to customer returns and billing adjustments."
        breadcrumbs={[{ label: "Billing" }, { label: "Credit Notes" }]}
        actions={
          <Button>
            <Plus className="h-4 w-4" />
            Issue Credit Note
          </Button>
        }
      />

      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Credit Note</TableHead>
              <TableHead>Invoice Ref</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CREDIT_NOTES.map((cn) => (
              <TableRow key={cn.id}>
                <TableCell className="font-medium text-slate-900">{cn.noteNo}</TableCell>
                <TableCell className="font-mono text-xs text-slate-600">{cn.invoiceNo}</TableCell>
                <TableCell>{cn.customer}</TableCell>
                <TableCell className="text-slate-500">{cn.reason}</TableCell>
                <TableCell className="text-slate-500">{formatDate(cn.date)}</TableCell>
                <TableCell className="text-right font-semibold text-slate-900">
                  {formatCurrency(cn.amount)}
                </TableCell>
                <TableCell>
                  <Badge variant={cn.status === "applied" ? "success" : "info"}>
                    {cn.status}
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
