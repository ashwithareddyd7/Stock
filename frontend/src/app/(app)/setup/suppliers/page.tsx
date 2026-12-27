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

const SUPPLIERS = [
  {
    id: "sup-1",
    name: "Bharat Packaging Industries",
    contact: "Rajesh Gupta",
    email: "sales@bharatpack.in",
    gstin: "27AABCB1234F1Z5",
    leadTime: "4 days",
    status: "active",
  },
  {
    id: "sup-2",
    name: "TechCore Peripherals",
    contact: "Meera Iyer",
    email: "orders@techcore.co.in",
    gstin: "29AACCT5678K1Z2",
    leadTime: "6 days",
    status: "active",
  },
  {
    id: "sup-3",
    name: "SafeShield Workwear LLP",
    contact: "Amit Desai",
    email: "supply@safeshield.in",
    gstin: "24AADFS9012M1Z8",
    leadTime: "5 days",
    status: "active",
  },
  {
    id: "sup-4",
    name: "Precision Fasteners Co.",
    contact: "Suresh Rao",
    email: "info@precisionfast.in",
    gstin: "27AAEFP3456N1Z1",
    leadTime: "7 days",
    status: "review",
  },
];

export default function SuppliersPage() {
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
            {SUPPLIERS.map((s) => (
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
      </DataTableContainer>
    </div>
  );
}
