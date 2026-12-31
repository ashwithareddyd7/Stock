"use client";

import * as React from "react";
import { CheckCircle2, CreditCard, Users } from "lucide-react";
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
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { contactsService } from "@/services/contacts.service";

export default function CustomersPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => contactsService.listCustomers(),
    "Unable to load customers."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.gstin.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalCredit = (data ?? []).reduce((sum, c) => sum + c.creditLimit, 0);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Customers"
        description="Manage B2B buyers, billing addresses, GSTIN records, and credit limits."
        breadcrumbs={[{ label: "Master Data" }, { label: "Customers" }]}
        actions={
          <PendingApiActionButton
            label="Add Customer"
            dialogTitle="Add Customer"
            description="Customer records and credit limits will be persisted via the backend API."
            endpointContract="POST /api/v1/customers"
          />
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Customers"
          value={formatNumber((data ?? []).length)}
          subtitle="B2B buyer accounts"
          icon={<Users className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Active Accounts"
          value={formatNumber((data ?? []).filter((c) => c.status === "active").length)}
          change="In good standing"
          trend="up"
          subtitle="Open for invoicing"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Total Credit Exposure"
          value={formatCurrency(totalCredit)}
          subtitle="Combined credit limit"
          icon={<CreditCard className="h-3.5 w-3.5" />}
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search customer, city, or GSTIN..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No customers found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>City</TableHead>
                <TableHead>GSTIN</TableHead>
                <TableHead className="text-right">Credit Limit</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium text-[#0F172A]">{c.name}</TableCell>
                  <TableCell className="text-[13px] text-[#64748B]">{c.city}</TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {c.gstin}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                    {formatCurrency(c.creditLimit)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={c.status === "active" ? "success" : "warning"}>
                      {c.status}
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
