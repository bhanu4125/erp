export const SATISFACTION_SURVEY = "Student Satisfaction Survey" as const;
export const COURSE_END_SURVEY = "Course End Survey" as const;
export const SURVEY_NAMES = [SATISFACTION_SURVEY, COURSE_END_SURVEY] as const;
export type SurveyName = (typeof SURVEY_NAMES)[number];

export interface SurveyQuestion {
  id: string;
  text: string;
}

export interface SurveyCategory {
  category: string;
  questions: SurveyQuestion[];
}

export const SATISFACTION_QUESTIONS: SurveyCategory[] = [
  {
    category: "Teaching & Learning",
    questions: [
      { id: "teach-clarity", text: "Faculty explain concepts clearly and at a comfortable pace." },
      { id: "teach-engagement", text: "Classes are engaging and encourage participation." },
      { id: "teach-feedback", text: "Feedback on assignments and tests is timely and useful." },
    ],
  },
  {
    category: "Infrastructure & Facilities",
    questions: [
      { id: "infra-classrooms", text: "Classrooms and laboratories are well maintained." },
      { id: "infra-internet", text: "Internet and Wi-Fi facilities meet learning needs." },
    ],
  },
  {
    category: "Library & Resources",
    questions: [
      { id: "library-books", text: "Library resources support my coursework." },
      { id: "library-hours", text: "Library timings and access are convenient." },
    ],
  },
  {
    category: "Support & Placements",
    questions: [
      { id: "support-mentoring", text: "Mentoring and counselling support is effective." },
    ],
  },
];

export const COURSE_END_SUBJECTS = [
  "Machine Learning",
  "Web Technologies",
  "Compiler Design",
  "Cloud Computing",
  "Data Science",
] as const;

export interface CourseOutcome {
  id: string;
  label: string;
  text: string;
}

export const COURSE_OUTCOMES: CourseOutcome[] = [
  { id: "CO1", label: "CO1", text: "Remember and understand core concepts of the course." },
  { id: "CO2", label: "CO2", text: "Apply concepts to solve problems confidently." },
  { id: "CO3", label: "CO3", text: "Analyse given problems and choose suitable methods." },
  { id: "CO4", label: "CO4", text: "Design and develop solutions using modern tools." },
  { id: "CO5", label: "CO5", text: "Communicate outcomes and work effectively in a team." },
];

export interface SurveySubmissionPayload {
  answers: Record<string, number>;
  comments?: string;
  subject?: string;
}

export function satisfactionQuestionCount(): number {
  return SATISFACTION_QUESTIONS.reduce((sum, c) => sum + c.questions.length, 0);
}

export function completionPercentage(answers: Record<string, number>, total: number): number {
  if (total <= 0) return 0;
  const answered = Object.values(answers).filter((v) => v >= 1 && v <= 5).length;
  return Math.round((Math.min(answered, total) / total) * 100);
}

export function unansweredIds(questions: SurveyQuestion[], answers: Record<string, number>): string[] {
  return questions.filter((q) => !(answers[q.id] !== undefined && answers[q.id] >= 1 && answers[q.id] <= 5)).map((q) => q.id);
}

/** Parses a stored survey response JSON payload, tolerating legacy plain-text responses. */
export function parseSurveyResponse(raw: string): SurveySubmissionPayload {
  if (!raw) return { answers: {} };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return { answers: {} };
    const obj = parsed as { answers?: unknown; comments?: unknown; subject?: unknown };
    const answers: Record<string, number> = {};
    if (typeof obj.answers === "object" && obj.answers !== null) {
      for (const [key, value] of Object.entries(obj.answers as Record<string, unknown>)) {
        if (typeof value === "number") answers[key] = value;
      }
    }
    return {
      answers,
      comments: typeof obj.comments === "string" ? obj.comments : undefined,
      subject: typeof obj.subject === "string" ? obj.subject : undefined,
    };
  } catch {
    return { answers: {} };
  }
}

export interface SubmittedSurveyView {
  survey: string;
  submitted: boolean;
  payload: SurveySubmissionPayload;
  totalQuestions: number;
  completion: number;
}

export function toSubmittedView(survey: string, rawResponse: string, submitted: boolean): SubmittedSurveyView {
  const payload = parseSurveyResponse(rawResponse);
  const total = survey === COURSE_END_SURVEY ? COURSE_OUTCOMES.length : satisfactionQuestionCount();
  return { survey, submitted, payload, totalQuestions: total, completion: completionPercentage(payload.answers, total) };
}
