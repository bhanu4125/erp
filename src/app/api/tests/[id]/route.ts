import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { parseQuestions } from "@/lib/tests";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const test = await prisma.onlineTest.findFirst({ where: { id: params.id, studentId: user.id } });
  if (!test) return NextResponse.json({ error: "Test not found" }, { status: 404 });
  const { questionsJson: _q, answersJson: _a, ...summary } = test;
  void _q;
  void _a;
  return NextResponse.json({ test: summary, questions: parseQuestions(test.questionsJson) });
}
