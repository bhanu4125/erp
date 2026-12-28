"use client";

import { motion } from "framer-motion";
import { CalendarOff, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { cn } from "@/lib/utils";
import { LeaveRequestModal, type LeaveInput } from "./leave-request-modal";

export const FALLBACK_LEAVES: LeaveInput[] = [
  { id: "leave-1", type: "Casual Leave", fromDate: "2026-08-10", toDate: "2026-08-11", reason: "Family function", status: "Pending" },
  { id: "leave-2", type: "Sick Leave", fromDate: "2026-07-20", toDate: "2026-07-21", reason: "Fever", status: "Approved" },
];

export function leaveStatusClass(status: string): string {
  if (status === "Approved") return "bg-green-100 text-green-800";
  if (status === "Rejected") return "bg-red-100 text-red-800";
  return "bg-amber-100 text-amber-800";
}

export function LeaveTab() {
  const [leaves, setLeaves] = useState<LeaveInput[]>(FALLBACK_LEAVES);
  const [requestOpen, setRequestOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/student/leave")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { leaves?: LeaveInput[] };
        if (active && data.leaves && data.leaves.length > 0) setLeaves(data.leaves);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5" data-request-open={requestOpen}>
      <ProfileTabsNav />
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-xl font-black text-academicNavy">Leave Requests</h2>
          <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800">
            {leaves.filter((l) => l.status === "Pending").length} pending
          </span>
          <button type="button" onClick={() => setRequestOpen(true)} className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
            <Plus className="h-4 w-4" aria-hidden /> Apply for Leave
          </button>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-cardBorder text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3">Type</th><th className="py-2 pr-3">From</th><th className="py-2 pr-3">To</th>
                <th className="py-2 pr-3">Reason</th><th className="py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave.id} className="border-b border-slate-100 hover:bg-stepperPanel">
                  <td className="py-2.5 pr-3 font-semibold text-academicNavy"><span className="inline-flex items-center gap-2"><CalendarOff className="h-4 w-4 text-slate-400" aria-hidden />{leave.type}</span></td>
                  <td className="py-2.5 pr-3">{leave.fromDate}</td>
                  <td className="py-2.5 pr-3">{leave.toDate}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{leave.reason}</td>
                  <td className="py-2.5 pr-3"><span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", leaveStatusClass(leave.status))}>{leave.status}</span></td>
                </tr>
              ))}
              {leaves.length === 0 ? <tr><td colSpan={5} className="py-6 text-center text-slate-500">No leave requests yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>
      <LeaveRequestModal open={requestOpen} onClose={() => setRequestOpen(false)} onAdded={(l) => setLeaves((prev) => [l, ...prev])} />
    </motion.div>
  );
}
