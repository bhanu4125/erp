"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SubjectAttendance } from "@/lib/attendance";

export interface SummaryData {
  attendancePercentage: number;
  perSubject: SubjectAttendance[];
  semesters: Array<{ semester: string; sgpa: number }>;
}

export function SummaryCharts({ summary }: { summary: SummaryData }) {
  return (
    <section aria-labelledby="summary-charts-heading" className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <h3 id="summary-charts-heading" className="font-serif text-lg font-bold text-headingOrange">SGPA by Semester</h3>
        <div className="mt-4 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={summary.semesters}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="semester" />
              <YAxis domain={[0, 10]} />
              <Tooltip formatter={(value: number) => [value, "SGPA"]} />
              <Line type="monotone" dataKey="sgpa" stroke="#1D4ED8" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <h3 className="font-serif text-lg font-bold text-headingOrange">Attendance by Subject</h3>
        <div className="mt-4 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.perSubject}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="subject" tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={56} />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip formatter={(value: number) => [`${value}%`, "Attendance"]} />
              <Bar dataKey="percentage" fill="#00C0EF" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
