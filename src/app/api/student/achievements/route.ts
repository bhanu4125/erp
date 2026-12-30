import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { achievementCreateSchema } from "@/lib/validation";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const achievements = await prisma.achievement.findMany({
    where: { studentId: user.id },
    orderBy: { date: "desc" },
  });
  return NextResponse.json({ achievements });
}

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = achievementCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid achievement data", details: parsed.error.flatten() }, { status: 400 });
  }
  const achievement = await prisma.achievement.create({
    data: {
      studentId: user.id,
      title: parsed.data.title,
      category: parsed.data.category,
      date: parsed.data.date,
      description: parsed.data.description ?? "",
      issuer: parsed.data.issuer ?? "",
      certificateUrl: parsed.data.certificateUrl ?? "",
    },
  });
  return NextResponse.json({ achievement }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Achievement id is required" }, { status: 400 });
  const result = await prisma.achievement.deleteMany({ where: { id, studentId: user.id } });
  if (result.count === 0) return NextResponse.json({ error: "Achievement not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
