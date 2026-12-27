"use client";

import { Check } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  QueryEmptyState,
  QueryErrorState,
  QueryLoadingSkeleton,
} from "@/components/ui/query-state";
import { useServiceQuery } from "@/hooks/use-service-query";
import { adminService } from "@/services/admin.service";

export default function AdminPlansPage() {
  const { data, loading, error, retry } = useServiceQuery(
    () => adminService.listPlans(),
    "Unable to load plans."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plans"
        description="Configure SaaS subscription tiers displayed to customers."
        breadcrumbs={[{ label: "Admin" }, { label: "Plans" }]}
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
          <QueryEmptyState title="No subscription plans found" />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {data.map((plan) => (
            <Card key={plan.name}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle className="text-base">{plan.name}</CardTitle>
                  <CardDescription>{plan.desc}</CardDescription>
                </div>
                {plan.popular ? <Badge variant="info">Popular</Badge> : null}
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-2xl font-bold text-slate-900">{plan.price}</p>
                <ul className="space-y-2 text-sm text-slate-600">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
