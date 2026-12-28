import { NextResponse } from "next/server";
import { computeSubjectStats, overallPercentage } from "@/lib/attendance";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";

export async function GET(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const params = new URL(request.url).searchParams;
  const subject = params.get("subject") ?? undefined;
  const from = params.get("from") ?? undefined;
  const to = params.get("to") ?? undefined;
  const semester = params.get("semester") ?? undefined;

  const records = await prisma.attendanceRecord.findMany({
    where: {
      studentId: user.id,
      ...(subject ? { subject: { contains: subject } } : {}),
      ...(semester ? { semester } : {}),
      ...(from || to
        ? { date: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } }
        : {}),
    },
    orderBy: [{ date: "desc" }, { period: "asc" }],
  });

  const perSubject = computeSubjectStats(records);
  return NextResponse.json({
    records,
    summary: {
      perSubject,
      overallPercentage: overallPercentage(perSubject),
      totalClasses: records.length,
    },
  });
}
