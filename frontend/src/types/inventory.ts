export type StockMovementType =
  | "PURCHASE_RECEIPT"
  | "SALES_DISPATCH"
  | "TRANSFER_IN"
  | "TRANSFER_OUT"
  | "ADJUSTMENT_ADD"
  | "ADJUSTMENT_SUBTRACT"
  | "RETURN_IN";

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  city: string;
  state: string;
  manager: string;
  totalSkus: number;
  utilizationPercent: number;
  status: "active" | "maintenance" | "inactive";
}

export interface InventoryItem {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  category: string;
  warehouseId: string;
  warehouseName: string;
  binLocation: string;
  onHand: number;
  reserved: number;
  available: number;
  reorderLevel: number;
  unitCost: number;
  stockValue: number;
  status: "in_stock" | "low_stock" | "out_of_stock";
  lastCountedAt: string;
}

export interface StockLedgerEntry {
  id: string;
  reference: string;
  timestamp: string;
  sku: string;
  productName: string;
  warehouseName: string;
  type: StockMovementType;
  quantityChange: number;
  balanceAfter: number;
  actor: string;
  notes?: string;
}

export interface StockTransfer {
  id: string;
  transferNo: string;
  fromWarehouse: string;
  toWarehouse: string;
  itemsCount: number;
  totalQty: number;
  status: "draft" | "in_transit" | "completed" | "cancelled";
  requestedBy: string;
  scheduledDate: string;
}

export interface StockAdjustment {
  id: string;
  adjustmentNo: string;
  warehouseName: string;
  sku: string;
  productName: string;
  reason: "damaged" | "expired" | "found" | "shrinkage" | "audit_correction";
  quantityChange: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  createdBy: string;
}

export interface StockCountSession {
  id: string;
  countNo: string;
  warehouseName: string;
  scope: "full" | "cycle" | "category";
  skusCounted: number;
  totalSkus: number;
  varianceCount: number;
  status: "scheduled" | "in_progress" | "review" | "completed";
  assignedTo: string;
  scheduledDate: string;
}
