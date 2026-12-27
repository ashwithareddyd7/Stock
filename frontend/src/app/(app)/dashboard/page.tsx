"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  ClipboardList,
  IndianRupee,
  Lock,
  Package,
  Plus,
  ScanBarcode,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { StockChart } from "@/components/dashboard/stock-chart";
import { RecentActivity } from "@/components/dashboard/recent-activity";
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
import { useServiceQuery } from "@/hooks/use-service-query";
import { USE_MOCK_DATA } from "@/lib/constants";
import { formatCurrency, formatDate, formatNumber } from "@/lib/formatters";
import { productsService } from "@/services/products.service";
import { reportsService } from "@/services/reports.service";
import { salesService } from "@/services/sales.service";

export default function DashboardPage() {
  const overview = useServiceQuery(
    () => reportsService.getDashboardOverview(),
    "Unable to load dashboard summary."
  );
  const activity = useServiceQuery(
    () => reportsService.getRecentActivity(),
    "Unable to load recent activity."
  );
  const lowStock = useServiceQuery(
    () => productsService.listLowStock(),
    "Unable to load low stock products."
  );
  const recentOrders = useServiceQuery(
    () => salesService.listOrders(),
    "Unable to load recent transactions."
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={
          USE_MOCK_DATA
            ? "Operational overview across warehouses, orders, and stock health (mock service mode)."
            : "Operational overview across warehouses, orders, and stock health."
        }
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/sales/barcode-scanner">
                <ScanBarcode className="h-4 w-4" />
                Scan Item
              </Link>
            </Button>
            <Button asChild>
              <Link href="/setup/products">
                <Plus className="h-4 w-4" />
                Add Product
              </Link>
            </Button>
          </>
        }
      />

      {overview.loading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading dashboard metrics">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
          <div className="grid gap-4 xl:grid-cols-12">
            <Skeleton className="h-80 rounded-xl xl:col-span-7" />
            <Skeleton className="h-80 rounded-xl xl:col-span-5" />
          </div>
        </div>
      ) : overview.error || !overview.data ? (
        <Card>
          <QueryErrorState
            title="Unable to load dashboard overview"
            message={overview.error ?? "No overview data returned."}
            onRetry={overview.retry}
          />
        </Card>
      ) : (
        <>
          <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Products"
              value={formatNumber(overview.data.summary.totalProducts)}
              change="+24"
              trend="up"
              subtitle="added this month"
              icon={<Package className="h-4 w-4" />}
            />
            <StatCard
              title="Total Stock Value"
              value={formatCurrency(overview.data.summary.totalStockValue)}
              change="+6.2%"
              trend="up"
              subtitle="vs last month"
              icon={<IndianRupee className="h-4 w-4" />}
            />
            <StatCard
              title="Available Stock"
              value={formatNumber(overview.data.summary.availableStock)}
              change="90.2%"
              trend="neutral"
              subtitle="of total on-hand units"
              icon={<Boxes className="h-4 w-4" />}
            />
            <StatCard
              title="Reserved Stock"
              value={formatNumber(overview.data.summary.reservedStock)}
              change="48 orders"
              trend="neutral"
              subtitle="awaiting dispatch"
              icon={<Lock className="h-4 w-4" />}
            />
          </section>

          <section aria-label="Operational metrics" className="grid gap-4 sm:grid-cols-3">
            <StatCard
              title="Low Stock Items"
              value={formatNumber(overview.data.summary.lowStockItems)}
              change="Action needed"
              trend="down"
              subtitle="below reorder level"
              icon={<AlertTriangle className="h-4 w-4" />}
              iconClassName="bg-amber-50 text-amber-700"
            />
            <StatCard
              title="Total Sales (This Month)"
              value={formatCurrency(overview.data.summary.totalSales)}
              change={`+${overview.data.summary.monthlyGrowthPercent}%`}
              trend="up"
              subtitle="vs previous month"
              icon={<TrendingUp className="h-4 w-4" />}
              iconClassName="bg-emerald-50 text-emerald-700"
            />
            <StatCard
              title="Pending Purchase Orders"
              value={formatNumber(overview.data.summary.pendingPurchaseOrders)}
              change="4 due soon"
              trend="neutral"
              subtitle="awaiting goods receipt"
              icon={<ClipboardList className="h-4 w-4" />}
              iconClassName="bg-blue-50 text-blue-700"
            />
          </section>

          <section className="grid gap-4 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <SalesChart data={overview.data.salesSeries} />
            </div>
            <div className="xl:col-span-5">
              <StockChart data={overview.data.stockByCategory} />
            </div>
          </section>
        </>
      )}

      <section className="grid gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Low Stock Products</CardTitle>
                <CardDescription>
                  SKUs currently at or below configured reorder thresholds
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/setup/products">View all</Link>
              </Button>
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
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Warehouse</TableHead>
                      <TableHead className="text-right">Available</TableHead>
                      <TableHead className="text-right">Reorder At</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lowStock.data.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-slate-900">{product.name}</p>
                            <p className="text-xs text-slate-500">{product.sku}</p>
                          </div>
                        </TableCell>
                        <TableCell>{product.warehouseName}</TableCell>
                        <TableCell className="text-right font-medium text-slate-900">
                          {product.available} {product.unit}
                        </TableCell>
                        <TableCell className="text-right text-slate-500">
                          {product.reorderLevel}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              product.status === "out_of_stock" ? "danger" : "warning"
                            }
                          >
                            {product.status === "out_of_stock"
                              ? "Out of stock"
                              : "Low stock"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>
                  Latest customer sales orders across all locations
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/sales/orders">View orders</Link>
              </Button>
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
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentOrders.data.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell className="font-medium text-slate-900">
                          {tx.orderNo}
                        </TableCell>
                        <TableCell>{tx.customerName}</TableCell>
                        <TableCell className="text-slate-500">
                          {formatDate(tx.orderDate)}
                        </TableCell>
                        <TableCell className="text-right font-medium text-slate-900">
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

        <div className="xl:col-span-4">
          {activity.loading ? (
            <Card>
              <QueryLoadingSkeleton rows={5} />
            </Card>
          ) : activity.error ? (
            <Card>
              <QueryErrorState message={activity.error} onRetry={activity.retry} />
            </Card>
          ) : !activity.data || activity.data.length === 0 ? (
            <Card>
              <QueryEmptyState
                title="No recent activity"
                description="Warehouse and billing events will appear here."
              />
            </Card>
          ) : (
            <RecentActivity items={activity.data} />
          )}
        </div>
      </section>
    </div>
  );
}
