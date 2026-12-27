import { Building2, CreditCard, LifeBuoy, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Admin Overview"
        description="High-level SaaS tenant, subscription, and support health metrics (mock data)."
        breadcrumbs={[{ label: "Admin" }, { label: "Dashboard" }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Organizations"
          value="148"
          change="+12"
          trend="up"
          subtitle="this month"
          icon={<Building2 className="h-4 w-4" />}
        />
        <StatCard
          title="Total Users"
          value="1,284"
          change="+8.4%"
          trend="up"
          subtitle="active seats"
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          title="Monthly Recurring Revenue"
          value="₹6,42,000"
          change="+14.2%"
          trend="up"
          subtitle="vs last month"
          icon={<CreditCard className="h-4 w-4" />}
        />
        <StatCard
          title="Open Support Tickets"
          value="7"
          change="2 high"
          trend="down"
          subtitle="awaiting response"
          icon={<LifeBuoy className="h-4 w-4" />}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Platform Services Status</CardTitle>
          <CardDescription>UI integration targets to be wired to backend monitoring endpoints.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {["API Gateway", "Billing Webhooks", "Background Jobs"].map((svc) => (
            <div
              key={svc}
              className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5"
            >
              <span className="text-sm font-medium text-slate-900">{svc}</span>
              <Badge variant="neutral">Pending API</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
