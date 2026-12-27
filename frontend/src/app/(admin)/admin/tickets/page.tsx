import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { DataTableContainer } from "@/components/tables/data-table-shell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const TICKETS = [
  { id: "tkt-1", ticketNo: "TKT-1042", org: "Apex Distribution Ltd.", subject: "Bulk CSV import mapping question", priority: "medium", status: "open" },
  { id: "tkt-2", ticketNo: "TKT-1041", org: "Meridian Supply Co.", subject: "Request additional warehouse seat", priority: "high", status: "in_progress" },
  { id: "tkt-3", ticketNo: "TKT-1039", org: "Northstar Retail Hub", subject: "Barcode printer setup guide", priority: "low", status: "resolved" },
];

export default function AdminTicketsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Support Tickets"
        description="Track tenant inquiries, priority levels, and resolution states."
        breadcrumbs={[{ label: "Admin" }, { label: "Support Tickets" }]}
      />
      <DataTableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket</TableHead>
              <TableHead>Organization</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {TICKETS.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-mono text-xs font-medium text-slate-900">{t.ticketNo}</TableCell>
                <TableCell>{t.org}</TableCell>
                <TableCell className="text-slate-600">{t.subject}</TableCell>
                <TableCell>
                  <Badge variant={t.priority === "high" ? "danger" : t.priority === "medium" ? "warning" : "neutral"}>
                    {t.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={t.status === "resolved" ? "success" : "info"}>
                    {t.status.replace("_", " ")}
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
