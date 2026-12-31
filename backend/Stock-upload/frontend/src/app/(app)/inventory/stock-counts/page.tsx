"use client";

import * as React from "react";
import { PageHeader } from "@/components/layout/page-header";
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
import { formatDate } from "@/lib/formatters";
import { inventoryService } from "@/services/inventory.service";

export default function StockCountsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => inventoryService.listStockCounts(),
    "Unable to load stock count sessions."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.countNo.toLowerCase().includes(q) ||
        c.warehouseName.toLowerCase().includes(q) ||
        c.scope.toLowerCase().includes(q)
    );
  }, [data, search]);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Stock Counts"
        description="Schedule cycle counts, track physical progress, and review inventory variances."
        breadcrumbs={[{ label: "Inventory" }, { label: "Stock Counts" }]}
        actions={
          <PendingApiActionButton
            label="Schedule Count"
            dialogTitle="Schedule Stock Count"
            description="Creating physical/cycle count sessions requires the backend inventory API."
            endpointContract="POST /api/v1/inventory/stock-counts"
          />
        }
      />

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search count number, warehouse, or scope..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No stock counts scheduled" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Count No.</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead className="text-right">Progress</TableHead>
                <TableHead className="text-right">Variances</TableHead>
                <TableHead>Scheduled</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {c.countNo}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">{c.warehouseName}</TableCell>
                  <TableCell className="capitalize text-[#64748B]">{c.scope}</TableCell>
                  <TableCell className="text-right tabular-nums text-[#0F172A]">
                    {c.skusCounted} / {c.totalSkus}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                    {c.varianceCount}
                  </TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(c.scheduledDate)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        c.status === "completed"
                          ? "success"
                          : c.status === "review"
                            ? "warning"
                            : "info"
                      }
                    >
                      {c.status.replace("_", " ")}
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
