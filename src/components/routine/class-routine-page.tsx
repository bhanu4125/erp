"use client";

import { motion } from "framer-motion";
import { Printer, Rows3 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { cn } from "@/lib/utils";
import { liveHighlight, WEEKLY_ROUTINE, type DayRoutine } from "@/lib/routine";

export function ClassRoutinePage() {
  const [routine, setRoutine] = useState<DayRoutine[]>(WEEKLY_ROUTINE);
  const [compact, setCompact] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    let active = true;
    fetch("/api/routine/class")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { routine?: DayRoutine[] };
        if (active && data.routine && data.routine.length > 0) setRoutine(data.routine);
      })
      .catch(() => undefined);
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  const highlight = useMemo(() => liveHighlight(now, routine), [now, routine]);
  const slotLabels = routine[0]?.slots.map((s) => s.label) ?? [];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell
        title="Class Routine"
        description={`CSE Section D · Semester 4-1 · Batch 2023-27${highlight.slotIndex >= 0 ? ` · Live now: ${highlight.today} period` : ""}`}
        actions={
          <div className="flex gap-2">
            <button type="button" onClick={() => setCompact((v) => !v)} aria-pressed={compact} className="inline-flex items-center gap-1.5 rounded-lg border border-cardBorder px-3 py-2 text-sm font-semibold hover:bg-slate-50">
              <Rows3 className="h-4 w-4" aria-hidden /> {compact ? "Comfortable view" : "Compact view"}
            </button>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-3 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
              <Printer className="h-4 w-4" aria-hidden /> Print routine
            </button>
          </div>
        }
      >
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead>
              <tr>
                <th scope="col" className="border border-cardBorder bg-stepperPanel px-3 py-2 text-xs font-bold uppercase tracking-wide text-slate-500">Time</th>
                {routine.map((day) => (
                  <th key={day.day} scope="col" aria-current={day.day === highlight.today ? "date" : undefined}
                    className={cn("border border-cardBorder px-3 py-2 font-serif text-academicNavy", day.day === highlight.today ? "bg-tabActive text-white" : "bg-stepperPanel")}>
                    {day.day}{day.day === highlight.today ? " (Today)" : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slotLabels.map((label, slotIdx) => (
                <tr key={`${label}-${slotIdx}`}>
                  <th scope="row" className={cn("border border-cardBorder bg-stepperPanel font-semibold text-slate-600", compact ? "px-3 py-1 text-xs" : "px-3 py-2")}>
                    {routine[0]?.slots[slotIdx]?.start}–{routine[0]?.slots[slotIdx]?.end}
                    <span className="block text-[11px] font-normal">{label}</span>
                  </th>
                  {routine.map((day) => {
                    const slot = day.slots[slotIdx];
                    const isLive = day.day === highlight.today && highlight.slotIndex === slotIdx;
                    return (
                      <td key={day.day} aria-label={isLive ? "Current period" : undefined}
                        className={cn("border border-cardBorder align-top", compact ? "px-2 py-1" : "px-3 py-2", isLive && "bg-tabActive/15 ring-2 ring-inset ring-tabActive", slot?.kind === "break" && "bg-slate-50 text-slate-400", slot?.kind === "lab" && !isLive && "bg-stepperPanel/60")}>
                        {slot ? (
                          <>
                            <span className={cn("block font-bold text-academicNavy", compact && "text-xs")}>{slot.subject}</span>
                            {!compact ? <span className="block text-xs text-slate-600">{slot.faculty} · {slot.room}</span> : null}
                            {isLive ? <span className="mt-1 inline-block rounded-full bg-tabActive px-2 py-0.5 text-[10px] font-bold text-white">NOW</span> : null}
                          </>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">Highlighted column is today ({highlight.today}); the cyan cell is the live period. Compact view hides faculty/room for printing.</p>
      </PageShell>
    </motion.div>
  );
}
