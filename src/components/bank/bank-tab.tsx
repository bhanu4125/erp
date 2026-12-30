"use client";

import { motion } from "framer-motion";
import { Eye, EyeOff, Landmark, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { maskAccount } from "@/lib/bank";
import { BankEditModal, type BankInput } from "./bank-edit-modal";

export { maskAccount } from "@/lib/bank";

export const FALLBACK_BANK: BankInput = {
  bankHolder: "TUMMA BHANU VENKATA PAVAN REDDY",
  bankName: "State Bank of India",
  bankBranch: "VVIT Campus Branch, Guntur",
  bankAccount: "37482910564",
  bankIfsc: "SBIN0123456",
};

export function BankTab() {
  const [bank, setBank] = useState<BankInput>(FALLBACK_BANK);
  const [editOpen, setEditOpen] = useState(false);
  const [showAccount, setShowAccount] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/student/bank")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { bank?: BankInput };
        if (active && data.bank && data.bank.bankName) setBank(data.bank);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const rows: Array<[string, string]> = [
    ["Account Holder", bank.bankHolder || "Not added yet"],
    ["Bank Name", bank.bankName || "Not added yet"],
    ["Branch", bank.bankBranch || "Not added yet"],
    ["IFSC", bank.bankIfsc || "Not added yet"],
    ["Account Number", bank.bankAccount ? (showAccount ? bank.bankAccount : maskAccount(bank.bankAccount)) : "Not added yet"],
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5" data-edit-open={editOpen}>
      <ProfileTabsNav />
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-stepperPanel">
            <Landmark className="h-6 w-6 text-stepperBlue" aria-hidden />
          </span>
          <h2 className="font-serif text-xl font-black text-academicNavy">Bank Info</h2>
          <button type="button" onClick={() => setEditOpen(true)} className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
            <Pencil className="h-4 w-4" aria-hidden /> Edit Bank Details
          </button>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Fee reimbursement is credited to this account. Keep the IFSC and account number current.
        </p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          {rows.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-stepperPanel p-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</dt>
              <dd className="mt-1 break-all font-serif text-base font-bold text-academicNavy">{value}</dd>
              {label === "Account Number" && bank.bankAccount ? (
                <button type="button" onClick={() => setShowAccount((v) => !v)} aria-pressed={showAccount} aria-label={showAccount ? "Hide account number" : "Show account number"}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-cardBorder bg-white px-2.5 py-1 text-xs font-bold hover:bg-slate-50">
                  {showAccount ? <EyeOff className="h-3.5 w-3.5" aria-hidden /> : <Eye className="h-3.5 w-3.5" aria-hidden />}
                  {showAccount ? "Hide" : "Show"}
                </button>
              ) : null}
            </div>
          ))}
        </dl>
      </section>
      <BankEditModal open={editOpen} onClose={() => setEditOpen(false)} bank={bank} onSaved={setBank} />
    </motion.div>
  );
}
