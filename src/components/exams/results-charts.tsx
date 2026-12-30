"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cgpaProgression, type SemesterSummary } from "@/lib/exams";

export function ResultsCharts({ semesters }: { semesters: SemesterSummary[] }) {
  const data = cgpaProgression(semesters);
  return (
    <section aria-labelledby="results-charts-heading" className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
      <h2 id="results-charts-heading" className="font-serif text-lg font-bold text-headingOrange">SGPA / CGPA Progression</h2>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="semester" />
            <YAxis domain={[0, 10]} />
            <Tooltip formatter={(value: number, name: string) => [value, name === "sgpa" ? "SGPA" : "CGPA"]} />
            <Line type="monotone" dataKey="sgpa" stroke="#EA580C" strokeWidth={2.5} dot={{ r: 3 }} name="sgpa" />
            <Line type="monotone" dataKey="cgpa" stroke="#1D4ED8" strokeWidth={2.5} dot={{ r: 3 }} name="cgpa" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
