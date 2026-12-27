"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import {
  QueryEmptyState,
  QueryErrorState,
  QueryLoadingSkeleton,
} from "@/components/ui/query-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useServiceQuery } from "@/hooks/use-service-query";
import { adminService } from "@/services/admin.service";

export default function AdminTicketsPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.listTickets(),
    "Unable to load support tickets."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support Tickets"
        description="Track tenant inquiries, priority levels, and resolution states."
        breadcrumbs={[{ label: "Admin" }, { label: "Support Tickets" }]}
      />
      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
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
              {data.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-mono text-xs font-medium text-slate-900">{t.ticketNo}</TableCell>
                  <TableCell>{t.org}</TableCell>
                  <TableCell className="text-slate-600">{t.subject}</TableCell>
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
