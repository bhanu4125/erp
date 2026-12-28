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
