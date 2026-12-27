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
import { operationsService } from "@/services/operations.service";

export default function ReturnsPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => operationsService.listReturns(),
    "Unable to load returns."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Returns"
        description="Process customer RMA requests, quality inspection, and stock disposition."
        breadcrumbs={[{ label: "Operations" }, { label: "Returns" }]}
        actions={
          <PendingApiActionButton
            label="Create Return"
            dialogTitle="Create Return (RMA)"
            description="Returns and restock dispositions update the stock ledger via the backend API."
            endpointContract="POST /api/v1/returns"
          />
        }
      />

      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
          <QueryEmptyState title="No returns found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>RMA Number</TableHead>
                <TableHead>Order Ref</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Returned Items</TableHead>
                <TableHead>Disposition</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium text-slate-900">{r.rmaNo}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">{r.orderNo}</TableCell>
                  <TableCell>{r.customer}</TableCell>
                  <TableCell className="text-slate-600">{r.items}</TableCell>
                  <TableCell>{r.disposition}</TableCell>
                  <TableCell className="text-slate-500">{formatDate(r.date)}</TableCell>
                  <TableCell>
                    <Badge variant={r.status === "completed" ? "success" : "warning"}>
                      {r.status.replace("_", " ")}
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
