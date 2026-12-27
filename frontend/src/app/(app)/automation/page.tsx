"use client";

import { Workflow } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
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

export default function AutomationPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => operationsService.listAutomationRules(),
    "Unable to load automation rules."
  );

  return (
    <div className="space-y-6">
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
        <div className="grid gap-4 md:grid-cols-3">
          {data.map((rule) => (
            <Card key={rule.id}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#1e3a5f]">
                    <Workflow className="h-4 w-4" />
                  </span>
                  <div>
                    <CardTitle>{rule.name}</CardTitle>
                    <CardDescription className="mt-1">{rule.trigger}</CardDescription>
                  </div>
                </div>
                <Badge variant={rule.status === "enabled" ? "success" : "default"}>
                  {rule.status}
                </Badge>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-slate-600">
                  <span className="font-medium text-slate-900">Action:</span> {rule.action}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
