"use client";

import { motion } from "framer-motion";
import { Briefcase, FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { useToast } from "@/components/toast/toast-provider";
import { cn } from "@/lib/utils";
import { FALLBACK_INTERNSHIPS, formatStipend, type InternshipLike } from "@/lib/growth";
import { InternshipModal } from "./internship-modal";

function statusClass(status: string): string {
  if (status === "Completed") return "bg-green-100 text-green-800";
  if (status === "Rejected") return "bg-red-100 text-red-800";
  if (status === "In Progress") return "bg-amber-100 text-amber-800";
  return "bg-stepperPanel text-stepperBlue";
}

export function InternshipsPage() {
  const { showToast } = useToast();
  const [internships, setInternships] = useState<InternshipLike[]>(FALLBACK_INTERNSHIPS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InternshipLike | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/student/internships")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { internships?: InternshipLike[] };
        if (active && data.internships && data.internships.length > 0) setInternships(data.internships);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function remove(internship: InternshipLike) {
    try {
      const res = await fetch(`/api/student/internships?id=${encodeURIComponent(internship.id)}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Could not delete", "The internship could not be removed.");
        return;
      }
      setInternships((prev) => prev.filter((i) => i.id !== internship.id));
      showToast("Success", "Internship deleted!");
    } catch {
      showToast("Could not delete", "Network error. Please try again.");
    }
  }

  function handleSaved(saved: InternshipLike) {
    setInternships((prev) => {
      const exists = prev.some((i) => i.id === saved.id);
      return exists ? prev.map((i) => (i.id === saved.id ? saved : i)) : [saved, ...prev];
    });
    setEditing(null);
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell
        title="Student Internships"
        description="Internship timeline with mode, stipend, offer letters and viva status."
        actions={
          <button type="button" onClick={() => { setEditing(null); setModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
            <Plus className="h-4 w-4" aria-hidden /> Add Internship
          </button>
        }
      >
        <ol className="mt-5">
          {internships.map((internship, index) => (
            <li key={internship.id} className="relative flex gap-3 pb-5 last:pb-0">
              {index < internships.length - 1 ? <span aria-hidden className="absolute left-[15px] top-9 h-full w-px bg-cardBorder" /> : null}
              <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stepperPanel ring-1 ring-cardBorder">
                <Briefcase className="h-4 w-4 text-stepperBlue" aria-hidden />
              </span>
              <article className="min-w-0 flex-1 rounded-xl border border-cardBorder p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif font-bold text-academicNavy">{internship.company}</h2>
                  <span className="text-sm text-slate-600">{internship.role}</span>
                  <span className={cn("ml-auto rounded-full px-2.5 py-0.5 text-xs font-bold", statusClass(internship.status))}>{internship.status}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {internship.mode}{internship.duration ? ` · ${internship.duration}` : ""} · {formatStipend(internship.stipend)} · Viva: {internship.vivaStatus}
                </p>
                {internship.offerLetterName ? (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-stepperPanel px-2.5 py-1 text-xs font-semibold text-slate-700">
                    <FileText className="h-3.5 w-3.5" aria-hidden /> {internship.offerLetterName}
                  </p>
                ) : null}
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => { setEditing(internship); setModalOpen(true); }} aria-label={`Edit ${internship.company} internship`} className="inline-flex items-center gap-1 rounded-lg border border-cardBorder px-2.5 py-1 text-xs font-bold hover:bg-slate-50">
                    <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
                  </button>
                  <button type="button" onClick={() => void remove(internship)} aria-label={`Delete ${internship.company} internship`} className="inline-flex items-center gap-1 rounded-lg border border-cardBorder px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-50">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
                  </button>
                </div>
              </article>
            </li>
          ))}
          {internships.length === 0 ? <p className="text-sm text-slate-500">No internships tracked yet.</p> : null}
        </ol>
      </PageShell>
      <InternshipModal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} internship={editing} onSaved={handleSaved} />
    </motion.div>
  );
}
