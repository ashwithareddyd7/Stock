export type SalesOrderStatus =
  | "draft"
  | "confirmed"
  | "picking"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface SalesOrder {
  id: string;
  orderNo: string;
  customerName: string;
  customerEmail: string;
  warehouseName: string;
  itemCount: number;
  totalAmount: number;
  paymentStatus: "paid" | "partial" | "pending" | "refunded";
  status: SalesOrderStatus;
  orderDate: string;
}

export interface CreateSalesOrderItemRequest {
  productId: string;
  quantity: number;
}

export interface CreateSalesOrderRequest {
  customerId: string;
  warehouseId: string;
  items: CreateSalesOrderItemRequest[];
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  orderNo: string;
  customerName: string;
  gstin: string;
  taxableAmount: number;
  gstAmount: number;
  totalAmount: number;
  status: "paid" | "issued" | "overdue" | "cancelled";
  issuedDate: string;
  dueDate: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierName: string;
  warehouseName: string;
  itemCount: number;
  totalAmount: number;
  status: "draft" | "sent" | "partial" | "received" | "cancelled";
  expectedDate: string;
}

export interface CreatePurchaseOrderItemRequest {
  productId: string;
  quantity: number;
  unitCost: number;
}

export interface CreatePurchaseOrderRequest {
  supplierId: string;
  warehouseId: string;
  expectedDate: string;
  items: CreatePurchaseOrderItemRequest[];
}

export interface DashboardSalesPoint {
  month: string;
  sales: number;
  purchases: number;
  orders: number;
}

export interface DashboardStockCategoryPoint {
  category: string;
  available: number;
  reserved: number;
}

export interface DashboardSummary {
  totalProducts: number;
  totalStockValue: number;
  availableStock: number;
  reservedStock: number;
  lowStockItems: number;
  totalSales: number;
  pendingPurchaseOrders: number;
  monthlyGrowthPercent: number;
}

export interface DashboardReportData {
  summary: DashboardSummary;
  salesSeries: DashboardSalesPoint[];
  stockByCategory: DashboardStockCategoryPoint[];
}
