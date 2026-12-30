import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { bankPatchSchema } from "@/lib/validation";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const student = await prisma.student.findUnique({
    where: { id: user.id },
    select: { bankHolder: true, bankName: true, bankBranch: true, bankAccount: true, bankIfsc: true },
  });
  if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });
  return NextResponse.json({ bank: student });
}

export async function PATCH(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = bankPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bank details", details: parsed.error.flatten() }, { status: 400 });
  }
  const student = await prisma.student.update({
    where: { id: user.id },
    data: { ...parsed.data, bankIfsc: parsed.data.bankIfsc.toUpperCase() },
    select: { bankHolder: true, bankName: true, bankBranch: true, bankAccount: true, bankIfsc: true },
  });
  return NextResponse.json({ bank: student });
}
