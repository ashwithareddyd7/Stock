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

export default function AdjustmentsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => inventoryService.listAdjustments(),
    "Unable to load stock adjustments."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (a) =>
        a.adjustmentNo.toLowerCase().includes(q) ||
        a.productName.toLowerCase().includes(q) ||
        a.sku.toLowerCase().includes(q) ||
        a.warehouseName.toLowerCase().includes(q)
    );
  }, [data, search]);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Stock Adjustments"
        description="Log damage, shrinkage, found stock, and audit correction approvals."
        breadcrumbs={[{ label: "Inventory" }, { label: "Adjustments" }]}
        actions={
          <PendingApiActionButton
            label="New Adjustment"
            dialogTitle="Submit Stock Adjustment"
            description="Adjustment approvals mutate the stock ledger and require backend transaction logic."
            endpointContract="POST /api/v1/inventory/adjustments"
          />
        }
      />

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search adjustment number, product, or SKU..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No stock adjustments found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Adjustment No.</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead className="text-right">Qty Change</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {a.adjustmentNo}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-[#0F172A]">{a.productName}</p>
                    <p className="font-mono text-xs text-[#64748B]">{a.sku}</p>
                  </TableCell>
                  <TableCell className="text-[#64748B]">{a.warehouseName}</TableCell>
                  <TableCell className="capitalize text-[#64748B]">{a.reason.replace("_", " ")}</TableCell>
                  <TableCell
                    className={`text-right font-semibold tabular-nums ${
                      a.quantityChange >= 0 ? "text-[#15803D]" : "text-[#B91C1C]"
                    }`}
                  >
                    {a.quantityChange > 0 ? `+${a.quantityChange}` : a.quantityChange}
                  </TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(a.createdAt)}</TableCell>
                  <TableCell>
                    <Badge variant={a.status === "approved" ? "success" : "warning"}>
                      {a.status}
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
