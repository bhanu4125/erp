import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const routine = await prisma.examRoutine.findMany({ orderBy: { examDate: "asc" } });
  return NextResponse.json({ routine });
}
