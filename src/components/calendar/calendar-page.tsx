"use client";

import { motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { cn } from "@/lib/utils";
import {
  buildMonthGrid, categoryChipClass, eventsOnDate, FALLBACK_EVENTS, filterEvents, parseMonthParam,
  type CalendarEvent,
} from "@/lib/calendar";
import { CALENDAR_CATEGORIES } from "@/lib/calendar";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function shiftMonth(monthParam: string, delta: number): string {
  const parsed = parseMonthParam(monthParam) ?? { year: 2026, monthIndex: 8 };
  const date = new Date(Date.UTC(parsed.year, parsed.monthIndex + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function CalendarPage() {
  const [month, setMonth] = useState("2026-09");
  const [category, setCategory] = useState("all");
  const [events, setEvents] = useState<CalendarEvent[]>(FALLBACK_EVENTS);
  const [selectedDate, setSelectedDate] = useState("2026-09-14");

  useEffect(() => {
    let active = true;
    const query = category === "all" ? `?month=${month}` : `?month=${month}&category=${encodeURIComponent(category)}`;
    fetch(`/api/calendar${query}`)
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { events?: CalendarEvent[] };
        if (active && data.events && data.events.length > 0) setEvents(data.events);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [month, category]);

  const parsed = parseMonthParam(month) ?? { year: 2026, monthIndex: 8 };
  const grid = useMemo(() => buildMonthGrid(parsed.year, parsed.monthIndex), [parsed.year, parsed.monthIndex]);
  const visibleEvents = useMemo(() => filterEvents(events, category), [events, category]);
  const selectedEvents = eventsOnDate(visibleEvents, selectedDate);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell
        title="Academic Calendar"
        description="Holidays, examinations, fests and assignment deadlines for 2026-27."
        actions={
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <span className="sr-only">Select month</span>
            <input type="month" value={month} onChange={(e) => { if (e.target.value) setMonth(e.target.value); }} aria-label="Select month"
              className="rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive" />
          </label>
        }
      >
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setMonth((m) => shiftMonth(m, -1))} aria-label="Previous month" className="rounded-lg border border-cardBorder p-2 hover:bg-slate-50">
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>
          <button type="button" onClick={() => setMonth((m) => shiftMonth(m, 1))} aria-label="Next month" className="rounded-lg border border-cardBorder p-2 hover:bg-slate-50">
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
          <div role="group" aria-label="Filter events by category" className="flex flex-wrap gap-2">
            {["all", ...CALENDAR_CATEGORIES].map((c) => (
              <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c}
                className={cn("rounded-full border px-3.5 py-1.5 text-xs font-bold", category === c ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50")}>
                {c === "all" ? "All events" : c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wide text-slate-500" aria-hidden>
              {WEEKDAYS.map((d) => <div key={d} className="py-1">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {grid.flat().map((cell) => {
                const dayEvents = eventsOnDate(visibleEvents, cell.date);
                const selected = cell.date === selectedDate;
                return (
                  <button key={cell.date} type="button" onClick={() => setSelectedDate(cell.date)} aria-label={`${cell.date}${dayEvents.length ? `, ${dayEvents.length} event(s)` : ""}`} aria-pressed={selected}
                    className={cn("min-h-[76px] rounded-xl border p-1.5 text-left align-top", selected ? "border-tabActive bg-tabActive/10 ring-1 ring-tabActive" : "border-cardBorder hover:bg-slate-50", !cell.inMonth && "opacity-40")}>
                    <span className="block text-xs font-bold text-academicNavy">{cell.day}</span>
                    <span className="mt-1 block space-y-1">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <span key={ev.id} className={cn("block truncate rounded-full px-1.5 py-0.5 text-[10px] font-bold", categoryChipClass(ev.category))}>{ev.title}</span>
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <aside aria-labelledby="day-detail-heading" className="rounded-xl bg-stepperPanel p-4">
            <h2 id="day-detail-heading" className="flex items-center gap-2 font-serif text-base font-bold text-academicNavy">
              <CalendarDays className="h-5 w-5 text-stepperBlue" aria-hidden /> {selectedDate}
            </h2>
            {selectedEvents.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">No events on this day.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {selectedEvents.map((ev) => (
                  <li key={ev.id} className="rounded-xl bg-white p-3 shadow-sm">
                    <span className={cn("inline-block rounded-full px-2 py-0.5 text-[11px] font-bold", categoryChipClass(ev.category))}>{ev.category}</span>
                    <p className="mt-1.5 font-serif font-bold text-academicNavy">{ev.title}</p>
                    {ev.description ? <p className="text-sm text-slate-600">{ev.description}</p> : null}
                  </li>
                ))}
              </ul>
            )}
            <h3 className="mt-5 text-xs font-bold uppercase tracking-wide text-slate-500">This month</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
              {visibleEvents.filter((e) => e.date.startsWith(month)).slice(0, 8).map((ev) => (
                <li key={ev.id}><b>{ev.date}</b> — {ev.title}</li>
              ))}
              {visibleEvents.filter((e) => e.date.startsWith(month)).length === 0 ? <li className="text-slate-500">No events this month.</li> : null}
            </ul>
          </aside>
        </div>
      </PageShell>
    </motion.div>
  );
}
