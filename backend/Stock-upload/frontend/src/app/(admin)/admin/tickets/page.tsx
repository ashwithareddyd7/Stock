"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, LifeBuoy } from "lucide-react";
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
import { adminService } from "@/services/admin.service";
import { formatNumber } from "@/lib/formatters";

export default function AdminTicketsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.listTickets(),
    "Unable to load support tickets."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) =>
        t.ticketNo.toLowerCase().includes(q) ||
        t.org.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
    );
  }, [data, search]);

  const highCount = (data ?? []).filter((t) => t.priority === "high").length;
  const resolvedCount = (data ?? []).filter((t) => t.status === "resolved").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support Tickets"
        description="Track tenant inquiries, priority levels, and resolution states."
        breadcrumbs={[{ label: "Admin" }, { label: "Support Tickets" }]}
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Tickets"
          value={formatNumber((data ?? []).length)}
          subtitle="All queues"
          icon={<LifeBuoy className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="High Priority"
          value={formatNumber(highCount)}
          change={highCount > 0 ? "Urgent" : "Clear"}
          trend={highCount > 0 ? "down" : "up"}
          subtitle="SLA escalation"
          icon={<AlertCircle className="h-3.5 w-3.5" />}
          iconClassName="bg-[#FEF2F2] text-[#B91C1C]"
        />
        <StatCard
          title="Resolved"
          value={formatNumber(resolvedCount)}
          change="Closed"
          trend="up"
          subtitle="Completed tickets"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search ticket, organization, or subject..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No support tickets found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket</TableHead>
                <TableHead>Organization</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {t.ticketNo}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">{t.org}</TableCell>
                  <TableCell className="text-[#475569]">{t.subject}</TableCell>
                  <TableCell>
                    <Badge variant={t.priority === "high" ? "danger" : t.priority === "medium" ? "warning" : "neutral"}>
                      {t.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={t.status === "resolved" ? "success" : "info"}>
                      {t.status.replace("_", " ")}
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
