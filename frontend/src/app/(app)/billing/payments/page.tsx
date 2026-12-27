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
import { billingService } from "@/services/billing.service";

export default function PaymentsPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => billingService.listPayments(),
    "Unable to load payments."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Track received customer payments and reconciliation statuses."
        breadcrumbs={[{ label: "Billing" }, { label: "Payments" }]}
        actions={
          <PendingApiActionButton
            label="Record Payment"
            dialogTitle="Record Customer Payment"
            description="Payment reconciliation and gateway webhooks are owned by the backend."
            endpointContract="POST /api/v1/billing/payments"
          />
        }
      />

      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
          <QueryEmptyState title="No payments recorded" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Receipt No.</TableHead>
                <TableHead>Invoice</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium text-slate-900">{p.receiptNo}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">{p.invoiceNo}</TableCell>
                  <TableCell>{p.customer}</TableCell>
                  <TableCell>{p.method}</TableCell>
                  <TableCell className="text-slate-500">{formatDate(p.date)}</TableCell>
                  <TableCell className="text-right font-semibold text-slate-900">
                    {formatCurrency(p.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={p.status === "settled" ? "success" : "warning"}>
                      {p.status}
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
