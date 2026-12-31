"use client";

import * as React from "react";
import { Building2, CheckCircle2, Users, Warehouse } from "lucide-react";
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

export default function AdminOrganizationsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.listOrganizations(),
    "Unable to load organizations."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (o) =>
        o.name.toLowerCase().includes(q) || o.plan.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalSeats = (data ?? []).reduce((sum, o) => sum + o.seats, 0);
  const totalWarehouses = (data ?? []).reduce((sum, o) => sum + o.warehouses, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Manage tenant workspaces, plans, and seat allocations."
        breadcrumbs={[{ label: "Admin" }, { label: "Organizations" }]}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tenants"
          value={formatNumber((data ?? []).length)}
          subtitle="Registered workspaces"
          icon={<Building2 className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Active Orgs"
          value={formatNumber((data ?? []).filter((o) => o.status === "active").length)}
          change="Active"
          trend="up"
          subtitle="In good standing"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Total Seats"
          value={formatNumber(totalSeats)}
          subtitle="Across all tenants"
          icon={<Users className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Managed Warehouses"
          value={formatNumber(totalWarehouses)}
          subtitle="Connected facilities"
          icon={<Warehouse className="h-3.5 w-3.5" />}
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
              {items.map((org) => (
                <TableRow key={org.id}>
                  <TableCell className="font-medium text-[#0F172A]">{org.name}</TableCell>
                  <TableCell className="text-[#475569]">{org.plan}</TableCell>
                  <TableCell className="text-right tabular-nums text-[#0F172A]">{org.seats}</TableCell>
                  <TableCell className="text-right tabular-nums text-[#0F172A]">{org.warehouses}</TableCell>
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
