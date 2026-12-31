import type { CreditNote, PaymentRecord } from "@/types/operations";

export interface MockInvoiceRow {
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

export const MOCK_INVOICES: MockInvoiceRow[] = [
  {
    id: "inv-1",
    invoiceNo: "INV-2026-0872",
    customer: "Zenith Mart Pvt. Ltd.",
    gstin: "27AAACZ3344G1Z9",
    taxable: 75000,
    gst: 13500,
    total: 88500,
    dueDate: "2026-12-26",
    status: "paid",
  },
  {
    id: "inv-2",
    invoiceNo: "INV-2026-0873",
    customer: "Deccan Retail Networks",
    gstin: "29AAACD1122E1Z4",
    taxable: 120763,
    gst: 21737,
    total: 142500,
    dueDate: "2027-01-10",
    status: "issued",
  },
  {
    id: "inv-3",
    invoiceNo: "INV-2026-0869",
    customer: "Skyline Logistics India",
    gstin: "06AAACS7788J1Z6",
    taxable: 182881,
    gst: 32919,
    total: 215800,
    dueDate: "2026-12-18",
    status: "overdue",
  },
];

export const MOCK_PAYMENTS: PaymentRecord[] = [
  {
    id: "pay-1",
    receiptNo: "PAY-2026-0512",
    invoiceNo: "INV-2026-0872",
    customer: "Zenith Mart Pvt. Ltd.",
    method: "NEFT",
    amount: 88500,
    date: "2026-12-26",
    status: "settled",
  },
  {
    id: "pay-2",
    receiptNo: "PAY-2026-0511",
    invoiceNo: "INV-2026-0871",
    customer: "Kaveri Distributors",
    method: "UPI",
    amount: 32000,
    date: "2026-12-25",
    status: "settled",
  },
  {
    id: "pay-3",
    receiptNo: "PAY-2026-0510",
    invoiceNo: "INV-2026-0870",
    customer: "Metro Mart Wholesale",
    method: "Bank Transfer",
    amount: 47900,
    date: "2026-12-24",
    status: "pending",
  },
];

export const MOCK_CREDIT_NOTES: CreditNote[] = [
  {
    id: "cn-1",
    noteNo: "CN-2026-0048",
    invoiceNo: "INV-2026-0854",
    customer: "Deccan Retail Networks",
    reason: "Returned damaged units",
    amount: 8400,
    date: "2026-12-22",
    status: "applied",
  },
  {
    id: "cn-2",
    noteNo: "CN-2026-0049",
    invoiceNo: "INV-2026-0861",
    customer: "Kaveri Distributors",
    reason: "Billing discount adjustment",
    amount: 4200,
    date: "2026-12-26",
    status: "open",
  },
];
