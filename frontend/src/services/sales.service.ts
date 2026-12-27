import { USE_MOCK_DATA } from "@/lib/constants";
import { MOCK_PURCHASE_ORDERS, MOCK_RECENT_TRANSACTIONS } from "@/mock-data/dashboard";
import { apiClient } from "@/services/api-client";
import type { ApiResponse } from "@/types/common";
import type { PurchaseOrder, SalesOrder } from "@/types/sales";

export const salesService = {
  async listOrders(): Promise<ApiResponse<SalesOrder[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_RECENT_TRANSACTIONS };
    }
    return apiClient.get<ApiResponse<SalesOrder[]>>("/sales/orders");
  },

  async listPurchaseOrders(): Promise<ApiResponse<PurchaseOrder[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_PURCHASE_ORDERS };
    }
    return apiClient.get<ApiResponse<PurchaseOrder[]>>("/purchasing/purchase-orders");
  },
};
