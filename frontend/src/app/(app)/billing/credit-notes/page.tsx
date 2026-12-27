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
import { formatCurrency, formatDate } from "@/lib/formatters";
import { billingService } from "@/services/billing.service";

export default function CreditNotesPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => billingService.listCreditNotes(),
    "Unable to load credit notes."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (cn) =>
        cn.noteNo.toLowerCase().includes(q) ||
        cn.invoiceNo.toLowerCase().includes(q) ||
        cn.customer.toLowerCase().includes(q)
    );
  }, [data, search]);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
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
        <TableToolbar
          searchPlaceholder="Search credit note, invoice ref, or customer..."
          searchValue={search}
          onSearchChange={setSearch}
        />
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : items.length === 0 ? (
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
              {items.map((cn) => (
                <TableRow key={cn.id}>
                  <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                    {cn.noteNo}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {cn.invoiceNo}
                  </TableCell>
                  <TableCell className="font-medium text-[#0F172A]">{cn.customer}</TableCell>
                  <TableCell className="text-[#64748B]">{cn.reason}</TableCell>
                  <TableCell className="text-[#64748B] tabular-nums">{formatDate(cn.date)}</TableCell>
                  <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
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
