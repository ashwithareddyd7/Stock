import { USE_MOCK_DATA } from "@/lib/constants";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/mock-data/products";
import { ApiClientError, apiClient } from "@/services/api-client";
import type { ApiResponse, PaginatedResponse, QueryParams } from "@/types/common";
import type {
  CreateProductPayload,
  Product,
  ProductCatalogSummary,
  ProductCategory,
  UpdateProductPayload,
} from "@/types/product";

export const MAX_PAGE_SIZE = 100;
export const DEFAULT_PAGE_SIZE = 10;

// In-memory mock stores initialized from fixtures so mock CRUD behaves consistently
// within a session without mutating module-level fixture arrays directly.
let mockProductsStore: Product[] = MOCK_PRODUCTS.map((p) => ({ ...p }));
let mockCategoriesStore: ProductCategory[] = MOCK_CATEGORIES.map((c) => ({ ...c }));

export function resetMockProductStore(): void {
  mockProductsStore = MOCK_PRODUCTS.map((p) => ({ ...p }));
  mockCategoriesStore = MOCK_CATEGORIES.map((c) => ({ ...c }));
}

export function normalizePagination(
  page?: number,
  pageSize?: number
): { page: number; pageSize: number } {
  const safePage =
    typeof page === "number" && Number.isFinite(page) && page >= 1
      ? Math.floor(page)
      : 1;
  const rawSize =
    typeof pageSize === "number" && Number.isFinite(pageSize) && pageSize >= 1
      ? Math.floor(pageSize)
      : DEFAULT_PAGE_SIZE;
  const safePageSize = Math.min(rawSize, MAX_PAGE_SIZE);
  return { page: safePage, pageSize: safePageSize };
}

