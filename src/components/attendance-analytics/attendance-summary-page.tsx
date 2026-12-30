"use client";

import { motion } from "framer-motion";
import { Download, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FALLBACK_ATTENDANCE } from "@/components/attendance/attendance-tab";
import { PageShell } from "@/components/layout/page-shell";
import { cn } from "@/lib/utils";
import {
  computeSubjectStats, overallPercentage, semesterBreakdown, shortageSubjects,
  type AttendanceRecordInput,
} from "@/lib/attendance";
import { buildAttendanceCsv, downloadCsv } from "@/lib/csv";

export function AttendanceSummaryPage() {
  const [records, setRecords] = useState<AttendanceRecordInput[]>(FALLBACK_ATTENDANCE);

  useEffect(() => {
    let active = true;
    fetch("/api/student/attendance")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { records?: AttendanceRecordInput[] };
        if (active && data.records && data.records.length > 0) setRecords(data.records);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const stats = useMemo(() => computeSubjectStats(records), [records]);
  const overall = overallPercentage(stats);
  const shortages = useMemo(() => shortageSubjects(stats), [stats]);
  const semesters = useMemo(() => semesterBreakdown(records), [records]);

  function exportCsv() {
    const csv = buildAttendanceCsv(records.map((r) => ({ date: r.date, subject: r.subject, period: r.period, status: r.status, semester: r.semester ?? "4-1" })));
    downloadCsv("attendance-summary.csv", csv);
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell
        title="Attendance Summary"
        description={`Consolidated attendance · Overall ${overall}% across ${records.length} classes`}
        actions={
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
            <Download className="h-4 w-4" aria-hidden /> Export CSV
          </button>
        }
      >
        {shortages.length > 0 ? (
          <div className="mt-5 rounded-xl bg-red-50 p-4" role="alert">
            <h2 className="flex items-center gap-2 font-serif font-bold text-red-800">
              <TriangleAlert className="h-5 w-5" aria-hidden /> Shortage alerts (&lt;75%)
            </h2>
            <ul className="mt-2 space-y-1 text-sm text-red-700">
              {shortages.map((s) => (
                <li key={s.subject}>
                  <b>{s.subject}</b> — {s.percentage}% ({s.present + s.od}/{s.total} classes). Needs {s.classesNeeded} more classes to reach 75%.
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-800" role="status">
            No shortage alerts — every subject is at or above 75%.
          </p>
        )}

        <h2 className="mt-6 font-serif text-base font-bold text-headingOrange">Subject-wise breakdown</h2>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-cardBorder text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3">Subject</th><th className="py-2 pr-3">Present</th><th className="py-2 pr-3">Absent</th>
                <th className="py-2 pr-3">OD</th><th className="py-2 pr-3">Total</th><th className="py-2 pr-3">Percentage</th><th className="py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s) => (
                <tr key={s.subject} className="border-b border-slate-100 hover:bg-stepperPanel">
                  <td className="py-2.5 pr-3 font-semibold text-academicNavy">{s.subject}</td>
                  <td className="py-2.5 pr-3">{s.present}</td>
                  <td className="py-2.5 pr-3">{s.absent}</td>
                  <td className="py-2.5 pr-3">{s.od}</td>
                  <td className="py-2.5 pr-3">{s.total}</td>
                  <td className="py-2.5 pr-3 font-bold">{s.percentage}%</td>
                  <td className="py-2.5 pr-3">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", s.status === "safe" ? "bg-green-100 text-green-800" : s.status === "warning" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800")}>
                      {s.status === "safe" ? "Safe" : s.status === "warning" ? "Warning" : "Shortage"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-6 font-serif text-base font-bold text-headingOrange">Semester-wise breakdown</h2>
        <ul className="mt-2 space-y-2">
          {semesters.map((sem) => (
            <li key={sem.semester} className="flex flex-wrap items-center gap-3 rounded-xl border border-cardBorder px-4 py-3">
              <span className="font-serif font-bold text-academicNavy">Semester {sem.semester}</span>
              <span className="text-sm text-slate-600">{sem.subjects.length} subjects · {sem.totalClasses} classes</span>
              <span className="ml-auto rounded-full bg-stepperPanel px-3 py-1 text-sm font-bold text-stepperBlue">{sem.overallPercentage}% overall</span>
            </li>
          ))}
        </ul>
      </PageShell>
    </motion.div>
  );
}
