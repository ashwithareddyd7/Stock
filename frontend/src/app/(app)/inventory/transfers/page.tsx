"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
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
import { formatDate } from "@/lib/formatters";
import { inventoryService } from "@/services/inventory.service";

export default function TransfersPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => inventoryService.listTransfers(),
    "Unable to load stock transfers."
  );

  return (
    <div className="space-y-6">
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
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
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
              {data.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium text-slate-900">{t.transferNo}</TableCell>
                  <TableCell>{t.fromWarehouse}</TableCell>
                  <TableCell>{t.toWarehouse}</TableCell>
                  <TableCell className="text-right">
                    {t.itemsCount} SKUs ({t.totalQty} units)
                  </TableCell>
                  <TableCell className="text-slate-500">{formatDate(t.scheduledDate)}</TableCell>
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
