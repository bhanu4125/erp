"use client";

import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useEffect, useMemo, useState } from "react";
import { FALLBACK_ATTENDANCE } from "@/components/attendance/attendance-tab";
import { PageShell } from "@/components/layout/page-shell";
import { cn } from "@/lib/utils";
import {
  monthlyMatrix, monthlySubjectStats, overallPercentage,
  type AttendanceRecordInput, type DayAttendanceStatus,
} from "@/lib/attendance";
import { buildMonthGrid, parseMonthParam } from "@/lib/calendar";

const STATUS_CELL_CLASSES: Record<DayAttendanceStatus, string> = {
  PRESENT: "bg-green-500 text-white",
  ABSENT: "bg-red-500 text-white",
  OD: "bg-amber-400 text-white",
  HOLIDAY: "bg-slate-200 text-slate-600",
  NONE: "bg-white text-slate-600 ring-1 ring-cardBorder",
};

const LEGEND: Array<[DayAttendanceStatus, string]> = [
  ["PRESENT", "Present"],
  ["ABSENT", "Absent"],
  ["OD", "On Duty"],
  ["HOLIDAY", "Holiday"],
  ["NONE", "No classes"],
];

export function MonthlyAttendancePage() {
  const [month, setMonth] = useState("2026-08");
  const [records, setRecords] = useState<AttendanceRecordInput[]>(FALLBACK_ATTENDANCE);

  useEffect(() => {
    let active = true;
    fetch(`/api/attendance/monthly?month=${month}`)
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { records?: AttendanceRecordInput[] };
        if (active && data.records && data.records.length > 0) setRecords(data.records);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [month]);

  const parsed = parseMonthParam(month) ?? { year: 2026, monthIndex: 7 };
  const grid = useMemo(() => buildMonthGrid(parsed.year, parsed.monthIndex), [parsed.year, parsed.monthIndex]);
  const matrix = useMemo(() => monthlyMatrix(records, month), [records, month]);
  const statusByDate = useMemo(() => new Map(matrix.map((d) => [d.date, d.status])), [matrix]);
  const subjects = useMemo(() => monthlySubjectStats(records, month), [records, month]);
  const overall = overallPercentage(subjects);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell
        title="Monthly Attendance"
        description={`Day-by-day attendance for ${month} · Overall ${overall}%`}
        actions={
          <label className="text-sm font-semibold text-slate-700">
            <span className="sr-only">Select month</span>
            <input type="month" value={month} onChange={(e) => { if (e.target.value) setMonth(e.target.value); }} aria-label="Select month"
              className="rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive" />
          </label>
        }
      >
        <div className="mt-5 flex flex-wrap gap-2" aria-label="Attendance legend">
          {LEGEND.map(([status, label]) => (
            <span key={status} className="inline-flex items-center gap-1.5 rounded-full bg-stepperPanel px-2.5 py-1 text-xs font-bold text-slate-700">
              <span aria-hidden className={cn("h-3 w-3 rounded", STATUS_CELL_CLASSES[status])} /> {label}
            </span>
          ))}
        </div>

        <div className="mt-4 grid max-w-xl grid-cols-7 gap-1.5" role="grid" aria-label="Attendance calendar heatmap">
          {grid.flat().map((cell) => {
            const status = statusByDate.get(cell.date) ?? "NONE";
            return (
              <div key={cell.date} role="gridcell" aria-label={`${cell.date}: ${status}`} title={`${cell.date}: ${status}`}
                className={cn("flex h-11 items-center justify-center rounded-lg text-sm font-bold", STATUS_CELL_CLASSES[status], !cell.inMonth && "opacity-35")}>
                {cell.day}
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-xl border border-cardBorder p-4">
          <h2 className="font-serif text-base font-bold text-headingOrange">Monthly attendance by subject</h2>
          {subjects.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No classes recorded this month.</p>
          ) : (
            <div className="mt-3 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjects}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="subject" tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={56} />
                  <YAxis domain={[0, 100]} unit="%" />
                  <Tooltip formatter={(value: number) => [`${value}%`, "Attendance"]} />
                  <Bar dataKey="percentage" fill="#00C0EF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </PageShell>
    </motion.div>
  );
}
