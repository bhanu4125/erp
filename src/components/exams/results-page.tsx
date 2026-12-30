"use client";

import { motion } from "framer-motion";
import { Award, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { cn } from "@/lib/utils";
import { computeSemesterSummaries, deriveMarks, FALLBACK_RESULTS } from "@/lib/exams";
import { GpaSimulator } from "./gpa-simulator";
import { GradeCard } from "./grade-card";
import { ResultsCharts } from "./results-charts";

export function ExamResultsPage() {
  const fallbackSummaries = useMemo(() => computeSemesterSummaries(FALLBACK_RESULTS), []);
  const [semesters, setSemesters] = useState(fallbackSummaries);
  const [selected, setSelected] = useState<string>(fallbackSummaries[fallbackSummaries.length - 1]?.semester ?? "3-2");

  useEffect(() => {
    let active = true;
    fetch("/api/exams/results")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { semesters?: typeof fallbackSummaries; results?: typeof FALLBACK_RESULTS };
        if (!active) return;
        if (data.semesters && data.semesters.length > 0) {
          setSemesters(data.semesters);
          setSelected(data.semesters[data.semesters.length - 1]?.semester ?? "3-2");
        } else if (data.results && data.results.length > 0) {
          const summaries = computeSemesterSummaries(data.results);
          setSemesters(summaries);
          setSelected(summaries[summaries.length - 1]?.semester ?? "3-2");
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [fallbackSummaries]);

  const totalCredits = semesters.reduce((sum, s) => sum + s.credits, 0);
  const cgpa = totalCredits === 0 ? 0 : Math.round((semesters.reduce((sum, s) => sum + s.sgpa * s.credits, 0) / totalCredits) * 100) / 100;
  const backlog = semesters.reduce((sum, s) => sum + s.backlog, 0);
  const current = semesters.find((s) => s.semester === selected) ?? semesters[semesters.length - 1];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell title="Exam Results" description="Semester-wise grades, SGPA and cumulative CGPA for Batch 2023-27.">
        <div className="mt-5 grid gap-3 sm:grid-cols-3" aria-label="Overall CGPA summary">
          <div className="rounded-xl bg-stepperPanel p-4">
            <Award className="h-6 w-6 text-stepperBlue" aria-hidden />
            <p className="mt-2 text-xs font-bold uppercase tracking-wide text-slate-500">Overall CGPA</p>
            <p className="font-serif text-2xl font-black text-academicNavy">{cgpa.toFixed(2)}</p>
          </div>
          <div className="rounded-xl bg-stepperPanel p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Total Credits</p>
            <p className="mt-2 font-serif text-2xl font-black text-academicNavy">{totalCredits}</p>
          </div>
          <div className="rounded-xl bg-stepperPanel p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Backlogs</p>
            <p className="mt-2 flex items-center gap-2 font-serif text-2xl font-black text-academicNavy">
              {backlog > 0 ? <TriangleAlert className="h-5 w-5 text-red-600" aria-hidden /> : null} {backlog}
            </p>
          </div>
        </div>

        <div role="tablist" aria-label="Select semester" className="mt-5 flex flex-wrap gap-2">
          {semesters.map((s) => (
            <button key={s.semester} type="button" role="tab" aria-selected={selected === s.semester} onClick={() => setSelected(s.semester)}
              className={cn("rounded-full border px-4 py-2 text-sm font-bold", selected === s.semester ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50")}>
              {s.semester}
            </button>
          ))}
        </div>

        {current ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-cardBorder text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-3">Subject</th><th className="py-2 pr-3">Internal</th><th className="py-2 pr-3">External</th>
                  <th className="py-2 pr-3">Total</th><th className="py-2 pr-3">Credits</th><th className="py-2 pr-3">Grade</th>
                </tr>
              </thead>
              <tbody>
                {current.subjects.map((r) => {
                  const marks = deriveMarks(r);
                  return (
                    <tr key={r.subject} className="border-b border-slate-100 hover:bg-stepperPanel">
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
            <p className="mt-3 text-sm font-semibold text-academicNavy">SGPA ({current.semester}): {current.sgpa.toFixed(2)}</p>
          </div>
        ) : null}
      </PageShell>

      <ResultsCharts semesters={semesters} />
      <GpaSimulator completed={semesters} currentCgpa={cgpa} />
      {current ? <GradeCard summary={current} /> : null}
    </motion.div>
  );
}
