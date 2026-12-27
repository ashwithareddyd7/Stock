"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Boxes,
  IndianRupee,
  Lock,
  SlidersHorizontal,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { inventoryService } from "@/services/inventory.service";

export default function InventoryPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => inventoryService.listStock(),
    "Unable to load inventory overview."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (i) =>
        i.productName.toLowerCase().includes(q) ||
        i.sku.toLowerCase().includes(q) ||
        i.warehouseName.toLowerCase().includes(q) ||
        i.binLocation.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalAvailable = (data ?? []).reduce((sum, i) => sum + i.available, 0);
  const totalReserved = (data ?? []).reduce((sum, i) => sum + i.reserved, 0);
  const totalValue = (data ?? []).reduce((sum, i) => sum + i.stockValue, 0);
  const lowCount = (data ?? []).filter((i) => i.status !== "in_stock").length;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Inventory Overview"
        description="On-hand, reserved, and available quantities by warehouse and bin location."
        breadcrumbs={[{ label: "Inventory" }, { label: "Stock Overview" }]}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/inventory/ledger">
                <BookOpen className="h-4 w-4" />
                Stock Ledger
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/inventory/transfers">
                <ArrowLeftRight className="h-4 w-4" />
                Transfer
              </Link>
            </Button>
            <Button asChild>
              <Link href="/inventory/adjustments">
                <SlidersHorizontal className="h-4 w-4" />
                Adjust Stock
              </Link>
            </Button>
          </>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Available Units"
          value={formatNumber(totalAvailable)}
          subtitle="Ready for fulfillment"
          icon={<Boxes className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Reserved Units"
          value={formatNumber(totalReserved)}
          subtitle="Allocated to orders"
          icon={<Lock className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Total Valuation"
          value={formatCurrency(totalValue)}
          subtitle="Across all bins"
          icon={<IndianRupee className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Attention Needed"
          value={formatNumber(lowCount)}
          change={lowCount > 0 ? "Reorder" : "Healthy"}
          trend={lowCount > 0 ? "down" : "up"}
          subtitle="Low or out of stock"
          icon={<AlertTriangle className="h-3.5 w-3.5" />}
          iconClassName="bg-[#FFFBEB] text-[#B45309]"
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search product, SKU, warehouse, or bin..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No inventory records found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product / SKU</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Bin</TableHead>
                <TableHead className="text-right">On Hand</TableHead>
                <TableHead className="text-right">Reserved</TableHead>
                <TableHead className="text-right">Available</TableHead>
                <TableHead className="text-right">Value</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <p className="font-medium text-[#0F172A]">{item.productName}</p>
                    <p className="font-mono text-xs text-[#64748B]">{item.sku}</p>
                  </TableCell>
                  <TableCell className="text-[#64748B]">{item.warehouseName}</TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B]">{item.binLocation}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(item.onHand)}</TableCell>
                  <TableCell className="text-right text-[#64748B] tabular-nums">{formatNumber(item.reserved)}</TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                    {formatNumber(item.available)}
                  </TableCell>
                  <TableCell className="text-right font-medium text-[#0F172A] tabular-nums">
                    {formatCurrency(item.stockValue)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        item.status === "in_stock"
                          ? "success"
                          : item.status === "low_stock"
                            ? "warning"
                            : "danger"
                      }
                    >
                      {item.status.replace("_", " ")}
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
