"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { QueryErrorState } from "@/components/ui/query-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { useServiceQuery } from "@/hooks/use-service-query";
import { USE_MOCK_DATA } from "@/lib/constants";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { adminService } from "@/services/admin.service";

const MRR_DATA = [
  { month: "Jul", mrr: 54000 },
  { month: "Aug", mrr: 61500 },
  { month: "Sep", mrr: 69000 },
  { month: "Oct", mrr: 77200 },
  { month: "Nov", mrr: 85260 },
  { month: "Dec", mrr: 94800 },
];

const RECENT_ORGS = [
  { name: "Northstar Logistics Inc.", owner: "Elena Vance", plan: "Enterprise", users: 42, status: "Active" },
  { name: "Pacific Coast Distributors", owner: "David Park", plan: "Growth", users: 18, status: "Active" },
  { name: "Summit Hardware Supply", owner: "Rachel Torres", plan: "Trial", users: 5, status: "Trial" },
];

const RECENT_TICKETS = [
  { id: "TKT-4092 · Apex Retail", title: "SSO SAML metadata certificate renewal", priority: "High" as const },
  { id: "TKT-4089 · Metro Wholesale", title: "Bulk CSV import mapping for custom SKUs", priority: "Medium" as const },
  { id: "TKT-4084 · Harbor Cold Chain", title: "Enable multi-currency tax rate override", priority: "Normal" as const },
];

