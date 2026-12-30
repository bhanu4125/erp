"use client";

import { Bookmark, BookmarkCheck, Copy, Download } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";
import { cn } from "@/lib/utils";
import { noteShareLink, syllabusUnitsFor, triggerNoteDownload, type NoteLike } from "@/lib/notes";
import type { StudyNoteInput } from "./notes-upload-modal";

interface NotePreviewModalProps {
  open: boolean;
  note: StudyNoteInput | null;
  onClose: () => void;
  onToggleBookmark: (note: StudyNoteInput) => void;
}

export function NotePreviewModal({ open, note, onClose, onToggleBookmark }: NotePreviewModalProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  if (!note) return null;

  async function copyLink() {
    const link = noteShareLink(note as NoteLike);
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      showToast("Success", "Note link copied!");
    } catch {
      setCopied(false);
      showToast("Note link", link);
    }
  }

  const meta: Array<[string, string]> = [
    ["Subject", note.subject],
    ["Semester", note.semester],
    ["Faculty", note.faculty],
    ["Source", "Faculty-uploaded"],
    ["Status", note.bookmarked ? "Bookmarked" : "Not bookmarked"],
    ["File", note.fileUrl ? "Hosted resource" : "Generated summary"],
  ];

  return (
    <Modal open={open} onClose={onClose} title="Note Preview">
      <div className="space-y-4">
        <div>
          <h3 className="font-serif text-lg font-bold leading-snug text-academicNavy">{note.title}</h3>
          <p className="mt-1 text-sm text-slate-600">
            {note.subject} · {note.semester} · {note.faculty}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {meta.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-stepperPanel p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-academicNavy">{value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="note-syllabus-heading">
          <h4 id="note-syllabus-heading" className="text-sm font-bold text-headingOrange">Unit syllabus</h4>
          <ul className="mt-2 space-y-1.5">
            {syllabusUnitsFor(note as NoteLike).map((unit) => (
              <li key={unit} className="flex gap-2 text-sm text-slate-700">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-stepperBlue" />
                {unit}
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => onToggleBookmark(note)}
            aria-pressed={note.bookmarked}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50",
              note.bookmarked ? "text-amber-700" : "text-slate-600"
            )}
          >
            {note.bookmarked ? <BookmarkCheck className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}
            {note.bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
          <button
            type="button"
            onClick={() => void copyLink()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50"
          >
            <Copy className="h-4 w-4" aria-hidden /> {copied ? "Link copied" : "Copy link"}
          </button>
          <button
            type="button"
            onClick={() => triggerNoteDownload(note as NoteLike)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover"
          >
            <Download className="h-4 w-4" aria-hidden /> Download
          </button>
        </div>
      </div>
    </Modal>
  );
}
