"use client";

import { CreditCard } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { formatINR, type FeePaymentResult, type PaymentMode } from "@/lib/fees";

interface FeesPaymentModalProps {
  open: boolean;
  onClose: () => void;
  semester: string;
  amount: number;
  category?: string;
  onPaid: (result: FeePaymentResult) => void;
}

const MODES: PaymentMode[] = ["UPI", "NetBanking", "Card"];

export function FeesPaymentModal({ open, onClose, semester, amount, category, onPaid }: FeesPaymentModalProps) {
  const [mode, setMode] = useState<PaymentMode>("UPI");
  const [payAmount, setPayAmount] = useState(String(amount));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(payAmount);
    if (!value || value <= 0) { setError("Enter a valid amount."); return; }
    if (value > amount) { setError(`Amount cannot exceed pending ${formatINR(amount)}.`); return; }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/student/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ semester, amount: value, mode, category }),
      });
      const data = (await res.json().catch(() => null)) as (FeePaymentResult & { error?: string }) | null;
      if (!res.ok || !data) {
        setError(data?.error ?? "Payment could not be completed. Please try again.");
        return;
      }
      onPaid({ ...data, receiptNo: data.receiptNo || data.records[0]?.receiptNo || data.transactionId });
      onClose();
    } catch {
      setError("Network error while processing payment.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Pay Pending Fee">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <p className="flex items-center gap-2 text-sm text-slate-600">
          <CreditCard className="h-4 w-4 text-stepperBlue" aria-hidden />
          Semester <b className="text-academicNavy">{semester}</b> · Pending
          <b className="text-academicNavy">{formatINR(amount)}</b>
        </p>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">Payment mode</legend>
          <div className="flex gap-2" role="radiogroup" aria-label="Payment mode">
            {MODES.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold ${mode === m ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50"}`}>
                {m}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Amount (₹)</span>
          <input type="number" min={1} max={amount} value={payAmount} onChange={(e) => setPayAmount(e.target.value)}
            className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive" />
        </label>
        {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving || amount <= 0} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Processing…" : `Pay ${formatINR(Number(payAmount) || 0)} via ${mode}`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
