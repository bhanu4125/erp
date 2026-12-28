import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { buildFeeBreakdown } from "@/lib/fees";
import { FALLBACK_FEES, FeesTab } from "../fees-tab";
import { FeesPaymentModal } from "../fees-payment-modal";
import { FeesReceipt } from "../fees-receipt";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/tabs/fees" }));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("reimbursement calculations", () => {
  it("deducts full reimbursement and computes net payable", () => {
    const b = buildFeeBreakdown(FALLBACK_FEES, "4-1");
    expect(b.grossTotal).toBe(110000);
    expect(b.reimbursement).toBe(90000);
    expect(b.paid).toBe(0);
    expect(b.netPayable).toBe(20000); // Bus / Hostel is the only non-reimbursed fee
    expect(b.status).toBe("Partial");
  });

  it("falls back to the VVIT template for an unknown semester", () => {
    const b = buildFeeBreakdown([], "9-9");
    expect(b.items.map((i) => i.category)).toContain("JNTUK Exam Fee");
    expect(b.netPayable).toBe(b.grossTotal);
  });
});

describe("FeesTab", () => {
  it("renders the semester ledger with categories and reimbursement", async () => {
    render(<FeesTab />);
    expect(await screen.findByText("Tuition Fee")).toBeInTheDocument();
    expect(screen.getByText("Bus / Hostel Fee")).toBeInTheDocument();
    expect(screen.getByText("Full Reimbursement")).toBeInTheDocument();
    expect(screen.getByText("Net Payable")).toBeInTheDocument();
  });
});

describe("FeesPaymentModal", () => {
  it("validates amount against pending fees", async () => {
    render(
      <ToastProvider>
        <FeesPaymentModal open onClose={vi.fn()} semester="4-1" amount={20000} onPaid={vi.fn()} />
      </ToastProvider>
    );
    const input = screen.getByLabelText(/Amount/i);
    await userEvent.clear(input);
    await userEvent.type(input, "999999");
    await userEvent.click(screen.getByRole("button", { name: /Pay ₹/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/cannot exceed/i);
  });

  it("submits a payment and reports the transaction", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ transactionId: "VVITTXN20260828001", mode: "UPI", semester: "4-1", amount: 5000, applied: 5000, receiptNo: "VVIT-4-1-001", records: [{ category: "Bus / Hostel Fee", paid: 5000, status: "Partial", receiptNo: "VVIT-4-1-001" }] }),
    })));
    const onPaid = vi.fn();
    render(
      <ToastProvider>
        <FeesPaymentModal open onClose={vi.fn()} semester="4-1" amount={20000} onPaid={onPaid} />
      </ToastProvider>
    );
    await userEvent.click(screen.getByRole("button", { name: /Pay ₹20,000 via UPI/i }));
    expect(onPaid).toHaveBeenCalledWith(expect.objectContaining({ transactionId: "VVITTXN20260828001" }));
  });
});

describe("FeesReceipt", () => {
  it("renders VVIT header, roll number, receipt and transaction ids", () => {
    render(
      <FeesReceipt
        payment={{
          transactionId: "VVITTXN20260828001", mode: "UPI", semester: "4-1", amount: 5000, applied: 5000,
          receiptNo: "VVIT-4-1-001", records: [{ category: "Bus / Hostel Fee", paid: 5000, status: "Partial", receiptNo: "VVIT-4-1-001" }],
        }}
      />
    );
    expect(screen.getByText("Fee Receipt")).toBeInTheDocument();
    expect(screen.getByText("#23BQ1A05M7")).toBeInTheDocument();
    expect(screen.getByText("VVIT-4-1-001")).toBeInTheDocument();
    expect(screen.getByText("VVITTXN20260828001")).toBeInTheDocument();
  });
});
