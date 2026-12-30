import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (name: string) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => { cookieJar.set(name, value); },
  }),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    achievement: {
      findMany: vi.fn(async () => [{ id: "a1", title: "SIH Finalist", category: "Hackathon", date: "2026-03-15" }]),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "a2", ...args.data })),
      deleteMany: vi.fn(async () => ({ count: 1 })),
    },
    internship: {
      findMany: vi.fn(async () => [{ id: "i1", company: "TechM", role: "Intern", status: "Completed", stipend: 15000, mode: "Remote", duration: "", vivaStatus: "Completed", offerLetterName: "" }]),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "i2", ...args.data })),
      findFirst: vi.fn(async () => ({ id: "i1" })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "i1", ...args.data })),
      deleteMany: vi.fn(async () => ({ count: 1 })),
    },
  },
}));

import { GET as getAchievements, POST as postAchievement, DELETE as deleteAchievement } from "../route";
import { GET as getInternships, POST as postInternship, PATCH as patchInternship, DELETE as deleteInternship } from "../../internships/route";
import { createToken } from "@/lib/auth";

function jsonRequest(body: unknown, method = "POST"): Request {
  return new Request("http://localhost/api/student/growth", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "stu1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("achievements API", () => {
  it("lists, creates, validates and deletes", async () => {
    expect((await getAchievements()).status).toBe(200);
    expect((await postAchievement(jsonRequest({ title: "AWS CP", category: "Certification", date: "2026-05-20", issuer: "AWS" }))).status).toBe(201);
    expect((await postAchievement(jsonRequest({ title: "", category: "Certification", date: "2026-05-20" }))).status).toBe(400);
    expect((await postAchievement(jsonRequest({ title: "X", category: "Other", date: "20-05-2026" }))).status).toBe(400);
    expect((await deleteAchievement(new Request("http://localhost/api/student/achievements?id=a1", { method: "DELETE" }))).status).toBe(200);
  });
});

describe("internships API", () => {
  it("lists, creates, patches and deletes with validation", async () => {
    expect((await getInternships()).status).toBe(200);
    expect((await postInternship(jsonRequest({ company: "Zoho", role: "Frontend Intern", mode: "Onsite", stipend: 20000 }))).status).toBe(201);
    expect((await postInternship(jsonRequest({ company: "Zoho", role: "Frontend Intern", mode: "Hybrid", stipend: 20000 }))).status).toBe(400);
    expect((await postInternship(jsonRequest({ company: "Zoho", role: "Frontend Intern", stipend: -5 }))).status).toBe(400);
    expect((await patchInternship(jsonRequest({ id: "i1", status: "Completed", vivaStatus: "Completed" }, "PATCH"))).status).toBe(200);
    expect((await deleteInternship(new Request("http://localhost/api/student/internships?id=i1", { method: "DELETE" }))).status).toBe(200);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await getAchievements()).status).toBe(401);
    expect((await getInternships()).status).toBe(401);
  });
});
