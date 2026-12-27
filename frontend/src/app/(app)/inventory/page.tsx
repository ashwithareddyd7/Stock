"use client";

import Link from "next/link";
import { ArrowLeftRight, BookOpen, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { inventoryService } from "@/services/inventory.service";

export default function InventoryPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => inventoryService.listStock(),
    "Unable to load inventory overview."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Overview"
        description="On-hand, reserved, and available quantities by warehouse and bin location."
        breadcrumbs={[{ label: "Inventory" }, { label: "Stock Overview" }]}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/inventory/ledger">
                <BookOpen className="h-4 w-4" />
                Stock Ledger
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/inventory/transfers">
                <ArrowLeftRight className="h-4 w-4" />
                Transfer
              </Link>
            </Button>
            <Button asChild>
              <Link href="/inventory/adjustments">
                <SlidersHorizontal className="h-4 w-4" />
                Adjust Stock
              </Link>
            </Button>
          </>
        }
      />

      <DataTableContainer>
        {loading ? (
          <QueryLoadingSkeleton />
        ) : error ? (
          <QueryErrorState message={error} onRetry={retry} />
        ) : !data || data.length === 0 ? (
          <QueryEmptyState title="No inventory records found" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product / SKU</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Bin</TableHead>
                <TableHead className="text-right">On Hand</TableHead>
                <TableHead className="text-right">Reserved</TableHead>
                <TableHead className="text-right">Available</TableHead>
                <TableHead className="text-right">Value</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <p className="font-medium text-slate-900">{item.productName}</p>
                    <p className="text-xs text-slate-500">{item.sku}</p>
                  </TableCell>
                  <TableCell>{item.warehouseName}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">{item.binLocation}</TableCell>
                  <TableCell className="text-right">{item.onHand}</TableCell>
                  <TableCell className="text-right text-slate-500">{item.reserved}</TableCell>
                  <TableCell className="text-right font-semibold text-slate-900">
                    {item.available}
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(item.stockValue)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        item.status === "in_stock"
                          ? "success"
                          : item.status === "low_stock"
                            ? "warning"
                            : "danger"
                      }
                    >
                      {item.status.replace("_", " ")}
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
