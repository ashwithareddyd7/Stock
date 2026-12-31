"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  ClipboardList,
  Download,
  IndianRupee,
  Package,
  PackageX,
  TrendingUp,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { StockChart } from "@/components/dashboard/stock-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  QueryEmptyState,
  QueryErrorState,
  QueryLoadingSkeleton,
} from "@/components/ui/query-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { useServiceQuery } from "@/hooks/use-service-query";
import { USE_MOCK_DATA } from "@/lib/constants";
import { formatCurrency, formatDate, formatNumber } from "@/lib/formatters";
import { productsService } from "@/services/products.service";
import { reportsService } from "@/services/reports.service";
import { salesService } from "@/services/sales.service";

const TOP_SELLING = [
  { rank: 1, name: "Zebra DS2208 Handheld Scanner", units: "318 units sold", revenue: "$60,102" },
  { rank: 2, name: "Rugged Android Inventory Tablet", units: "124 units sold", revenue: "$54,560" },
  { rank: 3, name: "Zebra ZD421 Thermal Printer", units: "142 units sold", revenue: "$48,280" },
  { rank: 4, name: "Industrial Digital Bench Scale 150lb", units: "96 units sold", revenue: "$27,840" },
  { rank: 5, name: "Thermal Shipping Labels 4x6 (Case)", units: "610 cases sold", revenue: "$19,520" },
];

