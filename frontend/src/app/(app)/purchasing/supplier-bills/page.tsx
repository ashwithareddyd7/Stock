"use client";

import * as React from "react";
import { CheckCircle2, Clock, Receipt } from "lucide-react";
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
import { salesService } from "@/services/sales.service";

export default function SupplierBillsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => salesService.listSupplierBills(),
    "Unable to load supplier bills."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (b) =>
        b.billNo.toLowerCase().includes(q) || b.supplier.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalAmount = (data ?? []).reduce((sum, b) => sum + b.amount, 0);
  const paidCount = (data ?? []).filter((b) => b.status === "paid").length;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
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

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Payables"
          value={formatCurrency(totalAmount)}
          subtitle={`${(data ?? []).length} supplier bills`}
          icon={<Receipt className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Paid Bills"
          value={formatNumber(paidCount)}
          change="Settled"
          trend="up"
          subtitle="Cleared payments"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Pending / Partial"
          value={formatNumber((data ?? []).length - paidCount)}
          change="Review"
          trend="neutral"
          subtitle="Upcoming due dates"
          icon={<Clock className="h-3.5 w-3.5" />}
          iconClassName="bg-[#FFFBEB] text-[#B45309]"
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search bill number or supplier..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No supplier bills found" />
        ) : (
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
              {items.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {b.billNo}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">{b.supplier}</TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(b.dueDate)}</TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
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
        )}
      </DataTableContainer>
    </div>
  );
}
