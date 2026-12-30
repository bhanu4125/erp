export interface TestQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface OnlineTestSummary {
  id: string;
  title: string;
  subject: string;
  score: number | null;
  total: number;
  status: string;
  durationMinutes: number;
  startsAt: string;
  endsAt: string;
}

export interface QuestionResult {
  questionId: string;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
}

export interface TestEvaluation {
  score: number;
  total: number;
  percentage: number;
  results: QuestionResult[];
}

/** Parses the stored questions JSON, tolerating malformed seed data. */
export function parseQuestions(json: string): TestQuestion[] {
  try {
    const parsed: unknown = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (q): q is TestQuestion =>
        typeof q === "object" && q !== null &&
        typeof (q as TestQuestion).id === "string" &&
        typeof (q as TestQuestion).question === "string" &&
        Array.isArray((q as TestQuestion).options) &&
        typeof (q as TestQuestion).correctIndex === "number"
    );
  } catch {
    return [];
  }
}

/** Scores submitted answers (questionId -> option index, -1/unanswered = skipped). 1 mark per correct answer. */
export function evaluateAnswers(questions: TestQuestion[], answers: Record<string, number>): TestEvaluation {
  const results = questions.map((q) => {
    const raw = answers[q.id];
    const selected = typeof raw === "number" && raw >= 0 ? raw : null;
    return {
      questionId: q.id,
      selectedIndex: selected,
      correctIndex: q.correctIndex,
      isCorrect: selected !== null && selected === q.correctIndex,
    };
  });
  const score = results.filter((r) => r.isCorrect).length;
  const total = questions.length;
  return { score, total, percentage: total === 0 ? 0 : Math.round((score / total) * 1000) / 10, results };
}

/** Formats a countdown in seconds as MM:SS (expands to H:MM:SS past an hour only via minutes > 59). */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export type PaletteState = "answered" | "marked" | "unvisited" | "current";

export function paletteStateFor(questionId: string, answers: Record<string, number>, marked: ReadonlySet<string>, currentId: string): PaletteState {
  if (questionId === currentId) return "current";
  if (marked.has(questionId)) return "marked";
  if (typeof answers[questionId] === "number" && answers[questionId] >= 0) return "answered";
  return "unvisited";
}

/** Derives active/upcoming/completed bucket from status + window strings. */
export function testBucket(test: Pick<OnlineTestSummary, "status" | "startsAt" | "endsAt">, today: string): "active" | "upcoming" | "completed" {
  if (test.status === "Completed" || test.status === "Submitted") return "completed";
  if (test.startsAt && today < test.startsAt) return "upcoming";
  return "active";
}
