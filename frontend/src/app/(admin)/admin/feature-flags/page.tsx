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
import { adminService } from "@/services/admin.service";

export default function AdminFeatureFlagsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.listFeatureFlags(),
    "Unable to load feature flags."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (f) =>
        f.key.toLowerCase().includes(q) || f.description.toLowerCase().includes(q)
    );
  }, [data, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Feature Flags"
        description="Inspect controlled rollouts across organizations (read-only view)."
        breadcrumbs={[{ label: "Admin" }, { label: "Feature Flags" }]}
      />
      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search flag key or description..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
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
              {items.map((flag) => (
                <TableRow key={flag.key}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A]">{flag.key}</TableCell>
                  <TableCell className="text-[#475569]">{flag.description}</TableCell>
                  <TableCell className="text-[#0F172A]">{flag.rollout}</TableCell>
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
