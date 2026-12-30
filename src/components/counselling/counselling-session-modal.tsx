"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";
import { COUNSELLOR_PROFILE } from "@/lib/counselling";

export interface CounsellingSessionInput {
  id: string;
  mentorName: string;
  topic?: string;
  date: string;
  remarks: string;
  status: string;
}

interface CounsellingSessionModalProps {
  open: boolean;
  onClose: () => void;
  onAdded: (session: CounsellingSessionInput) => void;
}

export function CounsellingSessionModal({ open, onClose, onAdded }: CounsellingSessionModalProps) {
  const { showToast } = useToast();
  const [mentorName] = useState(COUNSELLOR_PROFILE.name);
  const [topic, setTopic] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!mentorName.trim() || !date) { setError("Mentor and date are required."); return; }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/student/counselling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "session", mentorName: mentorName.trim(), topic: topic.trim(), date, remarks: notes.trim() }),
      });
      const data = (await res.json().catch(() => null)) as { session?: CounsellingSessionInput; error?: string } | null;
      if (!res.ok || !data?.session) { setError(data?.error ?? "Could not schedule the session."); return; }
      onAdded(data.session);
      showToast("Success", "Counselling session scheduled!");
      setNotes(""); setTopic(""); setDate("");
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const field = "w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive";

  return (
    <Modal open={open} onClose={onClose} title="Request Counselling Session">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <p className="rounded-lg bg-stepperPanel px-3 py-2 text-sm text-slate-700">
          Counsellor: <b className="text-academicNavy">{mentorName}</b> · {COUNSELLOR_PROFILE.department}
        </p>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Preferred date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Topic</span>
          <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. SGPA improvement plan" className={field} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Notes</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="What would you like to discuss?" className={field} /></label>
        {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Scheduling…" : "Request Session"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
