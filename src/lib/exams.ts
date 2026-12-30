export interface ExamResultLike {
  semester: string;
  subject: string;
  credits: number;
  grade: string;
  sgpa: number;
  internal?: number;
  external?: number;
  totalMarks?: number;
}

export interface SemesterSummary {
  semester: string;
  sgpa: number;
  credits: number;
  backlog: number;
  subjects: ExamResultLike[];
}

export const GRADE_POINTS: Record<string, number> = {
  O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, P: 4, F: 0,
};

export const GRADE_OPTIONS = Object.keys(GRADE_POINTS).filter((g) => g !== "F");

export function gradePoint(grade: string): number {
  return GRADE_POINTS[grade] ?? 0;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Groups results by semester with credit-weighted SGPA and backlog (F) counts. */
export function computeSemesterSummaries(results: ExamResultLike[]): SemesterSummary[] {
  const bySemester = new Map<string, ExamResultLike[]>();
  for (const r of results) {
    const list = bySemester.get(r.semester) ?? [];
    list.push(r);
    bySemester.set(r.semester, list);
  }
  return Array.from(bySemester.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([semester, subjects]) => {
      const credits = subjects.reduce((sum, s) => sum + s.credits, 0);
      const weighted = subjects.reduce((sum, s) => sum + s.sgpa * s.credits, 0);
      return {
        semester,
        sgpa: credits === 0 ? 0 : round2(weighted / credits),
        credits,
        backlog: subjects.filter((s) => s.grade === "F").length,
        subjects,
      };
    });
}

export function totalBacklogs(results: ExamResultLike[]): number {
  return results.filter((r) => r.grade === "F").length;
}

/** Cumulative CGPA progression: running credit-weighted average per semester. */
export function cgpaProgression(summaries: SemesterSummary[]): Array<{ semester: string; sgpa: number; cgpa: number }> {
  let credits = 0;
  let points = 0;
  return summaries.map((s) => {
    credits += s.credits;
    points += s.sgpa * s.credits;
    return { semester: s.semester, sgpa: s.sgpa, cgpa: credits === 0 ? 0 : round2(points / credits) };
  });
}

export interface PlannedSubject {
  subject: string;
  credits: number;
  expectedGrade: string;
}

/** Predicted SGPA for planned subjects from expected grades. */
export function predictSgpa(planned: PlannedSubject[]): number {
  const credits = planned.reduce((sum, s) => sum + s.credits, 0);
  if (credits === 0) return 0;
  return round2(planned.reduce((sum, s) => sum + gradePoint(s.expectedGrade) * s.credits, 0) / credits);
}

/** Predicted overall CGPA after completing planned subjects on top of finished semesters. */
export function predictCgpa(completed: Array<{ sgpa: number; credits: number }>, planned: PlannedSubject[]): number {
  const doneCredits = completed.reduce((sum, s) => sum + s.credits, 0);
  const donePoints = completed.reduce((sum, s) => sum + s.sgpa * s.credits, 0);
  const planCredits = planned.reduce((sum, s) => sum + s.credits, 0);
  const planPoints = planned.reduce((sum, s) => sum + gradePoint(s.expectedGrade) * s.credits, 0);
  const totalCredits = doneCredits + planCredits;
  return totalCredits === 0 ? 0 : round2((donePoints + planPoints) / totalCredits);
}

/** Whole days from todayStr to dateStr (both YYYY-MM-DD), negative when past. */
export function daysUntil(dateStr: string, todayStr: string): number {
  const to = Date.parse(`${dateStr}T00:00:00Z`);
  const from = Date.parse(`${todayStr}T00:00:00Z`);
  if (Number.isNaN(to) || Number.isNaN(from)) return 0;
  return Math.round((to - from) / 86_400_000);
}

export type Urgency = "Urgent" | "Upcoming" | "Scheduled";

export function urgencyFor(dateStr: string, todayStr: string): Urgency {
  const days = daysUntil(dateStr, todayStr);
  if (days < 0) return "Scheduled";
  if (days <= 7) return "Urgent";
  if (days <= 30) return "Upcoming";
  return "Scheduled";
}

export function urgencyClass(urgency: Urgency): string {
  if (urgency === "Urgent") return "bg-red-100 text-red-800";
  if (urgency === "Upcoming") return "bg-amber-100 text-amber-800";
  return "bg-green-100 text-green-800";
}

/** Fills internal/external/total marks when a stored result has none (deterministic demo derivation). */
export function deriveMarks(result: ExamResultLike): { internal: number; external: number; totalMarks: number } {
  if (result.totalMarks && result.totalMarks > 0) {
    return { internal: result.internal ?? 0, external: result.external ?? 0, totalMarks: result.totalMarks };
  }
  const totalMarks = Math.round(gradePoint(result.grade) * 10) - 5;
  const internal = Math.round(totalMarks * 0.3);
  return { internal, external: totalMarks - internal, totalMarks };
}

export interface ExamNotificationLike {
  id: string;
  title: string;
  semester: string;
  category: string;
  examDate: string;
  venue: string;
  feeDeadline: string;
  hallTicketAvailable: boolean;
}

export interface ExamRoutineLike {
  id: string;
  subject: string;
  semester: string;
  session: string;
  examDate: string;
  time: string;
  hall: string;
  seatNo: string;
}

export const FALLBACK_NOTIFICATIONS: ExamNotificationLike[] = [
  { id: "n1", title: "Mid Examinations — 4-1", semester: "4-1", category: "Circular", examDate: "2026-09-14", venue: "VVIT Main Block", feeDeadline: "", hallTicketAvailable: true },
  { id: "n2", title: "JNTUK Exam Fee Payment — 4-1", semester: "4-1", category: "Fee Deadline", examDate: "2026-09-20", venue: "Online (Student Portal)", feeDeadline: "2026-09-10", hallTicketAvailable: false },
  { id: "n3", title: "Semester End Examinations Circular", semester: "4-1", category: "Circular", examDate: "2026-11-02", venue: "VVIT Main Block", feeDeadline: "2026-10-15", hallTicketAvailable: false },
];

export const FALLBACK_ROUTINE: ExamRoutineLike[] = [
  { id: "r1", subject: "Machine Learning", semester: "4-1", session: "Mid-1", examDate: "2026-09-14", time: "10:00 AM", hall: "Room 204", seatNo: "D-17" },
  { id: "r2", subject: "Web Technologies", semester: "4-1", session: "Mid-1", examDate: "2026-09-16", time: "10:00 AM", hall: "Room 204", seatNo: "D-17" },
  { id: "r3", subject: "Compiler Design", semester: "4-1", session: "Mid-2", examDate: "2026-10-26", time: "10:00 AM", hall: "Room 305", seatNo: "D-04" },
  { id: "r4", subject: "Machine Learning", semester: "4-1", session: "Semester", examDate: "2026-11-02", time: "10:00 AM", hall: "Room 204", seatNo: "D-17" },
  { id: "r5", subject: "Cloud Computing", semester: "4-1", session: "Semester", examDate: "2026-11-04", time: "10:00 AM", hall: "Room 305", seatNo: "D-04" },
];

export const FALLBACK_RESULTS: ExamResultLike[] = [
  { semester: "1-1", subject: "Mathematics-I", credits: 4, grade: "A", sgpa: 8.2, internal: 26, external: 58, totalMarks: 84 },
  { semester: "1-2", subject: "Data Structures", credits: 4, grade: "A", sgpa: 8.4, internal: 27, external: 60, totalMarks: 87 },
  { semester: "2-1", subject: "DBMS", credits: 4, grade: "A+", sgpa: 8.6, internal: 28, external: 63, totalMarks: 91 },
  { semester: "2-2", subject: "Computer Networks", credits: 4, grade: "A", sgpa: 8.5, internal: 27, external: 59, totalMarks: 86 },
  { semester: "3-1", subject: "Machine Learning", credits: 4, grade: "A+", sgpa: 8.9, internal: 29, external: 66, totalMarks: 95 },
  { semester: "3-2", subject: "Data Science", credits: 4, grade: "A", sgpa: 8.7, internal: 28, external: 61, totalMarks: 89 },
  { semester: "3-2", subject: "Operating Systems", credits: 4, grade: "A+", sgpa: 9.1, internal: 29, external: 68, totalMarks: 97 },
];

export const UPCOMING_SUBJECTS: PlannedSubject[] = [
  { subject: "Machine Learning", credits: 4, expectedGrade: "A" },
  { subject: "Web Technologies", credits: 4, expectedGrade: "A" },
  { subject: "Compiler Design", credits: 4, expectedGrade: "B+" },
  { subject: "Cloud Computing", credits: 3, expectedGrade: "A" },
];
