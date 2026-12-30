export type SlotKind = "theory" | "lab" | "break";

export interface RoutineSlot {
  label: string;
  start: string; // HH:MM 24h
  end: string;
  subject: string;
  faculty: string;
  room: string;
  kind: SlotKind;
}

export interface DayRoutine {
  day: string;
  slots: RoutineSlot[];
}

function slot(label: string, start: string, end: string, subject: string, faculty: string, room: string, kind: SlotKind = "theory"): RoutineSlot {
  return { label, start, end, subject, faculty, room, kind };
}

const BREAK = (label: string, start: string, end: string): RoutineSlot => slot(label, start, end, "Break", "—", "—", "break");

/** CSE Section D (4-1) weekly timetable, Monday–Saturday. */
export const WEEKLY_ROUTINE: DayRoutine[] = [
  {
    day: "Monday",
    slots: [
      slot("Period 1", "09:10", "10:00", "Machine Learning", "Dr. K. Sravani", "Room 304"),
      slot("Period 2", "10:00", "10:50", "Web Technologies", "Prof. R. Anitha", "Room 304"),
      BREAK("Break", "10:50", "11:10"),
      slot("Period 3", "11:10", "12:00", "Compiler Design", "Dr. P. Venkatesh", "Room 305"),
      slot("Period 4", "12:00", "12:50", "Cloud Computing", "Dr. M. Lakshmi", "Room 305"),
      BREAK("Lunch", "12:50", "13:40"),
      slot("Lab 1", "13:40", "15:30", "ML Lab", "Dr. K. Sravani", "Lab 6", "lab"),
      slot("Period 5", "15:40", "16:30", "Soft Skills", "Prof. S. Rao", "Room 304"),
    ],
  },
  {
    day: "Tuesday",
    slots: [
      slot("Period 1", "09:10", "10:00", "Compiler Design", "Dr. P. Venkatesh", "Room 304"),
      slot("Period 2", "10:00", "10:50", "Machine Learning", "Dr. K. Sravani", "Room 304"),
      BREAK("Break", "10:50", "11:10"),
      slot("Period 3", "11:10", "12:00", "Web Technologies", "Prof. R. Anitha", "Room 305"),
      slot("Period 4", "12:00", "12:50", "Data Science", "Dr. A. Kumar", "Room 305"),
      BREAK("Lunch", "12:50", "13:40"),
      slot("Lab 1", "13:40", "15:30", "Web Lab", "Prof. R. Anitha", "Lab 2", "lab"),
      slot("Period 5", "15:40", "16:30", "Library / Self Study", "—", "Library"),
    ],
  },
  {
    day: "Wednesday",
    slots: [
      slot("Period 1", "09:10", "10:00", "Cloud Computing", "Dr. M. Lakshmi", "Room 304"),
      slot("Period 2", "10:00", "10:50", "Data Science", "Dr. A. Kumar", "Room 304"),
      BREAK("Break", "10:50", "11:10"),
      slot("Period 3", "11:10", "12:00", "Machine Learning", "Dr. K. Sravani", "Room 305"),
      slot("Period 4", "12:00", "12:50", "Compiler Design", "Dr. P. Venkatesh", "Room 305"),
      BREAK("Lunch", "12:50", "13:40"),
      slot("Lab 1", "13:40", "15:30", "Cloud Lab", "Dr. M. Lakshmi", "Lab 4", "lab"),
      slot("Period 5", "15:40", "16:30", "Counselling / Mentoring", "Dr. K. Sravani", "Room 304"),
    ],
  },
  {
    day: "Thursday",
    slots: [
      slot("Period 1", "09:10", "10:00", "Web Technologies", "Prof. R. Anitha", "Room 304"),
      slot("Period 2", "10:00", "10:50", "Compiler Design", "Dr. P. Venkatesh", "Room 304"),
      BREAK("Break", "10:50", "11:10"),
      slot("Period 3", "11:10", "12:00", "Data Science", "Dr. A. Kumar", "Room 305"),
      slot("Period 4", "12:00", "12:50", "Machine Learning", "Dr. K. Sravani", "Room 305"),
      BREAK("Lunch", "12:50", "13:40"),
      slot("Lab 1", "13:40", "15:30", "Compiler Lab", "Dr. P. Venkatesh", "Lab 3", "lab"),
      slot("Period 5", "15:40", "16:30", "Sports / Yoga", "Dept. of PE", "Ground"),
    ],
  },
  {
    day: "Friday",
    slots: [
      slot("Period 1", "09:10", "10:00", "Data Science", "Dr. A. Kumar", "Room 304"),
      slot("Period 2", "10:00", "10:50", "Cloud Computing", "Dr. M. Lakshmi", "Room 304"),
      BREAK("Break", "10:50", "11:10"),
      slot("Period 3", "11:10", "12:00", "Compiler Design", "Dr. P. Venkatesh", "Room 305"),
      slot("Period 4", "12:00", "12:50", "Web Technologies", "Prof. R. Anitha", "Room 305"),
      BREAK("Lunch", "12:50", "13:40"),
      slot("Lab 1", "13:40", "15:30", "Data Science Lab", "Dr. A. Kumar", "Lab 5", "lab"),
      slot("Period 5", "15:40", "16:30", "Placement Training", "TPO Cell", "Seminar Hall"),
    ],
  },
  {
    day: "Saturday",
    slots: [
      slot("Period 1", "09:10", "10:00", "Machine Learning", "Dr. K. Sravani", "Room 304"),
      slot("Period 2", "10:00", "10:50", "Project Work", "Dr. K. Sravani", "Room 304"),
      BREAK("Break", "10:50", "11:10"),
      slot("Lab 1", "11:10", "12:50", "Project Lab", "CSE Faculty", "Lab 6", "lab"),
      slot("Period 3", "12:50", "13:40", "Value Added Course", "Guest Faculty", "Room 305"),
    ],
  },
];

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

export function dayNameFor(date: Date): string {
  return DAY_NAMES[date.getDay()] ?? "Sunday";
}

export function routineForDay(routine: DayRoutine[], date: Date): DayRoutine | null {
  const name = dayNameFor(date);
  return routine.find((d) => d.day === name) ?? null;
}

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** Index of the slot containing `now` (supports exactly at start, excludes end), or -1. */
export function currentSlotIndex(day: DayRoutine, now: Date): number {
  const minutes = now.getHours() * 60 + now.getMinutes();
  return day.slots.findIndex((s) => minutes >= timeToMinutes(s.start) && minutes < timeToMinutes(s.end));
}

/** Live highlight info for the routine UI: today's day name + current slot index (-1 if none/Sunday). */
export function liveHighlight(now: Date, routine: DayRoutine[] = WEEKLY_ROUTINE): { today: string; slotIndex: number } {
  const today = dayNameFor(now);
  const day = routine.find((d) => d.day === today);
  if (!day) return { today, slotIndex: -1 };
  return { today, slotIndex: currentSlotIndex(day, now) };
}
