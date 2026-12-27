import { USE_MOCK_DATA } from "@/lib/constants";
import { MOCK_CATEGORIES, MOCK_LOW_STOCK_PRODUCTS, MOCK_PRODUCTS } from "@/mock-data/products";
import { apiClient } from "@/services/api-client";
import type { ApiResponse, PaginatedResponse, QueryParams } from "@/types/common";
import type { CreateProductPayload, Product, ProductCategory } from "@/types/product";

export const productsService = {
  async list(params?: QueryParams): Promise<ApiResponse<PaginatedResponse<Product>>> {
    if (USE_MOCK_DATA) {
      const search = params?.search?.toLowerCase().trim() ?? "";
      const status = params?.status ?? "";
      const filtered = MOCK_PRODUCTS.filter((item) => {
        const matchesSearch =
          !search ||
          item.name.toLowerCase().includes(search) ||
          item.sku.toLowerCase().includes(search) ||
          item.barcode.includes(search);
        const matchesStatus = !status || status === "all" || item.status === status;
        return matchesSearch && matchesStatus;
      });

      const page = params?.page ?? 1;
      const pageSize = params?.pageSize ?? 10;

      return {
        success: true,
        data: {
          items: filtered.slice((page - 1) * pageSize, page * pageSize),
          meta: {
            page,
            pageSize,
            totalItems: filtered.length,
            totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
          },
        },
      };
    }

    return apiClient.get<ApiResponse<PaginatedResponse<Product>>>("/products", {
      params: params as Record<string, string | number | undefined>,
    });
  },

  async getById(id: string): Promise<ApiResponse<Product>> {
    if (USE_MOCK_DATA) {
      const match = MOCK_PRODUCTS.find((p) => p.id === id) ?? MOCK_PRODUCTS[0];
      if (!match) throw new Error("Product not found");
      return { success: true, data: match };
    }
    return apiClient.get<ApiResponse<Product>>(`/products/${id}`);
  },

  async lookupByCode(code: string): Promise<ApiResponse<Product | null>> {
    if (USE_MOCK_DATA) {
      const q = code.trim().toLowerCase();
      const match = MOCK_PRODUCTS.find(
        (p) => p.barcode.toLowerCase() === q || p.sku.toLowerCase() === q
      );
      return { success: true, data: match ?? null };
    }
    return apiClient.get<ApiResponse<Product | null>>("/products/lookup", {
      params: { code },
    });
  },

  async listLowStock(): Promise<ApiResponse<Product[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_LOW_STOCK_PRODUCTS };
    }
    return apiClient.get<ApiResponse<Product[]>>("/products/low-stock");
  },

  async create(payload: CreateProductPayload): Promise<ApiResponse<Product>> {
    return apiClient.post<ApiResponse<Product>>("/products", payload);
  },

  async update(
    id: string,
    payload: Partial<CreateProductPayload>
  ): Promise<ApiResponse<Product>> {
    return apiClient.patch<ApiResponse<Product>>(`/products/${id}`, payload);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete<void>(`/products/${id}`);
  },

  async listCategories(): Promise<ApiResponse<ProductCategory[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_CATEGORIES };
    }
    return apiClient.get<ApiResponse<ProductCategory[]>>("/categories");
  },

  async createCategory(payload: Omit<ProductCategory, "id" | "productCount">): Promise<ApiResponse<ProductCategory>> {
    return apiClient.post<ApiResponse<ProductCategory>>("/categories", payload);
  },

  async updateCategory(
    id: string,
    payload: Partial<Omit<ProductCategory, "id" | "productCount">>
  ): Promise<ApiResponse<ProductCategory>> {
    return apiClient.patch<ApiResponse<ProductCategory>>(`/categories/${id}`, payload);
  },

  async removeCategory(id: string): Promise<void> {
    await apiClient.delete<void>(`/categories/${id}`);
  },
};
