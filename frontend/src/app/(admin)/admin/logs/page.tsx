import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/formatters";

const LOGS = [
  { id: "log-1", event: "org.plan_updated", actor: "platform-admin", target: "Meridian Supply Co.", severity: "info", timestamp: "2026-12-27T04:12:00Z" },
  { id: "log-2", event: "flag.toggled", actor: "platform-admin", target: "barcode_camera_scan", severity: "info", timestamp: "2026-12-26T18:45:00Z" },
  { id: "log-3", event: "webhook.retry_queued", actor: "system", target: "billing-events", severity: "warning", timestamp: "2026-12-26T11:20:00Z" },
];

export default function AdminLogsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="System Logs"
        description="Audit stream of platform-level administrative events."
        breadcrumbs={[{ label: "Admin" }, { label: "System Logs" }]}
      />
      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Event</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead>Severity</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {LOGS.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="font-mono text-xs font-medium text-slate-900">{log.event}</TableCell>
                <TableCell>{log.actor}</TableCell>
                <TableCell className="text-slate-600">{log.target}</TableCell>
                <TableCell className="text-xs text-slate-500">{formatDateTime(log.timestamp)}</TableCell>
                <TableCell>
                  <Badge variant={log.severity === "warning" ? "warning" : "info"}>
                    {log.severity}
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
