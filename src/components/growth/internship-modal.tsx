"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";
import { INTERNSHIP_MODES, INTERNSHIP_STATUSES, VIVA_STATUSES, type InternshipLike } from "@/lib/growth";

interface InternshipModalProps {
  open: boolean;
  onClose: () => void;
  internship: InternshipLike | null;
  onSaved: (internship: InternshipLike) => void;
}

export function InternshipModal({ open, onClose, internship, onSaved }: InternshipModalProps) {
  const { showToast } = useToast();
  const editing = internship !== null;
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [mode, setMode] = useState<string>("Remote");
  const [duration, setDuration] = useState("");
  const [stipend, setStipend] = useState("");
  const [status, setStatus] = useState<string>("Applied");
  const [vivaStatus, setVivaStatus] = useState<string>("Pending");
  const [offerLetterName, setOfferLetterName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCompany(internship?.company ?? "");
    setRole(internship?.role ?? "");
    setMode(internship?.mode ?? "Remote");
    setDuration(internship?.duration ?? "");
    setStipend(internship ? String(internship.stipend) : "");
    setStatus(internship?.status ?? "Applied");
    setVivaStatus(internship?.vivaStatus ?? "Pending");
    setOfferLetterName(internship?.offerLetterName ?? "");
    setError(null);
  }, [open, internship]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      setError("Company and role are required.");
      return;
    }
    const stipendValue = stipend.trim() === "" ? 0 : Number(stipend);
    if (Number.isNaN(stipendValue) || stipendValue < 0) {
      setError("Stipend must be a non-negative amount.");
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      company: company.trim(), role: role.trim(), mode, duration: duration.trim(),
      stipend: stipendValue, status, vivaStatus, offerLetterName: offerLetterName.trim(),
    };
    try {
      const res = editing
        ? await fetch("/api/student/internships", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: internship.id, ...payload }) })
        : await fetch("/api/student/internships", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = (await res.json().catch(() => null)) as { internship?: InternshipLike; error?: string } | null;
      if (!res.ok || !data?.internship) {
        setError(data?.error ?? "Could not save the internship.");
        return;
      }
      onSaved(data.internship);
      showToast("Success", editing ? "Internship updated!" : "Internship added!");
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const field = "w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive";

  return (
    <Modal open={open} onClose={onClose} title={editing ? "Edit Internship" : "Add Internship"}>
      <form onSubmit={submit} className="space-y-3" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Company</span>
            <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Zoho Corporation" className={field} /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Role</span>
            <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Frontend Intern" className={field} /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Mode</span>
            <select value={mode} onChange={(e) => setMode(e.target.value)} className={field}>
              {INTERNSHIP_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Duration</span>
            <input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Jun 2026 – Aug 2026" className={field} /></label>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Stipend (₹/month)</span>
            <input value={stipend} onChange={(e) => setStipend(e.target.value)} inputMode="numeric" placeholder="15000" className={field} /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={field}>
              {INTERNSHIP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Viva status</span>
            <select value={vivaStatus} onChange={(e) => setVivaStatus(e.target.value)} className={field}>
              {VIVA_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select></label>
        </div>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Offer letter / certificate file name (optional)</span>
          <input value={offerLetterName} onChange={(e) => setOfferLetterName(e.target.value)} placeholder="e.g. offer-letter.pdf" className={field} /></label>
        {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Saving…" : editing ? "Save Changes" : "Add Internship"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
