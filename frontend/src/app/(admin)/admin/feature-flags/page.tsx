import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MOCK_ADMIN_FEATURE_FLAGS } from "@/mock-data/admin";

export default function AdminFeatureFlagsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Feature Flags"
        description="Inspect controlled rollouts across organizations (read-only mock view)."
        breadcrumbs={[{ label: "Admin" }, { label: "Feature Flags" }]}
      />
      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Flag Key</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Rollout</TableHead>
              <TableHead>State</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_ADMIN_FEATURE_FLAGS.map((flag) => (
              <TableRow key={flag.key}>
                <TableCell className="font-mono text-xs font-medium text-slate-900">{flag.key}</TableCell>
                <TableCell className="text-slate-600">{flag.description}</TableCell>
                <TableCell>{flag.rollout}</TableCell>
                <TableCell>
                  <Badge variant={flag.enabled ? "success" : "neutral"}>
                    {flag.enabled ? "enabled" : "disabled"}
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
