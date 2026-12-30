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
    student: {
      findUnique: vi.fn(async () => ({ bankHolder: "T B V P Reddy", bankName: "SBI", bankBranch: "Guntur", bankAccount: "37482910564", bankIfsc: "SBIN0123456", yearSemester: "4-1" })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ ...(args.data as object) })),
    },
    attendanceRecord: { findMany: vi.fn(async () => [{ subject: "ML", date: "2026-08-03", period: 1, status: "PRESENT", semester: "4-1" }]) },
    feeRecord: { findMany: vi.fn(async () => [{ semester: "4-1", category: "Tuition Fee", amount: 85000, reimbursement: 85000, paid: 85000, status: "Paid" }]) },
    examResult: { findMany: vi.fn(async () => [{ semester: "3-2", subject: "ML", credits: 4, grade: "A", sgpa: 8.8 }]) },
    bookIssue: { findMany: vi.fn(async () => [{ returnedAt: null }]) },
    leaveRequest: { findMany: vi.fn(async () => [{ status: "Pending" }]) },
    examRoutine: { findFirst: vi.fn(async () => ({ subject: "ML", examDate: "2026-09-14" })) },
    studentDocument: { findMany: vi.fn(async () => [{ id: "d1", name: "Aadhaar", verified: true, createdAt: "2026-07-01" }]) },
    studyNote: { findMany: vi.fn(async () => [{ id: "n1", title: "ML Unit 1", subject: "ML", createdAt: "2026-07-02" }]) },
    achievement: { findMany: vi.fn(async () => [{ id: "a1" }]) },
    internship: { findMany: vi.fn(async () => [{ id: "i1" }]) },
    counsellingSession: {
      findMany: vi.fn(async () => [{ id: "c1", mentorName: "Dr. S", date: "2026-09-01", status: "Scheduled" }]),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "c2", status: "Scheduled", ...args.data })),
    },
    chatMessage: {
      findMany: vi.fn(async () => [{ id: "m1", sender: "counsellor", body: "Hello" }]),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "m2", ...args.data })),
    },
  },
}));

import { GET as getBank, PATCH as patchBank } from "../bank/route";
import { GET as getSummary } from "../summary/route";
import { GET as getCounselling, POST as postCounselling } from "../counselling/route";
import { createToken } from "@/lib/auth";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/student/x", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "s1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("bank API", () => {
  it("returns and updates bank details with IFSC validation", async () => {
    const res = await getBank();
    expect(res.status).toBe(200);
    const data = (await res.json()) as { bank: { bankIfsc: string } };
    expect(data.bank.bankIfsc).toBe("SBIN0123456");
    expect((await patchBank(jsonRequest({ bankHolder: "T B V P Reddy", bankName: "SBI", bankBranch: "Guntur", bankAccount: "37482910564", bankIfsc: "sbin0123456" }))).status).toBe(200);
    expect((await patchBank(jsonRequest({ bankName: "SBI", bankAccount: "37482910564", bankIfsc: "SBIN1123456" }))).status).toBe(400);
    expect((await patchBank(jsonRequest({ bankName: "SBI", bankAccount: "123", bankIfsc: "BADIFSC" }))).status).toBe(400);
  });
});

describe("summary API", () => {
  it("aggregates attendance, fees, sgpa and counts", async () => {
    const res = await getSummary();
    expect(res.status).toBe(200);
    const data = (await res.json()) as { summary: { attendancePercentage: number; semesters: Array<{ sgpa: number }>; activeBooks: number; cgpa: number; pendingFees: number; documents: { total: number; verified: number }; recentActivity: Array<{ kind: string }>; attendanceBreakdown: { present: number } } };
    expect(data.summary.attendancePercentage).toBe(100);
    expect(data.summary.semesters[0]?.sgpa).toBe(8.8);
    expect(data.summary.activeBooks).toBe(1);
    expect(data.summary.cgpa).toBe(8.8);
    expect(data.summary.pendingFees).toBe(0);
    expect(data.summary.documents).toEqual({ total: 1, verified: 1 });
    expect(data.summary.attendanceBreakdown.present).toBe(1);
    expect(data.summary.recentActivity.map((a) => a.kind)).toContain("document");
  });
});

describe("counselling API", () => {
  it("lists sessions/messages and accepts sessions and chat posts", async () => {
    const res = await getCounselling();
    expect(res.status).toBe(200);
    const data = (await res.json()) as { sessions: unknown[]; messages: unknown[]; counsellor: { name: string; cabin: string } };
    expect(data.sessions).toHaveLength(1);
    expect(data.messages).toHaveLength(1);
    expect(data.counsellor.name).toBe("Dr. K. Sravani");
    expect(data.counsellor.cabin).toContain("CSE Block");
    expect((await postCounselling(jsonRequest({ kind: "session", mentorName: "Dr. S", topic: "SGPA plan", date: "2026-09-10", remarks: "Need guidance" }))).status).toBe(201);
    expect((await postCounselling(jsonRequest({ kind: "chat", body: "Hello ma'am" }))).status).toBe(201);
    expect((await postCounselling(jsonRequest({ kind: "chat", body: "" }))).status).toBe(400);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await getBank()).status).toBe(401);
    expect((await getSummary()).status).toBe(401);
    expect((await getCounselling()).status).toBe(401);
  });
});
