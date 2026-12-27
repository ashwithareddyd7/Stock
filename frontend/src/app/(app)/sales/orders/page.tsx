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
import { formatCurrency, formatDate } from "@/lib/formatters";
import { salesService } from "@/services/sales.service";

export default function SalesOrdersPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => salesService.listOrders(),
    "Unable to load sales orders."
  );

  return (
    <div className="space-y-6">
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

      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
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
              {data.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium text-slate-900">{order.orderNo}</TableCell>
                  <TableCell>
                    <p className="font-medium text-slate-900">{order.customerName}</p>
                    <p className="text-xs text-slate-500">{order.customerEmail}</p>
                  </TableCell>
                  <TableCell>{order.warehouseName}</TableCell>
                  <TableCell className="text-right">{order.itemCount}</TableCell>
                  <TableCell className="text-slate-500">{formatDate(order.orderDate)}</TableCell>
                  <TableCell className="text-right font-medium text-slate-900">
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
