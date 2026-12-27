import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/formatters";

const CUSTOMERS = [
  {
    id: "cus-1",
    name: "Deccan Retail Networks",
    city: "Bengaluru",
    gstin: "29AAACD1122E1Z4",
    creditLimit: 500000,
    status: "active",
  },
  {
    id: "cus-2",
    name: "Zenith Mart Pvt. Ltd.",
    city: "Mumbai",
    gstin: "27AAACZ3344G1Z9",
    creditLimit: 750000,
    status: "active",
  },
  {
    id: "cus-3",
    name: "Kaveri Distributors",
    city: "Pune",
    gstin: "27AAACK5566H1Z3",
    creditLimit: 300000,
    status: "active",
  },
  {
    id: "cus-4",
    name: "Skyline Logistics India",
    city: "Gurugram",
    gstin: "06AAACS7788J1Z6",
    creditLimit: 900000,
    status: "hold",
  },
];

export default function CustomersPage() {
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
            {CUSTOMERS.map((c) => (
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
      </DataTableContainer>
    </div>
  );
}
