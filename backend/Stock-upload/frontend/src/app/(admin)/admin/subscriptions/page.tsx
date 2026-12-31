"use client";

import * as React from "react";
import { CheckCircle2, CreditCard, Layers } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { DataTableContainer, TableToolbar } from "@/components/tables/data-table-shell";
import {
  QueryEmptyState,
  QueryErrorState,
  QueryLoadingSkeleton,
} from "@/components/ui/query-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useServiceQuery } from "@/hooks/use-service-query";
import { formatCurrency, formatDate, formatNumber } from "@/lib/formatters";
import { adminService } from "@/services/admin.service";

export default function AdminSubscriptionsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.listSubscriptions(),
    "Unable to load subscriptions."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) => s.org.toLowerCase().includes(q) || s.plan.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalMrr = (data ?? []).reduce((sum, s) => sum + s.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscriptions"
        description="Monitor tenant billing cycles and renewal statuses. Payment gateway processing is backend-owned."
        breadcrumbs={[{ label: "Admin" }, { label: "Subscriptions" }]}
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Tracked MRR"
          value={formatCurrency(totalMrr)}
          subtitle="Monthly recurring fees"
          icon={<CreditCard className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Active Subscriptions"
          value={formatNumber((data ?? []).filter((s) => s.status === "active").length)}
          change="Active"
          trend="up"
          subtitle="Billing current"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Total Records"
          value={formatNumber((data ?? []).length)}
          subtitle="All billing plans"
          icon={<Layers className="h-3.5 w-3.5" />}
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search organization or plan..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No subscriptions found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="text-right">Monthly Fee</TableHead>
                <TableHead>Next Renewal</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium text-[#0F172A]">{s.org}</TableCell>
                  <TableCell className="text-[#475569]">{s.plan}</TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                    {formatCurrency(s.amount)}
                  </TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(s.renewsAt)}</TableCell>
                  <TableCell>
                    <Badge variant={s.status === "active" ? "success" : "info"}>
                      {s.status}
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
