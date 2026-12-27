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
import { salesService } from "@/services/sales.service";

export default function GoodsReceiptsPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => salesService.listGoodsReceipts(),
    "Unable to load goods receipts."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Goods Receipts"
        description="Verify and record incoming shipments against open purchase orders."
        breadcrumbs={[{ label: "Purchasing" }, { label: "Goods Receipts" }]}
        actions={
          <PendingApiActionButton
            label="Record GRN"
            dialogTitle="Record Goods Receipt Note"
            description="Posting a GRN updates the immutable inventory ledger and must be handled server-side."
            endpointContract="POST /api/v1/purchasing/goods-receipts"
          />
        }
      />

      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
          <QueryEmptyState title="No goods receipts found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>GRN Number</TableHead>
                <TableHead>PO Reference</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead className="text-right">Received Qty</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium text-slate-900">{r.grnNo}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">{r.poNo}</TableCell>
                  <TableCell>{r.supplier}</TableCell>
                  <TableCell>{r.warehouse}</TableCell>
                  <TableCell className="text-right font-medium text-slate-900">{r.receivedQty}</TableCell>
                  <TableCell className="text-slate-500">{formatDate(r.date)}</TableCell>
                  <TableCell>
                    <Badge variant={r.status === "posted" ? "success" : "warning"}>{r.status}</Badge>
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
