import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { profilePatchSchema } from "@/lib/validation";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const student = await prisma.student.findUnique({ where: { id: user.id } });
  if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });
  const { passwordHash: _pw, ...profile } = student;
  void _pw;
  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = profilePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile data", details: parsed.error.flatten() }, { status: 400 });
  }
  const student = await prisma.student.update({ where: { id: user.id }, data: parsed.data });
  const { passwordHash: _pw, ...profile } = student;
  void _pw;
  return NextResponse.json({ profile });
}
