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

export default function PurchaseOrdersPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => salesService.listPurchaseOrders(),
    "Unable to load purchase orders."
  );

  return (
    <div className="space-y-6">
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

      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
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
              {data.map((po) => (
                <TableRow key={po.id}>
                  <TableCell className="font-medium text-slate-900">{po.poNumber}</TableCell>
                  <TableCell>{po.supplierName}</TableCell>
                  <TableCell>{po.warehouseName}</TableCell>
                  <TableCell className="text-slate-500">{formatDate(po.expectedDate)}</TableCell>
                  <TableCell className="text-right font-medium text-slate-900">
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
