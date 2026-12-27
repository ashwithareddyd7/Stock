export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "StockLedger Pro";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";

export const USE_MOCK_DATA =
  process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const APP_NAV_SECTIONS: NavSection[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
    ],
  },
  {
    title: "Setup",
    items: [
      { label: "Warehouses", href: "/setup/warehouses", icon: "Warehouse" },
      { label: "Categories", href: "/setup/categories", icon: "Tags" },
      { label: "Suppliers", href: "/setup/suppliers", icon: "Truck" },
      { label: "Customers", href: "/setup/customers", icon: "Users" },
      { label: "Products", href: "/setup/products", icon: "Package" },
    ],
  },
  {
    title: "Purchasing",
    items: [
      { label: "Purchase Orders", href: "/purchasing/purchase-orders", icon: "ClipboardList" },
      { label: "Goods Receipts", href: "/purchasing/goods-receipts", icon: "PackageCheck" },
      { label: "Supplier Bills", href: "/purchasing/supplier-bills", icon: "Receipt" },
    ],
  },
  {
    title: "Inventory",
    items: [
      { label: "Stock Overview", href: "/inventory", icon: "Boxes" },
      { label: "Stock Ledger", href: "/inventory/ledger", icon: "BookOpen" },
      { label: "Transfers", href: "/inventory/transfers", icon: "ArrowLeftRight" },
      { label: "Stock Counts", href: "/inventory/stock-counts", icon: "ClipboardCheck" },
      { label: "Adjustments", href: "/inventory/adjustments", icon: "SlidersHorizontal" },
    ],
  },
  {
    title: "Sales",
    items: [
      { label: "Sales Orders", href: "/sales/orders", icon: "ShoppingCart" },
      { label: "Barcode Scanner", href: "/sales/barcode-scanner", icon: "ScanBarcode" },
    ],
  },
  {
    title: "Billing",
    items: [
      { label: "GST Invoices", href: "/billing/invoices", icon: "FileText" },
      { label: "Payments", href: "/billing/payments", icon: "CreditCard" },
      { label: "Credit Notes", href: "/billing/credit-notes", icon: "FileMinus" },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Returns", href: "/returns", icon: "RotateCcw" },
      { label: "Reports", href: "/reports", icon: "BarChart3" },
      { label: "Automation", href: "/automation", icon: "Workflow" },
      { label: "Settings", href: "/settings", icon: "Settings" },
    ],
  },
];

export const MOBILE_BOTTOM_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Inventory", href: "/inventory", icon: "Boxes" },
  { label: "Scan", href: "/sales/barcode-scanner", icon: "ScanBarcode" },
  { label: "Orders", href: "/sales/orders", icon: "ShoppingCart" },
  { label: "Reports", href: "/reports", icon: "BarChart3" },
];

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/admin/dashboard", icon: "LayoutDashboard" },
  { label: "Organizations", href: "/admin/organizations", icon: "Building2" },
  { label: "Plans", href: "/admin/plans", icon: "Layers" },
  { label: "Subscriptions", href: "/admin/subscriptions", icon: "CreditCard" },
  { label: "Support Tickets", href: "/admin/tickets", icon: "LifeBuoy" },
  { label: "Feature Flags", href: "/admin/feature-flags", icon: "Flag" },
  { label: "System Logs", href: "/admin/logs", icon: "ScrollText" },
];

export const SAMPLE_ORGANIZATIONS = [
  { id: "org-1", name: "Meridian Supply Co.", role: "Owner", plan: "Growth" },
  { id: "org-2", name: "Apex Distribution Ltd.", role: "Admin", plan: "Enterprise" },
  { id: "org-3", name: "Northstar Retail Hub", role: "Manager", plan: "Starter" },
] as const;
