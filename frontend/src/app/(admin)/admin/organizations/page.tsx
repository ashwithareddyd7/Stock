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

export default function AdminOrganizationsPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.listOrganizations(),
    "Unable to load organizations."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Manage tenant workspaces, plans, and seat allocations."
        breadcrumbs={[{ label: "Admin" }, { label: "Organizations" }]}
      />
      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
          <QueryEmptyState title="No organizations found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="text-right">Users</TableHead>
                <TableHead className="text-right">Warehouses</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((org) => (
                <TableRow key={org.id}>
                  <TableCell className="font-medium text-slate-900">{org.name}</TableCell>
                  <TableCell>{org.plan}</TableCell>
                  <TableCell className="text-right">{org.seats}</TableCell>
                  <TableCell className="text-right">{org.warehouses}</TableCell>
                  <TableCell>
                    <Badge variant={org.status === "active" ? "success" : "info"}>
                      {org.status}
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
