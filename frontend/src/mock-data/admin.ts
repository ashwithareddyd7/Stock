import type {
  AdminFeatureFlag,
  AdminLogEntry,
  AdminOrganization,
  AdminPlan,
  AdminSubscription,
  AdminTicket,
} from "@/types/operations";

export const MOCK_ADMIN_ORGANIZATIONS: AdminOrganization[] = [
  {
    id: "org-1",
    name: "Meridian Supply Co.",
    plan: "Growth",
    seats: 18,
    warehouses: 4,
    status: "active",
  },
  {
    id: "org-2",
    name: "Apex Distribution Ltd.",
    plan: "Enterprise",
    seats: 42,
    warehouses: 9,
    status: "active",
  },
  {
    id: "org-3",
    name: "Northstar Retail Hub",
    plan: "Starter",
    seats: 6,
    warehouses: 2,
    status: "trial",
  },
];

export const MOCK_ADMIN_PLANS: AdminPlan[] = [
  {
    name: "Starter",
    price: "₹1,999/mo",
    desc: "For small single-store teams",
    features: ["Up to 2 warehouses", "1,000 SKUs", "Basic GST invoicing"],
  },
  {
    name: "Growth",
    price: "₹5,999/mo",
    desc: "For scaling distributors",
    features: ["Up to 10 warehouses", "25,000 SKUs", "Barcode scanner & ledger"],
    popular: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    desc: "For multi-region operations",
    features: ["Unlimited warehouses", "Custom API limits", "Dedicated onboarding"],
  },
];

export const MOCK_ADMIN_SUBSCRIPTIONS: AdminSubscription[] = [
  {
    id: "sub-1",
    org: "Meridian Supply Co.",
    plan: "Growth",
    amount: 5999,
    renewsAt: "2027-01-15",
    status: "active",
  },
  {
    id: "sub-2",
    org: "Apex Distribution Ltd.",
    plan: "Enterprise",
    amount: 18999,
    renewsAt: "2027-01-04",
    status: "active",
  },
  {
    id: "sub-3",
    org: "Northstar Retail Hub",
    plan: "Starter",
    amount: 1999,
    renewsAt: "2027-01-02",
    status: "trialing",
  },
];

export const MOCK_ADMIN_TICKETS: AdminTicket[] = [
  {
    id: "tkt-1",
    ticketNo: "TKT-1042",
    org: "Apex Distribution Ltd.",
    subject: "Bulk CSV import mapping question",
    priority: "medium",
    status: "open",
  },
  {
    id: "tkt-2",
    ticketNo: "TKT-1041",
    org: "Meridian Supply Co.",
    subject: "Request additional warehouse seat",
    priority: "high",
    status: "in_progress",
  },
  {
    id: "tkt-3",
    ticketNo: "TKT-1039",
    org: "Northstar Retail Hub",
    subject: "Barcode printer setup guide",
    priority: "low",
    status: "resolved",
  },
];

export const MOCK_ADMIN_FEATURE_FLAGS: AdminFeatureFlag[] = [
  {
    key: "barcode_camera_scan",
    description: "Enable mobile camera barcode scanner adapter",
    rollout: "Beta (25%)",
    enabled: true,
  },
  {
    key: "automated_po_drafts",
    description: "Auto-create draft POs on stockout triggers",
    rollout: "Internal only",
    enabled: false,
  },
  {
    key: "gst_export_v2",
    description: "Enhanced GSTR export format",
    rollout: "100%",
    enabled: true,
  },
];

export const MOCK_ADMIN_LOGS: AdminLogEntry[] = [
  {
    id: "log-1",
    event: "org.plan_updated",
    actor: "platform-admin",
    target: "Meridian Supply Co.",
    severity: "info",
    timestamp: "2026-12-27T04:12:00Z",
  },
  {
    id: "log-2",
    event: "flag.toggled",
    actor: "platform-admin",
    target: "barcode_camera_scan",
    severity: "info",
    timestamp: "2026-12-26T18:45:00Z",
  },
  {
    id: "log-3",
    event: "webhook.retry_queued",
    actor: "system",
    target: "billing-events",
    severity: "warning",
    timestamp: "2026-12-26T11:20:00Z",
  },
];
