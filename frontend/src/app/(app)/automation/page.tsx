"use client";

import * as React from "react";
import { CheckCircle2, PauseCircle, Workflow } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  QueryEmptyState,
  QueryErrorState,
  QueryLoadingSkeleton,
} from "@/components/ui/query-state";
import { useServiceQuery } from "@/hooks/use-service-query";
import { operationsService } from "@/services/operations.service";
import { formatNumber } from "@/lib/formatters";

export default function AutomationPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => operationsService.listAutomationRules(),
    "Unable to load automation rules."
  );

  const enabledCount = (data ?? []).filter((r) => r.status === "enabled").length;
  const pausedCount = (data ?? []).length - enabledCount;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Automation"
        description="Configure alert rules and workflow triggers. Background execution is managed by the backend service."
        breadcrumbs={[{ label: "Operations" }, { label: "Automation" }]}
        actions={
          <PendingApiActionButton
            label="New Rule"
            dialogTitle="Create Automation Rule"
            description="Automation triggers and background job scheduling are owned by the backend."
            endpointContract="POST /api/v1/automation/rules"
          />
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Rules"
          value={formatNumber((data ?? []).length)}
          subtitle="Configured workflows"
          icon={<Workflow className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Enabled"
          value={formatNumber(enabledCount)}
          change="Running"
          trend="up"
          subtitle="Active triggers"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Paused"
          value={formatNumber(pausedCount)}
          subtitle="Disabled rules"
          icon={<PauseCircle className="h-3.5 w-3.5" />}
        />
      </section>

      {loading ? (
        <Card>
          <QueryLoadingSkeleton rows={3} />
        </Card>
      ) : error ? (
        <Card>
          <QueryErrorState message={error} onRetry={retry} />
        </Card>
      ) : !data || data.length === 0 ? (
        <Card>
          <QueryEmptyState title="No automation rules configured" />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.map((rule) => (
            <Card key={rule.id} className="hover:border-[#CBD5E1] transition-colors">
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-[#3730A3]">
                    <Workflow className="h-4 w-4" />
                  </span>
                  <div>
                    <CardTitle className="text-[15px] font-semibold text-[#0F172A]">
                      {rule.name}
                    </CardTitle>
                    <CardDescription className="mt-1 text-xs text-[#64748B]">
                      {rule.trigger}
                    </CardDescription>
                  </div>
                </div>
                <Badge variant={rule.status === "enabled" ? "success" : "default"}>
                  {rule.status}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569]">
                  <span className="font-semibold text-[#0F172A]">Action:</span> {rule.action}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
