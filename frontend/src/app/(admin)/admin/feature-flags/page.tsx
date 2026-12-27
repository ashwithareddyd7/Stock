import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const FLAGS = [
  { key: "barcode_camera_scan", description: "Enable mobile camera barcode scanner adapter", rollout: "Beta (25%)", enabled: true },
  { key: "automated_po_drafts", description: "Auto-create draft POs on stockout triggers", rollout: "Internal only", enabled: false },
  { key: "gst_export_v2", description: "Enhanced GSTR export format", rollout: "100%", enabled: true },
];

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
            {FLAGS.map((flag) => (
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
