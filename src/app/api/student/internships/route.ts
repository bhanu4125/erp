import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { internshipCreateSchema, internshipPatchSchema } from "@/lib/validation";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const internships = await prisma.internship.findMany({
    where: { studentId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ internships });
}

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = internshipCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid internship data", details: parsed.error.flatten() }, { status: 400 });
  }
  const internship = await prisma.internship.create({
    data: { studentId: user.id, ...parsed.data, offerLetterName: parsed.data.offerLetterName ?? "" },
  });
  return NextResponse.json({ internship }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = internshipPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid internship update", details: parsed.error.flatten() }, { status: 400 });
  }
  const { id, ...data } = parsed.data;
  const existing = await prisma.internship.findFirst({ where: { id, studentId: user.id } });
  if (!existing) return NextResponse.json({ error: "Internship not found" }, { status: 404 });
  const internship = await prisma.internship.update({ where: { id }, data });
  return NextResponse.json({ internship });
}

export async function DELETE(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Internship id is required" }, { status: 400 });
  const result = await prisma.internship.deleteMany({ where: { id, studentId: user.id } });
  if (result.count === 0) return NextResponse.json({ error: "Internship not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
