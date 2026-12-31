"use client";

import * as React from "react";
import { CheckCircle2, IndianRupee, ShoppingCart, Truck } from "lucide-react";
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

export default function SalesOrdersPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => salesService.listOrders(),
    "Unable to load sales orders."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (o) =>
        o.orderNo.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.warehouseName.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalRevenue = (data ?? []).reduce((sum, o) => sum + o.totalAmount, 0);
  const delivered = (data ?? []).filter((o) => o.status === "delivered").length;
  const shipped = (data ?? []).filter((o) => o.status === "shipped").length;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Sales Orders"
        description="Track customer orders from confirmation through picking, dispatch, and delivery."
        breadcrumbs={[{ label: "Sales" }, { label: "Orders" }]}
        actions={
          <PendingApiActionButton
            label="Create Order"
            dialogTitle="Create Sales Order"
            description="Sales order creation reserves stock and requires the backend orders API."
            endpointContract="POST /api/v1/sales/orders"
          />
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Orders"
          value={formatNumber((data ?? []).length)}
          subtitle="Customer orders"
          icon={<ShoppingCart className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Order Revenue"
          value={formatCurrency(totalRevenue)}
          subtitle="Combined order value"
          icon={<IndianRupee className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="In Transit"
          value={formatNumber(shipped)}
          change="Dispatched"
          trend="neutral"
          subtitle="Shipped orders"
          icon={<Truck className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Delivered"
          value={formatNumber(delivered)}
          change="Fulfilled"
          trend="up"
          subtitle="Completed orders"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
      </section>

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search order number, customer, or warehouse..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
          <QueryEmptyState title="No sales orders found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order No.</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead className="text-right">Items</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {order.orderNo}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-[#0F172A]">{order.customerName}</p>
                    <p className="text-xs text-[#64748B]">{order.customerEmail}</p>
                  </TableCell>
                  <TableCell className="text-[#64748B]">{order.warehouseName}</TableCell>
                  <TableCell className="text-right tabular-nums">{order.itemCount}</TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(order.orderDate)}</TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                    {formatCurrency(order.totalAmount)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        order.paymentStatus === "paid"
                          ? "success"
                          : order.paymentStatus === "partial"
                            ? "warning"
                            : "default"
                      }
                    >
                      {order.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        order.status === "delivered"
                          ? "success"
                          : order.status === "shipped"
                            ? "info"
                            : "default"
                      }
                    >
                      {order.status}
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
