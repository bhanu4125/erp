"use client";

import { motion } from "framer-motion";
import { CalendarOff, Paperclip, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { useToast } from "@/components/toast/toast-provider";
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

export function leaveCounts(leaves: LeaveInput[]): { total: number; approved: number; pending: number; rejected: number } {
  return {
    total: leaves.length,
    approved: leaves.filter((l) => l.status === "Approved").length,
    pending: leaves.filter((l) => l.status === "Pending").length,
    rejected: leaves.filter((l) => l.status === "Rejected").length,
  };
}

const STATUS_FILTERS = ["All", "Pending", "Approved", "Rejected"] as const;

export function LeaveTab() {
  const { showToast } = useToast();
  const [leaves, setLeaves] = useState<LeaveInput[]>(FALLBACK_LEAVES);
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>("All");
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

  const counts = leaveCounts(leaves);
  const visible = statusFilter === "All" ? leaves : leaves.filter((l) => l.status === statusFilter);

  async function withdraw(leave: LeaveInput) {
    try {
      const res = await fetch(`/api/student/leave?id=${encodeURIComponent(leave.id)}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Could not withdraw", "Only pending requests can be withdrawn.");
        return;
      }
      setLeaves((prev) => prev.filter((l) => l.id !== leave.id));
      showToast("Success", "Leave request withdrawn!");
    } catch {
      showToast("Could not withdraw", "Network error. Please try again.");
    }
  }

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
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Leave summary counters">
          {([["Total", counts.total], ["Approved", counts.approved], ["Pending", counts.pending], ["Rejected", counts.rejected]] as const).map(([label, value]) => (
            <div key={label} className="rounded-xl bg-stepperPanel p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
              <p className="font-serif text-2xl font-black text-academicNavy">{value}</p>
            </div>
          ))}
        </div>
        <div role="group" aria-label="Filter leave by status" className="mt-4 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((s) => (
            <button key={s} type="button" onClick={() => setStatusFilter(s)} aria-pressed={statusFilter === s}
              className={cn("rounded-full border px-3.5 py-1.5 text-xs font-bold", statusFilter === s ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50")}>
              {s}
            </button>
          ))}
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-cardBorder text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3">Type</th><th className="py-2 pr-3">From</th><th className="py-2 pr-3">To</th>
                <th className="py-2 pr-3">Reason</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((leave) => (
                <tr key={leave.id} className="border-b border-slate-100 hover:bg-stepperPanel">
                  <td className="py-2.5 pr-3 font-semibold text-academicNavy"><span className="inline-flex items-center gap-2"><CalendarOff className="h-4 w-4 text-slate-400" aria-hidden />{leave.type}</span></td>
                  <td className="py-2.5 pr-3">{leave.fromDate}</td>
                  <td className="py-2.5 pr-3">{leave.toDate}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{leave.reason}{leave.attachmentName ? <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-500"><Paperclip className="h-3 w-3" aria-hidden />{leave.attachmentName}</span> : null}</td>
                  <td className="py-2.5 pr-3"><span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", leaveStatusClass(leave.status))}>{leave.status}</span></td>
                  <td className="py-2.5 pr-3">
                    {leave.status === "Pending" ? (
                      <button type="button" onClick={() => void withdraw(leave)} aria-label={`Withdraw ${leave.type} leave`} className="inline-flex items-center gap-1 rounded-lg border border-cardBorder px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-50">
                        <Trash2 className="h-3.5 w-3.5" aria-hidden /> Withdraw
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
              {visible.length === 0 ? <tr><td colSpan={6} className="py-6 text-center text-slate-500">No leave requests match this filter.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>
      <LeaveRequestModal open={requestOpen} onClose={() => setRequestOpen(false)} onAdded={(l) => setLeaves((prev) => [l, ...prev])} />
    </motion.div>
  );
}
