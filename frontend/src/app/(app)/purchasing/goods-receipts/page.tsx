"use client";

import * as React from "react";
import { Boxes, CheckCircle2, PackageCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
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
import { formatDate, formatNumber } from "@/lib/formatters";
import { salesService } from "@/services/sales.service";

export default function GoodsReceiptsPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => salesService.listGoodsReceipts(),
    "Unable to load goods receipts."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (r) =>
        r.grnNo.toLowerCase().includes(q) ||
        r.poNo.toLowerCase().includes(q) ||
        r.supplier.toLowerCase().includes(q) ||
        r.warehouse.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalUnits = (data ?? []).reduce((sum, r) => sum + r.receivedQty, 0);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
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

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total GRNs"
          value={formatNumber((data ?? []).length)}
          subtitle="Recorded receipts"
          icon={<PackageCheck className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Posted to Ledger"
          value={formatNumber((data ?? []).filter((r) => r.status === "posted").length)}
          change="Synced"
          trend="up"
          subtitle="Inventory updated"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Total Units Received"
          value={formatNumber(totalUnits)}
          subtitle="Across all warehouses"
          icon={<Boxes className="h-3.5 w-3.5" />}
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search GRN, PO reference, or supplier..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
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
              {items.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {r.grnNo}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {r.poNo}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">{r.supplier}</TableCell>
                  <TableCell className="text-[#64748B]">{r.warehouse}</TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                    {formatNumber(r.receivedQty)}
                  </TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(r.date)}</TableCell>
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
