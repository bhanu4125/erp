"use client";

import { useMemo, useState } from "react";
import { GRADE_OPTIONS, predictCgpa, predictSgpa, UPCOMING_SUBJECTS, type PlannedSubject, type SemesterSummary } from "@/lib/exams";

interface GpaSimulatorProps {
  completed: SemesterSummary[];
  currentCgpa: number;
}

/** Target CGPA / SGPA simulator: tweak expected grades for upcoming subjects. */
export function GpaSimulator({ completed, currentCgpa }: GpaSimulatorProps) {
  const [planned, setPlanned] = useState<PlannedSubject[]>(UPCOMING_SUBJECTS);
  const predictedSgpa = useMemo(() => predictSgpa(planned), [planned]);
  const predictedCgpa = useMemo(
    () => predictCgpa(completed.map((s) => ({ sgpa: s.sgpa, credits: s.credits })), planned),
    [completed, planned]
  );

  function setGrade(index: number, grade: string) {
    setPlanned((prev) => prev.map((p, i) => (i === index ? { ...p, expectedGrade: grade } : p)));
  }

  return (
    <section aria-labelledby="gpa-simulator-heading" className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
      <h2 id="gpa-simulator-heading" className="font-serif text-lg font-bold text-headingOrange">Target CGPA / SGPA Simulator</h2>
      <p className="mt-1 text-sm text-slate-600">Pick expected grades for semester 4-1 subjects to preview your SGPA and overall CGPA.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          {planned.map((subject, index) => (
            <label key={subject.subject} className="flex items-center justify-between gap-3 rounded-xl border border-cardBorder px-3 py-2">
              <span className="text-sm font-semibold text-academicNavy">
                {subject.subject}
                <span className="block text-xs font-normal text-slate-500">{subject.credits} credits</span>
              </span>
              <select value={subject.expectedGrade} onChange={(e) => setGrade(index, e.target.value)} aria-label={`Expected grade for ${subject.subject}`}
                className="rounded-lg border border-cardBorder px-2 py-1.5 text-sm font-bold outline-none focus:border-tabActive">
                {GRADE_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </label>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 self-start">
          <div className="rounded-xl bg-stepperPanel p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Predicted SGPA (4-1)</p>
            <p className="mt-1 font-serif text-3xl font-black text-academicNavy">{predictedSgpa.toFixed(2)}</p>
          </div>
          <div className="rounded-xl bg-stepperPanel p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Predicted CGPA</p>
            <p className="mt-1 font-serif text-3xl font-black text-academicNavy">{predictedCgpa.toFixed(2)}</p>
          </div>
          <div className="rounded-xl bg-stepperPanel p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Current CGPA</p>
            <p className="mt-1 font-serif text-2xl font-black text-academicNavy">{currentCgpa.toFixed(2)}</p>
          </div>
          <div className="rounded-xl bg-stepperPanel p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">CGPA Change</p>
            <p className="mt-1 font-serif text-2xl font-black text-academicNavy">{predictedCgpa >= currentCgpa ? "+" : ""}{(predictedCgpa - currentCgpa).toFixed(2)}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
