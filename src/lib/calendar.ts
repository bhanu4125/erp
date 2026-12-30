export const CALENDAR_CATEGORIES = ["Holiday", "Exam", "Fest", "Assignment", "Academic"] as const;
export type CalendarCategory = (typeof CALENDAR_CATEGORIES)[number];

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: string;
  description: string;
}

export interface CalendarCell {
  date: string; // YYYY-MM-DD
  day: number;
  inMonth: boolean;
}

export const CATEGORY_CHIP_CLASSES: Record<string, string> = {
  Holiday: "bg-red-100 text-red-800",
  Exam: "bg-purple-100 text-purple-800",
  Fest: "bg-amber-100 text-amber-800",
  Assignment: "bg-stepperPanel text-stepperBlue",
  Academic: "bg-green-100 text-green-800",
};

export function categoryChipClass(category: string): string {
  return CATEGORY_CHIP_CLASSES[category] ?? "bg-slate-100 text-slate-700";
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

/** Monday-first month grid (weeks of 7 cells) covering the given month. */
export function buildMonthGrid(year: number, monthIndex: number): CalendarCell[][] {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const leadingOffset = (first.getUTCDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const daysInPrevMonth = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();
  const totalCells = Math.ceil((leadingOffset + daysInMonth) / 7) * 7;
  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const dayNumber = i - leadingOffset + 1;
    if (dayNumber < 1) {
      const prevMonth = monthIndex === 0 ? 11 : monthIndex - 1;
      const prevYear = monthIndex === 0 ? year - 1 : year;
      cells.push({ date: formatDateKey(prevYear, prevMonth, daysInPrevMonth + dayNumber), day: daysInPrevMonth + dayNumber, inMonth: false });
    } else if (dayNumber > daysInMonth) {
      const nextMonth = monthIndex === 11 ? 0 : monthIndex + 1;
      const nextYear = monthIndex === 11 ? year + 1 : year;
      cells.push({ date: formatDateKey(nextYear, nextMonth, dayNumber - daysInMonth), day: dayNumber - daysInMonth, inMonth: false });
    } else {
      cells.push({ date: formatDateKey(year, monthIndex, dayNumber), day: dayNumber, inMonth: true });
    }
  }
  const weeks: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function parseMonthParam(value: string): { year: number; monthIndex: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { year, monthIndex: month - 1 };
}

export function monthRange(monthParam: string): { from: string; toExclusive: string } | null {
  const parsed = parseMonthParam(monthParam);
  if (!parsed) return null;
  const nextYear = parsed.monthIndex === 11 ? parsed.year + 1 : parsed.year;
  const nextMonth = parsed.monthIndex === 11 ? 0 : parsed.monthIndex + 1;
  return { from: formatDateKey(parsed.year, parsed.monthIndex, 1), toExclusive: formatDateKey(nextYear, nextMonth, 1) };
}

export function filterEvents(events: CalendarEvent[], category: string): CalendarEvent[] {
  if (category === "all" || category === "") return events;
  return events.filter((e) => e.category === category);
}

export function eventsOnDate(events: CalendarEvent[], date: string): CalendarEvent[] {
  return events.filter((e) => e.date === date);
}

export const FALLBACK_EVENTS: CalendarEvent[] = [
  { id: "ev-1", title: "Semester 4-1 Commences", date: "2026-08-03", category: "Academic", description: "Classes begin for Batch 2023-27" },
  { id: "ev-2", title: "Independence Day Holiday", date: "2026-08-15", category: "Holiday", description: "College holiday" },
  { id: "ev-3", title: "ML Assignment - Unit 1", date: "2026-09-05", category: "Assignment", description: "Submit regression report" },
  { id: "ev-4", title: "Mid-1 Examinations Begin", date: "2026-09-14", category: "Exam", description: "Mid-1 schedule starts" },
  { id: "ev-5", title: "Tech Fest - InnovateX", date: "2026-09-21", category: "Fest", description: "Annual technical fest" },
  { id: "ev-6", title: "Gandhi Jayanti Holiday", date: "2026-10-02", category: "Holiday", description: "College holiday" },
];
