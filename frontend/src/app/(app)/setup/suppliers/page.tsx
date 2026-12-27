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
import { contactsService } from "@/services/contacts.service";

export default function SuppliersPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => contactsService.listSuppliers(),
    "Unable to load suppliers."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Maintain vendor contacts, GST details, and average replenishment lead times."
        breadcrumbs={[{ label: "Setup" }, { label: "Suppliers" }]}
        actions={
          <PendingApiActionButton
            label="Add Supplier"
            dialogTitle="Add Supplier"
            description="Supplier onboarding and GSTIN validation will connect to the backend API."
            endpointContract="POST /api/v1/suppliers"
          />
        }
      />

      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
          <QueryEmptyState title="No suppliers found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Supplier</TableHead>
                <TableHead>Primary Contact</TableHead>
                <TableHead>GSTIN</TableHead>
                <TableHead>Avg. Lead Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <p className="font-medium text-slate-900">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.email}</p>
                  </TableCell>
                  <TableCell>{s.contact}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">
                    {s.gstin}
                  </TableCell>
                  <TableCell>{s.leadTime}</TableCell>
                  <TableCell>
                    <Badge variant={s.status === "active" ? "success" : "warning"}>
                      {s.status}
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
