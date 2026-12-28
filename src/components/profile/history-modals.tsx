"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";

interface HistoryModalProps {
  open: boolean;
  onClose: () => void;
  kind: "college" | "school";
  onSaved: (info: string, board: string, marks: string) => void;
}

export function HistoryModal({ open, onClose, kind, onSaved }: HistoryModalProps) {
  const { showToast } = useToast();
  const [info, setInfo] = useState("");
  const [board, setBoard] = useState("");
  const [marks, setMarks] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const title = kind === "college" ? "College Information" : "School Information";
  const infoLabel = kind === "college" ? "College / Intermediate / Diploma" : "School (SSC)";
  const boardLabel = kind === "college" ? "Board / University" : "Board of Secondary Education";
  const marksLabel = kind === "college" ? "Marks / CGPA" : "Marks / GPA";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!info.trim() || !board.trim() || !marks.trim()) {
      setError("All fields are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/student/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, info: info.trim(), board: board.trim(), marks: marks.trim() }),
      });
      if (!res.ok) throw new Error("save failed");
      onSaved(info.trim(), board.trim(), marks.trim());
      showToast("Success", `${title} saved successfully!`);
      setInfo(""); setBoard(""); setMarks("");
      onClose();
    } catch {
      setError("Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={`Add ${title}`}>
      <form onSubmit={submit} className="space-y-3" noValidate>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">{infoLabel}</span>
          <input value={info} onChange={(e) => setInfo(e.target.value)} placeholder="Institution name" className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive focus:ring-2 focus:ring-tabActive/30" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">{boardLabel}</span>
          <input value={board} onChange={(e) => setBoard(e.target.value)} placeholder="Board / university" className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive focus:ring-2 focus:ring-tabActive/30" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">{marksLabel}</span>
          <input value={marks} onChange={(e) => setMarks(e.target.value)} placeholder="e.g. 85% or 8.7 CGPA" className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive focus:ring-2 focus:ring-tabActive/30" />
        </label>
        {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
