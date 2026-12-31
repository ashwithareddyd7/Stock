import type { GoodsReceipt, SupplierBill } from "@/types/operations";

export const MOCK_GOODS_RECEIPTS: GoodsReceipt[] = [
  {
    id: "grn-1",
    grnNo: "GRN-2026-0418",
    poNo: "PO-2026-0308",
    supplier: "Bharat Packaging Industries",
    warehouse: "Bengaluru Hub",
    receivedQty: 450,
    date: "2026-12-27",
    status: "posted",
  },
  {
    id: "grn-2",
    grnNo: "GRN-2026-0417",
    poNo: "PO-2026-0311",
    supplier: "TechCore Peripherals",
    warehouse: "Mumbai Central",
    receivedQty: 24,
    date: "2026-12-26",
    status: "partial",
  },
  {
    id: "grn-3",
    grnNo: "GRN-2026-0416",
    poNo: "PO-2026-0309",
    supplier: "Precision Fasteners Co.",
    warehouse: "Pune Depot",
    receivedQty: 120,
    date: "2026-12-24",
    status: "posted",
  },
];

export const MOCK_SUPPLIER_BILLS: SupplierBill[] = [
  {
    id: "bill-1",
    billNo: "BILL-2026-0192",
    supplier: "Bharat Packaging Industries",
    amount: 194000,
    dueDate: "2027-01-15",
    status: "unpaid",
  },
  {
    id: "bill-2",
    billNo: "BILL-2026-0191",
    supplier: "TechCore Peripherals",
    amount: 148500,
    dueDate: "2027-01-05",
    status: "partial",
  },
  {
    id: "bill-3",
    billNo: "BILL-2026-0190",
    supplier: "Precision Fasteners Co.",
    amount: 78400,
    dueDate: "2026-12-20",
    status: "paid",
  },
];
