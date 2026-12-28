"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { buildFeeBreakdown, formatINR, type FeePaymentResult, type FeeRecordInput } from "@/lib/fees";
import { FeesPaymentModal } from "./fees-payment-modal";
import { FeesReceipt } from "./fees-receipt";
import { cn } from "@/lib/utils";

export const FALLBACK_FEES: FeeRecordInput[] = [
  { semester: "4-1", category: "Tuition Fee", amount: 85000, reimbursement: 85000, paid: 0, status: "Paid" },
  { semester: "4-1", category: "JNTUK Exam Fee", amount: 3500, reimbursement: 3500, paid: 0, status: "Paid" },
  { semester: "4-1", category: "Library Fee", amount: 1500, reimbursement: 1500, paid: 0, status: "Paid" },
  { semester: "4-1", category: "Bus / Hostel Fee", amount: 20000, reimbursement: 0, paid: 0, status: "Pending" },
  { semester: "3-2", category: "Tuition Fee", amount: 85000, reimbursement: 85000, paid: 0, status: "Paid" },
  { semester: "3-2", category: "JNTUK Exam Fee", amount: 3500, reimbursement: 3500, paid: 0, status: "Paid" },
];

function statusClass(status: string): string {
  if (status === "Paid") return "bg-green-100 text-green-800";
  if (status === "Partial") return "bg-amber-100 text-amber-800";
  return "bg-red-100 text-red-800";
}

export function FeesTab() {
  const [records, setRecords] = useState<FeeRecordInput[]>(FALLBACK_FEES);
  const [semester, setSemester] = useState("4-1");
  const [payOpen, setPayOpen] = useState(false);
  const [receipt, setReceipt] = useState<FeePaymentResult | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/student/fees")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { records?: FeeRecordInput[] };
        if (active && data.records && data.records.length > 0) setRecords(data.records);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const semesters = useMemo(() => Array.from(new Set(records.map((r) => r.semester))), [records]);
  const breakdown = useMemo(() => buildFeeBreakdown(records, semester), [records, semester]);
  const semRecords = records.filter((r) => r.semester === semester);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5" data-pay-open={payOpen} data-has-receipt={receipt !== null}>
      <ProfileTabsNav />
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-xl font-black text-academicNavy">Fees Assign</h2>
          <span className={cn("rounded-full px-3 py-0.5 text-xs font-bold", statusClass(breakdown.status))}>{breakdown.status}</span>
          <label className="ml-auto flex items-center gap-2 text-sm">
            <span className="font-medium text-slate-700">Semester</span>
            <select value={semester} onChange={(e) => setSemester(e.target.value)} aria-label="Semester"
              className="rounded-lg border border-cardBorder px-3 py-1.5 text-sm outline-none focus:border-tabActive">
              {semesters.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-cardBorder text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3">Fee Category</th><th className="py-2 pr-3">Amount</th>
                <th className="py-2 pr-3">Reimbursement</th><th className="py-2 pr-3">Paid</th><th className="py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {(semRecords.length > 0 ? semRecords : breakdown.items.map((i) => ({ ...i, reimbursement: 0, paid: 0, status: "Pending" }))).map((r) => (
                <tr key={r.category} className="border-b border-slate-100 hover:bg-stepperPanel">
                  <td className="py-2.5 pr-3 font-semibold text-academicNavy">{r.category}</td>
                  <td className="py-2.5 pr-3">{formatINR(r.amount)}</td>
                  <td className="py-2.5 pr-3 text-editGreen">{formatINR(r.reimbursement)}</td>
                  <td className="py-2.5 pr-3">{formatINR(r.paid)}</td>
                  <td className="py-2.5 pr-3"><span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", statusClass(r.status))}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="mt-5 grid gap-3 rounded-xl bg-stepperPanel p-4 text-sm sm:grid-cols-4">
          <div><dt className="text-slate-500">Gross Fees</dt><dd className="font-serif text-lg font-black text-academicNavy">{formatINR(breakdown.grossTotal)}</dd></div>
          <div><dt className="text-slate-500">Full Reimbursement</dt><dd className="font-serif text-lg font-black text-editGreen">− {formatINR(breakdown.reimbursement)}</dd></div>
          <div><dt className="text-slate-500">Paid</dt><dd className="font-serif text-lg font-black text-academicNavy">{formatINR(breakdown.paid)}</dd></div>
          <div><dt className="text-slate-500">Net Payable</dt><dd className="font-serif text-lg font-black text-headingOrange">{formatINR(breakdown.netPayable)}</dd></div>
        </dl>

        {breakdown.netPayable > 0 ? (
          <button type="button" onClick={() => setPayOpen(true)}
            className="mt-5 rounded-lg bg-editGreen px-5 py-2.5 text-sm font-semibold text-white hover:bg-editGreenHover">
            Pay Pending Fee · {formatINR(breakdown.netPayable)}
          </button>
        ) : (
          <p className="mt-5 rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-green-800">All fees for semester {semester} are settled. 🎉</p>
        )}
      </section>
      {receipt ? <FeesReceipt payment={receipt} /> : null}
      <FeesPaymentModal open={payOpen} onClose={() => setPayOpen(false)} semester={semester} amount={breakdown.netPayable} onPaid={(r) => setReceipt(r)} />
    </motion.div>
  );
}
