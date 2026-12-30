"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { useToast } from "@/components/toast/toast-provider";
import { cn } from "@/lib/utils";
import {
  completionPercentage, COURSE_END_SUBJECTS, COURSE_END_SURVEY, COURSE_OUTCOMES,
  toSubmittedView, type SubmittedSurveyView,
} from "@/lib/surveys";
import { SubmittedSurveysReceipt } from "./submitted-surveys-receipt";

interface SurveyRow {
  survey: string;
  response: string;
  submitted: boolean;
}

export function CourseEndSurveyPage() {
  const { showToast } = useToast();
  const [subject, setSubject] = useState<string>(COURSE_END_SUBJECTS[0] ?? "Machine Learning");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [comments, setComments] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [submittedSurveys, setSubmittedSurveys] = useState<SubmittedSurveyView[]>([]);
  const completion = completionPercentage(answers, COURSE_OUTCOMES.length);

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
    if (Object.keys(answers).length < COURSE_OUTCOMES.length) {
      setError("Please rate all five course outcomes before submitting.");
      return;
    }
    setError(null);
    try {
      const res = await fetch("/api/surveys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ survey: COURSE_END_SURVEY, answers, subject, comments: comments.trim() }),
      });
      const data = (await res.json().catch(() => null)) as { survey?: SurveyRow; error?: string } | null;
      if (!res.ok || !data?.survey) {
        setError(data?.error ?? "Could not submit the survey.");
        return;
      }
      const view = toSubmittedView(data.survey.survey, data.survey.response, data.survey.submitted);
      setSubmittedSurveys((prev) => [view, ...prev.filter((s) => s.survey !== view.survey)]);
      setJustSubmitted(true);
      showToast("Success", "Course End Survey submitted!");
    } catch {
      setError("Network error. Please try again.");
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell
        title="Course End Survey"
        description="Rate how well the course outcomes (CO1–CO5) were achieved."
        actions={
          <span className={cn("rounded-full px-3 py-1 text-xs font-bold", completion === 100 ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800")}>
            {Object.keys(answers).length}/{COURSE_OUTCOMES.length} outcomes rated
          </span>
        }
      >
        {justSubmitted ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-green-50 p-4" role="status">
            <BadgeCheck className="h-6 w-6 shrink-0 text-green-700" aria-hidden />
            <div>
              <h2 className="font-serif font-bold text-green-900">Course End Survey submitted for {subject}!</h2>
              <p className="text-sm text-green-800">Your CO ratings for {subject} have been recorded.</p>
            </div>
          </div>
        ) : null}

        <form onSubmit={submit} className="mt-5 space-y-5" noValidate>
          <label className="block max-w-md">
            <span className="mb-1 block text-sm font-medium text-slate-700">Subject</span>
            <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Select subject" className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive">
              {COURSE_END_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-cardBorder text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-3">Outcome</th>
                  {[1, 2, 3, 4, 5].map((v) => <th key={v} className="px-2 py-2 text-center">{v}</th>)}
                </tr>
              </thead>
              <tbody>
                {COURSE_OUTCOMES.map((co) => (
                  <tr key={co.id} className="border-b border-slate-100 hover:bg-stepperPanel">
                    <td className="py-3 pr-3">
                      <b className="text-academicNavy">{co.label}</b>
                      <span className="block text-slate-600">{co.text}</span>
                    </td>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <td key={value} className="px-2 py-3 text-center">
                        <label className="inline-flex cursor-pointer items-center justify-center">
                          <span className="sr-only">Rate {co.label} as {value}</span>
                          <input type="radio" name={co.id} value={value} checked={answers[co.id] === value}
                            onChange={() => setAnswers((prev) => ({ ...prev, [co.id]: value }))} className="h-4 w-4 accent-[#00C0EF]" />
                        </label>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500">Scale: 1 = Poor · 2 = Fair · 3 = Good · 4 = Very Good · 5 = Excellent</p>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Comments (optional)</span>
            <textarea value={comments} onChange={(e) => setComments(e.target.value)} rows={2} placeholder="Suggestions to improve the course…" className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive" />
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
