import { USE_MOCK_DATA } from "@/lib/constants";
import {
  MOCK_ADJUSTMENTS,
  MOCK_INVENTORY_ITEMS,
  MOCK_STOCK_COUNTS,
  MOCK_STOCK_LEDGER,
  MOCK_TRANSFERS,
  MOCK_WAREHOUSES,
} from "@/mock-data/inventory";
import { apiClient } from "@/services/api-client";
import type { ApiResponse, QueryParams } from "@/types/common";
import type {
  InventoryItem,
  CreateStockAdjustmentRequest,
  CreateStockCountRequest,
  CreateStockTransferRequest,
  StockAdjustment,
  StockCountSession,
  StockLedgerEntry,
  StockTransfer,
  Warehouse,
} from "@/types/inventory";

export const inventoryService = {
  async listStock(params?: QueryParams): Promise<ApiResponse<InventoryItem[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_INVENTORY_ITEMS };
    }
    return apiClient.get<ApiResponse<InventoryItem[]>>("/inventory", {
      params: params as Record<string, string | number | undefined>,
    });
  },

  async listWarehouses(): Promise<ApiResponse<Warehouse[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_WAREHOUSES };
    }
    return apiClient.get<ApiResponse<Warehouse[]>>("/warehouses");
  },

  async createWarehouse(payload: Omit<Warehouse, "id" | "totalSkus" | "utilizationPercent">): Promise<ApiResponse<Warehouse>> {
    return apiClient.post<ApiResponse<Warehouse>>("/warehouses", payload);
  },

  async updateWarehouse(
    id: string,
    payload: Partial<Omit<Warehouse, "id" | "totalSkus" | "utilizationPercent">>
  ): Promise<ApiResponse<Warehouse>> {
    return apiClient.patch<ApiResponse<Warehouse>>(`/warehouses/${id}`, payload);
  },

  async removeWarehouse(id: string): Promise<void> {
    await apiClient.delete<void>(`/warehouses/${id}`);
  },

  async listLedger(params?: QueryParams): Promise<ApiResponse<StockLedgerEntry[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_STOCK_LEDGER };
    }
    return apiClient.get<ApiResponse<StockLedgerEntry[]>>("/inventory/ledger", {
      params: params as Record<string, string | number | undefined>,
    });
  },

  async listTransfers(): Promise<ApiResponse<StockTransfer[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_TRANSFERS };
    }
    return apiClient.get<ApiResponse<StockTransfer[]>>("/inventory/transfers");
  },

  async createTransfer(payload: CreateStockTransferRequest): Promise<ApiResponse<StockTransfer>> {
    return apiClient.post<ApiResponse<StockTransfer>>("/inventory/transfers", payload);
  },

  async dispatchTransfer(id: string): Promise<ApiResponse<StockTransfer>> {
    return apiClient.post<ApiResponse<StockTransfer>>(`/inventory/transfers/${id}/dispatch`);
  },

  async receiveTransfer(id: string): Promise<ApiResponse<StockTransfer>> {
    return apiClient.post<ApiResponse<StockTransfer>>(`/inventory/transfers/${id}/receive`);
  },

  async listStockCounts(): Promise<ApiResponse<StockCountSession[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_STOCK_COUNTS };
    }
    return apiClient.get<ApiResponse<StockCountSession[]>>("/inventory/stock-counts");
  },

  async createStockCount(payload: CreateStockCountRequest): Promise<ApiResponse<StockCountSession>> {
    return apiClient.post<ApiResponse<StockCountSession>>("/inventory/stock-counts", payload);
  },

  async completeStockCount(id: string): Promise<ApiResponse<StockCountSession>> {
    return apiClient.post<ApiResponse<StockCountSession>>(`/inventory/stock-counts/${id}/complete`);
  },

  async listAdjustments(): Promise<ApiResponse<StockAdjustment[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_ADJUSTMENTS };
    }
    return apiClient.get<ApiResponse<StockAdjustment[]>>("/inventory/adjustments");
  },

  async createAdjustment(payload: CreateStockAdjustmentRequest): Promise<ApiResponse<StockAdjustment>> {
    return apiClient.post<ApiResponse<StockAdjustment>>("/inventory/adjustments", payload);
  },

  async approveAdjustment(id: string): Promise<ApiResponse<StockAdjustment>> {
    return apiClient.post<ApiResponse<StockAdjustment>>(`/inventory/adjustments/${id}/approve`);
  },

  async rejectAdjustment(id: string, reason?: string): Promise<ApiResponse<StockAdjustment>> {
    return apiClient.post<ApiResponse<StockAdjustment>>(`/inventory/adjustments/${id}/reject`, { reason });
  },
};
