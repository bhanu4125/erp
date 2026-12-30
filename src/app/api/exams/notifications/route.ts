import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const notifications = await prisma.examNotification.findMany({ orderBy: { examDate: "asc" } });
  return NextResponse.json({ notifications });
}