export default function AdminDashboardPage() {
  const { toast } = useToast();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.getOverview(),
    "Unable to load platform overview."
  );

  if (!USE_MOCK_DATA && loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-6">
            <Skeleton className="h-56 w-full rounded-md" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!USE_MOCK_DATA && (error || !data)) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-6">
            <QueryErrorState
              title="Unable to load platform overview"
              message={error ?? "No overview data returned."}
              onRetry={retry}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const kpis = [
    { label: "Total Organizations", value: "412", delta: "+18", tone: "success" as const, sub: "This month" },
    { label: "Active Organizations", value: formatNumber(Number(data?.activeOrganizations ?? 389)), delta: "94.4%", tone: "success" as const, sub: "Daily active rate" },
    { label: "Total Subscriptions", value: "364", delta: "+6.1%", tone: "success" as const, sub: "Paid workspaces" },
    { label: "Monthly Recurring Rev", value: data?.mrr ? formatCurrency(Number(data.mrr)) : "$94.8k", delta: "+11.2%", tone: "success" as const, sub: "ARR $1.14M" },
    { label: "Trial Organizations", value: "23", delta: "41% conv", tone: "info" as const, sub: "14-day trial active" },
    { label: "Open Support Tickets", value: formatNumber(Number(data?.openTickets ?? 14)), delta: "3 high", tone: "warning" as const, sub: "Avg response 18m" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#0F172A]">Platform Overview</h1>
          <p className="text-[14px] text-[#64748B] mt-0.5">
            Monitor multi-tenant organizations, MRR, active subscriptions, and support queues.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: "Billing CSV exported",
                description: "Generated snapshot for all active subscriptions.",
                variant: "success",
              })
            }
          >
            <Download className="h-4 w-4 text-[#64748B]" />
            Export Billing CSV
          </Button>
          <Button asChild>
            <Link href="/admin/organizations">
              <Plus className="h-4 w-4" />
              New Organization
            </Link>
          </Button>
        </div>
      </div>

      {/* 6 Admin KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => (
          <article
            key={kpi.label}
            className="bg-white border border-[#E2E8F0] rounded-md p-4 space-y-1.5"
          >
            <p className="text-xs font-medium text-[#64748B]">{kpi.label}</p>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[22px] font-bold text-[#0F172A] tabular-nums truncate">
                {kpi.value}
              </span>
              <Badge variant={kpi.tone}>{kpi.delta}</Badge>
            </div>
            <p className="text-[13px] text-[#64748B]">{kpi.sub}</p>
          </article>
        ))}
      </section>

      {/* MRR & Plan Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8 border-[#E2E8F0] shadow-none rounded-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
                MRR &amp; Subscription Growth
              </CardTitle>
              <p className="text-[13px] text-[#64748B]">
                Net recurring revenue trend across the last 6 months.
              </p>
            </div>
            <Badge variant="success" className="tabular-nums">+$9,540 MoM</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-[220px] w-full">
              {!mounted ? (
                <Skeleton className="h-full w-full rounded-md" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MRR_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#64748B" }}
                      tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
                      width={48}
                    />
                    <Tooltip
                      formatter={(v: number) => [`$${v.toLocaleString()}`, "MRR"]}
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        border: "1px solid #E2E8F0",
                        borderRadius: "6px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="mrr" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4 border-[#E2E8F0] shadow-none rounded-md flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
              Active Plans Breakdown
            </CardTitle>
            <p className="text-[13px] text-[#64748B]">
              Distribution across 364 paid subscriptions.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-[13px]">
                <span className="font-medium text-[#0F172A]">Enterprise ($499/mo)</span>
                <span className="text-[#64748B] tabular-nums">68 orgs</span>
              </div>
              <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                <div className="h-full bg-[#4F46E5] w-[36%]" />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-[13px]">
                <span className="font-medium text-[#0F172A]">Growth ($199/mo)</span>
                <span className="text-[#64748B] tabular-nums">184 orgs</span>
              </div>
              <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                <div className="h-full bg-[#16A34A] w-[54%]" />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-[13px]">
                <span className="font-medium text-[#0F172A]">Starter ($79/mo)</span>
                <span className="text-[#64748B] tabular-nums">112 orgs</span>
              </div>
              <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                <div className="h-full bg-[#64748B] w-[30%]" />
              </div>
            </div>
            <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-[13px]">
              <span className="text-[#64748B]">Net Revenue Retention</span>
              <span className="text-[15px] font-semibold text-[#0F172A] tabular-nums">108.4%</span>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Recent Organizations & Support Tickets */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 overflow-hidden border-[#E2E8F0] shadow-none rounded-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-[#E2E8F0] px-5 py-4">
            <CardTitle className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
              Recent Organizations
            </CardTitle>
            <Link href="/admin/organizations" className="text-[13px] font-medium text-[#4F46E5] hover:text-[#3730A3]">
              Manage all
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-[#F1F5F9]">
                <TableRow>
                  <TableHead className="text-xs font-medium uppercase text-[#475569]">Organization</TableHead>
                  <TableHead className="text-xs font-medium uppercase text-[#475569]">Plan</TableHead>
                  <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Users</TableHead>
                  <TableHead className="text-xs font-medium uppercase text-[#475569]">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RECENT_ORGS.map((org) => (
                  <TableRow key={org.name} className="hover:bg-[#F8FAFC]">
                    <TableCell>
                      <p className="font-medium text-[13px] text-[#0F172A]">{org.name}</p>
                      <p className="text-[13px] text-[#64748B]">{org.owner}</p>
                    </TableCell>
                    <TableCell className="text-[13px] text-[#0F172A]">{org.plan}</TableCell>
                    <TableCell className="text-right text-[13px] text-[#0F172A] tabular-nums">{org.users}</TableCell>
                    <TableCell>
                      <Badge variant={org.status === "Active" ? "success" : "info"}>
                        {org.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 overflow-hidden border-[#E2E8F0] shadow-none rounded-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-[#E2E8F0] px-5 py-4">
            <CardTitle className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
              Latest Support Tickets
            </CardTitle>
            <Link href="/admin/tickets" className="text-[13px] font-medium text-[#4F46E5] hover:text-[#3730A3]">
              Open queue
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-[#E2E8F0]">
              {RECENT_TICKETS.map((tkt) => (
                <li
                  key={tkt.id}
                  className="p-4 flex items-start justify-between gap-3 hover:bg-[#F8FAFC]"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-[#64748B]">{tkt.id}</p>
                    <p className="font-medium text-[13px] text-[#0F172A] truncate mt-0.5">
                      {tkt.title}
                    </p>
                  </div>
                  <Badge
                    variant={
                      tkt.priority === "High"
                        ? "danger"
                        : tkt.priority === "Medium"
                          ? "warning"
                          : "default"
                    }
                    className="shrink-0"
                  >
                    {tkt.priority}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
