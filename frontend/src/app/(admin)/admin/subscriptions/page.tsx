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
import { formatCurrency, formatDate } from "@/lib/formatters";
import { adminService } from "@/services/admin.service";

export default function AdminSubscriptionsPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.listSubscriptions(),
    "Unable to load subscriptions."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscriptions"
        description="Monitor tenant billing cycles and renewal statuses. Payment gateway processing is backend-owned."
        breadcrumbs={[{ label: "Admin" }, { label: "Subscriptions" }]}
      />
      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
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
              {data.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium text-slate-900">{s.org}</TableCell>
                  <TableCell>{s.plan}</TableCell>
                  <TableCell className="text-right font-medium text-slate-900">
                    {formatCurrency(s.amount)}
                  </TableCell>
                  <TableCell className="text-slate-500">{formatDate(s.renewsAt)}</TableCell>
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
