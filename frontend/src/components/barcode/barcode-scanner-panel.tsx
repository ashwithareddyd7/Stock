"use client";

import * as React from "react";
import { Camera, CheckCircle2, Keyboard, Package, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MOCK_PRODUCTS } from "@/mock-data/products";
import { formatCurrency } from "@/lib/formatters";
import type { Product } from "@/types/product";

export function BarcodeScannerPanel() {
  const [code, setCode] = React.useState("");
  const [matchedProduct, setMatchedProduct] = React.useState<Product | null>(null);
  const [notFound, setNotFound] = React.useState(false);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const query = code.trim().toLowerCase();
    if (!query) return;

    const match = MOCK_PRODUCTS.find(
      (item) =>
        item.barcode.toLowerCase() === query || item.sku.toLowerCase() === query
    );

    setMatchedProduct(match ?? null);
    setNotFound(!match);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-[#1e3a5f]" />
            Manual / USB Scanner Input
          </CardTitle>
          <CardDescription>
            Enter or scan a barcode/SKU (try <code className="font-mono text-slate-700">8904123401001</code> or <code className="font-mono text-slate-700">EL-THM-401</code>)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleLookup} className="flex gap-2">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Scan barcode or type SKU..."
              aria-label="Barcode or SKU"
              autoComplete="off"
            />
            <Button type="submit">
              <Search className="h-4 w-4" />
              Lookup
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {MOCK_PRODUCTS.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setCode(item.barcode);
                  setMatchedProduct(item);
                  setNotFound(false);
                }}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                {item.sku}
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-xs">
              <Camera className="h-6 w-6 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-900">Camera Scan Ready</p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Mobile camera scanning adapter can be plugged in here for floor picking and instant billing workflows.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-4 w-4 text-[#1e3a5f]" />
            Scanned Item Details
          </CardTitle>
          <CardDescription>
            Live preview using mock catalog data until backend API is connected
          </CardDescription>
        </CardHeader>
        <CardContent>
          {matchedProduct ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {matchedProduct.name}
                    </p>
                    <p className="text-xs text-slate-600">
                      SKU: {matchedProduct.sku} · Barcode: {matchedProduct.barcode}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    matchedProduct.status === "active"
                      ? "success"
                      : matchedProduct.status === "low_stock"
                        ? "warning"
                        : "danger"
                  }
                >
                  {matchedProduct.status.replace("_", " ")}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">Available Stock</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {matchedProduct.available} {matchedProduct.unit}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">Selling Price</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {formatCurrency(matchedProduct.sellingPrice)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">Warehouse</p>
                  <p className="mt-1 font-medium text-slate-900">
                    {matchedProduct.warehouseName}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">GST / HSN</p>
                  <p className="mt-1 font-medium text-slate-900">
                    {matchedProduct.gstRate}% · {matchedProduct.hsnCode}
                  </p>
                </div>
              </div>
            </div>
          ) : notFound ? (
            <div className="rounded-lg border border-red-200 bg-red-50/70 p-6 text-center">
              <p className="text-sm font-medium text-red-700">No matching item found</p>
              <p className="mt-1 text-xs text-red-600">
                Try one of the sample SKU buttons on the left.
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center">
              <p className="text-sm text-slate-500">
                Scan or enter a barcode to inspect real-time stock levels and pricing.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
