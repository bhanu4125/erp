"use client";

import { CalendarDays } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";

const SUMMARY_DATA = [
  { name: "Sem 1-1", sgpa: 8.2 },
  { name: "Sem 1-2", sgpa: 8.4 },
  { name: "Sem 2-1", sgpa: 8.6 },
  { name: "Sem 2-2", sgpa: 8.5 },
  { name: "Sem 3-1", sgpa: 8.9 },
  { name: "Sem 3-2", sgpa: 8.8 },
];

export function SectionPlaceholder({ title, description, showTabs = false, showChart = false }: {
  title: string;
  description: string;
  showTabs?: boolean;
  showChart?: boolean;
}) {
  return (
    <div className="space-y-5">
      {showTabs ? <ProfileTabsNav /> : null}
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-stepperPanel">
            <CalendarDays className="h-6 w-6 text-stepperBlue" aria-hidden />
          </span>
          <div>
            <h1 className="font-serif text-2xl font-black text-academicNavy">{title}</h1>
            <p className="text-sm text-slate-600">{description}</p>
          </div>
        </div>
        <p className="mt-4 rounded-lg bg-stepperPanel px-4 py-3 text-sm text-slate-600">
          This VVIT section is wired into the workspace shell and ready for its Phase 2 / 3
          interactive workflows — data, filters and exports land there.
        </p>
        {showChart ? (
          <div className="mt-6 h-72" aria-label="Semester SGPA chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SUMMARY_DATA}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 10]} />
                <Tooltip />
                <Bar dataKey="sgpa" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : null}
      </section>
    </div>
  );
}
