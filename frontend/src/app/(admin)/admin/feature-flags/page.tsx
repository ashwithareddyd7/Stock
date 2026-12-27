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

export default function AdminFeatureFlagsPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.listFeatureFlags(),
    "Unable to load feature flags."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Feature Flags"
        description="Inspect controlled rollouts across organizations (read-only view)."
        breadcrumbs={[{ label: "Admin" }, { label: "Feature Flags" }]}
      />
      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
          <QueryEmptyState title="No feature flags found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Flag Key</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Rollout</TableHead>
                <TableHead>State</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((flag) => (
                <TableRow key={flag.key}>
                  <TableCell className="font-mono text-xs font-medium text-slate-900">{flag.key}</TableCell>
                  <TableCell className="text-slate-600">{flag.description}</TableCell>
                  <TableCell>{flag.rollout}</TableCell>
                  <TableCell>
                    <Badge variant={flag.enabled ? "success" : "neutral"}>
                      {flag.enabled ? "enabled" : "disabled"}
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
