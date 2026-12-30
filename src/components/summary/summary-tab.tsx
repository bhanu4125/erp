"use client";

import { motion } from "framer-motion";
import { Award, BookOpen, Briefcase, CalendarOff, FileCheck2, GraduationCap, Trophy, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { computeSubjectStats, overallPercentage } from "@/lib/attendance";
import { FALLBACK_ATTENDANCE } from "@/components/attendance/attendance-tab";
import { FALLBACK_FEES } from "@/components/fees/fees-tab";
import { buildFeeBreakdown, formatINR } from "@/lib/fees";
import { computeCGPA } from "@/lib/summary";
import { AnimatedCounter } from "./animated-counter";
import { SummaryCharts, type SummaryData } from "./summary-charts";

const FALLBACK_SEMESTERS = [
  { semester: "1-1", sgpa: 8.2 }, { semester: "1-2", sgpa: 8.4 }, { semester: "2-1", sgpa: 8.6 },
  { semester: "2-2", sgpa: 8.5 }, { semester: "3-1", sgpa: 8.9 }, { semester: "3-2", sgpa: 8.8 },
];

export const FALLBACK_SUMMARY: SummaryData & {
  netPayable: number; cgpa: number; activeBooks: number; pendingLeaves: number; achievements: number; internships: number; nextExam: string;
  documentsVerified: number; documentsTotal: number;
} = {
  attendancePercentage: overallPercentage(computeSubjectStats(FALLBACK_ATTENDANCE)),
  perSubject: computeSubjectStats(FALLBACK_ATTENDANCE),
  semesters: FALLBACK_SEMESTERS,
  cgpa: computeCGPA(FALLBACK_SEMESTERS),
  recentActivity: [
    { id: "fb-1", kind: "leave", label: "Casual Leave leave", detail: "Pending", date: "2026-08-10" },
    { id: "fb-2", kind: "document", label: "Aadhaar Card", detail: "Verified", date: "2026-07-15" },
  ],
  netPayable: buildFeeBreakdown(FALLBACK_FEES, "4-1").netPayable,
  documentsVerified: 3,
  documentsTotal: 5,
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
  cgpa: number;
  recentActivity?: SummaryData["recentActivity"];
  netPayable: number;
  activeBooks: number;
  pendingLeaves: number;
  achievements: number;
  internships: number;
  documentsVerified: number;
  documentsTotal: number;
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
          cgpa?: number; pendingFees?: number; recentActivity?: SummaryData["recentActivity"];
          documents?: { total: number; verified: number };
          feeBreakdown: { netPayable: number } | null; activeBooks: number; pendingLeaves: number;
          achievements: number; internships: number; nextExam: { subject: string; examDate: string } | null;
        } };
        if (active && data.summary) {
          setSummary({
            attendancePercentage: data.summary.attendancePercentage,
            perSubject: data.summary.perSubject,
            semesters: data.summary.semesters,
            cgpa: data.summary.cgpa ?? computeCGPA(data.summary.semesters),
            recentActivity: data.summary.recentActivity ?? [],
            netPayable: data.summary.pendingFees ?? data.summary.feeBreakdown?.netPayable ?? 0,
            activeBooks: data.summary.activeBooks,
            pendingLeaves: data.summary.pendingLeaves,
            achievements: data.summary.achievements,
            internships: data.summary.internships,
            documentsVerified: data.summary.documents?.verified ?? 0,
            documentsTotal: data.summary.documents?.total ?? 0,
            nextExam: data.summary.nextExam ? `${data.summary.nextExam.subject} — ${data.summary.nextExam.examDate}` : "Not scheduled",
          });
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const kpiCards = [
    { label: "Overall Attendance %", icon: Award, node: <AnimatedCounter value={summary.attendancePercentage} decimals={1} suffix="%" /> },
    { label: "Current CGPA", icon: GraduationCap, node: <AnimatedCounter value={summary.cgpa} decimals={2} /> },
    { label: "Pending Fees", icon: Wallet, node: <AnimatedCounter value={summary.netPayable} prefix="₹" /> },
    { label: "Active Library Books", icon: BookOpen, node: <AnimatedCounter value={summary.activeBooks} /> },
  ];
  const cards = [
    { label: "Pending Fees (Net Payable)", value: formatINR(summary.netPayable), icon: Wallet },
    { label: "Pending Leaves", value: String(summary.pendingLeaves), icon: CalendarOff },
    { label: "Documents Verified", value: `${summary.documentsVerified}/${summary.documentsTotal}`, icon: FileCheck2 },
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
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Summary KPI strip">
          {kpiCards.map((card) => (
            <motion.div key={card.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-stepperPanel p-4">
              <card.icon className="h-6 w-6 text-stepperBlue" aria-hidden />
              <p className="mt-2 text-xs font-bold uppercase tracking-wide text-slate-500">{card.label}</p>
              <p className="font-serif text-2xl font-black text-academicNavy">{card.node}</p>
            </motion.div>
          ))}
        </div>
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