export default function DashboardPage() {
  const { toast } = useToast();
  const [warehouse, setWarehouse] = React.useState("All Warehouses (4)");

  const overview = useServiceQuery(
    () => reportsService.getDashboardOverview(),
    "Unable to load dashboard summary."
  );
  const lowStock = useServiceQuery(
    () => productsService.listLowStock(),
    "Unable to load low stock products."
  );
  const recentOrders = useServiceQuery(
    () => salesService.listOrders(),
    "Unable to load recent transactions."
  );

  const outOfStockCount = React.useMemo(() => {
    if (!lowStock.data) return 0;
    return lowStock.data.filter((p) => p.status === "out_of_stock").length;
  }, [lowStock.data]);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* Page Heading & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#0F172A]">
            Good morning, Elena
          </h1>
          <p className="text-[14px] text-[#64748B] mt-0.5">
            Here&apos;s what&apos;s happening with your business today.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-[13px] font-medium text-[#0F172A] tabular-nums">
            <Calendar className="h-4 w-4 text-[#64748B]" />
            <span>Dec 1 – Dec 27, 2026</span>
          </div>
          <select
            aria-label="Filter by warehouse"
            value={warehouse}
            onChange={(e) => setWarehouse(e.target.value)}
            className="h-[34px] rounded-md border border-[#E2E8F0] bg-white px-3 text-[13px] font-medium text-[#0F172A] focus:border-[#4F46E5] focus:outline-none focus:ring-1 focus:ring-[#4F46E5]"
          >
            <option>All Warehouses (4)</option>
            <option>North Distribution Hub</option>
            <option>Central Depot</option>
            <option>West Coast Fulfillment</option>
            <option>Midwest Cold Storage</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            className="h-[34px] px-3.5 text-[13px]"
            onClick={() =>
              toast({
                title: "Report exported",
                description: `Snapshot generated for ${warehouse}.`,
                variant: "success",
              })
            }
          >
            <Download className="h-4 w-4 text-[#64748B]" />
            Export Report
          </Button>
        </div>
      </div>

      {/* 6 KPI Cards Grid */}
      {overview.loading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading dashboard metrics">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-md" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <Skeleton className="h-80 rounded-md lg:col-span-8" />
            <Skeleton className="h-80 rounded-md lg:col-span-4" />
          </div>
        </div>
      ) : overview.error || !overview.data ? (
        <Card className="border-[#E2E8F0] shadow-none rounded-md">
          <QueryErrorState
            title="Unable to load dashboard overview"
            message={overview.error ?? "No overview data returned."}
            onRetry={overview.retry}
          />
        </Card>
      ) : (
        <>
          <section
            aria-label="Key performance indicators"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6"
          >
            <StatCard
              title="Total Products"
              value={formatNumber(overview.data.summary.totalProducts)}
              change="+4.2%"
              trend="up"
              subtitle="added this month"
              icon={<Package className="h-3.5 w-3.5" />}
            />
            <StatCard
              title="Total Stock Value"
              value={formatCurrency(overview.data.summary.totalStockValue)}
              change="+8.4%"
              trend="up"
              subtitle="vs last month"
              icon={<IndianRupee className="h-3.5 w-3.5" />}
            />
            <StatCard
              title="Low Stock Items"
              value={formatNumber(overview.data.summary.lowStockItems)}
              change="Action"
              trend="neutral"
              subtitle="Below reorder threshold"
              icon={<AlertTriangle className="h-3.5 w-3.5" />}
              iconClassName="bg-[#FFFBEB] text-[#B45309]"
            />
            <StatCard
              title="Out of Stock"
              value={formatNumber(outOfStockCount ?? 0)}
              change="Urgent"
              trend="down"
              subtitle="Awaiting PO receipt"
              icon={<PackageX className="h-3.5 w-3.5" />}
              iconClassName="bg-[#FEF2F2] text-[#B91C1C]"
            />
            <StatCard
              title="Pending POs"
              value={formatNumber(overview.data.summary.pendingPurchaseOrders)}
              change="4 due"
              trend="neutral"
              subtitle="Awaiting goods receipt"
              icon={<ClipboardList className="h-3.5 w-3.5" />}
            />
            <StatCard
              title="Total Sales"
              value={formatCurrency(overview.data.summary.totalSales)}
              change={`+${overview.data.summary.monthlyGrowthPercent}%`}
              trend="up"
              subtitle="vs previous month"
              icon={<TrendingUp className="h-3.5 w-3.5" />}
              iconClassName="bg-[#F0FDF4] text-[#15803D]"
            />
          </section>

          {/* Charts Row */}
          <section className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <SalesChart data={overview.data.salesSeries} />
            </div>
            <div className="lg:col-span-4">
              <StockChart data={overview.data.stockByCategory} />
            </div>
          </section>
        </>
      )}

      {/* Low Stock Alerts & Top Selling Products */}
      <section className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 overflow-hidden border-[#E2E8F0] shadow-none rounded-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-[#E2E8F0] px-5 py-4">
            <div>
              <CardTitle className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
                Low Stock Alerts
              </CardTitle>
              <CardDescription className="text-[13px] text-[#64748B]">
                Items requiring immediate replenishment.
              </CardDescription>
            </div>
            <Link
              href="/setup/products"
              className="text-[13px] font-medium text-[#4F46E5] hover:text-[#3730A3]"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {lowStock.loading ? (
              <QueryLoadingSkeleton rows={3} />
            ) : lowStock.error ? (
              <QueryErrorState message={lowStock.error} onRetry={lowStock.retry} />
            ) : !lowStock.data || lowStock.data.length === 0 ? (
              <QueryEmptyState
                title="No low stock alerts"
                description="All catalog SKUs are above configured reorder levels."
              />
            ) : (
              <Table>
                <TableHeader className="bg-[#F1F5F9]">
                  <TableRow>
                    <TableHead className="text-xs font-medium uppercase text-[#475569]">Product</TableHead>
                    <TableHead className="text-xs font-medium uppercase text-[#475569]">SKU</TableHead>
                    <TableHead className="text-xs font-medium uppercase text-[#475569]">Warehouse</TableHead>
                    <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Stock</TableHead>
                    <TableHead className="text-xs font-medium uppercase text-[#475569]">Status</TableHead>
                    <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lowStock.data.map((product) => (
                    <TableRow key={product.id} className="hover:bg-[#F8FAFC]">
                      <TableCell className="font-medium text-[13px] text-[#0F172A]">
                        {product.name}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                        {product.sku}
                      </TableCell>
                      <TableCell className="text-[13px] text-[#64748B]">
                        {product.warehouseName}
                      </TableCell>
                      <TableCell className="text-right text-[13px] text-[#0F172A] tabular-nums">
                        {product.available} / {product.reorderLevel}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            product.status === "out_of_stock" ? "danger" : "warning"
                          }
                        >
                          {product.status === "out_of_stock"
                            ? "Out of Stock"
                            : "Low Stock"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          href="/purchasing/purchase-orders"
                          className="text-xs font-medium text-[#4F46E5] hover:text-[#3730A3]"
                        >
                          Reorder
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 border-[#E2E8F0] shadow-none rounded-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
                Top Selling Products
              </CardTitle>
              <CardDescription className="text-[13px] text-[#64748B]">
                By net sales revenue this month.
              </CardDescription>
            </div>
            <span className="rounded-sm bg-[#F1F5F9] px-2 py-0.5 text-xs font-semibold text-[#475569]">
              Top 5
            </span>
          </CardHeader>
          <CardContent className="pt-0">
            {USE_MOCK_DATA ? (
              <ul className="divide-y divide-[#E2E8F0]">
                {TOP_SELLING.map((item) => (
                  <li
                    key={item.rank}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={
                          item.rank === 1
                            ? "flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-[#EEF2FF] text-xs font-semibold text-[#3730A3] tabular-nums"
                            : "flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-[#F1F5F9] text-xs font-semibold text-[#475569] tabular-nums"
                        }
                      >
                        {item.rank}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-[#0F172A]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#64748B] tabular-nums">
                          {item.units}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[15px] font-semibold text-[#0F172A] tabular-nums">
                      {item.revenue}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <QueryEmptyState
                title="Top-selling data unavailable"
                description="The live API does not provide top-selling product data yet."
              />
            )}
          </CardContent>
        </Card>
      </section>

      {/* Recent Transactions */}
      <Card className="overflow-hidden border-[#E2E8F0] shadow-none rounded-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-[#E2E8F0] px-5 py-4">
          <div>
            <CardTitle className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
              Recent Transactions
            </CardTitle>
            <CardDescription className="text-[13px] text-[#64748B]">
              Latest customer sales orders across all locations.
            </CardDescription>
          </div>
          <Link
            href="/inventory/ledger"
            className="text-[13px] font-medium text-[#4F46E5] hover:text-[#3730A3]"
          >
            View ledger
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {recentOrders.loading ? (
            <QueryLoadingSkeleton rows={3} />
          ) : recentOrders.error ? (
            <QueryErrorState message={recentOrders.error} onRetry={recentOrders.retry} />
          ) : !recentOrders.data || recentOrders.data.length === 0 ? (
            <QueryEmptyState
              title="No recent transactions"
              description="Sales orders will appear here once recorded."
            />
          ) : (
            <Table>
              <TableHeader className="bg-[#F1F5F9]">
                <TableRow>
                  <TableHead className="text-xs font-medium uppercase text-[#475569]">Order</TableHead>
                  <TableHead className="text-xs font-medium uppercase text-[#475569]">Customer</TableHead>
                  <TableHead className="text-xs font-medium uppercase text-[#475569]">Date</TableHead>
                  <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Amount</TableHead>
                  <TableHead className="text-xs font-medium uppercase text-[#475569]">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.data.map((tx) => (
                  <TableRow key={tx.id} className="hover:bg-[#F8FAFC]">
                    <TableCell className="font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                      {tx.orderNo}
                    </TableCell>
                    <TableCell className="text-[13px] text-[#0F172A]">
                      {tx.customerName}
                    </TableCell>
                    <TableCell className="text-[13px] text-[#64748B] tabular-nums">
                      {formatDate(tx.orderDate)}
                    </TableCell>
                    <TableCell className="text-right text-[13px] font-medium text-[#0F172A] tabular-nums">
                      {formatCurrency(tx.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          tx.status === "delivered"
                            ? "success"
                            : tx.status === "shipped"
                              ? "info"
                              : "default"
                        }
                      >
                        {tx.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
