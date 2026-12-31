"use client";

import * as React from "react";
import { CheckCircle2, Clock, Truck } from "lucide-react";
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
import { contactsService } from "@/services/contacts.service";
import { formatNumber } from "@/lib/formatters";

export default function SuppliersPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => contactsService.listSuppliers(),
    "Unable to load suppliers."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.contact.toLowerCase().includes(q) ||
        s.gstin.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }, [data, search]);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Suppliers"
        description="Maintain vendor contacts, GST details, and average replenishment lead times."
        breadcrumbs={[{ label: "Master Data" }, { label: "Suppliers" }]}
        actions={
          <PendingApiActionButton
            label="Add Supplier"
            dialogTitle="Add Supplier"
            description="Supplier onboarding and GSTIN validation will connect to the backend API."
            endpointContract="POST /api/v1/suppliers"
          />
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Vendors"
          value={formatNumber((data ?? []).length)}
          subtitle="Registered supply partners"
          icon={<Truck className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Active Vendors"
          value={formatNumber((data ?? []).filter((s) => s.status === "active").length)}
          change="Verified"
          trend="up"
          subtitle="Approved for POs"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Avg. Lead Time"
          value="5 days"
          subtitle="Across active suppliers"
          icon={<Clock className="h-3.5 w-3.5" />}
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search vendor name, contact, or GSTIN..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No suppliers found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Supplier</TableHead>
                <TableHead>Primary Contact</TableHead>
                <TableHead>GSTIN</TableHead>
                <TableHead>Avg. Lead Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <p className="font-medium text-[#0F172A]">{s.name}</p>
                    <p className="text-xs text-[#64748B]">{s.email}</p>
                  </TableCell>
                  <TableCell className="text-[13px] text-[#0F172A]">{s.contact}</TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {s.gstin}
                  </TableCell>
                  <TableCell className="text-[13px] text-[#64748B]">{s.leadTime}</TableCell>
                  <TableCell>
                    <Badge variant={s.status === "active" ? "success" : "warning"}>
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
