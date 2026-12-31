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
import { operationsService } from "@/services/operations.service";

export default function ReturnsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => operationsService.listReturns(),
    "Unable to load returns."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (r) =>
        r.rmaNo.toLowerCase().includes(q) ||
        r.orderNo.toLowerCase().includes(q) ||
        r.customer.toLowerCase().includes(q)
    );
  }, [data, search]);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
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
        <TableToolbar
          searchPlaceholder="Search RMA, order ref, or customer..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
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
              {items.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {r.rmaNo}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {r.orderNo}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">{r.customer}</TableCell>
                  <TableCell className="text-[#64748B]">{r.items}</TableCell>
                  <TableCell className="text-[#0F172A]">{r.disposition}</TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(r.date)}</TableCell>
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
