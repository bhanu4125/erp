"use client";

import { motion } from "framer-motion";
import { Award, BookOpen, Briefcase, CalendarOff, Trophy, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { computeSubjectStats, overallPercentage } from "@/lib/attendance";
import { FALLBACK_ATTENDANCE } from "@/components/attendance/attendance-tab";
import { FALLBACK_FEES } from "@/components/fees/fees-tab";
import { buildFeeBreakdown, formatINR } from "@/lib/fees";
import { SummaryCharts, type SummaryData } from "./summary-charts";

export const FALLBACK_SUMMARY: SummaryData & {
  netPayable: number; activeBooks: number; pendingLeaves: number; achievements: number; internships: number; nextExam: string;
} = {
  attendancePercentage: overallPercentage(computeSubjectStats(FALLBACK_ATTENDANCE)),
  perSubject: computeSubjectStats(FALLBACK_ATTENDANCE),
  semesters: [
    { semester: "1-1", sgpa: 8.2 }, { semester: "1-2", sgpa: 8.4 }, { semester: "2-1", sgpa: 8.6 },
    { semester: "2-2", sgpa: 8.5 }, { semester: "3-1", sgpa: 8.9 }, { semester: "3-2", sgpa: 8.8 },
  ],
  netPayable: buildFeeBreakdown(FALLBACK_FEES, "4-1").netPayable,
  activeBooks: 2,
  pendingLeaves: 1,
  achievements: 1,
  internships: 1,
  nextExam: "Machine Learning — 2026-09-14",
};

interface SummaryState {
  attendancePercentage: number;
  perSubject: SummaryData["perSubject"];
  semesters: SummaryData["semesters"];
  netPayable: number;
  activeBooks: number;
  pendingLeaves: number;
  achievements: number;
  internships: number;
  nextExam: string;
}

export function SummaryTab() {
  const [summary, setSummary] = useState<SummaryState>(FALLBACK_SUMMARY);

  useEffect(() => {
    let active = true;
    fetch("/api/student/summary")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { summary?: {
          attendancePercentage: number; perSubject: SummaryData["perSubject"]; semesters: SummaryData["semesters"];
          feeBreakdown: { netPayable: number } | null; activeBooks: number; pendingLeaves: number;
          achievements: number; internships: number; nextExam: { subject: string; examDate: string } | null;
        } };
        if (active && data.summary) {
          setSummary({
            attendancePercentage: data.summary.attendancePercentage,
            perSubject: data.summary.perSubject,
            semesters: data.summary.semesters,
            netPayable: data.summary.feeBreakdown?.netPayable ?? 0,
            activeBooks: data.summary.activeBooks,
            pendingLeaves: data.summary.pendingLeaves,
            achievements: data.summary.achievements,
            internships: data.summary.internships,
            nextExam: data.summary.nextExam ? `${data.summary.nextExam.subject} — ${data.summary.nextExam.examDate}` : "Not scheduled",
          });
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const cards = [
    { label: "Overall Attendance", value: `${summary.attendancePercentage}%`, icon: Award },
    { label: "Net Fee Payable", value: formatINR(summary.netPayable), icon: Wallet },
    { label: "Active Library Books", value: String(summary.activeBooks), icon: BookOpen },
    { label: "Pending Leaves", value: String(summary.pendingLeaves), icon: CalendarOff },
    { label: "Achievements", value: String(summary.achievements), icon: Trophy },
    { label: "Internships", value: String(summary.internships), icon: Briefcase },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <ProfileTabsNav />
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <h2 className="font-serif text-xl font-black text-academicNavy">Summary</h2>
        <p className="mt-1 text-sm text-slate-600">
          Next exam: <b className="text-academicNavy">{summary.nextExam}</b>
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <div key={card.label} className="rounded-xl bg-stepperPanel p-4">
              <card.icon className="h-6 w-6 text-stepperBlue" aria-hidden />
              <p className="mt-2 text-xs font-bold uppercase tracking-wide text-slate-500">{card.label}</p>
              <p className="font-serif text-2xl font-black text-academicNavy">{card.value}</p>
            </div>
          ))}
        </div>
      </section>
      <SummaryCharts summary={summary} />
    </motion.div>
  );
}
