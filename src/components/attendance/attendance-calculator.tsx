"use client";

import { Calculator } from "lucide-react";
import { useMemo, useState } from "react";
import { classesNeededFor, safeBunksFor, type SubjectAttendance } from "@/lib/attendance";

interface AttendanceCalculatorProps {
  stats: SubjectAttendance[];
}

export function AttendanceCalculator({ stats }: AttendanceCalculatorProps) {
  const [subject, setSubject] = useState(stats[0]?.subject ?? "");
  const [manualPresent, setManualPresent] = useState("");
  const [manualTotal, setManualTotal] = useState("");

  const selected = stats.find((s) => s.subject === subject) ?? stats[0];
  const manualP = Number(manualPresent);
  const manualT = Number(manualTotal);
  const useManual = manualTotal !== "" && !Number.isNaN(manualP) && !Number.isNaN(manualT) && manualT > 0;

  const present = useManual ? manualP : (selected ? selected.present + selected.od : 0);
  const total = useManual ? manualT : (selected?.total ?? 0);
  const bunk = useMemo(() => safeBunksFor(present, total), [present, total]);
  const needed = useMemo(() => classesNeededFor(present, total), [present, total]);
  const pct = total === 0 ? 0 : Math.round((present / total) * 1000) / 10;

  return (
    <section aria-labelledby="calc-heading" className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
      <div className="flex items-center gap-2">
        <Calculator className="h-5 w-5 text-stepperBlue" aria-hidden />
        <h3 id="calc-heading" className="font-serif text-lg font-bold text-headingOrange">
          75% Safe-Bunk &amp; Classes-Needed Calculator
        </h3>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Subject</span>
          <select value={selected?.subject ?? subject} onChange={(e) => { setSubject(e.target.value); setManualPresent(""); setManualTotal(""); }}
            className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive">
            {stats.map((s) => <option key={s.subject} value={s.subject}>{s.subject}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Attended (override)</span>
          <input type="number" min={0} value={manualPresent} onChange={(e) => setManualPresent(e.target.value)} placeholder={String(present)}
            className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Total classes (override)</span>
          <input type="number" min={0} value={manualTotal} onChange={(e) => setManualTotal(e.target.value)} placeholder={String(total)}
            className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive" />
        </label>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-stepperPanel p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Current</p>
          <p className="mt-1 font-serif text-2xl font-black text-academicNavy">{pct}%</p>
        </div>
        <div className="rounded-xl bg-green-50 p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wide text-green-700">You can bunk</p>
          <p className="mt-1 font-serif text-2xl font-black text-editGreen">{bunk} classes</p>
        </div>
        <div className="rounded-xl bg-amber-50 p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-700">Classes needed</p>
          <p className="mt-1 font-serif text-2xl font-black text-amber-700">{needed} classes</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Target 75% attendance. “You can bunk” keeps you at or above 75%; “Classes needed” attends every next class to recover to 75%.
      </p>
    </section>
  );
}
