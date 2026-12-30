import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { surveyPostSchema } from "@/lib/validation";
import type { SurveySubmissionPayload } from "@/lib/surveys";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const surveys = await prisma.surveyResponse.findMany({
    where: { studentId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ surveys });
}

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = surveyPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid survey submission", details: parsed.error.flatten() }, { status: 400 });
  }
  const payload: SurveySubmissionPayload = {
    answers: parsed.data.answers,
    comments: parsed.data.comments ?? "",
    subject: parsed.data.subject ?? "",
  };
  const existing = await prisma.surveyResponse.findFirst({
    where: { studentId: user.id, survey: parsed.data.survey },
  });
  if (existing?.submitted) {
    return NextResponse.json({ error: "This survey has already been submitted" }, { status: 409 });
  }
  const survey = existing
    ? await prisma.surveyResponse.update({
        where: { id: existing.id },
        data: { response: JSON.stringify(payload), submitted: true },
      })
    : await prisma.surveyResponse.create({
        data: { studentId: user.id, survey: parsed.data.survey, response: JSON.stringify(payload), submitted: true },
      });
  return NextResponse.json({ survey }, { status: 201 });
}
