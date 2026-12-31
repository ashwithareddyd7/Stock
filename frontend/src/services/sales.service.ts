import { USE_MOCK_DATA } from "@/lib/constants";
import { MOCK_PURCHASE_ORDERS, MOCK_RECENT_TRANSACTIONS } from "@/mock-data/dashboard";
import { MOCK_GOODS_RECEIPTS, MOCK_SUPPLIER_BILLS } from "@/mock-data/purchasing";
import { apiClient } from "@/services/api-client";
import type { ApiResponse, QueryParams } from "@/types/common";
import type {
  CreateGoodsReceiptRequest,
  CreateSupplierBillRequest,
  GoodsReceipt,
  SupplierBill,
} from "@/types/operations";
import type {
  CreatePurchaseOrderRequest,
  CreateSalesOrderRequest,
  PurchaseOrder,
  SalesOrder,
} from "@/types/sales";

export const salesService = {
  async listOrders(params?: QueryParams): Promise<ApiResponse<SalesOrder[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_RECENT_TRANSACTIONS };
    }
    return apiClient.get<ApiResponse<SalesOrder[]>>("/sales/orders", {
      params: params as Record<string, string | number | undefined>,
    });
  },

  async createOrder(payload: CreateSalesOrderRequest): Promise<ApiResponse<SalesOrder>> {
    return apiClient.post<ApiResponse<SalesOrder>>("/sales/orders", payload);
  },

  async confirmOrder(id: string): Promise<ApiResponse<SalesOrder>> {
    return apiClient.post<ApiResponse<SalesOrder>>(`/sales/orders/${id}/confirm`);
  },

  async dispatchOrder(id: string): Promise<ApiResponse<SalesOrder>> {
    return apiClient.post<ApiResponse<SalesOrder>>(`/sales/orders/${id}/dispatch`);
  },

  async cancelOrder(id: string, reason?: string): Promise<ApiResponse<SalesOrder>> {
    return apiClient.post<ApiResponse<SalesOrder>>(`/sales/orders/${id}/cancel`, { reason });
  },

  async listPurchaseOrders(params?: QueryParams): Promise<ApiResponse<PurchaseOrder[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_PURCHASE_ORDERS };
    }
    return apiClient.get<ApiResponse<PurchaseOrder[]>>("/purchasing/purchase-orders", {
      params: params as Record<string, string | number | undefined>,
    });
  },

  async createPurchaseOrder(payload: CreatePurchaseOrderRequest): Promise<ApiResponse<PurchaseOrder>> {
    return apiClient.post<ApiResponse<PurchaseOrder>>("/purchasing/purchase-orders", payload);
  },

  async sendPurchaseOrder(id: string): Promise<ApiResponse<PurchaseOrder>> {
    return apiClient.post<ApiResponse<PurchaseOrder>>(`/purchasing/purchase-orders/${id}/send`);
  },

  async listGoodsReceipts(): Promise<ApiResponse<GoodsReceipt[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_GOODS_RECEIPTS };
    }
    return apiClient.get<ApiResponse<GoodsReceipt[]>>("/purchasing/goods-receipts");
  },

  async createGoodsReceipt(payload: CreateGoodsReceiptRequest): Promise<ApiResponse<GoodsReceipt>> {
    return apiClient.post<ApiResponse<GoodsReceipt>>("/purchasing/goods-receipts", payload);
  },

  async listSupplierBills(): Promise<ApiResponse<SupplierBill[]>> {
    if (USE_MOCK_DATA) {
      return { success: true, data: MOCK_SUPPLIER_BILLS };
    }
    return apiClient.get<ApiResponse<SupplierBill[]>>("/purchasing/supplier-bills");
  },

  async createSupplierBill(payload: CreateSupplierBillRequest): Promise<ApiResponse<SupplierBill>> {
    return apiClient.post<ApiResponse<SupplierBill>>("/purchasing/supplier-bills", payload);
  },
};
