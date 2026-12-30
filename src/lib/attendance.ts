export interface AttendanceRecordInput {
  subject: string;
  date: string;
  period: number;
  status: string;
  semester?: string;
}

export interface SubjectAttendance {
  subject: string;
  total: number;
  present: number;
  absent: number;
  od: number;
  percentage: number;
  safeBunks: number;
  classesNeeded: number;
  status: "safe" | "warning" | "danger";
}

export const TARGET_PERCENTAGE = 75;

/** Classes that can be skipped while staying at or above the 75% target. */
export function safeBunksFor(present: number, total: number, target = TARGET_PERCENTAGE): number {
  if (total === 0) return 0;
  const ratio = target / 100;
  const maxTotal = Math.floor(present / ratio);
  return Math.max(0, maxTotal - total);
}

/** Classes that must be attended to get back to the 75% target. */
export function classesNeededFor(present: number, total: number, target = TARGET_PERCENTAGE): number {
  if (total === 0) return 0;
  const ratio = target / 100;
  if (present / total >= ratio) return 0;
  return Math.ceil((ratio * total - present) / (1 - ratio));
}

export function attendanceStatus(percentage: number): SubjectAttendance["status"] {
  if (percentage >= TARGET_PERCENTAGE) return "safe";
  if (percentage >= 65) return "warning";
  return "danger";
}

export function computeSubjectStats(records: AttendanceRecordInput[]): SubjectAttendance[] {
  const bySubject = new Map<string, { total: number; present: number; absent: number; od: number }>();
  for (const r of records) {
    const entry = bySubject.get(r.subject) ?? { total: 0, present: 0, absent: 0, od: 0 };
    entry.total += 1;
    if (r.status === "PRESENT") entry.present += 1;
    else if (r.status === "OD") entry.od += 1;
    else entry.absent += 1;
    bySubject.set(r.subject, entry);
  }
  return Array.from(bySubject.entries())
    .map(([subject, s]) => {
      const attended = s.present + s.od;
      const percentage = s.total === 0 ? 0 : Math.round((attended / s.total) * 1000) / 10;
      return {
        subject,
        ...s,
        percentage,
        safeBunks: safeBunksFor(attended, s.total),
        classesNeeded: classesNeededFor(attended, s.total),
        status: attendanceStatus(percentage),
      };
    })
    .sort((a, b) => a.subject.localeCompare(b.subject));
}

export function overallPercentage(stats: SubjectAttendance[]): number {
  const total = stats.reduce((sum, s) => sum + s.total, 0);
  const attended = stats.reduce((sum, s) => sum + s.present + s.od, 0);
  return total === 0 ? 0 : Math.round((attended / total) * 1000) / 10;
}

export type DayAttendanceStatus = "PRESENT" | "ABSENT" | "OD" | "HOLIDAY" | "NONE";

export interface MonthlyDay {
  date: string; // YYYY-MM-DD
  day: number;
  status: DayAttendanceStatus;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Day-by-day status matrix for a YYYY-MM month.
 * A day with only absences is ABSENT, only OD periods is OD, any attendance is PRESENT;
 * Sundays without classes are HOLIDAY, other empty days are NONE.
 */
export function monthlyMatrix(records: AttendanceRecordInput[], month: string): MonthlyDay[] {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return [];
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const byDate = new Map<string, AttendanceRecordInput[]>();
  for (const record of records) {
    if (!record.date.startsWith(month)) continue;
    const list = byDate.get(record.date) ?? [];
    list.push(record);
    byDate.set(record.date, list);
  }
  const days: MonthlyDay[] = [];
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
    const dayRecords = byDate.get(date) ?? [];
    let status: DayAttendanceStatus = "NONE";
    const present = dayRecords.filter((r) => r.status === "PRESENT").length;
    const absent = dayRecords.filter((r) => r.status === "ABSENT").length;
    const od = dayRecords.filter((r) => r.status === "OD").length;
    if (present + od > 0) status = od > 0 && present === 0 ? "OD" : "PRESENT";
    else if (absent > 0) status = "ABSENT";
    else if (new Date(Date.UTC(year, monthIndex, day)).getUTCDay() === 0) status = "HOLIDAY";
    days.push({ date, day, status });
  }
  return days;
}

export function monthlySubjectStats(records: AttendanceRecordInput[], month: string): SubjectAttendance[] {
  return computeSubjectStats(records.filter((r) => r.date.startsWith(month)));
}

export interface SemesterAttendanceSummary {
  semester: string;
  subjects: SubjectAttendance[];
  overallPercentage: number;
  totalClasses: number;
}

export function semesterBreakdown(records: AttendanceRecordInput[]): SemesterAttendanceSummary[] {
  const bySemester = new Map<string, AttendanceRecordInput[]>();
  for (const record of records) {
    const semester = record.semester ?? "4-1";
    const list = bySemester.get(semester) ?? [];
    list.push(record);
    bySemester.set(semester, list);
  }
  return Array.from(bySemester.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([semester, semesterRecords]) => {
      const subjects = computeSubjectStats(semesterRecords);
      return { semester, subjects, overallPercentage: overallPercentage(subjects), totalClasses: semesterRecords.length };
    });
}

/** Subjects below the 75% safe threshold. */
export function shortageSubjects(stats: SubjectAttendance[], threshold = TARGET_PERCENTAGE): SubjectAttendance[] {
  return stats.filter((s) => s.percentage < threshold);
}
