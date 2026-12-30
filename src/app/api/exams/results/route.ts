import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { computeSemesterSummaries, totalBacklogs } from "@/lib/exams";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const results = await prisma.examResult.findMany({
    where: { studentId: user.id },
    orderBy: { semester: "asc" },
  });
  const semesters = computeSemesterSummaries(results);
  const totalCredits = semesters.reduce((sum, s) => sum + s.credits, 0);
  const cgpa = totalCredits === 0 ? 0 : Math.round((semesters.reduce((sum, s) => sum + s.sgpa * s.credits, 0) / totalCredits) * 100) / 100;
  return NextResponse.json({ results, semesters, cgpa, backlog: totalBacklogs(results) });
}
