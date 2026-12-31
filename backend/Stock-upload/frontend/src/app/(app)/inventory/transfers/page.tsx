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

export default function TransfersPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => inventoryService.listTransfers(),
    "Unable to load stock transfers."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) =>
        t.transferNo.toLowerCase().includes(q) ||
        t.fromWarehouse.toLowerCase().includes(q) ||
        t.toWarehouse.toLowerCase().includes(q)
    );
  }, [data, search]);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Stock Transfers"
        description="Move inventory safely between warehouses with in-transit tracking."
        breadcrumbs={[{ label: "Inventory" }, { label: "Transfers" }]}
        actions={
          <PendingApiActionButton
            label="New Transfer"
            dialogTitle="Create Stock Transfer"
            description="Inter-warehouse transfers create ledger movements and require backend processing."
            endpointContract="POST /api/v1/inventory/transfers"
          />
        }
      />

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search transfer number or warehouse..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No stock transfers found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transfer No.</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead className="text-right">Items / Qty</TableHead>
                <TableHead>Scheduled</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {t.transferNo}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">{t.fromWarehouse}</TableCell>
                  <TableCell className="text-[#64748B]">{t.toWarehouse}</TableCell>
                  <TableCell className="text-right tabular-nums text-[#0F172A]">
                    {t.itemsCount} SKUs ({t.totalQty} units)
                  </TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(t.scheduledDate)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        t.status === "completed"
                          ? "success"
                          : t.status === "in_transit"
                            ? "info"
                            : "default"
                      }
                    >
                      {t.status.replace("_", " ")}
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
