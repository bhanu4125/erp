"use client";

import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { overallPercentage, type SubjectAttendance } from "@/lib/attendance";

const COLORS: Record<SubjectAttendance["status"], string> = {
  safe: "#15803D",
  warning: "#D97706",
  danger: "#DC2626",
};

export function AttendanceCharts({ stats }: { stats: SubjectAttendance[] }) {
  const overall = overallPercentage(stats);
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (overall / 100) * circumference;

  return (
    <section aria-labelledby="charts-heading" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <h3 id="charts-heading" className="font-serif text-lg font-bold text-headingOrange">Subject-wise Attendance</h3>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip formatter={(value: number) => [`${value}%`, "Attendance"]} />
              <Bar dataKey="percentage" radius={[6, 6, 0, 0]}>
                {stats.map((s) => <Cell key={s.subject} fill={COLORS[s.status]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center justify-center rounded-2xl border border-cardBorder bg-white p-6 text-center shadow-card"
        aria-label={`Overall attendance ${overall}%`}
      >
        <div className="relative h-36 w-36">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#E5E7EB" strokeWidth="10" />
            <motion.circle
              cx="60" cy="60" r="52" fill="none"
              stroke={overall >= 75 ? "#15803D" : overall >= 65 ? "#D97706" : "#DC2626"}
              strokeWidth="10" strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-serif text-3xl font-black text-academicNavy">{overall}%</span>
          </div>
        </div>
        <p className="mt-3 font-serif text-base font-bold text-headingOrange">Overall Attendance</p>
        <p className="text-sm text-slate-600">Target 75% · {overall >= 75 ? "You are safe" : "Needs attention"}</p>
      </motion.div>
    </section>
  );
}
