"use client";

import * as React from "react";
import { CheckCircle2, MapPin, Package, Search, Warehouse as WarehouseIcon } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  QueryEmptyState,
  QueryErrorState,
  QueryLoadingSkeleton,
} from "@/components/ui/query-state";
import { useServiceQuery } from "@/hooks/use-service-query";
import { inventoryService } from "@/services/inventory.service";
import { formatNumber } from "@/lib/formatters";

export default function WarehousesPage() {
  const [search, setSearch] = React.useState("");
  const { data, loading, error, retry } = useServiceQuery(
    () => inventoryService.listWarehouses(),
    "Unable to load warehouses."
  );

  const items = React.useMemo(() => {
    const list = data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (wh) =>
        wh.name.toLowerCase().includes(q) ||
        wh.code.toLowerCase().includes(q) ||
        wh.city.toLowerCase().includes(q) ||
        wh.manager.toLowerCase().includes(q)
    );
  }, [data, search]);

  const totalSkus = (data ?? []).reduce((sum, w) => sum + w.totalSkus, 0);
  const activeCount = (data ?? []).filter((w) => w.status === "active").length;
  const avgUtil =
    data && data.length > 0
      ? Math.round(data.reduce((sum, w) => sum + w.utilizationPercent, 0) / data.length)
      : 0;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Warehouses"
        description="Manage storage facilities, utilization capacity, and assigned site managers."
        breadcrumbs={[{ label: "Master Data" }, { label: "Warehouses" }]}
        actions={
          <PendingApiActionButton
            label="Add Warehouse"
            dialogTitle="Create Warehouse"
            description="Warehouse creation will save directly to the backend once the endpoint is ready."
            endpointContract="POST /api/v1/warehouses"
          />
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Facilities"
          value={formatNumber((data ?? []).length)}
          subtitle="Across all regions"
          icon={<WarehouseIcon className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Active Sites"
          value={formatNumber(activeCount)}
          change="Operational"
          trend="up"
          subtitle="Ready for dispatch"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
          iconClassName="bg-[#F0FDF4] text-[#15803D]"
        />
        <StatCard
          title="Total Stored SKUs"
          value={formatNumber(totalSkus)}
          subtitle="Unique product lines"
          icon={<Package className="h-3.5 w-3.5" />}
        />
        <StatCard
          title="Avg. Utilization"
          value={`${avgUtil}%`}
          change={avgUtil > 85 ? "High" : "Healthy"}
          trend={avgUtil > 85 ? "down" : "neutral"}
          subtitle="Capacity across network"
          icon={<MapPin className="h-3.5 w-3.5" />}
        />
      </section>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search warehouse, code, city, or manager..."
          className="pl-9 bg-white"
        />
      </div>

      {loading ? (
        <Card>
          <QueryLoadingSkeleton rows={4} />
        </Card>
      ) : error ? (
        <Card>
          <QueryErrorState message={error} onRetry={retry} />
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <QueryEmptyState
            title="No warehouses found"
            description="Try adjusting your search or add a new facility once the backend API is connected."
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((wh) => (
            <Card key={wh.id} className="hover:border-[#CBD5E1] transition-colors">
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-[#3730A3]">
                    <WarehouseIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <CardTitle className="text-[15px] font-semibold text-[#0F172A]">
                      {wh.name}
                    </CardTitle>
                    <CardDescription className="text-xs text-[#64748B]">
                      <span className="font-mono">{wh.code}</span> · {wh.city}, {wh.state}
                    </CardDescription>
                  </div>
                </div>
                <Badge variant={wh.status === "active" ? "success" : "warning"}>
                  {wh.status}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <p className="text-xs text-[#64748B]">Total SKUs</p>
                    <p className="mt-0.5 text-lg font-bold text-[#0F172A] tabular-nums">
                      {formatNumber(wh.totalSkus)}
                    </p>
                  </div>
                  <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <p className="text-xs text-[#64748B]">Site Manager</p>
                    <p className="mt-1 text-[13px] font-semibold text-[#0F172A] truncate">
                      {wh.manager}
                    </p>
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#64748B]">Storage Utilization</span>
                    <span className="font-semibold text-[#0F172A] tabular-nums">
                      {wh.utilizationPercent}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className={
                        wh.utilizationPercent >= 85
                          ? "h-full rounded-full bg-[#D97706]"
                          : "h-full rounded-full bg-[#4F46E5]"
                      }
                      style={{ width: `${wh.utilizationPercent}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
