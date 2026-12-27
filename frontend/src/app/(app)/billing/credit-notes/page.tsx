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

export default function CreditNotesPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => billingService.listCreditNotes(),
    "Unable to load credit notes."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Credit Notes"
        description="Manage issued credit memos linked to customer returns and billing adjustments."
        breadcrumbs={[{ label: "Billing" }, { label: "Credit Notes" }]}
        actions={
          <PendingApiActionButton
            label="Issue Credit Note"
            dialogTitle="Issue Credit Note"
            description="Credit note issuance and GST reversals must be processed by the backend."
            endpointContract="POST /api/v1/billing/credit-notes"
          />
        }
      />

      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
          <QueryEmptyState title="No credit notes found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Credit Note</TableHead>
                <TableHead>Invoice Ref</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((cn) => (
                <TableRow key={cn.id}>
                  <TableCell className="font-medium text-slate-900">{cn.noteNo}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">{cn.invoiceNo}</TableCell>
                  <TableCell>{cn.customer}</TableCell>
                  <TableCell className="text-slate-500">{cn.reason}</TableCell>
                  <TableCell className="text-slate-500">{formatDate(cn.date)}</TableCell>
                  <TableCell className="text-right font-semibold text-slate-900">
                    {formatCurrency(cn.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={cn.status === "applied" ? "success" : "info"}>
                      {cn.status}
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
