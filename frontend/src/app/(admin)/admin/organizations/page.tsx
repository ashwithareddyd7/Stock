import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const ORGS = [
  { id: "org-1", name: "Meridian Supply Co.", plan: "Growth", seats: 18, warehouses: 4, status: "active" },
  { id: "org-2", name: "Apex Distribution Ltd.", plan: "Enterprise", seats: 42, warehouses: 9, status: "active" },
  { id: "org-3", name: "Northstar Retail Hub", plan: "Starter", seats: 6, warehouses: 2, status: "trial" },
];

export default function AdminOrganizationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Manage tenant workspaces, plans, and seat allocations."
        breadcrumbs={[{ label: "Admin" }, { label: "Organizations" }]}
      />
      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Organization</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead className="text-right">Users</TableHead>
              <TableHead className="text-right">Warehouses</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ORGS.map((org) => (
              <TableRow key={org.id}>
                <TableCell className="font-medium text-slate-900">{org.name}</TableCell>
                <TableCell>{org.plan}</TableCell>
                <TableCell className="text-right">{org.seats}</TableCell>
                <TableCell className="text-right">{org.warehouses}</TableCell>
                <TableCell>
                  <Badge variant={org.status === "active" ? "success" : "info"}>
                    {org.status}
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
