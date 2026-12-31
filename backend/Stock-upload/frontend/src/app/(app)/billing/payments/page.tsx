"use client";

import * as React from "react";
import { CheckCircle2, Clock, CreditCard } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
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

export default function PaymentsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => billingService.listPayments(),
    "Unable to load payments."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.receiptNo.toLowerCase().includes(q) ||
        p.invoiceNo.toLowerCase().includes(q) ||
        p.customer.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalCollected = (data ?? []).reduce((sum, p) => sum + p.amount, 0);
  const settled = (data ?? []).filter((p) => p.status === "settled").length;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Payments"
        description="Track received customer payments and reconciliation statuses."
        breadcrumbs={[{ label: "Billing" }, { label: "Payments" }]}
        actions={
          <PendingApiActionButton
            label="Record Payment"
            dialogTitle="Record Customer Payment"
            description="Payment reconciliation and gateway webhooks are owned by the backend."
            endpointContract="POST /api/v1/billing/payments"
          />
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Collected"
          value={formatCurrency(totalCollected)}
          subtitle={`${(data ?? []).length} payment receipts`}
          icon={<CreditCard className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Settled"
          value={formatNumber(settled)}
          change="Reconciled"
          trend="up"
          subtitle="Bank confirmed"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Pending"
          value={formatNumber((data ?? []).length - settled)}
          subtitle="Awaiting settlement"
          icon={<Clock className="h-3.5 w-3.5" />}
          iconClassName="bg-[#FFFBEB] text-[#B45309]"
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search receipt, invoice, or customer..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No payments recorded" />
        ) : (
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
              {items.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {p.receiptNo}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {p.invoiceNo}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">{p.customer}</TableCell>
                  <TableCell className="text-[#64748B]">{p.method}</TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(p.date)}</TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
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
        )}
      </DataTableContainer>
    </div>
  );
}
