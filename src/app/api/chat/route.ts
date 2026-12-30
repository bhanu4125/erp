import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { COUNSELLOR_PROFILE } from "@/lib/counselling";

const chatPostSchema = z.object({
  body: z.string().trim().min(1, "Message cannot be empty").max(2000),
});

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const messages = await prisma.chatMessage.findMany({
    where: { studentId: user.id },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ messages, counsellor: COUNSELLOR_PROFILE });
}

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = chatPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid chat message", details: parsed.error.flatten() }, { status: 400 });
  }
  const message = await prisma.chatMessage.create({
    data: { studentId: user.id, sender: "student", body: parsed.data.body },
  });
  return NextResponse.json({ message }, { status: 201 });
}
