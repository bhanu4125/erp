"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";
import { ACHIEVEMENT_CATEGORIES, type AchievementLike } from "@/lib/growth";

interface AchievementModalProps {
  open: boolean;
  onClose: () => void;
  onAdded: (achievement: AchievementLike) => void;
}

export function AchievementModal({ open, onClose, onAdded }: AchievementModalProps) {
  const { showToast } = useToast();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("Hackathon");
  const [date, setDate] = useState("");
  const [issuer, setIssuer] = useState("");
  const [description, setDescription] = useState("");
  const [certificateUrl, setCertificateUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !date) {
      setError("Title and date are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/student/achievements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), category, date, issuer: issuer.trim(), description: description.trim(), certificateUrl: certificateUrl.trim() }),
      });
      const data = (await res.json().catch(() => null)) as { achievement?: AchievementLike; error?: string } | null;
      if (!res.ok || !data?.achievement) {
        setError(data?.error ?? "Could not add the achievement.");
        return;
      }
      onAdded(data.achievement);
      showToast("Success", "Achievement added!");
      setTitle("");
      setDate("");
      setIssuer("");
      setDescription("");
      setCertificateUrl("");
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const field = "w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive";

  return (
    <Modal open={open} onClose={onClose} title="Add Achievement">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Smart India Hackathon Finalist" className={field} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
              {ACHIEVEMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} /></label>
        </div>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Issuer</span>
          <input value={issuer} onChange={(e) => setIssuer(e.target.value)} placeholder="Issuing organisation" className={field} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Description</span>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={field} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Certificate link (optional)</span>
          <input value={certificateUrl} onChange={(e) => setCertificateUrl(e.target.value)} placeholder="https://…" className={field} /></label>
        {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Adding…" : "Add Achievement"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
