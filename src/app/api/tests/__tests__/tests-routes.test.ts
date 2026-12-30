import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (name: string) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => { cookieJar.set(name, value); },
  }),
}));

const QUESTIONS_JSON = JSON.stringify([
  { id: "q1", question: "Supervised?", options: ["K-Means", "Linear Regression"], correctIndex: 1 },
  { id: "q2", question: "Overfitting?", options: ["Bias", "Memorising data"], correctIndex: 1 },
]);

vi.mock("@/lib/prisma", () => ({
  prisma: {
    onlineTest: {
      findMany: vi.fn(async () => [{ id: "t1", title: "ML Quiz", subject: "ML", score: null, total: 2, status: "Not Started", durationMinutes: 30, startsAt: "", endsAt: "" }]),
      findFirst: vi.fn(async () => ({ id: "t1", title: "ML Quiz", subject: "ML", score: null, total: 2, status: "Not Started", durationMinutes: 30, startsAt: "", endsAt: "", questionsJson: QUESTIONS_JSON, answersJson: "{}" })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "t1", title: "ML Quiz", subject: "ML", status: "Submitted", durationMinutes: 30, startsAt: "", endsAt: "", ...args.data })),
    },
  },
}));

import { GET as getTests } from "../route";
import { GET as getTest } from "../[id]/route";
import { POST as submitTest } from "../[id]/submit/route";
import { createToken } from "@/lib/auth";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/tests/t1/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "s1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("tests API", () => {
  it("lists tests and returns parsed questions without leaking answer storage", async () => {
    const list = (await (await getTests()).json()) as { tests: Array<{ id: string }> };
    expect(list.tests[0]?.id).toBe("t1");
    const detail = (await (await getTest(new Request("http://localhost/api/tests/t1"), { params: { id: "t1" } })).json()) as {
      questions: Array<{ id: string }>;
      test: Record<string, unknown>;
    };
    expect(detail.questions).toHaveLength(2);
    expect(detail.test.answersJson).toBeUndefined();
  });

  it("scores submissions and rejects invalid payloads", async () => {
    const res = await submitTest(jsonRequest({ answers: { q1: 1, q2: 0 } }), { params: { id: "t1" } });
    expect(res.status).toBe(200);
    const data = (await res.json()) as { evaluation: { score: number; total: number } };
    expect(data.evaluation).toMatchObject({ score: 1, total: 2 });
    expect((await submitTest(jsonRequest({ answers: { q1: "x" } }), { params: { id: "t1" } })).status).toBe(400);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await getTests()).status).toBe(401);
  });
});
