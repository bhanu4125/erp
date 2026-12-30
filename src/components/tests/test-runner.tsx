"use client";

import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Flag, Send, Timer } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";
import { cn } from "@/lib/utils";
import {
  evaluateAnswers, formatCountdown, paletteStateFor,
  type OnlineTestSummary, type TestEvaluation, type TestQuestion,
} from "@/lib/tests";

export const FALLBACK_QUESTIONS: TestQuestion[] = [
  { id: "q1", question: "Which algorithm is supervised?", options: ["K-Means", "Linear Regression", "PCA", "Apriori"], correctIndex: 1 },
  { id: "q2", question: "What does overfitting mean?", options: ["High bias", "Memorising training data", "Too few features", "Slow training"], correctIndex: 1 },
  { id: "q3", question: "Which metric suits imbalanced classification?", options: ["Accuracy", "MSE", "F1-score", "SSE"], correctIndex: 2 },
  { id: "q4", question: "K-Means needs which input upfront?", options: ["Number of clusters", "Labels", "Learning rate", "Epochs"], correctIndex: 0 },
  { id: "q5", question: "Gradient descent minimises what?", options: ["Weights", "Loss function", "Dataset size", "Features"], correctIndex: 1 },
];

export const FALLBACK_RUNNER_TEST: OnlineTestSummary = {
  id: "test-ml-quiz", title: "Machine Learning - Unit 1 Quiz", subject: "Machine Learning",
  score: null, total: 5, status: "Not Started", durationMinutes: 30, startsAt: "2026-08-03", endsAt: "2026-12-31",
};

interface TestRunnerProps {
  testId: string;
}

