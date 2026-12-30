"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SubjectAttendance } from "@/lib/attendance";
import type { ActivityItem } from "@/lib/summary";

export interface SummaryData {
  attendancePercentage: number;
  perSubject: SubjectAttendance[];
  semesters: Array<{ semester: string; sgpa: number }>;
  recentActivity?: ActivityItem[];
}

export function RecentActivityTimeline({ items }: { items: ActivityItem[] }) {
  return (
    <section aria-labelledby="recent-activity-heading" className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card lg:col-span-2">
      <h3 id="recent-activity-heading" className="font-serif text-lg font-bold text-headingOrange">Recent activity</h3>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No recent activity yet.</p>
      ) : (
        <ol className="mt-4 space-y-0">
          {items.map((item, index) => (
            <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
              {index < items.length - 1 ? <span aria-hidden className="absolute left-[7px] top-4 h-full w-px bg-cardBorder" /> : null}
              <span aria-hidden className="z-10 mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-stepperBlue bg-white" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-academicNavy">{item.label}</p>
                <p className="text-xs text-slate-600">
                  {item.detail} · {item.date}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-stepperPanel px-2 py-0.5 text-[11px] font-bold capitalize text-stepperBlue">{item.kind}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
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
      <RecentActivityTimeline items={summary.recentActivity ?? []} />
    </section>
  );
}
