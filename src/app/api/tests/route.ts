import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const tests = await prisma.onlineTest.findMany({
    where: { studentId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, title: true, subject: true, score: true, total: true, status: true,
      durationMinutes: true, startsAt: true, endsAt: true,
    },
  });
  return NextResponse.json({ tests });
}
