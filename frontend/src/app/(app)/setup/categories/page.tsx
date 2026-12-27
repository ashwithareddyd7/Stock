"use client";

import * as React from "react";
import { CheckCircle2, FolderTree, Package } from "lucide-react";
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
import { productsService } from "@/services/products.service";
import { formatNumber } from "@/lib/formatters";

export default function CategoriesPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => productsService.listCategories(),
    "Unable to load categories."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalProducts = (data ?? []).reduce((sum, c) => sum + c.productCount, 0);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Categories"
        description="Organize your catalog into structured product groups for reporting and stock counts."
        breadcrumbs={[{ label: "Master Data" }, { label: "Categories" }]}
        actions={
          <PendingApiActionButton
            label="Add Category"
            dialogTitle="Create Product Category"
            description="Category creation requires the backend catalog API."
            endpointContract="POST /api/v1/categories"
          />
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Categories"
          value={formatNumber((data ?? []).length)}
          subtitle="Structured catalog groups"
          icon={<FolderTree className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Active Categories"
          value={formatNumber((data ?? []).filter((c) => c.status === "active").length)}
          change="Active"
          trend="up"
          subtitle="Available for assignment"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Categorized SKUs"
          value={formatNumber(totalProducts)}
          subtitle="Products assigned"
          icon={<Package className="h-3.5 w-3.5" />}
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search category name or code..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No categories found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Category Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Products</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {category.code}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">
                    {category.name}
                  </TableCell>
                  <TableCell className="text-[#64748B] max-w-md whitespace-normal text-[13px]">
                    {category.description}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                    {formatNumber(category.productCount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="success">{category.status}</Badge>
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
