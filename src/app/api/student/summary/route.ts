import { NextResponse } from "next/server";
import { computeSubjectStats, overallPercentage } from "@/lib/attendance";
import { buildFeeBreakdown } from "@/lib/fees";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const [attendance, fees, results, books, leaves, routine, achievements, internships, student] = await Promise.all([
    prisma.attendanceRecord.findMany({ where: { studentId: user.id } }),
    prisma.feeRecord.findMany({ where: { studentId: user.id } }),
    prisma.examResult.findMany({ where: { studentId: user.id }, orderBy: { semester: "asc" } }),
    prisma.bookIssue.findMany({ where: { studentId: user.id } }),
    prisma.leaveRequest.findMany({ where: { studentId: user.id } }),
    prisma.examRoutine.findFirst({ orderBy: { examDate: "asc" } }),
    prisma.achievement.findMany({ where: { studentId: user.id } }),
    prisma.internship.findMany({ where: { studentId: user.id } }),
    prisma.student.findUnique({ where: { id: user.id } }),
  ]);

  const stats = computeSubjectStats(attendance);
  const feeBreakdown = student ? buildFeeBreakdown(fees, student.yearSemester) : null;

  const sgpaBySemester = new Map<string, number[]>();
  for (const r of results) {
    const list = sgpaBySemester.get(r.semester) ?? [];
    list.push(r.sgpa);
    sgpaBySemester.set(r.semester, list);
  }
  const semesters = Array.from(sgpaBySemester.entries()).map(([semester, values]) => ({
    semester,
    sgpa: Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100,
  }));

  return NextResponse.json({
    summary: {
      attendancePercentage: overallPercentage(stats),
      perSubject: stats,
      feeBreakdown,
      semesters,
      activeBooks: books.filter((b) => !b.returnedAt).length,
      pendingLeaves: leaves.filter((l) => l.status === "Pending").length,
      nextExam: routine,
      achievements: achievements.length,
      internships: internships.length,
    },
  });
}
