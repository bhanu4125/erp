"use client";

import { motion } from "framer-motion";
import { CalendarRange } from "lucide-react";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { cn } from "@/lib/utils";
import { FALLBACK_ROUTINE, type ExamRoutineLike } from "@/lib/exams";
import { countdownLabel } from "./notifications-page";

const SESSIONS = ["Mid-1", "Mid-2", "Semester"] as const;

export function ExamRoutinePage() {
  const [routine, setRoutine] = useState<ExamRoutineLike[]>(FALLBACK_ROUTINE);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let active = true;
    fetch("/api/exams/routine")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { routine?: ExamRoutineLike[] };
        if (active && data.routine && data.routine.length > 0) setRoutine(data.routine);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell title="Exam Routine" description="Mid-1, Mid-2 and Semester End schedules for semester 4-1 with room and seat numbers.">
        <div className="mt-5 space-y-6">
          {SESSIONS.map((session) => {
            const rows = routine.filter((r) => r.session === session);
            return (
              <section key={session} aria-labelledby={`routine-${session}`}>
                <h2 id={`routine-${session}`} className="flex items-center gap-2 font-serif text-base font-bold text-headingOrange">
                  <CalendarRange className="h-5 w-5" aria-hidden /> {session === "Semester" ? "Semester End Exams" : `${session} Exams`}
                </h2>
                {rows.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-500">Schedule not announced yet.</p>
                ) : (
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-cardBorder text-xs uppercase tracking-wide text-slate-500">
                          <th className="py-2 pr-3">Subject</th><th className="py-2 pr-3">Date</th><th className="py-2 pr-3">Time</th>
                          <th className="py-2 pr-3">Hall / Room</th><th className="py-2 pr-3">Seat</th><th className="py-2 pr-3">Countdown</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r) => (
                          <tr key={r.id} className="border-b border-slate-100 hover:bg-stepperPanel">
                            <td className="py-2.5 pr-3 font-semibold text-academicNavy">{r.subject}</td>
                            <td className="py-2.5 pr-3">{r.examDate}</td>
                            <td className="py-2.5 pr-3">{r.time}</td>
                            <td className="py-2.5 pr-3">{r.hall || "—"}</td>
                            <td className="py-2.5 pr-3">{r.seatNo || "—"}</td>
                            <td className="py-2.5 pr-3">
                              <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", countdownLabel(r.examDate, today) === "Today" ? "bg-red-100 text-red-800" : "bg-stepperPanel text-stepperBlue")}>
                                {countdownLabel(r.examDate, today)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </PageShell>
    </motion.div>
  );
}
