"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
import { DataTableContainer, TableToolbar } from "@/components/tables/data-table-shell";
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
import { formatCurrency, formatDate, formatNumber } from "@/lib/formatters";
import { billingService } from "@/services/billing.service";

export default function InvoicesPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => billingService.listInvoices(),
    "Unable to load invoices."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (inv) =>
        inv.invoiceNo.toLowerCase().includes(q) ||
        inv.customer.toLowerCase().includes(q) ||
        inv.gstin.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalBilled = (data ?? []).reduce((sum, i) => sum + i.total, 0);
  const paidCount = (data ?? []).filter((i) => i.status === "paid").length;
  const overdueCount = (data ?? []).filter((i) => i.status === "overdue").length;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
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
              rows={items.map((inv) => [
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

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Invoiced"
          value={formatCurrency(totalBilled)}
          subtitle={`${(data ?? []).length} tax invoices`}
          icon={<FileText className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Paid Invoices"
          value={formatNumber(paidCount)}
          change="Settled"
          trend="up"
          subtitle="Collected in full"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Overdue"
          value={formatNumber(overdueCount)}
          change={overdueCount > 0 ? "Action" : "Clear"}
          trend={overdueCount > 0 ? "down" : "up"}
          subtitle="Past due date"
          icon={<AlertCircle className="h-3.5 w-3.5" />}
          iconClassName="bg-[#FEF2F2] text-[#B91C1C]"
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search invoice number, customer, or GSTIN..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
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
              {items.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {inv.invoiceNo}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">{inv.customer}</TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">{inv.gstin}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCurrency(inv.taxable)}</TableCell>
                  <TableCell className="text-right text-[#64748B] tabular-nums">{formatCurrency(inv.gst)}</TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                    {formatCurrency(inv.total)}
                  </TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(inv.dueDate)}</TableCell>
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
