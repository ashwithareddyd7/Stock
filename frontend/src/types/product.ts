export type ProductStatus = "active" | "low_stock" | "out_of_stock" | "archived";

export interface Product {
  id: string;
  sku: string;
  barcode?: string | null;
  name: string;
  category: string;
  categoryId?: string;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  gstRate: number;
  hsnCode?: string | null;
  imageUrl?: string | null;
  onHand: number;
  reserved: number;
  available: number;
  reorderLevel: number;
  warehouseName: string;
  supplierName: string;
  supplierId?: string;
  status: ProductStatus;
  updatedAt: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  code: string;
  description: string;
  productCount: number;
  status: "active" | "inactive";
}

export interface CreateProductPayload {
  sku: string;
  barcode?: string;
  name: string;
  categoryId: string;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  gstRate: number;
  hsnCode?: string;
  reorderLevel: number;
  imageUrl?: string;
}

export interface UpdateProductPayload extends Partial<CreateProductPayload> {
  status?: ProductStatus;
}

export interface ProductCatalogSummary {
  total: number;
  active: number;
  lowStock: number;
  outOfStock: number;
  archived: number;
}
