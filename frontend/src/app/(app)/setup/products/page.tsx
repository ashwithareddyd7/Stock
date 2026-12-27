"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, SearchX } from "lucide-react";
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
import { formatCurrency } from "@/lib/formatters";
import { MOCK_PRODUCTS } from "@/mock-data/products";
import { cn } from "@/lib/utils";
import type { ProductStatus } from "@/types/product";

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
  const debouncedSearch = useDebounce(search, 200);
  const pageSize = 6;

  React.useEffect(() => {
    setSearch(urlSearch);
    setPage(1);
  }, [urlSearch]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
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

  const filtered = React.useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return MOCK_PRODUCTS.filter((p) => {
      const matchesStatus = statusFilter === "all" || p.status === statusFilter;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [debouncedSearch, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const onCreateProduct = (values: AddProductValues) => {
    setDialogOpen(false);
    reset();
    toast({
      title: `Validated ${values.sku} (mock mode)`,
      description: "Connect POST /api/v1/products to persist new SKUs.",
      variant: "info",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Catalog SKUs, barcodes, pricing, HSN/GST rates, and reorder thresholds (mock data)."
        breadcrumbs={[{ label: "Setup" }, { label: "Products" }]}
        actions={
          <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
              setDialogOpen(open);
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
                  Validated with React Hook Form + Zod. Ready to connect to <code className="font-mono">POST /api/v1/products</code>.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(onCreateProduct)} className="space-y-4" noValidate>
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
                  <Button type="submit">Validate &amp; Preview</Button>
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

        {paginated.length === 0 ? (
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
              {paginated.map((product) => (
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
          page={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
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
