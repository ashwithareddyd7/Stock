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
import { cn } from "@/lib/utils";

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
        <div className="grid gap-5 md:grid-cols-3">
          {data.map((plan) => (
            <Card
              key={plan.name}
              className={cn(
                "flex flex-col",
                plan.popular ? "border-[#4F46E5] ring-1 ring-[#4F46E5]/20" : "border-[#E2E8F0]"
              )}
            >
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
                <div>
                  <CardTitle className="text-[16px] font-semibold text-[#0F172A]">
                    {plan.name}
                  </CardTitle>
                  <CardDescription className="mt-1 text-[13px] text-[#64748B]">
                    {plan.desc}
                  </CardDescription>
                </div>
                {plan.popular ? <Badge variant="info">Popular</Badge> : null}
              </CardHeader>
              <CardContent className="flex-1 space-y-5">
                <div className="border-b border-[#E2E8F0] pb-4">
                  <p className="text-[28px] font-bold tracking-tight text-[#0F172A] tabular-nums">
                    {plan.price}
                  </p>
                </div>
                <ul className="space-y-2.5 text-[13px] text-[#475569]">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{feat}</span>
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
