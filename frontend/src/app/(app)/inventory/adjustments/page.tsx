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

export default function AdjustmentsPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => inventoryService.listAdjustments(),
    "Unable to load stock adjustments."
  );

  return (
    <div className="space-y-6">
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
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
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
              {data.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium text-slate-900">{a.adjustmentNo}</TableCell>
                  <TableCell>
                    <p className="font-medium text-slate-900">{a.productName}</p>
                    <p className="text-xs text-slate-500">{a.sku}</p>
                  </TableCell>
                  <TableCell>{a.warehouseName}</TableCell>
                  <TableCell className="capitalize">{a.reason.replace("_", " ")}</TableCell>
                  <TableCell
                    className={`text-right font-semibold ${
                      a.quantityChange >= 0 ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {a.quantityChange > 0 ? `+${a.quantityChange}` : a.quantityChange}
                  </TableCell>
                  <TableCell className="text-slate-500">{formatDate(a.createdAt)}</TableCell>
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
