import type { Customer, Supplier } from "@/types/operations";

export const MOCK_SUPPLIERS: Supplier[] = [
  {
    id: "sup-1",
    name: "Bharat Packaging Industries",
    contact: "Rajesh Gupta",
    email: "sales@bharatpack.in",
    gstin: "27AABCB1234F1Z5",
    leadTime: "4 days",
    status: "active",
  },
  {
    id: "sup-2",
    name: "TechCore Peripherals",
    contact: "Meera Iyer",
    email: "orders@techcore.co.in",
    gstin: "29AACCT5678K1Z2",
    leadTime: "6 days",
    status: "active",
  },
  {
    id: "sup-3",
    name: "SafeShield Workwear LLP",
    contact: "Amit Desai",
    email: "supply@safeshield.in",
    gstin: "24AADFS9012M1Z8",
    leadTime: "5 days",
    status: "active",
  },
  {
    id: "sup-4",
    name: "Precision Fasteners Co.",
    contact: "Suresh Rao",
    email: "info@precisionfast.in",
    gstin: "27AAEFP3456N1Z1",
    leadTime: "7 days",
    status: "review",
  },
];

export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: "cus-1",
    name: "Deccan Retail Networks",
    city: "Bengaluru",
    gstin: "29AAACD1122E1Z4",
    creditLimit: 500000,
    status: "active",
  },
  {
    id: "cus-2",
    name: "Zenith Mart Pvt. Ltd.",
    city: "Mumbai",
    gstin: "27AAACZ3344G1Z9",
    creditLimit: 750000,
    status: "active",
  },
  {
    id: "cus-3",
    name: "Kaveri Distributors",
    city: "Pune",
    gstin: "27AAACK5566H1Z3",
    creditLimit: 300000,
    status: "active",
  },
  {
    id: "cus-4",
    name: "Skyline Logistics India",
    city: "Gurugram",
    gstin: "06AAACS7788J1Z6",
    creditLimit: 900000,
    status: "hold",
  },
];
