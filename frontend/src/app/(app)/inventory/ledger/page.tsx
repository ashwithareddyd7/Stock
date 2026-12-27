import { Download } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/formatters";
import { MOCK_STOCK_LEDGER } from "@/mock-data/inventory";

export default function StockLedgerPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Ledger"
        description="Immutable movement audit trail across receipts, dispatches, transfers, and adjustments."
        breadcrumbs={[{ label: "Inventory" }, { label: "Stock Ledger" }]}
        actions={
          <Button variant="outline">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        }
      />

      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Reference</TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Warehouse</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Change</TableHead>
              <TableHead className="text-right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_STOCK_LEDGER.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell className="font-mono text-xs font-medium text-slate-900">
                  {entry.reference}
                </TableCell>
                <TableCell className="text-xs text-slate-500">
                  {formatDateTime(entry.timestamp)}
                </TableCell>
                <TableCell>
                  <p className="font-medium text-slate-900">{entry.productName}</p>
                  <p className="text-xs text-slate-500">{entry.sku}</p>
                </TableCell>
                <TableCell>{entry.warehouseName}</TableCell>
                <TableCell>
                  <Badge variant="neutral">{entry.type.replace(/_/g, " ")}</Badge>
                </TableCell>
                <TableCell
                  className={`text-right font-semibold ${
                    entry.quantityChange >= 0 ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {entry.quantityChange > 0 ? `+${entry.quantityChange}` : entry.quantityChange}
                </TableCell>
                <TableCell className="text-right font-medium text-slate-900">
                  {entry.balanceAfter}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableContainer>
    </div>
  );
}