export function TestRunner({ testId }: TestRunnerProps) {
  const { showToast } = useToast();
  const [test, setTest] = useState<OnlineTestSummary>(FALLBACK_RUNNER_TEST);
  const [questions, setQuestions] = useState<TestQuestion[]>(FALLBACK_QUESTIONS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set());
  const [evaluation, setEvaluation] = useState<TestEvaluation | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/tests/${testId}`)
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { test?: OnlineTestSummary; questions?: TestQuestion[] };
        if (!active) return;
        if (data.test) setTest(data.test);
        if (data.questions && data.questions.length > 0) setQuestions(data.questions);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [testId]);

  const submit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/tests/${testId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = (await res.json().catch(() => null)) as { evaluation?: TestEvaluation; error?: string } | null;
      if (res.ok && data?.evaluation) {
        setEvaluation(data.evaluation);
      } else {
        // Offline/demo fallback: score locally so the breakdown still shows.
        setEvaluation(evaluateAnswers(questions, answers));
        if (!res.ok) showToast("Submitted locally", "Server could not record the attempt; showing local score.");
      }
    } catch {
      setEvaluation(evaluateAnswers(questions, answers));
    } finally {
      setSubmitting(false);
    }
  }, [answers, questions, testId, showToast]);

  const totalSeconds = test.durationMinutes * 60;
  const [remaining, setRemaining] = useState(totalSeconds);
  useEffect(() => { setRemaining(totalSeconds); }, [totalSeconds]);

  useEffect(() => {
    if (evaluation) return;
    const timer = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void submit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [evaluation, submit]);

  const current = questions[currentIndex];
  const counts = useMemo(() => {
    let answered = 0;
    let markedCount = 0;
    for (const q of questions) {
      if (typeof answers[q.id] === "number" && answers[q.id] >= 0) answered += 1;
      if (marked.has(q.id)) markedCount += 1;
    }
    return { answered, markedCount, unvisited: questions.length - answered - markedCount };
  }, [questions, answers, marked]);

  if (!current) {
    return (
      <PageShell title={test.title} description={test.subject}>
        <p className="mt-4 text-sm text-slate-600">No questions are available for this test yet.</p>
      </PageShell>
    );
  }

  function selectOption(optionIndex: number) {
    setAnswers((prev) => ({ ...prev, [current.id]: optionIndex }));
  }

  function toggleMarked() {
    setMarked((prev) => {
      const next = new Set(prev);
      if (next.has(current.id)) next.delete(current.id);
      else next.add(current.id);
      return next;
    });
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell
        title={test.title}
        description={`${test.subject} · ${questions.length} questions`}
        actions={
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold", remaining <= 60 ? "bg-red-100 text-red-800" : "bg-stepperPanel text-stepperBlue")} role="timer" aria-label={`Time remaining ${formatCountdown(remaining)}`}>
            <Timer className="h-4 w-4" aria-hidden /> {formatCountdown(remaining)}
          </span>
        }
      >
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_260px]">
          <section aria-labelledby="current-question-heading">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Question {currentIndex + 1} of {questions.length}</p>
            <h2 id="current-question-heading" className="mt-2 font-serif text-lg font-bold leading-snug text-academicNavy">{current.question}</h2>
            <div className="mt-4 space-y-2" role="radiogroup" aria-label="Answer options">
              {current.options.map((option, idx) => (
                <label key={option} className={cn("flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm", answers[current.id] === idx ? "border-tabActive bg-tabActive/10 font-semibold" : "border-cardBorder hover:bg-slate-50")}>
                  <input type="radio" name={`question-${current.id}`} checked={answers[current.id] === idx} onChange={() => selectOption(idx)} className="accent-[#00C0EF]" />
                  {option}
                </label>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))} disabled={currentIndex === 0} className="inline-flex items-center gap-1.5 rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold disabled:opacity-50">
                <ArrowLeft className="h-4 w-4" aria-hidden /> Previous
              </button>
              <button type="button" onClick={toggleMarked} aria-pressed={marked.has(current.id)} className={cn("inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-semibold", marked.has(current.id) ? "border-headingOrange bg-headingOrange text-white" : "border-cardBorder hover:bg-slate-50")}>
                <Flag className="h-4 w-4" aria-hidden /> {marked.has(current.id) ? "Marked for review" : "Mark for review"}
              </button>
              <button type="button" onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))} disabled={currentIndex === questions.length - 1} className="inline-flex items-center gap-1.5 rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold disabled:opacity-50">
                Next <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
              <button type="button" onClick={() => void submit()} disabled={submitting} className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
                <Send className="h-4 w-4" aria-hidden /> {submitting ? "Submitting…" : "Submit Test"}
              </button>
            </div>
          </section>

          <aside aria-labelledby="palette-heading" className="rounded-xl bg-stepperPanel p-4">
            <h3 id="palette-heading" className="text-xs font-bold uppercase tracking-wide text-slate-500">Question palette</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {questions.map((q, idx) => {
                const state = paletteStateFor(q.id, answers, marked, current.id);
                return (
                  <button key={q.id} type="button" onClick={() => setCurrentIndex(idx)} aria-label={`Question ${idx + 1} (${state})`} aria-current={idx === currentIndex ? "true" : undefined}
                    className={cn("h-9 w-9 rounded-full text-xs font-bold", state === "answered" && "bg-green-600 text-white", state === "marked" && "bg-headingOrange text-white", state === "current" && "bg-tabActive text-white ring-2 ring-stepperBlue ring-offset-2", state === "unvisited" && "bg-white text-slate-600 ring-1 ring-cardBorder")}>
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <dl className="mt-4 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between"><dt>Answered</dt><dd className="font-bold">{counts.answered}</dd></div>
              <div className="flex justify-between"><dt>Marked for review</dt><dd className="font-bold">{counts.markedCount}</dd></div>
              <div className="flex justify-between"><dt>Unvisited</dt><dd className="font-bold">{counts.unvisited}</dd></div>
            </dl>
          </aside>
        </div>
      </PageShell>

      <Modal open={evaluation !== null} onClose={() => setEvaluation(null)} title="Test Result">
        {evaluation ? (
          <div className="space-y-4">
            <p className="text-center font-serif text-3xl font-black text-academicNavy">
              {evaluation.score}<span className="text-slate-400">/{evaluation.total}</span>
            </p>
            <p className="text-center text-sm text-slate-600">{evaluation.percentage}% scored</p>
            <ul className="space-y-2">
              {evaluation.results.map((result, idx) => {
                const q = questions[idx];
                return (
                  <li key={result.questionId} className={cn("rounded-xl px-3 py-2 text-sm", result.isCorrect ? "bg-green-50 text-green-900" : "bg-red-50 text-red-900")}>
                    <b>Q{idx + 1}.</b> {q?.question} — {result.isCorrect ? "Correct" : `Correct answer: ${q?.options[result.correctIndex] ?? ""}`}
                  </li>
                );
              })}
            </ul>
            <div className="flex justify-end">
              <button type="button" onClick={() => setEvaluation(null)} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">Done</button>
            </div>
          </div>
        ) : null}
      </Modal>
    </motion.div>
  );
}
