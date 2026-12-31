"use client";

import * as React from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DataTableContainer, TableToolbar } from "@/components/tables/data-table-shell";
import {
  QueryEmptyState,
  QueryErrorState,
  QueryLoadingSkeleton,
} from "@/components/ui/query-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useServiceQuery } from "@/hooks/use-service-query";
import { formatDateTime } from "@/lib/formatters";
import { adminService } from "@/services/admin.service";

export default function AdminLogsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.listLogs(),
    "Unable to load system logs."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (l) =>
        l.event.toLowerCase().includes(q) ||
        l.actor.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q)
    );
  }, [data, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Logs"
        description="Audit stream of platform-level administrative events."
        breadcrumbs={[{ label: "Admin" }, { label: "System Logs" }]}
      />
      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search event, actor, or target..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No system logs found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Severity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A]">{log.event}</TableCell>
                  <TableCell className="text-[#0F172A]">{log.actor}</TableCell>
                  <TableCell className="text-[#475569]">{log.target}</TableCell>
                  <TableCell className="text-xs text-[#64748B] tabular-nums">{formatDateTime(log.timestamp)}</TableCell>
                  <TableCell>
                    <Badge variant={log.severity === "warning" ? "warning" : "info"}>
                      {log.severity}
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
