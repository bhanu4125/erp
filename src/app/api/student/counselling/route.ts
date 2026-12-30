import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { counsellingPostSchema } from "@/lib/validation";
import { COUNSELLOR_PROFILE } from "@/lib/counselling";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const [sessions, messages] = await Promise.all([
    prisma.counsellingSession.findMany({ where: { studentId: user.id }, orderBy: { date: "desc" } }),
    prisma.chatMessage.findMany({ where: { studentId: user.id }, orderBy: { createdAt: "asc" } }),
  ]);
  return NextResponse.json({ sessions, messages, counsellor: COUNSELLOR_PROFILE });
}

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = counsellingPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid counselling data", details: parsed.error.flatten() }, { status: 400 });
  }
  if (parsed.data.kind === "session") {
    const session = await prisma.counsellingSession.create({
      data: {
        studentId: user.id,
        mentorName: parsed.data.mentorName,
        topic: parsed.data.topic ?? "",
        date: parsed.data.date,
        remarks: parsed.data.remarks ?? "",
        status: "Scheduled",
      },
    });
    return NextResponse.json({ session }, { status: 201 });
  }
  const message = await prisma.chatMessage.create({
    data: { studentId: user.id, sender: "student", body: parsed.data.body },
  });
  return NextResponse.json({ message }, { status: 201 });
}
