"use client";

import * as React from "react";
import { Plus } from "lucide-react";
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

export default function ProductsPage() {
  const { toast } = useToast();
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const debouncedSearch = useDebounce(search, 200);
  const pageSize = 6;

  const filtered = React.useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return MOCK_PRODUCTS;
    return MOCK_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Catalog SKUs, barcodes, pricing, HSN/GST rates, and reorder thresholds."
        breadcrumbs={[{ label: "Setup" }, { label: "Products" }]}
        actions={
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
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
                  Frontend form preview ready to connect to the backend products API.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setDialogOpen(false);
                  toast({
                    title: "Draft saved (mock mode)",
                    description: "Connect POST /products to persist new SKUs.",
                    variant: "info",
                  });
                }}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="SKU" htmlFor="sku" required>
                    <Input id="sku" placeholder="EL-PRD-001" required />
                  </FormField>
                  <FormField label="Barcode" htmlFor="barcode">
                    <Input id="barcode" placeholder="8904123400001" />
                  </FormField>
                </div>
                <FormField label="Product name" htmlFor="productName" required>
                  <Input id="productName" placeholder="Industrial Scanner Stand" required />
                </FormField>
                <div className="grid gap-4 sm:grid-cols-3">
                  <FormField label="Selling price" htmlFor="price" required>
                    <Input id="price" type="number" min="0" placeholder="1250" required />
                  </FormField>
                  <FormField label="GST %" htmlFor="gst" required>
                    <Input id="gst" type="number" min="0" max="28" defaultValue="18" required />
                  </FormField>
                  <FormField label="Reorder level" htmlFor="reorder" required>
                    <Input id="reorder" type="number" min="0" defaultValue="15" required />
                  </FormField>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Save Product</Button>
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
        />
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
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-slate-500">
                  No products match your search query.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((product) => (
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
              ))
            )}
          </TableBody>
        </Table>
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </DataTableContainer>
    </div>
  );
}
