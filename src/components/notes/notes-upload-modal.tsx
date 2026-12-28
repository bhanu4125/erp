"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";

export interface StudyNoteInput {
  id: string;
  subject: string;
  semester: string;
  title: string;
  faculty: string;
  fileUrl: string;
  bookmarked: boolean;
}

interface NotesUploadModalProps {
  open: boolean;
  onClose: () => void;
  onAdded: (note: StudyNoteInput) => void;
}

export function NotesUploadModal({ open, onClose, onAdded }: NotesUploadModalProps) {
  const { showToast } = useToast();
  const [subject, setSubject] = useState("");
  const [semester, setSemester] = useState("4-1");
  const [title, setTitle] = useState("");
  const [faculty, setFaculty] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !title.trim() || !faculty.trim() || !semester.trim()) {
      setError("Subject, title, faculty and semester are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/student/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: subject.trim(), semester: semester.trim(), title: title.trim(), faculty: faculty.trim(), fileUrl: fileUrl.trim() }),
      });
      const data = (await res.json().catch(() => null)) as { note?: StudyNoteInput; error?: string } | null;
      if (!res.ok || !data?.note) { setError(data?.error ?? "Could not add the note."); return; }
      onAdded(data.note);
      showToast("Success", "Study note added!");
      setTitle(""); setFileUrl("");
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const field = "w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive";

  return (
    <Modal open={open} onClose={onClose} title="Add Study Note">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Unit 2 — Regression" className={field} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Subject</span>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Machine Learning" className={field} /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Semester</span>
            <input value={semester} onChange={(e) => setSemester(e.target.value)} className={field} /></label>
        </div>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Faculty</span>
          <input value={faculty} onChange={(e) => setFaculty(e.target.value)} placeholder="Dr. K. Sravani" className={field} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">File / drive link (optional)</span>
          <input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="https://…" className={field} /></label>
        {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Adding…" : "Add Note"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
