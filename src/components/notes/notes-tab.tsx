"use client";

import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck, Download, Eye, FileText, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/skeleton";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { cn } from "@/lib/utils";
import { triggerNoteDownload } from "@/lib/notes";
import { NotesUploadModal, type StudyNoteInput } from "./notes-upload-modal";
import { NotePreviewModal } from "./note-preview-modal";

export const FALLBACK_NOTES: StudyNoteInput[] = [
  { id: "note-1", subject: "Machine Learning", semester: "4-1", title: "Unit 1 — Introduction to ML", faculty: "Dr. K. Sravani", fileUrl: "", bookmarked: true },
  { id: "note-2", subject: "Web Technologies", semester: "4-1", title: "React Hooks Complete Guide", faculty: "Prof. R. Anitha", fileUrl: "", bookmarked: false },
  { id: "note-3", subject: "Compiler Design", semester: "4-1", title: "Lexical Analysis Notes", faculty: "Dr. P. Venkatesh", fileUrl: "", bookmarked: false },
];

export function NotesTab() {
  const [notes, setNotes] = useState<StudyNoteInput[]>(FALLBACK_NOTES);
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [previewNote, setPreviewNote] = useState<StudyNoteInput | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/student/notes")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { notes?: StudyNoteInput[] };
        if (active && data.notes && data.notes.length > 0) setNotes(data.notes);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const subjects = useMemo(() => Array.from(new Set(notes.map((n) => n.subject))), [notes]);
  const semesters = useMemo(() => Array.from(new Set(notes.map((n) => n.semester))), [notes]);
  const filtered = notes.filter(
    (n) =>
      (subjectFilter === "all" || n.subject === subjectFilter) &&
      (semesterFilter === "all" || n.semester === semesterFilter) &&
      (!bookmarkedOnly || n.bookmarked) &&
      (!query || n.title.toLowerCase().includes(query.toLowerCase()) || n.faculty.toLowerCase().includes(query.toLowerCase()))
  );
  const activePreview = previewNote ? notes.find((n) => n.id === previewNote.id) ?? previewNote : null;

  async function toggleBookmark(note: StudyNoteInput) {
    setNotes((prev) => prev.map((n) => (n.id === note.id ? { ...n, bookmarked: !n.bookmarked } : n)));
    try {
      await fetch("/api/student/notes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: note.id, bookmarked: !note.bookmarked }),
      });
    } catch { /* optimistic UI keeps the toggle */ }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5" data-add-open={addOpen}>
      <ProfileTabsNav />
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-xl font-black text-academicNavy">Notes</h2>
          <button type="button" onClick={() => setAddOpen(true)} className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
            <Plus className="h-4 w-4" aria-hidden /> Add Note
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <label className="relative block min-w-[220px] flex-1">
            <span className="sr-only">Search notes</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title or faculty…" aria-label="Search notes"
              className="w-full rounded-lg border border-cardBorder py-2 pl-9 pr-3 text-sm outline-none focus:border-tabActive" />
          </label>
          <button type="button" onClick={() => setBookmarkedOnly((v) => !v)} aria-pressed={bookmarkedOnly}
            className={cn("rounded-full border px-3.5 py-2 text-sm font-semibold", bookmarkedOnly ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50")}>
            Bookmarked only
          </button>
        </div>

        <div className="mt-4 space-y-2">
          <div role="group" aria-label="Filter by subject" className="flex flex-wrap gap-2">
            {["all", ...subjects].map((s) => (
              <button key={s} type="button" onClick={() => setSubjectFilter(s)} aria-pressed={subjectFilter === s}
                className={cn("rounded-full border px-3.5 py-1.5 text-xs font-bold", subjectFilter === s ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50")}>
                {s === "all" ? "All subjects" : s}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Filter by semester" className="flex flex-wrap gap-2">
            {["all", ...semesters].map((s) => (
              <button key={s} type="button" onClick={() => setSemesterFilter(s)} aria-pressed={semesterFilter === s}
                className={cn("rounded-full border px-3.5 py-1.5 text-xs font-bold", semesterFilter === s ? "border-headingOrange bg-headingOrange text-white" : "border-cardBorder hover:bg-slate-50")}>
                {s === "all" ? "All semesters" : s}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((note) => (
            <article key={note.id} className="rounded-xl border border-cardBorder p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stepperPanel">
                  <FileText className="h-5 w-5 text-stepperBlue" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif font-bold leading-snug text-academicNavy">{note.title}</h3>
                  <p className="text-sm text-slate-600">{note.subject} · {note.semester}</p>
                  <p className="text-xs text-slate-500">{note.faculty}</p>
                  <span className="mt-1 inline-block rounded-full bg-stepperPanel px-2 py-0.5 text-[11px] font-bold text-stepperBlue">Faculty-uploaded</span>
                </div>
                <button type="button" onClick={() => void toggleBookmark(note)} aria-label={note.bookmarked ? `Remove bookmark from ${note.title}` : `Bookmark ${note.title}`} aria-pressed={note.bookmarked}
                  className={cn("rounded-lg p-1.5", note.bookmarked ? "bg-amber-100 text-amber-700" : "hover:bg-slate-100 text-slate-400")}>
                  {note.bookmarked ? <BookmarkCheck className="h-5 w-5" aria-hidden /> : <Bookmark className="h-5 w-5" aria-hidden />}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setPreviewNote(note)} aria-label={`Preview ${note.title}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cardBorder px-3 py-1.5 text-xs font-bold hover:bg-slate-50">
                  <Eye className="h-3.5 w-3.5" aria-hidden /> Preview
                </button>
                <button type="button" onClick={() => triggerNoteDownload(note)} aria-label={`Download ${note.title}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-stepperPanel px-3 py-1.5 text-xs font-bold text-stepperBlue hover:bg-slate-100">
                  <Download className="h-3.5 w-3.5" aria-hidden /> Download
                </button>
                {note.fileUrl ? (
                  <a href={note.fileUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-stepperBlue hover:underline">Open resource →</a>
                ) : null}
              </div>
            </article>
          ))}
          {filtered.length === 0 ? <EmptyState title="No notes found" message="No notes match these filters. Try clearing the search or another subject." /> : null}
        </div>
      </section>
      <NotesUploadModal open={addOpen} onClose={() => setAddOpen(false)} onAdded={(n) => setNotes((prev) => [n, ...prev])} />
      <NotePreviewModal open={activePreview !== null} note={activePreview} onClose={() => setPreviewNote(null)} onToggleBookmark={(n) => void toggleBookmark(n)} />
    </motion.div>
  );
}
