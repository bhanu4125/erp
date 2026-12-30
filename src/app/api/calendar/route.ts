import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { monthRange } from "@/lib/calendar";

export async function GET(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const params = new URL(request.url).searchParams;
  const month = params.get("month") ?? "2026-09";
  const category = params.get("category") ?? undefined;
  const range = monthRange(month);
  if (!range) return NextResponse.json({ error: "Invalid month, expected YYYY-MM" }, { status: 400 });
  const events = await prisma.academicEvent.findMany({
    where: {
      date: { gte: range.from, lt: range.toExclusive },
      ...(category ? { category } : {}),
    },
    orderBy: { date: "asc" },
  });
  return NextResponse.json({ events, month });
}
