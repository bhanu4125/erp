"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";

export interface LeaveInput {
  id: string;
  type: string;
  fromDate: string;
  toDate: string;
  reason: string;
  attachmentName?: string;
  status: string;
}

interface LeaveRequestModalProps {
  open: boolean;
  onClose: () => void;
  onAdded: (leave: LeaveInput) => void;
}

export function LeaveRequestModal({ open, onClose, onAdded }: LeaveRequestModalProps) {
  const { showToast } = useToast();
  const [type, setType] = useState("Medical");
  const [attachmentName, setAttachmentName] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!fromDate || !toDate || !reason.trim()) { setError("All fields are required."); return; }
    if (toDate < fromDate) { setError("End date must be on or after the start date."); return; }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/student/leave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, fromDate, toDate, reason: reason.trim(), attachmentName: attachmentName.trim() || undefined }),
      });
      const data = (await res.json().catch(() => null)) as { leave?: LeaveInput; error?: string } | null;
      if (!res.ok || !data?.leave) { setError(data?.error ?? "Could not submit the leave request."); return; }
      onAdded(data.leave);
      showToast("Success", "Leave request submitted!");
      setReason(""); setFromDate(""); setToDate(""); setAttachmentName("");
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const field = "w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive";

  return (
    <Modal open={open} onClose={onClose} title="Apply for Leave">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Leave type</span>
          <select value={type} onChange={(e) => setType(e.target.value)} className={field}>
            <option>Medical</option><option>Personal</option><option>On-Duty</option><option>Casual Leave</option><option>Sick Leave</option><option>On Duty (OD)</option><option>Exam Leave</option>
          </select></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">From</span>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className={field} /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">To</span>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className={field} /></label>
        </div>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Reason</span>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="Brief reason for leave" className={field} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Attachment name (optional)</span>
          <input value={attachmentName} onChange={(e) => setAttachmentName(e.target.value)} placeholder="e.g. medical-certificate.pdf" className={field} /></label>
        {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Submitting…" : "Submit Request"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
