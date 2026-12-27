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

  async listLedger(): Promise<ApiResponse<StockLedgerEntry[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_STOCK_LEDGER };
    }
    return apiClient.get<ApiResponse<StockLedgerEntry[]>>("/inventory/ledger");
  },

  async listTransfers(): Promise<ApiResponse<StockTransfer[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_TRANSFERS };
    }
    return apiClient.get<ApiResponse<StockTransfer[]>>("/inventory/transfers");
  },

  async listStockCounts(): Promise<ApiResponse<StockCountSession[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_STOCK_COUNTS };
    }
    return apiClient.get<ApiResponse<StockCountSession[]>>("/inventory/stock-counts");
  },

  async listAdjustments(): Promise<ApiResponse<StockAdjustment[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_ADJUSTMENTS };
    }
    return apiClient.get<ApiResponse<StockAdjustment[]>>("/inventory/adjustments");
  },
};
