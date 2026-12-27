import { Warehouse as WarehouseIcon } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PendingApiActionButton } from "@/components/ui/api-action-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MOCK_WAREHOUSES } from "@/mock-data/inventory";

export default function WarehousesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Warehouses"
        description="Manage storage facilities, utilization capacity, and assigned site managers."
        breadcrumbs={[{ label: "Setup" }, { label: "Warehouses" }]}
        actions={
          <PendingApiActionButton
            label="Add Warehouse"
            dialogTitle="Create Warehouse"
            description="Warehouse creation will save directly to the backend once the endpoint is ready."
            endpointContract="POST /api/v1/warehouses"
          />
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {MOCK_WAREHOUSES.map((wh) => (
          <Card key={wh.id}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[#1e3a5f]">
                  <WarehouseIcon className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle className="text-base">{wh.name}</CardTitle>
                  <CardDescription>
                    {wh.code} · {wh.city}, {wh.state}
                  </CardDescription>
                </div>
              </div>
              <Badge variant={wh.status === "active" ? "success" : "warning"}>
                {wh.status}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Total SKUs</p>
                  <p className="mt-0.5 text-lg font-semibold text-slate-900">{wh.totalSkus}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Manager</p>
                  <p className="mt-1 font-medium text-slate-900">{wh.manager}</p>
                </div>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Storage Utilization</span>
                  <span className="font-medium text-slate-900">{wh.utilizationPercent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#1e3a5f]"
                    style={{ width: `${wh.utilizationPercent}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
