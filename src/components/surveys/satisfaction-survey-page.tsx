"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Send } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { useToast } from "@/components/toast/toast-provider";
import {
  completionPercentage, SATISFACTION_SURVEY, SATISFACTION_QUESTIONS, satisfactionQuestionCount,
  toSubmittedView, unansweredIds, type SubmittedSurveyView,
} from "@/lib/surveys";
import { SubmittedSurveysReceipt } from "./submitted-surveys-receipt";

interface SurveyRow {
  survey: string;
  response: string;
  submitted: boolean;
}

export const FALLBACK_SUBMITTED: SubmittedSurveyView[] = [
  toSubmittedView(SATISFACTION_SURVEY, JSON.stringify({ answers: { "teach-clarity": 4, "teach-engagement": 5, "infra-classrooms": 4 }, comments: "Good labs this semester." }), true),
];

export function SatisfactionSurveyPage() {
  const { showToast } = useToast();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [comments, setComments] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [submittedSurveys, setSubmittedSurveys] = useState<SubmittedSurveyView[]>(FALLBACK_SUBMITTED);
  const total = satisfactionQuestionCount();
  const completion = completionPercentage(answers, total);
  const allQuestions = useMemo(() => SATISFACTION_QUESTIONS.flatMap((c) => c.questions), []);

  useEffect(() => {
    let active = true;
    fetch("/api/surveys")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { surveys?: SurveyRow[] };
        if (active && data.surveys) {
          setSubmittedSurveys(data.surveys.filter((s) => s.submitted).map((s) => toSubmittedView(s.survey, s.response, s.submitted)));
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const missing = unansweredIds(allQuestions, answers);
    if (missing.length > 0) {
      setError(`Please rate all questions (${missing.length} remaining).`);
      return;
    }
    setError(null);
    try {
      const res = await fetch("/api/surveys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ survey: SATISFACTION_SURVEY, answers, comments: comments.trim() }),
      });
      const data = (await res.json().catch(() => null)) as { survey?: SurveyRow; error?: string } | null;
      if (!res.ok || !data?.survey) {
        setError(data?.error ?? "Could not submit the survey.");
        return;
      }
      const view = toSubmittedView(data.survey.survey, data.survey.response, data.survey.submitted);
      setSubmittedSurveys((prev) => [view, ...prev.filter((s) => s.survey !== view.survey)]);
      setJustSubmitted(true);
      showToast("Success", "Satisfaction survey submitted!");
    } catch {
      setError("Network error. Please try again.");
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell title="Student Satisfaction Survey" description="Rate each statement from 1 (Poor) to 5 (Excellent).">
        <div className="mt-5">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
            <span>Completion</span>
            <span>{completion}%</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-stepperPanel" role="progressbar" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100} aria-label="Survey completion">
            <div className="h-full rounded-full bg-tabActive transition-all" style={{ width: `${completion}%` }} />
          </div>
        </div>

        {justSubmitted ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-green-50 p-4" role="status">
            <BadgeCheck className="h-6 w-6 shrink-0 text-green-700" aria-hidden />
            <div>
              <h2 className="font-serif font-bold text-green-900">Thank you — survey submitted!</h2>
              <p className="text-sm text-green-800">Your responses have been recorded. See the receipt below; duplicate submissions are prevented.</p>
            </div>
          </div>
        ) : null}

        <form onSubmit={submit} className="mt-5 space-y-6" noValidate>
          {SATISFACTION_QUESTIONS.map((category) => (
            <fieldset key={category.category}>
              <legend className="font-serif text-base font-bold text-headingOrange">{category.category}</legend>
              <div className="mt-2 space-y-3">
                {category.questions.map((q) => (
                  <div key={q.id} className="rounded-xl border border-cardBorder p-3">
                    <p id={`${q.id}-label`} className="text-sm font-medium text-slate-800">{q.text}</p>
                    <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-labelledby={`${q.id}-label`}>
                      {[1, 2, 3, 4, 5].map((value) => (
                        <label key={value} className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold ${answers[q.id] === value ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50"}`}>
                          <span className="sr-only">Rate {q.text}</span>
                          <input type="radio" name={q.id} value={value} checked={answers[q.id] === value}
                            onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: value }))} className="h-3.5 w-3.5 accent-[#00C0EF]" />
                          {value}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>
          ))}

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Comments (optional)</span>
            <textarea value={comments} onChange={(e) => setComments(e.target.value)} rows={3} placeholder="Anything you would like the institute to know?" className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive" />
          </label>

          {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

          <div className="flex justify-end">
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
              <Send className="h-4 w-4" aria-hidden /> Submit Survey
            </button>
          </div>
        </form>
      </PageShell>
      <SubmittedSurveysReceipt surveys={submittedSurveys} />
    </motion.div>
  );
}
