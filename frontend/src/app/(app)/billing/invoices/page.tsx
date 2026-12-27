"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import {
  QueryEmptyState,
  QueryErrorState,
  QueryLoadingSkeleton,
} from "@/components/ui/query-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useServiceQuery } from "@/hooks/use-service-query";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { billingService } from "@/services/billing.service";

export default function InvoicesPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => billingService.listInvoices(),
    "Unable to load invoices."
  );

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
              rows={(data ?? []).map((inv) => [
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
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
          <QueryEmptyState title="No invoices found" />
        ) : (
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
              {data.map((inv) => (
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
        )}
      </DataTableContainer>
    </div>
  );
}
