"use client";

import * as React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCompactNumber, formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { DashboardSalesPoint } from "@/types/sales";

type Granularity = "Daily" | "Weekly" | "Monthly";

export function SalesChart({ data }: { data: DashboardSalesPoint[] }) {
  const [mounted, setMounted] = React.useState(false);
  const [granularity, setGranularity] = React.useState<Granularity>("Monthly");

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const chartData = React.useMemo(() => {
    const multiplier = granularity === "Daily" ? 0.08 : granularity === "Weekly" ? 0.28 : 1;
    return data.map((point) => ({
      ...point,
      sales: Math.round(point.sales * multiplier),
      purchases: Math.round(point.purchases * multiplier),
    }));
  }, [data, granularity]);

  const totalSales = chartData.reduce((sum, p) => sum + p.sales, 0);
  const totalPurchases = chartData.reduce((sum, p) => sum + p.purchases, 0);

  return (
    <Card className="h-full border-[#E2E8F0] bg-white shadow-none rounded-md">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
              Sales &amp; Purchase Overview
            </CardTitle>
            <CardDescription className="text-[13px] text-[#64748B]">
              Revenue from fulfilled sales orders compared with incoming purchase volume.
            </CardDescription>
          </div>
          <div
            className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F1F5F9] p-0.5 self-start"
            role="group"
            aria-label="Chart granularity"
          >
            {(["Daily", "Weekly", "Monthly"] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setGranularity(period)}
                className={cn(
                  "px-2.5 py-1 rounded-sm text-xs font-medium transition-colors",
                  granularity === period
                    ? "bg-white text-[#0F172A] border border-[#E2E8F0]"
                    : "text-[#475569] hover:text-[#0F172A]"
                )}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-5 pt-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="h-0.5 w-3.5 bg-[#4F46E5] inline-block" />
            <span className="font-medium text-[#0F172A] tabular-nums">
              Sales ({formatCurrency(totalSales)})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-0.5 w-3.5 border-t-2 border-dashed border-[#64748B] inline-block" />
            <span className="font-medium text-[#64748B] tabular-nums">
              Purchases ({formatCurrency(totalPurchases)})
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[240px] w-full">
          {!mounted ? (
            <Skeleton className="h-full w-full rounded-md" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  tickFormatter={(value: number) => `₹${formatCompactNumber(value)}`}
                  width={56}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    formatCurrency(value),
                    name,
                  ]}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="purchases"
                  name="Purchases"
                  stroke="#64748B"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={false}
                  activeDot={{ r: 4, fill: "#64748B" }}
                />
                <Line
                  type="monotone"
                  dataKey="sales"
                  name="Sales"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#4F46E5", stroke: "#FFFFFF", strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: "#3730A3", stroke: "#FFFFFF", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
