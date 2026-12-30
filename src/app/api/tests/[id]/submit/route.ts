import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { evaluateAnswers, parseQuestions } from "@/lib/tests";

const submitSchema = z.object({
  answers: z.record(z.string(), z.number().int().min(-1).max(20)).default({}),
});

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission", details: parsed.error.flatten() }, { status: 400 });
  }
  const test = await prisma.onlineTest.findFirst({ where: { id: params.id, studentId: user.id } });
  if (!test) return NextResponse.json({ error: "Test not found" }, { status: 404 });
  if (test.status === "Completed" || test.status === "Submitted") {
    return NextResponse.json({ error: "Test already submitted" }, { status: 409 });
  }
  const questions = parseQuestions(test.questionsJson);
  const evaluation = evaluateAnswers(questions, parsed.data.answers);
  const updated = await prisma.onlineTest.update({
    where: { id: test.id },
    data: {
      score: evaluation.score,
      total: evaluation.total,
      status: "Submitted",
      answersJson: JSON.stringify(parsed.data.answers),
    },
    select: { id: true, title: true, subject: true, score: true, total: true, status: true, durationMinutes: true, startsAt: true, endsAt: true },
  });
  return NextResponse.json({ test: updated, evaluation });
}
