"use client";

import * as React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCompactNumber, formatNumber } from "@/lib/formatters";
import type { DashboardStockCategoryPoint } from "@/types/sales";

const SLICE_COLORS = ["#4F46E5", "#16A34A", "#D97706", "#64748B", "#0EA5E9"];

export function StockChart({ data }: { data: DashboardStockCategoryPoint[] }) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const pieData = React.useMemo(
    () =>
      data.map((d) => ({
        name: d.category,
        value: d.available + d.reserved,
      })),
    [data]
  );

  const totalUnits = pieData.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className="h-full border-[#E2E8F0] bg-white shadow-none rounded-md flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
          Inventory Distribution
        </CardTitle>
        <CardDescription className="text-[13px] text-[#64748B]">
          Stock unit share by category.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <div className="relative h-[176px] w-full flex items-center justify-center">
          {!mounted ? (
            <Skeleton className="h-40 w-40 rounded-full" />
          ) : (
            <>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={72}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {pieData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [formatNumber(value), "Units"]}
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #E2E8F0",
                      borderRadius: "6px",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[15px] font-bold text-[#0F172A] tabular-nums">
                  {formatCompactNumber(totalUnits)}
                </span>
                <span className="text-[11px] font-medium text-[#64748B]">Total Units</span>
              </div>
            </>
          )}
        </div>

        <ul className="space-y-2 border-t border-[#E2E8F0] pt-3">
          {pieData.slice(0, 4).map((item, idx) => {
            const pct = totalUnits > 0 ? Math.round((item.value / totalUnits) * 100) : 0;
            return (
              <li key={item.name} className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2 text-[#0F172A] min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length] }}
                  />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="text-xs font-medium text-[#0F172A] tabular-nums shrink-0">
                  {pct}%
                </span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
