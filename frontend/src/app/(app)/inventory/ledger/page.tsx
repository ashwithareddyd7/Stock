"use client";

import * as React from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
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
import { formatDateTime } from "@/lib/formatters";
import { inventoryService } from "@/services/inventory.service";

export default function StockLedgerPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => inventoryService.listLedger(),
    "Unable to load stock ledger."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (e) =>
        e.reference.toLowerCase().includes(q) ||
        e.sku.toLowerCase().includes(q) ||
        e.productName.toLowerCase().includes(q) ||
        e.warehouseName.toLowerCase().includes(q)
    );
  }, [data, search]);

  const rows = items.map((e) => [
    e.reference,
    e.timestamp,
    e.sku,
    e.productName,
    e.warehouseName,
    e.type,
    e.quantityChange,
    e.balanceAfter,
    e.actor,
  ]);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Stock Ledger"
        description="Immutable movement audit trail across receipts, dispatches, transfers, and adjustments."
        breadcrumbs={[{ label: "Inventory" }, { label: "Stock Ledger" }]}
        actions={
          <ExportCsvButton
            label="Export CSV"
            filename="stock-ledger-preview.csv"
            headers={["Reference", "Timestamp", "SKU", "Product", "Warehouse", "Type", "Change", "Balance", "Actor"]}
            rows={rows}
          />
        }
      />

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search reference, SKU, product, or warehouse..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No ledger movements found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Change</TableHead>
                <TableHead className="text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {entry.reference}
                  </TableCell>
                  <TableCell className="text-xs text-[#64748B] tabular-nums">
                    {formatDateTime(entry.timestamp)}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-[#0F172A]">{entry.productName}</p>
                    <p className="font-mono text-xs text-[#64748B]">{entry.sku}</p>
                  </TableCell>
                  <TableCell className="text-[#64748B]">{entry.warehouseName}</TableCell>
                  <TableCell>
                    <Badge variant="neutral">{entry.type.replace(/_/g, " ")}</Badge>
                  </TableCell>
                  <TableCell
                    className={`text-right font-semibold tabular-nums ${
                      entry.quantityChange >= 0 ? "text-[#15803D]" : "text-[#B91C1C]"
                    }`}
                  >
                    {entry.quantityChange > 0 ? `+${entry.quantityChange}` : entry.quantityChange}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                    {entry.balanceAfter}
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
