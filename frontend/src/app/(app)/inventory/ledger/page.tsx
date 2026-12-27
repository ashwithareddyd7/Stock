"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
import { DataTableContainer } from "@/components/tables/data-table-shell";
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
  const { data, loading, error, retry } = useServiceQuery(
    () => inventoryService.listLedger(),
    "Unable to load stock ledger."
  );

  const rows = (data ?? []).map((e) => [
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
    <div className="space-y-6">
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
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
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
              {data.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-mono text-xs font-medium text-slate-900">
                    {entry.reference}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {formatDateTime(entry.timestamp)}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-slate-900">{entry.productName}</p>
                    <p className="text-xs text-slate-500">{entry.sku}</p>
                  </TableCell>
                  <TableCell>{entry.warehouseName}</TableCell>
                  <TableCell>
                    <Badge variant="neutral">{entry.type.replace(/_/g, " ")}</Badge>
                  </TableCell>
                  <TableCell
                    className={`text-right font-semibold ${
                      entry.quantityChange >= 0 ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {entry.quantityChange > 0 ? `+${entry.quantityChange}` : entry.quantityChange}
                  </TableCell>
                  <TableCell className="text-right font-medium text-slate-900">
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
