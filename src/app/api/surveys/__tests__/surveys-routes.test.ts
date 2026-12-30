import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (name: string) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => { cookieJar.set(name, value); },
  }),
}));

const state = { submitted: false };

vi.mock("@/lib/prisma", () => ({
  prisma: {
    surveyResponse: {
      findMany: vi.fn(async () => [{ id: "s1", survey: "Student Satisfaction Survey", response: "{}", submitted: true }]),
      findFirst: vi.fn(async () => ({ id: "s1", survey: "Student Satisfaction Survey", response: "{}", submitted: state.submitted })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "s1", survey: "Student Satisfaction Survey", submitted: true, ...args.data })),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "s2", ...args.data })),
    },
  },
}));

import { GET, POST } from "../route";
import { createToken } from "@/lib/auth";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/surveys", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  state.submitted = false;
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "stu1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("surveys API", () => {
  it("lists surveys and accepts a valid submission", async () => {
    expect((await GET()).status).toBe(200);
    const res = await POST(jsonRequest({ survey: "Course End Survey", answers: { CO1: 5, CO2: 4 }, subject: "Machine Learning", comments: "Great" }));
    expect(res.status).toBe(201);
  });

  it("rejects duplicates, out-of-range ratings and unknown surveys", async () => {
    state.submitted = true;
    expect((await POST(jsonRequest({ survey: "Student Satisfaction Survey", answers: { a: 5 } }))).status).toBe(409);
    state.submitted = false;
    expect((await POST(jsonRequest({ survey: "Student Satisfaction Survey", answers: { a: 9 } }))).status).toBe(400);
    expect((await POST(jsonRequest({ survey: "Unknown Survey", answers: { a: 5 } }))).status).toBe(400);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await GET()).status).toBe(401);
  });
});
