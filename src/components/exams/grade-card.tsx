"use client";

import { Download } from "lucide-react";
import { DEMO_STUDENT } from "@/lib/types";
import { deriveMarks, type SemesterSummary } from "@/lib/exams";

interface GradeCardProps {
  summary: SemesterSummary;
}

/** Printable semester grade card with VVIT branding and roll-number header. */
export function GradeCard({ summary }: GradeCardProps) {
  return (
    <section aria-labelledby="grade-card-heading" className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card print:shadow-none">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="grade-card-heading" className="font-serif text-lg font-bold text-headingOrange">Semester Grade Card — {summary.semester}</h2>
          <p className="text-sm text-slate-600">
            {DEMO_STUDENT.name} · {DEMO_STUDENT.rollNumber} · CSE Section D · Batch 2023-27
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover print:hidden">
          <Download className="h-4 w-4" aria-hidden /> Download / Print
        </button>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b-2 border-academicNavy text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-3">Subject</th><th className="py-2 pr-3">Internal</th><th className="py-2 pr-3">External</th>
              <th className="py-2 pr-3">Total</th><th className="py-2 pr-3">Credits</th><th className="py-2 pr-3">Grade</th>
            </tr>
          </thead>
          <tbody>
            {summary.subjects.map((r) => {
              const marks = deriveMarks(r);
              return (
                <tr key={r.subject} className="border-b border-slate-100">
                  <td className="py-2.5 pr-3 font-semibold text-academicNavy">{r.subject}</td>
                  <td className="py-2.5 pr-3">{marks.internal}</td>
                  <td className="py-2.5 pr-3">{marks.external}</td>
                  <td className="py-2.5 pr-3 font-bold">{marks.totalMarks}</td>
                  <td className="py-2.5 pr-3">{r.credits}</td>
                  <td className="py-2.5 pr-3"><span className="rounded-full bg-stepperPanel px-2.5 py-0.5 text-xs font-bold text-stepperBlue">{r.grade}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate-700">
        <b className="text-academicNavy">SGPA: {summary.sgpa.toFixed(2)}</b> · Credits earned: {summary.credits} · Backlogs: {summary.backlog}
      </p>
      <p className="mt-1 text-xs text-slate-500">Vasireddy Venkatadri Institute of Technology, Nambur, Guntur — Autonomous examination grade card (print view).</p>
    </section>
  );
}
