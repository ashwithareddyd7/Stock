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

  async listLowStock(): Promise<ApiResponse<Product[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_LOW_STOCK_PRODUCTS };
    }
    return apiClient.get<ApiResponse<Product[]>>("/products/low-stock");
  },

  async listCategories(): Promise<ApiResponse<ProductCategory[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_CATEGORIES };
    }
    return apiClient.get<ApiResponse<ProductCategory[]>>("/categories");
  },

  async create(payload: CreateProductPayload): Promise<ApiResponse<Product>> {
    return apiClient.post<ApiResponse<Product>>("/products", payload);
  },
};
