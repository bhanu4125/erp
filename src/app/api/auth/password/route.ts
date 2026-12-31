import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyPassword, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = passwordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid password data", details: parsed.error.flatten() }, { status: 400 });
  }
  const student = await prisma.student.findUnique({ where: { id: user.id } });
  if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });
  if (!verifyPassword(parsed.data.currentPassword, student.passwordHash)) {
    return NextResponse.json({ error: "Current password is incorrect" }, { status: 401 });
  }
  await prisma.student.update({
    where: { id: user.id },
    data: { passwordHash: hashPassword(parsed.data.newPassword) },
  });
  return NextResponse.json({ ok: true });
}
