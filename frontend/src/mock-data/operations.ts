import type {
  AutomationRule,
  NotificationItem,
  ReturnRecord,
} from "@/types/operations";

export const MOCK_RETURNS: ReturnRecord[] = [
  {
    id: "ret-1",
    rmaNo: "RET-2026-0019",
    orderNo: "SO-2026-1071",
    customer: "Skyline Logistics India",
    items: "2 × Wireless 2D Barcode Scanner",
    disposition: "Restocked",
    date: "2026-12-25",
    status: "completed",
  },
  {
    id: "ret-2",
    rmaNo: "RET-2026-0020",
    orderNo: "SO-2026-1084",
    customer: "Deccan Retail Networks",
    items: "4 × Corrugated Shipping Box",
    disposition: "Inspection pending",
    date: "2026-12-27",
    status: "in_review",
  },
];

export const MOCK_AUTOMATION_RULES: AutomationRule[] = [
  {
    id: "aut-1",
    name: "Low Stock Email Alert",
    trigger: "Available stock ≤ reorder level",
    action: "Notify warehouse manager",
    status: "enabled",
  },
  {
    id: "aut-2",
    name: "Auto-Draft Purchase Order",
    trigger: "SKU out of stock for 24h",
    action: "Create draft PO for preferred supplier",
    status: "paused",
  },
  {
    id: "aut-3",
    name: "Overdue Invoice Reminder",
    trigger: "Invoice unpaid 3 days past due",
    action: "Queue reminder notification",
    status: "enabled",
  },
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Low stock: USB-C Thermal Label Printer",
    description: "6 units available (reorder level: 15)",
    href: "/setup/products?search=EL-THM-401",
    type: "alert",
    read: false,
  },
  {
    id: "notif-2",
    title: "GRN-2026-0418 posted",
    description: "450 rolls received at Bengaluru Hub",
    href: "/purchasing/goods-receipts",
    type: "info",
    read: false,
  },
];
