"use client";

import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { computeSubjectStats, overallPercentage, type AttendanceRecordInput, type SubjectAttendance } from "@/lib/attendance";
import { AttendanceCalculator } from "./attendance-calculator";
import { AttendanceCharts } from "./attendance-charts";
import { cn } from "@/lib/utils";

export const FALLBACK_ATTENDANCE: AttendanceRecordInput[] = [
  { subject: "Machine Learning", date: "2026-08-03", period: 1, status: "PRESENT", semester: "4-1" },
  { subject: "Machine Learning", date: "2026-08-04", period: 1, status: "PRESENT", semester: "4-1" },
  { subject: "Machine Learning", date: "2026-08-05", period: 1, status: "PRESENT", semester: "4-1" },
  { subject: "Machine Learning", date: "2026-08-06", period: 1, status: "ABSENT", semester: "4-1" },
  { subject: "Web Technologies", date: "2026-08-03", period: 2, status: "PRESENT", semester: "4-1" },
  { subject: "Web Technologies", date: "2026-08-04", period: 2, status: "PRESENT", semester: "4-1" },
  { subject: "Web Technologies", date: "2026-08-05", period: 2, status: "ABSENT", semester: "4-1" },
  { subject: "Compiler Design", date: "2026-08-05", period: 3, status: "ABSENT", semester: "4-1" },
  { subject: "Compiler Design", date: "2026-08-06", period: 3, status: "PRESENT", semester: "4-1" },
  { subject: "Cloud Computing", date: "2026-08-06", period: 4, status: "OD", semester: "4-1" },
  { subject: "Cloud Computing", date: "2026-08-07", period: 4, status: "PRESENT", semester: "4-1" },
];

export function percentageBadgeClass(status: SubjectAttendance["status"]): string {
  if (status === "safe") return "bg-green-100 text-green-800";
  if (status === "warning") return "bg-amber-100 text-amber-800";
  return "bg-red-100 text-red-800";
}

export function AttendanceTab() {
  const [records, setRecords] = useState<AttendanceRecordInput[]>(FALLBACK_ATTENDANCE);
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [semester, setSemester] = useState("4-1");

  useEffect(() => {
    let active = true;
    fetch("/api/student/attendance?semester=4-1")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { records?: AttendanceRecordInput[] };
        if (active && data.records && data.records.length > 0) setRecords(data.records);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const filtered = useMemo(
    () =>
      records.filter(
        (r) =>
          (!query || r.subject.toLowerCase().includes(query.toLowerCase())) &&
          (!from || r.date >= from) &&
          (!to || r.date <= to) &&
          (!semester || !r.semester || r.semester === semester)
      ),
    [records, query, from, to, semester]
  );
  const stats = useMemo(() => computeSubjectStats(filtered), [filtered]);
  const overall = overallPercentage(stats);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <ProfileTabsNav />
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-xl font-black text-academicNavy">Attendance</h2>
          <span className="rounded-full bg-tabActive px-3 py-0.5 text-sm font-bold text-white">{overall}% overall</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <label className="relative block sm:col-span-2">
            <span className="sr-only">Search subjects</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search subject…" aria-label="Search subject"
              className="w-full rounded-lg border border-cardBorder py-2 pl-9 pr-3 text-sm outline-none focus:border-tabActive" />
          </label>
          <label className="block"><span className="sr-only">From date</span>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date"
              className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive" /></label>
          <label className="block"><span className="sr-only">To date</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date"
              className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive" /></label>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <label htmlFor="att-semester" className="text-sm font-medium text-slate-700">Semester</label>
          <select id="att-semester" value={semester} onChange={(e) => setSemester(e.target.value)}
            className="rounded-lg border border-cardBorder px-3 py-1.5 text-sm outline-none focus:border-tabActive">
            <option value="4-1">4-1</option><option value="3-2">3-2</option><option value="">All</option>
          </select>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-cardBorder text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3">Subject</th><th className="py-2 pr-3">Classes</th>
                <th className="py-2 pr-3">Present</th><th className="py-2 pr-3">Absent</th>
                <th className="py-2 pr-3">OD</th><th className="py-2 pr-3">Percentage</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s) => (
                <tr key={s.subject} className="border-b border-slate-100 hover:bg-stepperPanel">
                  <td className="py-2.5 pr-3 font-semibold text-academicNavy">{s.subject}</td>
                  <td className="py-2.5 pr-3">{s.total}</td><td className="py-2.5 pr-3">{s.present}</td>
                  <td className="py-2.5 pr-3">{s.absent}</td><td className="py-2.5 pr-3">{s.od}</td>
                  <td className="py-2.5 pr-3">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", percentageBadgeClass(s.status))}>{s.percentage}%</span>
                  </td>
                </tr>
              ))}
              {stats.length === 0 ? (
                <tr><td colSpan={6} className="py-6 text-center text-slate-500">No attendance records match these filters.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
      <AttendanceCalculator stats={stats} />
      <AttendanceCharts stats={stats} />
    </motion.div>
  );
}
