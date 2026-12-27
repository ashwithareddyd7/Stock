"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  Package,
  PackageX,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SearchX,
  Trash2,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { FormField } from "@/components/forms/form-field";
import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { useDebounce } from "@/hooks/use-debounce";
import { USE_MOCK_DATA } from "@/lib/constants";
import { formatCurrency } from "@/lib/formatters";
import { productsService } from "@/services/products.service";
import type { Product, ProductStatus } from "@/types/product";

const PRODUCT_THUMBS = [
  "/stitch/products_img_2.jpg",
  "/stitch/products_img_3.jpg",
  "/stitch/products_img_4.jpg",
  "/stitch/products_img_5.jpg",
];

const addProductSchema = z.object({
  sku: z.string().trim().min(2, "SKU is required"),
  barcode: z.string().trim().optional(),
  name: z.string().trim().min(2, "Product name is required"),
  sellingPrice: z.coerce.number().positive("Price must be greater than 0"),
  gstRate: z.coerce.number().min(0, "Min 0%").max(28, "Max 28%"),
  reorderLevel: z.coerce.number().int("Must be a whole number").min(0, "Min 0"),
});

type AddProductValues = z.infer<typeof addProductSchema>;

function ProductsContent() {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";
  const { toast } = useToast();
  const [search, setSearch] = React.useState(urlSearch);
  const [statusFilter, setStatusFilter] = React.useState<"all" | ProductStatus>("all");
  const [page, setPage] = React.useState(1);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [createError, setCreateError] = React.useState<string | null>(null);

  const [products, setProducts] = React.useState<Product[]>([]);
  const [totalItems, setTotalItems] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [refreshTick, setRefreshTick] = React.useState(0);

  const debouncedSearch = useDebounce(search, 200);
  const pageSize = 6;

  React.useEffect(() => {
    setSearch(urlSearch);
    setPage(1);
  }, [urlSearch]);

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const res = await productsService.list({
          page,
          pageSize,
          search: debouncedSearch || undefined,
          status: statusFilter === "all" ? undefined : statusFilter,
        });
        if (!cancelled) {
          setProducts(res.data.items);
          setTotalItems(res.data.meta.totalItems);
          setTotalPages(res.data.meta.totalPages);
        }
      } catch (err) {
        if (!cancelled) {
          setProducts([]);
          setTotalItems(0);
          setTotalPages(1);
          setLoadError(
            err instanceof Error
              ? err.message
              : "Failed to load products from the API."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, statusFilter, refreshTick]);

  const activeCount = products.filter((p) => p.status === "active").length;
  const lowCount = products.filter((p) => p.status === "low_stock").length;
  const outCount = products.filter((p) => p.status === "out_of_stock").length;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddProductValues>({
    resolver: zodResolver(addProductSchema),
    defaultValues: {
      sku: "",
      barcode: "",
      name: "",
      sellingPrice: 0,
      gstRate: 18,
      reorderLevel: 15,
    },
  });

  const onCreateProduct = async (values: AddProductValues) => {
    setCreateError(null);
    if (USE_MOCK_DATA) {
      setDialogOpen(false);
      reset();
      toast({
        title: `Validated ${values.sku} (mock mode)`,
        description:
          "Set NEXT_PUBLIC_USE_MOCK_DATA=false to submit POST /api/v1/products.",
        variant: "info",
      });
      return;
    }

    try {
      await productsService.create({
        sku: values.sku,
        barcode: values.barcode || undefined,
        name: values.name,
        categoryId: "default",
        unit: "pcs",
        costPrice: values.sellingPrice,
        sellingPrice: values.sellingPrice,
        gstRate: values.gstRate,
        reorderLevel: values.reorderLevel,
      });
      setDialogOpen(false);
      reset();
      setRefreshTick((t) => t + 1);
      toast({
        title: "Product created",
        description: `${values.sku} was added and the catalog has been refreshed.`,
        variant: "success",
      });
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Failed to create product."
      );
    }
  };

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#0F172A]">Products</h1>
          <p className="text-[14px] text-[#64748B] mt-0.5">
            Manage your product catalog, pricing tiers, SKUs, and warehouse stock levels.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: "Import ready",
                description: "CSV import maps SKU, barcode, pricing, and reorder levels.",
                variant: "info",
              })
            }
          >
            <Upload className="h-4 w-4 text-[#64748B]" />
            Import
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: "Export started",
                description: "Downloading product catalog CSV.",
                variant: "success",
              })
            }
          >
            <Download className="h-4 w-4 text-[#64748B]" />
            Export
          </Button>
          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
              setCreateError(null);
              if (!open) reset();
            }}
          >
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl">
              <DialogHeader>
                <DialogTitle>Add New Product</DialogTitle>
                <DialogDescription>
                  Validated with React Hook Form + Zod. Calls <code className="font-mono">productsService.create()</code> (<code className="font-mono">POST /api/v1/products</code>) when mock mode is off.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(onCreateProduct)} className="space-y-4" noValidate>
                {createError ? (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-md border border-[#DC2626] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{createError}</span>
                  </div>
                ) : null}
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="SKU" htmlFor="sku" required error={errors.sku?.message}>
                    <Input id="sku" placeholder="ZBR-DS2208-BK" className="font-mono text-xs" error={errors.sku?.message} {...register("sku")} />
                  </FormField>
                  <FormField label="Barcode (UPC/EAN)" htmlFor="barcode" error={errors.barcode?.message}>
                    <Input id="barcode" placeholder="8904123400001" className="font-mono text-xs" {...register("barcode")} />
                  </FormField>
                </div>
                <FormField label="Product name" htmlFor="productName" required error={errors.name?.message}>
                  <Input
                    id="productName"
                    placeholder="Zebra DS2208 Handheld Scanner"
                    error={errors.name?.message}
                    {...register("name")}
                  />
                </FormField>
                <div className="grid gap-4 sm:grid-cols-3">
                  <FormField label="Selling price" htmlFor="price" required error={errors.sellingPrice?.message}>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="1250"
                      error={errors.sellingPrice?.message}
                      {...register("sellingPrice")}
                    />
                  </FormField>
                  <FormField label="GST %" htmlFor="gst" required error={errors.gstRate?.message}>
                    <Input
                      id="gst"
                      type="number"
                      min="0"
                      max="28"
                      error={errors.gstRate?.message}
                      {...register("gstRate")}
                    />
                  </FormField>
                  <FormField label="Reorder level" htmlFor="reorder" required error={errors.reorderLevel?.message}>
                    <Input
                      id="reorder"
                      type="number"
                      min="0"
                      error={errors.reorderLevel?.message}
                      {...register("reorderLevel")}
                    />
                  </FormField>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {USE_MOCK_DATA ? "Save Product" : "Create Product"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <section aria-label="Product summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-white border border-[#E2E8F0] rounded-md p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Total Products</p>
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums mt-1">{totalItems}</p>
          </div>
          <span className="w-9 h-9 rounded-md bg-[#EEF2FF] text-[#3730A3] inline-flex items-center justify-center">
            <Package className="w-4 h-4" />
          </span>
        </article>
        <article className="bg-white border border-[#E2E8F0] rounded-md p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Active Products</p>
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums mt-1">{activeCount}</p>
          </div>
          <span className="w-9 h-9 rounded-md bg-[#F0FDF4] text-[#15803D] inline-flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </span>
        </article>
        <article className="bg-white border border-[#E2E8F0] rounded-md p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Low Stock</p>
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums mt-1">{lowCount}</p>
          </div>
          <span className="w-9 h-9 rounded-md bg-[#FFFBEB] text-[#B45309] inline-flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </span>
        </article>
        <article className="bg-white border border-[#E2E8F0] rounded-md p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Out of Stock</p>
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums mt-1">{outCount}</p>
          </div>
          <span className="w-9 h-9 rounded-md bg-[#FEF2F2] text-[#B91C1C] inline-flex items-center justify-center">
            <PackageX className="w-4 h-4" />
          </span>
        </article>
      </section>

      {/* Filter Bar & Product Data Table */}
      <section className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
            <Input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by product name, SKU, or barcode..."
              aria-label="Search products"
              className="pl-9 bg-[#F8FAFC] border-[#E2E8F0] text-[13px] focus:bg-white focus:border-[#4F46E5]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Stock status filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "all" | ProductStatus);
                setPage(1);
              }}
              className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#4F46E5] focus:outline-none focus:ring-1 focus:ring-[#4F46E5]"
            >
              <option value="all">All Stock Status</option>
              <option value="active">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="space-y-2 p-4" aria-busy="true" aria-label="Loading products">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : loadError ? (
          <div className="p-6">
            <EmptyState
              icon={<AlertCircle className="h-5 w-5 text-[#DC2626]" />}
              title="Unable to load products"
              description={loadError}
              action={
                <Button variant="outline" size="sm" onClick={() => setRefreshTick((t) => t + 1)}>
                  <RotateCcw className="h-4 w-4" />
                  Retry
                </Button>
              }
            />
          </div>
        ) : products.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<SearchX className="h-5 w-5" />}
              title="No matching products"
              description="Try clearing your search query or switching the stock status filter."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setPage(1);
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-[#F1F5F9]">
              <TableRow>
                <TableHead className="text-xs font-medium uppercase text-[#475569]">Product</TableHead>
                <TableHead className="text-xs font-medium uppercase text-[#475569]">SKU</TableHead>
                <TableHead className="text-xs font-medium uppercase text-[#475569]">Barcode</TableHead>
                <TableHead className="text-xs font-medium uppercase text-[#475569]">Category</TableHead>
                <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Selling</TableHead>
                <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Available</TableHead>
                <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">GST</TableHead>
                <TableHead className="text-xs font-medium uppercase text-[#475569]">Status</TableHead>
                <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product, idx) => (
                <TableRow key={product.id} className="hover:bg-[#F8FAFC]">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={PRODUCT_THUMBS[idx % PRODUCT_THUMBS.length]}
                        alt={product.name}
                        className="h-9 w-9 rounded border border-[#E2E8F0] object-cover shrink-0"
                      />
                      <span className="font-medium text-[13px] text-[#0F172A]">
                        {product.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {product.sku}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {product.barcode}
                  </TableCell>
                  <TableCell className="text-[13px] text-[#64748B]">{product.category}</TableCell>
                  <TableCell className="text-right font-medium text-[13px] text-[#0F172A] tabular-nums">
                    {formatCurrency(product.sellingPrice)}
                  </TableCell>
                  <TableCell className="text-right font-medium text-[13px] text-[#0F172A] tabular-nums">
                    {product.available} {product.unit}
                  </TableCell>
                  <TableCell className="text-right text-[13px] text-[#64748B] tabular-nums">
                    {product.gstRate}%
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        product.status === "active"
                          ? "success"
                          : product.status === "low_stock"
                            ? "warning"
                            : "danger"
                      }
                    >
                      {product.status === "active"
                        ? "In Stock"
                        : product.status === "low_stock"
                          ? "Low Stock"
                          : "Out of Stock"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`View ${product.name}`}
                        className="rounded p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${product.name}`}
                        className="rounded p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${product.name}`}
                        className="rounded p-1.5 text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <Pagination
          page={Math.min(page, totalPages)}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </section>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-6 text-sm text-[#64748B]">Loading products...</div>
      }
    >
      <ProductsContent />
    </React.Suspense>
  );
}
