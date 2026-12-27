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
import { formatCurrency } from "@/lib/formatters";
import { contactsService } from "@/services/contacts.service";

export default function CustomersPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => contactsService.listCustomers(),
    "Unable to load customers."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Manage B2B buyers, billing addresses, GSTIN records, and credit limits."
        breadcrumbs={[{ label: "Setup" }, { label: "Customers" }]}
        actions={
          <PendingApiActionButton
            label="Add Customer"
            dialogTitle="Add Customer"
            description="Customer records and credit limits will be persisted via the backend API."
            endpointContract="POST /api/v1/customers"
          />
        }
      />

      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
          <QueryEmptyState title="No customers found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>City</TableHead>
                <TableHead>GSTIN</TableHead>
                <TableHead className="text-right">Credit Limit</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium text-slate-900">{c.name}</TableCell>
                  <TableCell>{c.city}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">{c.gstin}</TableCell>
                  <TableCell className="text-right font-medium text-slate-900">
                    {formatCurrency(c.creditLimit)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={c.status === "active" ? "success" : "warning"}>
                      {c.status}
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
