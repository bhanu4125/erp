"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";
import { ACCOUNT_REGEX, ifscValidationError } from "@/lib/bank";

export interface BankInput {
  bankHolder?: string;
  bankName: string;
  bankBranch?: string;
  bankAccount: string;
  bankIfsc: string;
}

interface BankEditModalProps {
  open: boolean;
  onClose: () => void;
  bank: BankInput;
  onSaved: (bank: BankInput) => void;
}

export function BankEditModal({ open, onClose, bank, onSaved }: BankEditModalProps) {
  const { showToast } = useToast();
  const [bankHolder, setBankHolder] = useState(bank.bankHolder ?? "");
  const [bankName, setBankName] = useState(bank.bankName);
  const [bankBranch, setBankBranch] = useState(bank.bankBranch ?? "");
  const [bankAccount, setBankAccount] = useState(bank.bankAccount);
  const [bankIfsc, setBankIfsc] = useState(bank.bankIfsc);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setBankHolder(bank.bankHolder ?? "");
    setBankName(bank.bankName);
    setBankBranch(bank.bankBranch ?? "");
    setBankAccount(bank.bankAccount);
    setBankIfsc(bank.bankIfsc);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const liveIfscError = bankIfsc.trim() === "" ? null : ifscValidationError(bankIfsc);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ACCOUNT_REGEX.test(bankAccount.trim())) { setError("Account number must be 9–18 digits."); return; }
    if (ifscValidationError(bankIfsc)) { setError("Enter a valid IFSC, e.g. SBIN0123456."); return; }
    if (!bankName.trim()) { setError("Bank name is required."); return; }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/student/bank", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bankHolder: bankHolder.trim(), bankName: bankName.trim(), bankBranch: bankBranch.trim(), bankAccount: bankAccount.trim(), bankIfsc: bankIfsc.trim().toUpperCase() }),
      });
      const data = (await res.json().catch(() => null)) as { bank?: BankInput; error?: string } | null;
      if (!res.ok || !data?.bank) { setError(data?.error ?? "Could not save bank details."); return; }
      onSaved(data.bank);
      showToast("Success", "Bank details updated!");
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const field = "w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive";

  return (
    <Modal open={open} onClose={onClose} title="Update Bank Details">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Account holder</span>
          <input value={bankHolder} onChange={(e) => setBankHolder(e.target.value)} placeholder="Full name as on account" className={field} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Bank name</span>
            <input value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="State Bank of India" className={field} /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Branch</span>
            <input value={bankBranch} onChange={(e) => setBankBranch(e.target.value)} placeholder="Branch / city" className={field} /></label>
        </div>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Account number</span>
          <input value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} placeholder="9–18 digit account number" className={field} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">IFSC</span>
          <input value={bankIfsc} onChange={(e) => setBankIfsc(e.target.value.toUpperCase())} placeholder="SBIN0123456" aria-invalid={liveIfscError !== null} aria-describedby="ifsc-live-feedback" className={field} />
          <span id="ifsc-live-feedback" aria-live="polite" className="mt-1 block text-xs">
            {liveIfscError ? <span className="text-red-600">{liveIfscError}</span> : bankIfsc.trim() ? <span className="font-semibold text-green-700">Valid IFSC format</span> : <span className="text-slate-500">4 letters, then 0, then 6 characters.</span>}
          </span></label>
        {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Saving…" : "Save Bank Details"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
