import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { noteCreateSchema, notePatchSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const params = new URL(request.url).searchParams;
  const subject = params.get("subject") ?? undefined;
  const semester = params.get("semester") ?? undefined;
  const q = params.get("q") ?? undefined;
  const bookmarkedParam = params.get("bookmarked");
  const bookmarked = bookmarkedParam === "true" ? true : bookmarkedParam === "false" ? false : undefined;
  const notes = await prisma.studyNote.findMany({
    where: {
      studentId: user.id,
      ...(subject ? { subject: { contains: subject } } : {}),
      ...(semester ? { semester } : {}),
      ...(q ? { title: { contains: q } } : {}),
      ...(bookmarked !== undefined ? { bookmarked } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ notes });
}

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = noteCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid note data", details: parsed.error.flatten() }, { status: 400 });
  }
  const note = await prisma.studyNote.create({
    data: { studentId: user.id, ...parsed.data, fileUrl: parsed.data.fileUrl ?? "" },
  });
  return NextResponse.json({ note }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = notePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid note update", details: parsed.error.flatten() }, { status: 400 });
  }
  const existing = await prisma.studyNote.findFirst({ where: { id: parsed.data.id, studentId: user.id } });
  if (!existing) return NextResponse.json({ error: "Note not found" }, { status: 404 });
  const note = await prisma.studyNote.update({
    where: { id: parsed.data.id },
    // PATCH with only an id toggles the bookmark; an explicit value wins.
    data: { bookmarked: parsed.data.bookmarked ?? !existing.bookmarked, title: parsed.data.title },
  });
  return NextResponse.json({ note });
}

export async function DELETE(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Note id is required" }, { status: 400 });
  await prisma.studyNote.deleteMany({ where: { id, studentId: user.id } });
  return NextResponse.json({ ok: true });
}
