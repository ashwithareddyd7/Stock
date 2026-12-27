import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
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
import { MOCK_INVOICES } from "@/mock-data/billing";

export default function InvoicesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="GST Invoices"
        description="View tax invoices, GST breakdown, and settlement statuses. Server-side tax calculations are owned by the backend."
        breadcrumbs={[{ label: "Billing" }, { label: "GST Invoices" }]}
        actions={
          <>
            <ExportCsvButton
              label="Export GSTR"
              filename="gst-invoices-preview.csv"
              headers={["Invoice No.", "Customer", "GSTIN", "Taxable", "GST", "Total", "Due Date", "Status"]}
              rows={MOCK_INVOICES.map((inv) => [
                inv.invoiceNo,
                inv.customer,
                inv.gstin,
                inv.taxable,
                inv.gst,
                inv.total,
                inv.dueDate,
                inv.status,
              ])}
            />
            <PendingApiActionButton
              label="New Invoice"
              dialogTitle="Generate GST Invoice"
              description="Server-side GST calculation and invoice numbering must run on the backend."
              endpointContract="POST /api/v1/billing/invoices"
            />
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
            {MOCK_INVOICES.map((inv) => (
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
