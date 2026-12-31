import type { UserRole } from "./auth";

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  gstin: string;
  leadTime: string;
  status: "active" | "review" | "inactive";
}

export interface Customer {
  id: string;
  name: string;
  city: string;
  gstin: string;
  creditLimit: number;
  status: "active" | "hold" | "inactive";
}

export interface GoodsReceipt {
  id: string;
  grnNo: string;
  poNo: string;
  supplier: string;
  warehouse: string;
  receivedQty: number;
  date: string;
  status: "posted" | "partial" | "draft";
}

export interface CreateGoodsReceiptItemRequest {
  productId: string;
  receivedQty: number;
}

export interface CreateGoodsReceiptRequest {
  purchaseOrderId: string;
  date: string;
  items: CreateGoodsReceiptItemRequest[];
}

export interface SupplierBill {
  id: string;
  billNo: string;
  supplier: string;
  amount: number;
  dueDate: string;
  status: "paid" | "partial" | "unpaid";
}

export interface InvoiceRow {
  id: string;
  invoiceNo: string;
  customer: string;
  gstin: string;
  taxable: number;
  gst: number;
  total: number;
  dueDate: string;
  status: "paid" | "issued" | "overdue" | "cancelled";
}

export interface CreateSupplierBillRequest {
  supplierId: string;
  purchaseOrderId?: string;
  billNo: string;
  amount: number;
  dueDate: string;
}

export interface PaymentRecord {
  id: string;
  receiptNo: string;
  invoiceNo: string;
  customer: string;
  method: string;
  amount: number;
  date: string;
  status: "settled" | "pending" | "failed";
}

export interface CreatePaymentRequest {
  invoiceId: string;
  method: string;
  amount: number;
  date: string;
}

export interface CreditNote {
  id: string;
  noteNo: string;
  invoiceNo: string;
  customer: string;
  reason: string;
  amount: number;
  date: string;
  status: "applied" | "open" | "void";
}

export interface CreateCreditNoteRequest {
  invoiceId: string;
  reason: string;
  amount: number;
}

export interface CreateInvoiceRequest {
  salesOrderId: string;
  dueDate: string;
}

export interface ReturnRecord {
  id: string;
  rmaNo: string;
  orderNo: string;
  customer: string;
  items: string;
  disposition: string;
  date: string;
  status: "completed" | "in_review" | "rejected";
}

export interface CreateReturnItemRequest {
  productId: string;
  quantity: number;
}

export interface CreateReturnRequest {
  orderId: string;
  reason: string;
  items: CreateReturnItemRequest[];
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  status: "enabled" | "paused";
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  href: string;
  type: "alert" | "info";
  read?: boolean;
}

export type OrganizationRole = Exclude<UserRole, "platform_admin">;

export type OrganizationInviteStatus =
  | "pending"
  | "accepted"
  | "expired"
  | "revoked";

export interface OrganizationInvite {
  id: string;
  email: string;
  role: OrganizationRole;
  status: OrganizationInviteStatus;
  createdAt: string;
  expiresAt: string;
}

export interface InviteMemberRequest {
  email: string;
  role: OrganizationRole;
}

export interface InviteMemberResponse {
  message: string;
}

export interface AdminOrganization {
  id: string;
  name: string;
  plan: string;
  seats: number;
  warehouses: number;
  status: "active" | "trial" | "suspended";
}

export interface AdminPlan {
  name: string;
  price: string;
  desc: string;
  features: string[];
  popular?: boolean;
}

export interface AdminSubscription {
  id: string;
  org: string;
  plan: string;
  amount: number;
  renewsAt: string;
  status: "active" | "trialing" | "past_due";
}

export interface AdminTicket {
  id: string;
  ticketNo: string;
  org: string;
  subject: string;
  priority: "low" | "medium" | "high";
  status: "open" | "in_progress" | "resolved";
}

export interface AdminFeatureFlag {
  key: string;
  description: string;
  rollout: string;
  enabled: boolean;
}

export interface AdminLogEntry {
  id: string;
  event: string;
  actor: string;
  target: string;
  severity: "info" | "warning" | "error";
  timestamp: string;
}

export interface AdminOverview {
  activeOrganizations: number;
  totalUsers: number;
  mrr: number;
  openTickets: number;
}

export interface OrganizationSettings {
  name: string;
  gstin: string;
  currency: string;
}
