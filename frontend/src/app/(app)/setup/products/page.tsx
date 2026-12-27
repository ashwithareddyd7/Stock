"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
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
import { downloadCsv, parseProductsCsv, type CsvImportParseResult } from "@/lib/export";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { getProductErrorMessage, productsService } from "@/services/products.service";
import type {
  Product,
  ProductCatalogSummary,
  ProductCategory,
  ProductStatus,
} from "@/types/product";

const UNIT_OPTIONS = ["pcs", "box", "bundle", "roll", "pair", "kg", "set"] as const;

const productFormSchema = z.object({
  sku: z.string().trim().min(2, "SKU must be at least 2 characters").max(64, "SKU is too long"),
  barcode: z.string().trim().max(64, "Barcode is too long").optional(),
  name: z.string().trim().min(2, "Product name is required").max(160, "Name is too long"),
  categoryId: z.string().trim().min(1, "Select a category"),
  unit: z.string().trim().min(1, "Select a unit"),
  hsnCode: z.string().trim().max(16, "HSN code is too long").optional(),
  costPrice: z.string().trim().min(1, "Cost price is required").refine(
    (v) => Number.isFinite(Number(v)) && Number(v) >= 0,
    "Cost price must be 0 or greater"
  ),
  sellingPrice: z.string().trim().min(1, "Selling price is required").refine(
    (v) => Number.isFinite(Number(v)) && Number(v) > 0,
    "Selling price must be greater than 0"
  ),
  gstRate: z.coerce.number().min(0, "Min 0%").max(28, "Max 28%"),
  reorderLevel: z.coerce.number().int("Must be a whole number").min(0, "Min 0"),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

const EMPTY_FORM_VALUES: ProductFormValues = {
  sku: "",
  barcode: "",
  name: "",
  categoryId: "",
  unit: "pcs",
  hsnCode: "",
  costPrice: "",
  sellingPrice: "",
  gstRate: 18,
  reorderLevel: 0,
};

function statusBadgeVariant(status: ProductStatus) {
  switch (status) {
    case "active":
      return "success";
    case "low_stock":
      return "warning";
    case "out_of_stock":
      return "danger";
    case "archived":
      return "neutral";
  }
}

function statusLabel(status: ProductStatus) {
  switch (status) {
    case "active":
      return "In Stock";
    case "low_stock":
      return "Low Stock";
    case "out_of_stock":
      return "Out of Stock";
    case "archived":
      return "Archived";
  }
}

function ProductThumbnail({ imageUrl, name }: { imageUrl?: string | null; name: string }) {
  if (imageUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={imageUrl}
        alt={name}
        className="h-9 w-9 rounded border border-[#E2E8F0] object-cover shrink-0 bg-[#F8FAFC]"
      />
    );
  }

  return (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]"
      aria-hidden="true"
    >
      <Package className="h-4 w-4" />
    </span>
  );
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";
  const { toast } = useToast();

  const [search, setSearch] = React.useState(urlSearch);
  const [statusFilter, setStatusFilter] = React.useState<"all" | ProductStatus>("all");
  const [page, setPage] = React.useState(1);
  const [refreshTick, setRefreshTick] = React.useState(0);

  const [products, setProducts] = React.useState<Product[]>([]);
  const [categories, setCategories] = React.useState<ProductCategory[]>([]);
  const [categoriesError, setCategoriesError] = React.useState<string | null>(null);
  const [summary, setSummary] = React.useState<ProductCatalogSummary>({
    total: 0,
    active: 0,
    lowStock: 0,
    outOfStock: 0,
    archived: 0,
  });

  const [totalItems, setTotalItems] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [exporting, setExporting] = React.useState(false);

  // Dialog states
  const [formDialogOpen, setFormDialogOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const [formServerError, setFormServerError] = React.useState<string | null>(null);

  const [viewingProduct, setViewingProduct] = React.useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = React.useState<Product | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const [importDialogOpen, setImportDialogOpen] = React.useState(false);
  const [importFileName, setImportFileName] = React.useState<string>("");
  const [importResult, setImportResult] = React.useState<CsvImportParseResult | null>(null);
  const [importing, setImporting] = React.useState(false);

  const debouncedSearch = useDebounce(search, 200);
  const pageSize = 6;

  React.useEffect(() => {
    setSearch(urlSearch);
    setPage(1);
  }, [urlSearch]);

  // Load real categories from service (never hardcode categoryId: "default")
  React.useEffect(() => {
    let cancelled = false;
    async function loadCategories() {
      setCategoriesError(null);
      try {
        const res = await productsService.listCategories();
        if (!cancelled) {
          setCategories(res.data);
        }
      } catch (err) {
        if (!cancelled) {
          setCategories([]);
          setCategoriesError(getProductErrorMessage(err, "Unable to load categories."));
        }
      }
    }
    void loadCategories();
    return () => {
      cancelled = true;
    };
  }, [refreshTick]);

  // Load paginated products and full catalog summary counts
  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const [listRes, summaryRes] = await Promise.all([
          productsService.list({
            page,
            pageSize,
            search: debouncedSearch || undefined,
            status: statusFilter,
          }),
          productsService.getSummary(),
        ]);

        if (!cancelled) {
          setProducts(listRes.data.items);
          setTotalItems(listRes.data.meta.totalItems);
          setTotalPages(listRes.data.meta.totalPages);
          setSummary(summaryRes);
        }
      } catch (err) {
        if (!cancelled) {
          setProducts([]);
          setTotalItems(0);
          setTotalPages(1);
          setLoadError(getProductErrorMessage(err, "Failed to load products."));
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

  const activeCategories = React.useMemo(
    () => categories.filter((c) => c.status === "active"),
    [categories]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: EMPTY_FORM_VALUES,
  });

  const openCreateDialog = () => {
    setEditingProduct(null);
    setFormServerError(null);
    reset(EMPTY_FORM_VALUES);
    setFormDialogOpen(true);
  };

  const openEditDialog = (product: Product) => {
    const matchedCategory =
      categories.find((c) => c.id === product.categoryId) ??
      categories.find((c) => c.name.toLowerCase() === product.category.toLowerCase());

    setEditingProduct(product);
    setFormServerError(null);
    reset({
      sku: product.sku,
      barcode: product.barcode ?? "",
      name: product.name,
      categoryId: matchedCategory?.id ?? "",
      unit: product.unit || "pcs",
      hsnCode: product.hsnCode ?? "",
      costPrice: String(product.costPrice),
      sellingPrice: String(product.sellingPrice),
      gstRate: product.gstRate,
      reorderLevel: product.reorderLevel,
    });
    setFormDialogOpen(true);
  };

  const onSubmitProduct = async (values: ProductFormValues) => {
    setFormServerError(null);

    const payload = {
      sku: values.sku.trim(),
      barcode: values.barcode?.trim() || undefined,
      name: values.name.trim(),
      categoryId: values.categoryId,
      unit: values.unit,
      hsnCode: values.hsnCode?.trim() || undefined,
      costPrice: Math.round(Number(values.costPrice) * 100) / 100,
      sellingPrice: Math.round(Number(values.sellingPrice) * 100) / 100,
      gstRate: values.gstRate,
      reorderLevel: Math.floor(values.reorderLevel),
    };

    try {
      if (editingProduct) {
        await productsService.update(editingProduct.id, payload);
        toast({
          title: USE_MOCK_DATA ? "Product updated (mock mode)" : "Product updated",
          description: `${payload.sku} changes have been saved.`,
          variant: "success",
        });
      } else {
        await productsService.create(payload);
        toast({
          title: USE_MOCK_DATA ? "Product created (mock mode)" : "Product created",
          description: `${payload.sku} has been added to the catalog.`,
          variant: "success",
        });
      }
      setFormDialogOpen(false);
      setEditingProduct(null);
      reset(EMPTY_FORM_VALUES);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setFormServerError(
        getProductErrorMessage(
          err,
          editingProduct ? "Failed to update product." : "Failed to create product."
        )
      );
    }
  };

  const handleDeleteProduct = async () => {
    if (!deletingProduct) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await productsService.remove(deletingProduct.id);
      toast({
        title: USE_MOCK_DATA ? "Product deleted (mock mode)" : "Product deleted",
        description: `${deletingProduct.sku} was removed.`,
        variant: "success",
      });
      setDeletingProduct(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setDeleteError(getProductErrorMessage(err, "Failed to delete product."));
    } finally {
      setDeleting(false);
    }
  };

  const handleArchiveProduct = async (product: Product) => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await productsService.update(product.id, { status: "archived" });
      toast({
        title: USE_MOCK_DATA ? "Product archived (mock mode)" : "Product archived",
        description: `${product.sku} is now hidden from active catalog views.`,
        variant: "info",
      });
      setDeletingProduct(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setDeleteError(getProductErrorMessage(err, "Failed to archive product."));
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const fullDataset = await productsService.listAllFiltered({
        search: debouncedSearch || undefined,
        status: statusFilter,
      });

      downloadCsv(
        `stockpulse-products-${new Date().toISOString().slice(0, 10)}.csv`,
        [
          "SKU",
          "Barcode",
          "Name",
          "Category",
          "Unit",
          "Cost Price",
          "Selling Price",
          "GST %",
          "HSN Code",
          "On Hand",
          "Reserved",
          "Available",
          "Reorder Level",
          "Status",
        ],
        fullDataset.map((p) => [
          p.sku,
          p.barcode ?? "",
          p.name,
          p.category,
          p.unit,
          p.costPrice,
          p.sellingPrice,
          p.gstRate,
          p.hsnCode ?? "",
          p.onHand,
          p.reserved,
          p.available,
          p.reorderLevel,
          p.status,
        ])
      );

      toast({
        title: "CSV exported",
        description: `Downloaded ${fullDataset.length} product record${fullDataset.length === 1 ? "" : "s"}.`,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Export failed",
        description: getProductErrorMessage(err, "Could not export products CSV."),
        variant: "error",
      });
    } finally {
      setExporting(false);
    }
  };

  const handleCsvFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);
    const text = await file.text();
    const parsed = parseProductsCsv(text);
    setImportResult(parsed);
  };

  const handleConfirmImport = async () => {
    if (!importResult || importResult.validRows.length === 0) return;

    if (!USE_MOCK_DATA) {
      toast({
        title: "Bulk import endpoint required",
        description:
          "CSV parsed and validated locally. Confirm POST /api/v1/products/import with the backend team before uploading.",
        variant: "info",
      });
      return;
    }

    setImporting(true);
    let createdCount = 0;
    const failedMessages: string[] = [];

    for (const row of importResult.validRows) {
      const cat =
        activeCategories.find(
          (c) =>
            c.id === row.category ||
            c.name.toLowerCase() === row.category.toLowerCase() ||
            c.code.toLowerCase() === row.category.toLowerCase()
        ) ?? activeCategories[0];

      if (!cat) {
        failedMessages.push(`Row ${row.rowNumber}: No active category available.`);
        continue;
      }

      try {
        await productsService.create({
          sku: row.sku,
          barcode: row.barcode,
          name: row.name,
          categoryId: cat.id,
          unit: row.unit,
          costPrice: row.costPrice,
          sellingPrice: row.sellingPrice,
          gstRate: row.gstRate,
          hsnCode: row.hsnCode,
          reorderLevel: row.reorderLevel,
        });
        createdCount += 1;
      } catch (err) {
        failedMessages.push(
          `Row ${row.rowNumber} (${row.sku}): ${getProductErrorMessage(err, "Failed")}`
        );
      }
    }

    setImporting(false);
    setRefreshTick((t) => t + 1);

    if (createdCount > 0) {
      toast({
        title: `Imported ${createdCount} product${createdCount === 1 ? "" : "s"} (mock mode)`,
        description:
          failedMessages.length > 0
            ? `${failedMessages.length} row(s) skipped due to validation/conflict errors.`
            : "Catalog has been refreshed.",
        variant: failedMessages.length > 0 ? "info" : "success",
      });
    }

    if (failedMessages.length > 0) {
      setImportResult({
        validRows: [],
        errors: [
          ...importResult.errors,
          ...failedMessages.map((message, i) => ({ rowNumber: i + 1, message })),
        ],
      });
    } else {
      setImportDialogOpen(false);
      setImportFileName("");
      setImportResult(null);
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
            onClick={() => {
              setImportFileName("");
              setImportResult(null);
              setImportDialogOpen(true);
            }}
          >
            <Upload className="h-4 w-4 text-[#64748B]" />
            Import
          </Button>
          <Button variant="outline" onClick={() => void handleExportCsv()} disabled={exporting}>
            {exporting ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#64748B]" />
            ) : (
              <Download className="h-4 w-4 text-[#64748B]" />
            )}
            Export
          </Button>
          <Button onClick={openCreateDialog}>
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Full-Catalog Summary Cards */}
      <section aria-label="Product summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-white border border-[#E2E8F0] rounded-md p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Total Products</p>
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums mt-1">
              {summary.total}
            </p>
          </div>
          <span className="w-9 h-9 rounded-md bg-[#EEF2FF] text-[#3730A3] inline-flex items-center justify-center">
            <Package className="w-4 h-4" />
          </span>
        </article>
        <article className="bg-white border border-[#E2E8F0] rounded-md p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Active Products</p>
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums mt-1">
              {summary.active}
            </p>
          </div>
          <span className="w-9 h-9 rounded-md bg-[#F0FDF4] text-[#15803D] inline-flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </span>
        </article>
        <article className="bg-white border border-[#E2E8F0] rounded-md p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Low Stock</p>
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums mt-1">
              {summary.lowStock}
            </p>
          </div>
          <span className="w-9 h-9 rounded-md bg-[#FFFBEB] text-[#B45309] inline-flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </span>
        </article>
        <article className="bg-white border border-[#E2E8F0] rounded-md p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Out of Stock</p>
            <p className="text-[24px] font-bold text-[#0F172A] tabular-nums mt-1">
              {summary.outOfStock}
            </p>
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
              aria-label="Product status filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "all" | ProductStatus);
                setPage(1);
              }}
              className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#4F46E5] focus:outline-none focus:ring-1 focus:ring-[#4F46E5]"
            >
              <option value="all">All Active Statuses</option>
              <option value="active">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
              <option value="archived">Archived ({summary.archived})</option>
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
              description="Try clearing your search query or switching the product status filter."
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
                <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Cost</TableHead>
                <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Selling</TableHead>
                <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Available</TableHead>
                <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">GST</TableHead>
                <TableHead className="text-xs font-medium uppercase text-[#475569]">Status</TableHead>
                <TableHead className="text-right text-xs font-medium uppercase text-[#475569]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id} className="hover:bg-[#F8FAFC]">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <ProductThumbnail imageUrl={product.imageUrl} name={product.name} />
                      <span className="font-medium text-[13px] text-[#0F172A]">
                        {product.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {product.sku}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B] tabular-nums">
                    {product.barcode?.trim() ? product.barcode : "—"}
                  </TableCell>
                  <TableCell className="text-[13px] text-[#64748B]">{product.category}</TableCell>
                  <TableCell className="text-right text-[13px] text-[#64748B] tabular-nums">
                    {formatCurrency(product.costPrice)}
                  </TableCell>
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
                    <Badge variant={statusBadgeVariant(product.status)}>
                      {statusLabel(product.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewingProduct(product)}
                        aria-label={`View ${product.name}`}
                        className="rounded p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditDialog(product)}
                        aria-label={`Edit ${product.name}`}
                        className="rounded p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setDeletingProduct(product);
                        }}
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

      {/* Add / Edit Product Dialog */}
      <Dialog
        open={formDialogOpen}
        onOpenChange={(open) => {
          setFormDialogOpen(open);
          setFormServerError(null);
          if (!open) {
            setEditingProduct(null);
            reset(EMPTY_FORM_VALUES);
          }
        }}
      >
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? `Edit Product — ${editingProduct.sku}` : "Add New Product"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? "Updates are validated with Zod and sent through productsService.update()."
                : "Create a catalog SKU. Initial warehouse stock is managed separately through goods receipts or stock adjustments."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitProduct)} className="space-y-4" noValidate>
            {formServerError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#DC2626] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formServerError}</span>
              </div>
            ) : null}

            {categoriesError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#D97706] bg-[#FFFBEB] px-3 py-2 text-xs text-[#B45309]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{categoriesError}</span>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="SKU" htmlFor="sku" required error={errors.sku?.message}>
                <Input
                  id="sku"
                  placeholder="ZBR-DS2208-BK"
                  className="font-mono text-xs"
                  error={errors.sku?.message}
                  {...register("sku")}
                />
              </FormField>
              <FormField label="Barcode (UPC/EAN)" htmlFor="barcode" error={errors.barcode?.message}>
                <Input
                  id="barcode"
                  placeholder="Optional"
                  className="font-mono text-xs"
                  error={errors.barcode?.message}
                  {...register("barcode")}
                />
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
              <FormField
                label="Category"
                htmlFor="categoryId"
                required
                error={errors.categoryId?.message}
              >
                <select
                  id="categoryId"
                  className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#4F46E5] focus:outline-none focus:ring-1 focus:ring-[#4F46E5]"
                  aria-invalid={errors.categoryId ? true : undefined}
                  {...register("categoryId")}
                >
                  <option value="">Select category...</option>
                  {activeCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Unit" htmlFor="unit" required error={errors.unit?.message}>
                <select
                  id="unit"
                  className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#4F46E5] focus:outline-none focus:ring-1 focus:ring-[#4F46E5]"
                  {...register("unit")}
                >
                  {UNIT_OPTIONS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="HSN Code" htmlFor="hsnCode" error={errors.hsnCode?.message}>
                <Input
                  id="hsnCode"
                  placeholder="Optional"
                  className="font-mono text-xs"
                  error={errors.hsnCode?.message}
                  {...register("hsnCode")}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Cost price"
                htmlFor="costPrice"
                required
                error={errors.costPrice?.message}
              >
                <Input
                  id="costPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 950.00"
                  error={errors.costPrice?.message}
                  {...register("costPrice")}
                />
              </FormField>
              <FormField
                label="Selling price"
                htmlFor="sellingPrice"
                required
                error={errors.sellingPrice?.message}
              >
                <Input
                  id="sellingPrice"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="e.g. 1250.00"
                  error={errors.sellingPrice?.message}
                  {...register("sellingPrice")}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="GST %" htmlFor="gstRate" required error={errors.gstRate?.message}>
                <Input
                  id="gstRate"
                  type="number"
                  min="0"
                  max="28"
                  error={errors.gstRate?.message}
                  {...register("gstRate")}
                />
              </FormField>
              <FormField
                label="Reorder level"
                htmlFor="reorderLevel"
                required
                error={errors.reorderLevel?.message}
              >
                <Input
                  id="reorderLevel"
                  type="number"
                  min="0"
                  step="1"
                  error={errors.reorderLevel?.message}
                  {...register("reorderLevel")}
                />
              </FormField>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || activeCategories.length === 0}>
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {editingProduct ? "Save Changes" : "Create Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Product Dialog */}
      <Dialog open={!!viewingProduct} onOpenChange={(open) => !open && setViewingProduct(null)}>
        <DialogContent className="sm:max-w-lg">
          {viewingProduct ? (
            <>
              <DialogHeader>
                <div className="flex items-start gap-3">
                  <ProductThumbnail imageUrl={viewingProduct.imageUrl} name={viewingProduct.name} />
                  <div className="min-w-0">
                    <DialogTitle className="truncate">{viewingProduct.name}</DialogTitle>
                    <DialogDescription className="font-mono text-xs mt-0.5">
                      SKU: {viewingProduct.sku} · Barcode: {viewingProduct.barcode?.trim() || "—"}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-3 text-sm pt-2">
                <div className="rounded-md border border-[#E2E8F0] p-3">
                  <p className="text-xs text-[#64748B]">Status</p>
                  <div className="mt-1">
                    <Badge variant={statusBadgeVariant(viewingProduct.status)}>
                      {statusLabel(viewingProduct.status)}
                    </Badge>
                  </div>
                </div>
                <div className="rounded-md border border-[#E2E8F0] p-3">
                  <p className="text-xs text-[#64748B]">Category</p>
                  <p className="mt-1 font-medium text-[#0F172A]">{viewingProduct.category}</p>
                </div>
                <div className="rounded-md border border-[#E2E8F0] p-3">
                  <p className="text-xs text-[#64748B]">Cost / Selling Price</p>
                  <p className="mt-1 font-medium text-[#0F172A] tabular-nums">
                    {formatCurrency(viewingProduct.costPrice)} /{" "}
                    {formatCurrency(viewingProduct.sellingPrice)}
                  </p>
                </div>
                <div className="rounded-md border border-[#E2E8F0] p-3">
                  <p className="text-xs text-[#64748B]">GST / HSN</p>
                  <p className="mt-1 font-medium text-[#0F172A] tabular-nums">
                    {viewingProduct.gstRate}% · {viewingProduct.hsnCode?.trim() || "—"}
                  </p>
                </div>
                <div className="rounded-md border border-[#E2E8F0] p-3">
                  <p className="text-xs text-[#64748B]">Stock (On Hand / Reserved / Avail.)</p>
                  <p className="mt-1 font-medium text-[#0F172A] tabular-nums">
                    {viewingProduct.onHand} / {viewingProduct.reserved} / {viewingProduct.available}{" "}
                    {viewingProduct.unit}
                  </p>
                </div>
                <div className="rounded-md border border-[#E2E8F0] p-3">
                  <p className="text-xs text-[#64748B]">Reorder Level</p>
                  <p className="mt-1 font-medium text-[#0F172A] tabular-nums">
                    {viewingProduct.reorderLevel} {viewingProduct.unit}
                  </p>
                </div>
                <div className="rounded-md border border-[#E2E8F0] p-3">
                  <p className="text-xs text-[#64748B]">Primary Warehouse</p>
                  <p className="mt-1 font-medium text-[#0F172A]">{viewingProduct.warehouseName || "—"}</p>
                </div>
                <div className="rounded-md border border-[#E2E8F0] p-3">
                  <p className="text-xs text-[#64748B]">Supplier</p>
                  <p className="mt-1 font-medium text-[#0F172A]">{viewingProduct.supplierName || "—"}</p>
                </div>
              </div>

              <p className="text-xs text-[#64748B]">
                Last updated: {formatDateTime(viewingProduct.updatedAt)}
              </p>

              <DialogFooter>
                <Button variant="outline" onClick={() => setViewingProduct(null)}>
                  Close
                </Button>
                <Button
                  onClick={() => {
                    const target = viewingProduct;
                    setViewingProduct(null);
                    openEditDialog(target);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                  Edit Product
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Delete / Archive Confirmation Dialog */}
      <Dialog
        open={!!deletingProduct}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingProduct(null);
            setDeleteError(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          {deletingProduct ? (
            <>
              <DialogHeader>
                <DialogTitle>Delete Product</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete{" "}
                  <span className="font-medium text-[#0F172A]">{deletingProduct.name}</span>{" "}
                  (<code className="font-mono">{deletingProduct.sku}</code>)?
                </DialogDescription>
              </DialogHeader>

              {deleteError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-[#DC2626] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{deleteError}</span>
                </div>
              ) : null}

              {(deletingProduct.onHand > 0 || deletingProduct.reserved > 0) &&
              deletingProduct.status !== "archived" ? (
                <div className="flex items-start gap-2 rounded-md border border-[#D97706] bg-[#FFFBEB] px-3 py-2 text-xs text-[#B45309]">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    This product currently has {deletingProduct.onHand} on-hand and{" "}
                    {deletingProduct.reserved} reserved units. Archiving is recommended over deletion.
                  </span>
                </div>
              ) : null}

              <DialogFooter className="gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setDeletingProduct(null);
                    setDeleteError(null);
                  }}
                  disabled={deleting}
                >
                  Cancel
                </Button>
                {deletingProduct.status !== "archived" ? (
                  <Button
                    variant="secondary"
                    onClick={() => void handleArchiveProduct(deletingProduct)}
                    disabled={deleting}
                  >
                    <Archive className="h-4 w-4" />
                    Archive
                  </Button>
                ) : null}
                <Button
                  variant="destructive"
                  onClick={() => void handleDeleteProduct()}
                  disabled={deleting}
                >
                  {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  Delete
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* CSV Import Dialog */}
      <Dialog
        open={importDialogOpen}
        onOpenChange={(open) => {
          setImportDialogOpen(open);
          if (!open) {
            setImportFileName("");
            setImportResult(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-[#4F46E5]" />
              Import Products from CSV
            </DialogTitle>
            <DialogDescription>
              Required headers: <code className="font-mono text-xs">sku, name, costPrice, sellingPrice</code>.
              Optional: <code className="font-mono text-xs">barcode, category, unit, gstRate, hsnCode, reorderLevel</code>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <label className="flex flex-col items-center justify-center rounded-md border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center cursor-pointer hover:border-[#4F46E5] transition-colors">
              <Upload className="h-6 w-6 text-[#64748B] mb-2" />
              <span className="text-sm font-medium text-[#0F172A]">
                {importFileName || "Click to choose a .csv file"}
              </span>
              <span className="text-xs text-[#64748B] mt-1">
                Parsed and validated locally in your browser before import.
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) => void handleCsvFileChange(e)}
              />
            </label>

            {!USE_MOCK_DATA ? (
              <div className="flex items-start gap-2 rounded-md border border-[#C7D2FE] bg-[#EEF2FF]/70 px-3 py-2 text-xs text-[#3730A3]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Bulk server CSV upload (<code className="font-mono">POST /api/v1/products/import</code>) is not yet confirmed in <code className="font-mono">API_CONTRACT.md</code>. Files are validated client-side only.
                </span>
              </div>
            ) : null}

            {importResult ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs">
                  <Badge variant="success">{importResult.validRows.length} valid row(s)</Badge>
                  {importResult.errors.length > 0 ? (
                    <Badge variant="danger">{importResult.errors.length} error(s)</Badge>
                  ) : null}
                </div>

                {importResult.errors.length > 0 ? (
                  <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C] max-h-36 overflow-y-auto space-y-1">
                    {importResult.errors.map((err, i) => (
                      <p key={i}>
                        <span className="font-semibold">Row {err.rowNumber}:</span> {err.message}
                      </p>
                    ))}
                  </div>
                ) : null}

                {importResult.validRows.length > 0 ? (
                  <div className="rounded-md border border-[#E2E8F0] overflow-x-auto max-h-44 overflow-y-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-[#F1F5F9] text-left">
                        <tr>
                          <th className="px-3 py-2">SKU</th>
                          <th className="px-3 py-2">Name</th>
                          <th className="px-3 py-2 text-right">Cost</th>
                          <th className="px-3 py-2 text-right">Selling</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {importResult.validRows.slice(0, 10).map((row) => (
                          <tr key={`${row.rowNumber}-${row.sku}`}>
                            <td className="px-3 py-1.5 font-mono">{row.sku}</td>
                            <td className="px-3 py-1.5">{row.name}</td>
                            <td className="px-3 py-1.5 text-right tabular-nums">
                              {formatCurrency(row.costPrice)}
                            </td>
                            <td className="px-3 py-1.5 text-right tabular-nums">
                              {formatCurrency(row.sellingPrice)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setImportDialogOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => void handleConfirmImport()}
              disabled={importing || !importResult || importResult.validRows.length === 0}
            >
              {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {USE_MOCK_DATA ? "Import Valid Rows (Mock)" : "Acknowledge Validation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
