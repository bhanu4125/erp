import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (name: string) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => { cookieJar.set(name, value); },
  }),
}));

const records = [
  { id: "a1", studentId: "s1", subject: "Machine Learning", date: "2026-08-03", period: 1, status: "PRESENT", semester: "4-1" },
  { id: "a2", studentId: "s1", subject: "Machine Learning", date: "2026-08-04", period: 1, status: "ABSENT", semester: "4-1" },
  { id: "a3", studentId: "s1", subject: "Web Technologies", date: "2026-08-03", period: 2, status: "PRESENT", semester: "4-1" },
];

vi.mock("@/lib/prisma", () => ({
  prisma: { attendanceRecord: { findMany: vi.fn(async () => records) } },
}));

import { GET } from "../attendance/route";
import { createToken } from "@/lib/auth";

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "s1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("GET /api/student/attendance", () => {
  it("returns records with per-subject summary aggregation", async () => {
    const res = await GET(new Request("http://localhost/api/student/attendance?semester=4-1"));
    expect(res.status).toBe(200);
    const data = (await res.json()) as { records: unknown[]; summary: { overallPercentage: number; perSubject: Array<{ subject: string; percentage: number }> } };
    expect(data.records).toHaveLength(3);
    expect(data.summary.perSubject.find((s) => s.subject === "Web Technologies")?.percentage).toBe(100);
    expect(data.summary.perSubject.find((s) => s.subject === "Machine Learning")?.percentage).toBe(50);
    expect(data.summary.overallPercentage).toBeCloseTo(66.7, 1);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await GET(new Request("http://localhost/api/student/attendance"))).status).toBe(401);
  });
});