function normalizeBarcode(value?: string | null): string {
  return (value ?? "").trim().toLowerCase();
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function filterMockProducts(params?: QueryParams): Product[] {
  const search = params?.search?.toLowerCase().trim() ?? "";
  const status = params?.status?.trim() ?? "";

  return mockProductsStore.filter((item) => {
    const matchesSearch =
      !search ||
      item.name.toLowerCase().includes(search) ||
      item.sku.toLowerCase().includes(search) ||
      normalizeBarcode(item.barcode).includes(search);

    const matchesStatus =
      !status || status === "all"
        ? item.status !== "archived"
        : item.status === status;

    return matchesSearch && matchesStatus;
  });
}

function computeSummary(items: Product[]): ProductCatalogSummary {
  return items.reduce<ProductCatalogSummary>(
    (acc, item) => {
      acc.total += 1;
      if (item.status === "active") acc.active += 1;
      else if (item.status === "low_stock") acc.lowStock += 1;
      else if (item.status === "out_of_stock") acc.outOfStock += 1;
      else if (item.status === "archived") acc.archived += 1;
      return acc;
    },
    { total: 0, active: 0, lowStock: 0, outOfStock: 0, archived: 0 }
  );
}

export function getProductErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError) {
    if (error.details) {
      const firstFieldErrors = Object.entries(error.details)
        .map(([field, msgs]) => (msgs?.length ? `${field}: ${msgs[0]}` : ""))
        .filter(Boolean);
      if (firstFieldErrors.length > 0) {
        return `${error.message} (${firstFieldErrors.join("; ")})`;
      }
    }
    if (error.status === 409) {
      return error.message || "Conflict: record already exists or is in use.";
    }
    if (error.status === 404) {
      return error.message || "The requested record could not be found.";
    }
    return error.message || fallback;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export const productsService = {
  async list(params?: QueryParams): Promise<ApiResponse<PaginatedResponse<Product>>> {
    const { page, pageSize } = normalizePagination(params?.page, params?.pageSize);

    if (USE_MOCK_DATA) {
      const filtered = filterMockProducts(params);
      const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      const clampedPage = Math.min(page, totalPages);

      return {
        success: true,
        data: {
          items: filtered.slice((clampedPage - 1) * pageSize, clampedPage * pageSize),
          meta: {
            page: clampedPage,
            pageSize,
            totalItems: filtered.length,
            totalPages,
          },
        },
      };
    }

    return apiClient.get<ApiResponse<PaginatedResponse<Product>>>("/products", {
      params: {
        ...params,
        page,
        pageSize,
      } as Record<string, string | number | undefined>,
    });
  },

  async listAllFiltered(
    params?: Omit<QueryParams, "page" | "pageSize">
  ): Promise<Product[]> {
    if (USE_MOCK_DATA) {
      return filterMockProducts(params);
    }

    const collected: Product[] = [];
    let currentPage = 1;
    const maxPages = 20; // Safety cap (up to 2,000 rows via existing paginated endpoint)

    while (currentPage <= maxPages) {
      const res = await this.list({
        ...params,
        page: currentPage,
        pageSize: MAX_PAGE_SIZE,
      });
      collected.push(...res.data.items);
      if (currentPage >= res.data.meta.totalPages || res.data.items.length === 0) {
        break;
      }
      currentPage += 1;
    }

    return collected;
  },

  async getSummary(): Promise<ProductCatalogSummary> {
    if (USE_MOCK_DATA) {
      return computeSummary(mockProductsStore);
    }
    const allProducts = await this.listAllFiltered({ status: "all" });
    return computeSummary(allProducts);
  },

  async getById(id: string): Promise<ApiResponse<Product>> {
    const cleanId = id?.trim();
    if (!cleanId) {
      throw new ApiClientError({
        status: 400,
        code: "INVALID_ID",
        message: "Product ID is required.",
      });
    }

    if (USE_MOCK_DATA) {
      const match = mockProductsStore.find((p) => p.id === cleanId);
      if (!match) {
        throw new ApiClientError({
          status: 404,
          code: "PRODUCT_NOT_FOUND",
          message: `Product with ID "${cleanId}" was not found.`,
        });
      }
      return { success: true, data: match };
    }

    return apiClient.get<ApiResponse<Product>>(`/products/${encodeURIComponent(cleanId)}`);
  },

  async lookupByCode(code: string): Promise<ApiResponse<Product | null>> {
    const q = (code ?? "").trim().toLowerCase();
    if (!q) {
      return { success: true, data: null };
    }

    if (USE_MOCK_DATA) {
      const match = mockProductsStore.find(
        (p) =>
          p.status !== "archived" &&
          (normalizeBarcode(p.barcode) === q || p.sku.toLowerCase() === q)
      );
      return { success: true, data: match ?? null };
    }

    return apiClient.get<ApiResponse<Product | null>>("/products/lookup", {
      params: { code: q },
    });
  },

  async listLowStock(): Promise<ApiResponse<Product[]>> {
    if (USE_MOCK_DATA) {
      return {
        success: true,
        data: mockProductsStore.filter(
          (p) => p.status === "low_stock" || p.status === "out_of_stock"
        ),
      };
    }
    return apiClient.get<ApiResponse<Product[]>>("/products/low-stock");
  },

  async create(payload: CreateProductPayload): Promise<ApiResponse<Product>> {
    if (USE_MOCK_DATA) {
      const sku = payload.sku.trim();
      const barcode = payload.barcode?.trim() || null;

      if (mockProductsStore.some((p) => p.sku.toLowerCase() === sku.toLowerCase())) {
        throw new ApiClientError({
          status: 409,
          code: "DUPLICATE_SKU",
          message: `SKU "${sku}" already exists.`,
          details: { sku: ["Already exists"] },
        });
      }

      if (
        barcode &&
        mockProductsStore.some((p) => normalizeBarcode(p.barcode) === barcode.toLowerCase())
      ) {
        throw new ApiClientError({
          status: 409,
          code: "DUPLICATE_BARCODE",
          message: `Barcode "${barcode}" already exists.`,
          details: { barcode: ["Already exists"] },
        });
      }

      const category = mockCategoriesStore.find((c) => c.id === payload.categoryId);
      if (!category) {
        throw new ApiClientError({
          status: 400,
          code: "INVALID_CATEGORY",
          message: "Selected category does not exist.",
          details: { categoryId: ["Invalid category"] },
        });
      }
      if (category.status !== "active") {
        throw new ApiClientError({
          status: 400,
          code: "INACTIVE_CATEGORY",
          message: "Cannot assign a product to an inactive category.",
          details: { categoryId: ["Category is inactive"] },
        });
      }

      const created: Product = {
        id: `prd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sku,
        barcode,
        name: payload.name.trim(),
        category: category.name,
        categoryId: category.id,
        unit: payload.unit.trim() || "pcs",
        costPrice: roundMoney(payload.costPrice),
        sellingPrice: roundMoney(payload.sellingPrice),
        gstRate: payload.gstRate,
        hsnCode: payload.hsnCode?.trim() || null,
        imageUrl: payload.imageUrl?.trim() || null,
        onHand: 0,
        reserved: 0,
        available: 0,
        reorderLevel: Math.floor(payload.reorderLevel),
        warehouseName: "—",
        supplierName: "—",
        status: "out_of_stock",
        updatedAt: new Date().toISOString(),
      };

      mockProductsStore = [created, ...mockProductsStore];
      return {
        success: true,
        data: created,
        message: "Product created (mock mode).",
      };
    }

    return apiClient.post<ApiResponse<Product>>("/products", payload);
  },

  async update(
    id: string,
    payload: UpdateProductPayload
  ): Promise<ApiResponse<Product>> {
    const cleanId = id?.trim();
    if (!cleanId) {
      throw new ApiClientError({
        status: 400,
        code: "INVALID_ID",
        message: "Product ID is required.",
      });
    }

    if (USE_MOCK_DATA) {
      const idx = mockProductsStore.findIndex((p) => p.id === cleanId);
      if (idx === -1) {
        throw new ApiClientError({
          status: 404,
          code: "PRODUCT_NOT_FOUND",
          message: `Product with ID "${cleanId}" was not found.`,
        });
      }

      const existing = mockProductsStore[idx];
      if (!existing) {
        throw new ApiClientError({
          status: 404,
          code: "PRODUCT_NOT_FOUND",
          message: `Product with ID "${cleanId}" was not found.`,
        });
      }
      const nextSku = payload.sku !== undefined ? payload.sku.trim() : existing.sku;
      const nextBarcode =
        payload.barcode !== undefined ? payload.barcode.trim() || null : existing.barcode;

      if (
        mockProductsStore.some(
          (p) => p.id !== cleanId && p.sku.toLowerCase() === nextSku.toLowerCase()
        )
      ) {
        throw new ApiClientError({
          status: 409,
          code: "DUPLICATE_SKU",
          message: `SKU "${nextSku}" already exists.`,
          details: { sku: ["Already exists"] },
        });
      }

      if (
        nextBarcode &&
        mockProductsStore.some(
          (p) => p.id !== cleanId && normalizeBarcode(p.barcode) === nextBarcode.toLowerCase()
        )
      ) {
        throw new ApiClientError({
          status: 409,
          code: "DUPLICATE_BARCODE",
          message: `Barcode "${nextBarcode}" already exists.`,
          details: { barcode: ["Already exists"] },
        });
      }

      let nextCategoryName = existing.category;
      let nextCategoryId = existing.categoryId;
      if (payload.categoryId !== undefined) {
        const category = mockCategoriesStore.find((c) => c.id === payload.categoryId);
        if (!category) {
          throw new ApiClientError({
            status: 400,
            code: "INVALID_CATEGORY",
            message: "Selected category does not exist.",
            details: { categoryId: ["Invalid category"] },
          });
        }
        if (category.status !== "active" && payload.categoryId !== existing.categoryId) {
          throw new ApiClientError({
            status: 400,
            code: "INACTIVE_CATEGORY",
            message: "Cannot move product to an inactive category.",
            details: { categoryId: ["Category is inactive"] },
          });
        }
        nextCategoryName = category.name;
        nextCategoryId = category.id;
      }

      const updated: Product = {
        ...existing,
        sku: nextSku,
        barcode: nextBarcode,
        name: payload.name !== undefined ? payload.name.trim() : existing.name,
        category: nextCategoryName,
        categoryId: nextCategoryId,
        unit: payload.unit !== undefined ? payload.unit.trim() : existing.unit,
        costPrice:
          payload.costPrice !== undefined ? roundMoney(payload.costPrice) : existing.costPrice,
        sellingPrice:
          payload.sellingPrice !== undefined
            ? roundMoney(payload.sellingPrice)
            : existing.sellingPrice,
        gstRate: payload.gstRate !== undefined ? payload.gstRate : existing.gstRate,
        hsnCode:
          payload.hsnCode !== undefined ? payload.hsnCode.trim() || null : existing.hsnCode,
        imageUrl:
          payload.imageUrl !== undefined ? payload.imageUrl.trim() || null : existing.imageUrl,
        reorderLevel:
          payload.reorderLevel !== undefined
            ? Math.floor(payload.reorderLevel)
            : existing.reorderLevel,
        status: payload.status !== undefined ? payload.status : existing.status,
        updatedAt: new Date().toISOString(),
      };

      mockProductsStore = mockProductsStore.map((p, i) => (i === idx ? updated : p));
      return {
        success: true,
        data: updated,
        message: "Product updated (mock mode).",
      };
    }

    return apiClient.patch<ApiResponse<Product>>(
      `/products/${encodeURIComponent(cleanId)}`,
      payload
    );
  },

  async remove(id: string): Promise<void> {
    const cleanId = id?.trim();
    if (!cleanId) {
      throw new ApiClientError({
        status: 400,
        code: "INVALID_ID",
        message: "Product ID is required.",
      });
    }

    if (USE_MOCK_DATA) {
      const target = mockProductsStore.find((p) => p.id === cleanId);
      if (!target) {
        throw new ApiClientError({
          status: 404,
          code: "PRODUCT_NOT_FOUND",
          message: `Product with ID "${cleanId}" was not found.`,
        });
      }
      if (target.onHand > 0 || target.reserved > 0) {
        throw new ApiClientError({
          status: 409,
          code: "PRODUCT_HAS_STOCK",
          message:
            "Cannot delete a product with existing on-hand or reserved stock. Archive it instead.",
        });
      }
      mockProductsStore = mockProductsStore.filter((p) => p.id !== cleanId);
      return;
    }

    await apiClient.delete<void>(`/products/${encodeURIComponent(cleanId)}`);
  },

  async listCategories(): Promise<ApiResponse<ProductCategory[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: mockCategoriesStore };
    }
    return apiClient.get<ApiResponse<ProductCategory[]>>("/categories");
  },

  async createCategory(
    payload: Omit<ProductCategory, "id" | "productCount">
  ): Promise<ApiResponse<ProductCategory>> {
    if (USE_MOCK_DATA) {
      const code = payload.code.trim().toUpperCase();
      if (mockCategoriesStore.some((c) => c.code.toLowerCase() === code.toLowerCase())) {
        throw new ApiClientError({
          status: 409,
          code: "DUPLICATE_CATEGORY_CODE",
          message: `Category code "${code}" already exists.`,
        });
      }
      const created: ProductCategory = {
        ...payload,
        id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        code,
        productCount: 0,
      };
      mockCategoriesStore = [...mockCategoriesStore, created];
      return { success: true, data: created };
    }

    return apiClient.post<ApiResponse<ProductCategory>>("/categories", payload);
  },

  async updateCategory(
    id: string,
    payload: Partial<Omit<ProductCategory, "id" | "productCount">>
  ): Promise<ApiResponse<ProductCategory>> {
    const cleanId = id?.trim();
    if (USE_MOCK_DATA) {
      const idx = mockCategoriesStore.findIndex((c) => c.id === cleanId);
      if (idx === -1) {
        throw new ApiClientError({
          status: 404,
          code: "CATEGORY_NOT_FOUND",
          message: `Category with ID "${cleanId}" was not found.`,
        });
      }
      const existingCategory = mockCategoriesStore[idx];
      if (!existingCategory) {
        throw new ApiClientError({
          status: 404,
          code: "CATEGORY_NOT_FOUND",
          message: `Category with ID "${cleanId}" was not found.`,
        });
      }
      const updated: ProductCategory = { ...existingCategory, ...payload };
      mockCategoriesStore = mockCategoriesStore.map((c, i) => (i === idx ? updated : c));
      return { success: true, data: updated };
    }

    return apiClient.patch<ApiResponse<ProductCategory>>(
      `/categories/${encodeURIComponent(cleanId)}`,
      payload
    );
  },

  async removeCategory(id: string): Promise<void> {
    const cleanId = id?.trim();
    if (!cleanId) {
      throw new ApiClientError({
        status: 400,
        code: "INVALID_ID",
        message: "Category ID is required.",
      });
    }

    if (USE_MOCK_DATA) {
      const target = mockCategoriesStore.find((c) => c.id === cleanId);
      if (!target) {
        throw new ApiClientError({
          status: 404,
          code: "CATEGORY_NOT_FOUND",
          message: `Category with ID "${cleanId}" was not found.`,
        });
      }
      const usedInProducts = mockProductsStore.some(
        (p) => p.categoryId === cleanId || p.category.toLowerCase() === target.name.toLowerCase()
      );
      if (target.productCount > 0 || usedInProducts) {
        throw new ApiClientError({
          status: 409,
          code: "CATEGORY_IN_USE",
          message: `Cannot delete category "${target.name}" because it is assigned to existing products.`,
        });
      }
      mockCategoriesStore = mockCategoriesStore.filter((c) => c.id !== cleanId);
      return;
    }

    await apiClient.delete<void>(`/categories/${encodeURIComponent(cleanId)}`);
  },
};
