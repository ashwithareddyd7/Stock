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
import { formatCurrency, formatDate } from "@/lib/formatters";

const BILLS = [
  { id: "bill-1", billNo: "BILL-2026-0192", supplier: "Bharat Packaging Industries", amount: 194000, dueDate: "2027-01-15", status: "unpaid" },
  { id: "bill-2", billNo: "BILL-2026-0191", supplier: "TechCore Peripherals", amount: 148500, dueDate: "2027-01-05", status: "partial" },
  { id: "bill-3", billNo: "BILL-2026-0190", supplier: "Precision Fasteners Co.", amount: 78400, dueDate: "2026-12-20", status: "paid" },
];

export default function SupplierBillsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Supplier Bills"
        description="Track vendor invoices, payment due dates, and payable balances."
        breadcrumbs={[{ label: "Purchasing" }, { label: "Supplier Bills" }]}
        actions={
          <PendingApiActionButton
            label="Record Bill"
            dialogTitle="Record Supplier Bill"
            description="Vendor bill creation and accounts payable reconciliation require the backend API."
            endpointContract="POST /api/v1/purchasing/supplier-bills"
          />
        }
      />

      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bill Number</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {BILLS.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-medium text-slate-900">{b.billNo}</TableCell>
                <TableCell>{b.supplier}</TableCell>
                <TableCell className="text-slate-500">{formatDate(b.dueDate)}</TableCell>
                <TableCell className="text-right font-medium text-slate-900">
                  {formatCurrency(b.amount)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={b.status === "paid" ? "success" : b.status === "partial" ? "warning" : "info"}
                  >
                    {b.status}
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
