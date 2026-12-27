import * as React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  trend?: "up" | "down" | "neutral";
  subtitle?: string;
  icon: React.ReactNode;
  iconClassName?: string;
}

export function StatCard({
  title,
  value,
  change,
  trend = "neutral",
  subtitle,
  icon,
  iconClassName,
}: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">{title}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              {value}
            </p>
          </div>
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#1e3a5f]",
              iconClassName
            )}
          >
            {icon}
          </div>
        </div>
        {(change || subtitle) ? (
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            {change ? (
              <span
                className={cn(
                  "inline-flex items-center font-medium",
                  trend === "up" && "text-emerald-600",
                  trend === "down" && "text-red-600",
                  trend === "neutral" && "text-slate-600"
                )}
              >
                {trend === "up" ? (
                  <ArrowUpRight className="mr-0.5 h-3.5 w-3.5" />
                ) : trend === "down" ? (
                  <ArrowDownRight className="mr-0.5 h-3.5 w-3.5" />
                ) : null}
                {change}
              </span>
            ) : null}
            {subtitle ? <span className="text-slate-500 truncate">{subtitle}</span> : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
