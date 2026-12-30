import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { documentCreateSchema, documentPatchSchema } from "@/lib/validation";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const documents = await prisma.studentDocument.findMany({
    where: { studentId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ documents });
}

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = documentCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid document data", details: parsed.error.flatten() }, { status: 400 });
  }
  const document = await prisma.studentDocument.create({
    data: { studentId: user.id, ...parsed.data, fileUrl: parsed.data.fileUrl ?? "" },
  });
  return NextResponse.json({ document }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Document id is required" }, { status: 400 });
  const result = await prisma.studentDocument.deleteMany({ where: { id, studentId: user.id } });
  if (result.count === 0) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = documentPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid document update", details: parsed.error.flatten() }, { status: 400 });
  }
  const existing = await prisma.studentDocument.findFirst({ where: { id: parsed.data.id, studentId: user.id } });
  if (!existing) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  const document = await prisma.studentDocument.update({
    where: { id: parsed.data.id },
    data: { verified: parsed.data.verified, name: parsed.data.name },
  });
  return NextResponse.json({ document });
}
