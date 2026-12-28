export interface FeeRecordInput {
  id?: string;
  semester: string;
  category: string;
  amount: number;
  reimbursement: number;
  paid: number;
  status: string;
  receiptNo?: string;
}

export interface FeeBreakdown {
  semester: string;
  items: Array<{ category: string; amount: number }>;
  grossTotal: number;
  reimbursement: number;
  paid: number;
  netPayable: number;
  status: string;
}

export const DEFAULT_FEE_TEMPLATE: Array<{ category: string; amount: number }> = [
  { category: "Tuition Fee", amount: 85000 },
  { category: "JNTUK Exam Fee", amount: 3500 },
  { category: "Library Fee", amount: 1500 },
  { category: "Bus / Hostel Fee", amount: 20000 },
];

export function buildFeeBreakdown(records: FeeRecordInput[], semester: string): FeeBreakdown {
  const semRecords = records.filter((r) => r.semester === semester);
  const items =
    semRecords.length > 0
      ? semRecords.map((r) => ({ category: r.category, amount: r.amount }))
      : DEFAULT_FEE_TEMPLATE.map((i) => ({ ...i }));
  const grossTotal = items.reduce((sum, i) => sum + i.amount, 0);
  const reimbursement = semRecords.reduce((sum, r) => sum + r.reimbursement, 0);
  const paid = semRecords.reduce((sum, r) => sum + r.paid, 0);
  const netPayable = Math.max(0, grossTotal - reimbursement - paid);
  const status = netPayable === 0 ? "Paid" : paid > 0 || reimbursement > 0 ? "Partial" : "Pending";
  return { semester, items, grossTotal, reimbursement, paid, netPayable, status };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

let txnCounter = 0;
export function generateTransactionId(date = new Date()): string {
  txnCounter += 1;
  const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  return `VVITTXN${ymd}${String(txnCounter).padStart(4, "0")}`;
}

export type PaymentMode = "UPI" | "NetBanking" | "Card";

export interface FeePaymentResult {
  transactionId: string;
  mode: PaymentMode;
  semester: string;
  amount: number;
  applied: number;
  records: Array<{ category: string; paid: number; status: string; receiptNo: string }>;
  receiptNo: string;
}
