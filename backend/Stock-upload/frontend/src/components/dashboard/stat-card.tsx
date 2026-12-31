import * as React from "react";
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
    <Card className="border-[#E2E8F0] bg-white shadow-none rounded-md">
      <CardContent className="p-4 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#64748B] truncate">{title}</span>
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded bg-[#EEF2FF] text-[#3730A3]",
              iconClassName
            )}
          >
            {icon}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums truncate">
            {value}
          </span>
          {change ? (
            <span
              className={cn(
                "inline-flex items-center rounded-sm px-1.5 py-0.5 text-[11px] font-semibold tabular-nums shrink-0",
                trend === "up" && "bg-[#F0FDF4] text-[#15803D]",
                trend === "down" && "bg-[#FEF2F2] text-[#B91C1C]",
                trend === "neutral" && "bg-[#EEF2FF] text-[#3730A3]"
              )}
            >
              {change}
            </span>
          ) : null}
        </div>
        {subtitle ? (
          <span className="text-[13px] text-[#64748B] truncate">{subtitle}</span>
        ) : null}
      </CardContent>
    </Card>
  );
}
