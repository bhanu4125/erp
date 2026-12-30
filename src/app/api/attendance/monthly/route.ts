import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { monthlyMatrix, monthlySubjectStats, overallPercentage } from "@/lib/attendance";
import { monthRange } from "@/lib/calendar";

export async function GET(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const month = new URL(request.url).searchParams.get("month") ?? "2026-08";
  const range = monthRange(month);
  if (!range) return NextResponse.json({ error: "Invalid month, expected YYYY-MM" }, { status: 400 });
  const records = await prisma.attendanceRecord.findMany({
    where: { studentId: user.id, date: { gte: range.from, lt: range.toExclusive } },
    orderBy: [{ date: "asc" }, { period: "asc" }],
  });
  const subjects = monthlySubjectStats(records, month);
  return NextResponse.json({
    month,
    matrix: monthlyMatrix(records, month),
    subjects,
    overallPercentage: overallPercentage(subjects),
    records,
  });
}
