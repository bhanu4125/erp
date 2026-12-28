import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { historyPatchSchema } from "@/lib/validation";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const student = await prisma.student.findUnique({
    where: { id: user.id },
    select: {
      collegeInfo: true, collegeBoard: true, collegeMarks: true,
      schoolInfo: true, schoolBoard: true, schoolMarks: true,
    },
  });
  if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });
  return NextResponse.json({ history: student });
}

async function upsertHistory(kind: "college" | "school", info: string, board: string, marks: string, userId: string) {
  const data =
    kind === "college"
      ? { collegeInfo: info, collegeBoard: board, collegeMarks: marks }
      : { schoolInfo: info, schoolBoard: board, schoolMarks: marks };
  return prisma.student.update({ where: { id: userId }, data });
}

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = historyPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid history data", details: parsed.error.flatten() }, { status: 400 });
  }
  const { kind, info, board, marks } = parsed.data;
  await upsertHistory(kind, info, board, marks, user.id);
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function PATCH(request: Request) {
  return POST(request);
}
