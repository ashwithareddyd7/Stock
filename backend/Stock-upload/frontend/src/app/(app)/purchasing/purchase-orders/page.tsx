"use client";

import * as React from "react";
import { CheckCircle2, ClipboardList, Clock, IndianRupee } from "lucide-react";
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
import { formatCurrency, formatDate, formatNumber } from "@/lib/formatters";
import { salesService } from "@/services/sales.service";

export default function PurchaseOrdersPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => salesService.listPurchaseOrders(),
    "Unable to load purchase orders."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (po) =>
        po.poNumber.toLowerCase().includes(q) ||
        po.supplierName.toLowerCase().includes(q) ||
        po.warehouseName.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalValue = (data ?? []).reduce((sum, p) => sum + p.totalAmount, 0);
  const receivedCount = (data ?? []).filter((p) => p.status === "received").length;
  const openCount = (data ?? []).filter((p) => p.status !== "received").length;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Purchase Orders"
        description="Create, issue, and track incoming supplier purchase orders."
        breadcrumbs={[{ label: "Purchasing" }, { label: "Purchase Orders" }]}
        actions={
          <PendingApiActionButton
            label="New Purchase Order"
            dialogTitle="Create Purchase Order"
            description="Purchase order creation and supplier dispatch will connect to the backend purchasing API."
            endpointContract="POST /api/v1/purchasing/purchase-orders"
          />
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total POs"
          value={formatNumber((data ?? []).length)}
          subtitle="All purchase orders"
          icon={<ClipboardList className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Open Orders"
          value={formatNumber(openCount)}
          change="In progress"
          trend="neutral"
          subtitle="Awaiting receipt"
          icon={<Clock className="h-3.5 w-3.5" />}
          iconClassName="bg-[#FFFBEB] text-[#B45309]"
        />
        <StatCard
          title="Received"
          value={formatNumber(receivedCount)}
          change="Complete"
          trend="up"
          subtitle="Fully fulfilled"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Order Value"
          value={formatCurrency(totalValue)}
          subtitle="Combined PO total"
          icon={<IndianRupee className="h-3.5 w-3.5" />}
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search PO number, supplier, or warehouse..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No purchase orders found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PO Number</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Expected Date</TableHead>
                <TableHead className="text-right">Total Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((po) => (
                <TableRow key={po.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {po.poNumber}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">{po.supplierName}</TableCell>
                  <TableCell className="text-[#64748B]">{po.warehouseName}</TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(po.expectedDate)}</TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                    {formatCurrency(po.totalAmount)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        po.status === "received"
                          ? "success"
                          : po.status === "partial"
                            ? "warning"
                            : po.status === "sent"
                              ? "info"
                              : "default"
                      }
                    >
                      {po.status}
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
