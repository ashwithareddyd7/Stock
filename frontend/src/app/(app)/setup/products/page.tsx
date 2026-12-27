"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Loader2, Plus, RotateCcw, SearchX } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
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
import { DataTableContainer, TableToolbar } from "@/components/tables/data-table-shell";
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
import { cn } from "@/lib/utils";
import type { Product, ProductStatus } from "@/types/product";

const addProductSchema = z.object({
  sku: z.string().trim().min(2, "SKU is required"),
  barcode: z.string().trim().optional(),
  name: z.string().trim().min(2, "Product name is required"),
  sellingPrice: z.coerce.number().positive("Price must be greater than 0"),
  gstRate: z.coerce.number().min(0, "Min 0%").max(28, "Max 28%"),
  reorderLevel: z.coerce.number().int("Must be a whole number").min(0, "Min 0"),
});

type AddProductValues = z.infer<typeof addProductSchema>;

const STATUS_FILTERS: Array<{ label: string; value: "all" | ProductStatus }> = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Low stock", value: "low_stock" },
  { label: "Out of stock", value: "out_of_stock" },
];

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
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description={
          USE_MOCK_DATA
            ? "Catalog SKUs, barcodes, pricing, HSN/GST rates, and reorder thresholds (mock service mode)."
            : "Catalog SKUs, barcodes, pricing, HSN/GST rates, and reorder thresholds."
        }
        breadcrumbs={[{ label: "Setup" }, { label: "Products" }]}
        actions={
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
            <DialogContent>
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
                    className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{createError}</span>
                  </div>
                ) : null}
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="SKU" htmlFor="sku" required error={errors.sku?.message}>
                    <Input id="sku" placeholder="EL-PRD-001" error={errors.sku?.message} {...register("sku")} />
                  </FormField>
                  <FormField label="Barcode" htmlFor="barcode" error={errors.barcode?.message}>
                    <Input id="barcode" placeholder="8904123400001" {...register("barcode")} />
                  </FormField>
                </div>
                <FormField label="Product name" htmlFor="productName" required error={errors.name?.message}>
                  <Input
                    id="productName"
                    placeholder="Industrial Scanner Stand"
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
                    {USE_MOCK_DATA ? "Validate & Preview" : "Create Product"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <DataTableContainer>
        <TableToolbar
          searchPlaceholder="Search by SKU, name, barcode, or category..."
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
        >
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by stock status">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => {
                  setStatusFilter(filter.value);
                  setPage(1);
                }}
                aria-pressed={statusFilter === filter.value}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                  statusFilter === filter.value
                    ? "border-[#1e3a5f] bg-[#1e3a5f] text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </TableToolbar>

        {loading ? (
          <div className="space-y-2 p-4" aria-busy="true" aria-label="Loading products">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : loadError ? (
          <div className="p-6">
            <EmptyState
              icon={<AlertCircle className="h-5 w-5 text-red-600" />}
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
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Available</TableHead>
                <TableHead className="text-right">Selling Price</TableHead>
                <TableHead className="text-right">GST</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <p className="font-medium text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">
                      {product.sku} · {product.barcode}
                    </p>
                  </TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell className="text-right font-medium text-slate-900">
                    {product.available} {product.unit}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(product.sellingPrice)}
                  </TableCell>
                  <TableCell className="text-right text-slate-500">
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
                      {product.status.replace("_", " ")}
                    </Badge>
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
      </DataTableContainer>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Loading products...</div>
      }
    >
      <ProductsContent />
    </React.Suspense>
  );
}
