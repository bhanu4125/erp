import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (name: string) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => { cookieJar.set(name, value); },
  }),
}));

const { findNoteFirst, findLeaveFirst, deleteDocMany } = vi.hoisted(() => ({
  findNoteFirst: vi.fn(async () => ({ id: "n1", bookmarked: false })),
  findLeaveFirst: vi.fn(async () => ({ id: "l1", status: "Pending" })),
  deleteDocMany: vi.fn(async () => ({ count: 1 })),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    studyNote: {
      findMany: vi.fn(async () => []),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "n2", ...args.data })),
      findFirst: findNoteFirst,
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "n1", ...args.data })),
    },
    leaveRequest: {
      findMany: vi.fn(async () => []),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "l2", status: "Pending", ...args.data })),
      findFirst: findLeaveFirst,
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "l1", ...args.data })),
      delete: vi.fn(async () => ({ id: "l1" })),
    },
    studentDocument: {
      findMany: vi.fn(async () => []),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "d2", verified: false, ...args.data })),
      findFirst: vi.fn(async () => ({ id: "d1" })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "d1", ...args.data })),
      deleteMany: deleteDocMany,
    },
    student: {
      findUnique: vi.fn(async () => ({ bankName: "SBI", bankAccount: "37482910564", bankIfsc: "SBIN0123456", bankHolder: "", bankBranch: "" })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ ...(args.data as object) })),
    },
    surveyResponse: {
      findMany: vi.fn(async () => []),
      findFirst: vi.fn(async () => null),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "s1", ...args.data })),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "s1", submitted: true, ...args.data })),
    },
  },
}));

import { POST as postNote, PATCH as patchNote } from "../notes/route";
import { POST as postLeave, DELETE as deleteLeave } from "../leave/route";
import { POST as postDoc, DELETE as deleteDoc } from "../documents/route";
import { PATCH as patchBank, GET as getBank } from "../bank/route";
import { POST as postSurvey } from "../../surveys/route";
import { createToken } from "@/lib/auth";

function rawRequest(body: string): Request {
  return new Request("http://localhost/api/student/x", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

function jsonRequest(body: unknown, method = "POST"): Request {
  return new Request("http://localhost/api/student/x", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "stu1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
  findNoteFirst.mockReset();
  findNoteFirst.mockResolvedValue({ id: "n1", bookmarked: false } as never);
  findLeaveFirst.mockReset();
  findLeaveFirst.mockResolvedValue({ id: "l1", status: "Pending" } as never);
  deleteDocMany.mockReset();
  deleteDocMany.mockResolvedValue({ count: 1 } as never);
});

describe("malformed JSON bodies return 400 (never 500)", () => {
  it("rejects broken JSON on notes, leave, bank, documents and surveys", async () => {
    expect((await postNote(rawRequest("{not-json"))).status).toBe(400);
    expect((await postLeave(rawRequest("[1,2,"))).status).toBe(400);
    expect((await patchBank(rawRequest("}{"))).status).toBe(400);
    expect((await postDoc(rawRequest("null"))).status).toBe(400);
    expect((await postSurvey(rawRequest("undefined"))).status).toBe(400);
  });
});

describe("invalid Zod payloads return 400", () => {
  it("validates required fields and types", async () => {
    expect((await postNote(jsonRequest({ subject: "ML" }))).status).toBe(400);
    expect((await postLeave(jsonRequest({ type: "Medical", fromDate: "10-08-2026", toDate: "2026-08-11", reason: "x" }))).status).toBe(400);
    expect((await postDoc(jsonRequest({ name: "", category: "Academic" }))).status).toBe(400);
    expect((await postSurvey(jsonRequest({ survey: "Course End Survey", answers: { CO1: 0 } }))).status).toBe(400);
    expect((await postSurvey(jsonRequest({ survey: "Course End Survey", answers: { CO1: 6 } }))).status).toBe(400);
  });
});

describe("boundary dates and formats", () => {
  it("allows same-day leave, rejects end-before-start", async () => {
    expect((await postLeave(jsonRequest({ type: "Personal", fromDate: "2026-08-10", toDate: "2026-08-10", reason: "Errand" }))).status).toBe(201);
    expect((await postLeave(jsonRequest({ type: "Personal", fromDate: "2026-08-11", toDate: "2026-08-10", reason: "Errand" }))).status).toBe(400);
  });

  it("bank account 9 digits ok / 8 rejected; IFSC branch digit must be 0", async () => {
    expect((await patchBank(jsonRequest({ bankName: "SBI", bankAccount: "123456789", bankIfsc: "SBIN0123456" }))).status).toBe(200);
    expect((await patchBank(jsonRequest({ bankName: "SBI", bankAccount: "12345678", bankIfsc: "SBIN0123456" }))).status).toBe(400);
    expect((await patchBank(jsonRequest({ bankName: "SBI", bankAccount: "123456789", bankIfsc: "SBIN1123456" }))).status).toBe(400);
    expect((await patchBank(jsonRequest({ bankName: "SBI", bankAccount: "123456789012345678", bankIfsc: "HDFC0C12345" }))).status).toBe(200);
    expect((await patchBank(jsonRequest({ bankName: "SBI", bankAccount: "1234567890123456789", bankIfsc: "HDFC0C12345" }))).status).toBe(400);
  });
});

describe("404 handling", () => {
  it("notes PATCH, leave DELETE and document DELETE return 404 for unknown ids", async () => {
    findNoteFirst.mockResolvedValueOnce(null as never);
    expect((await patchNote(jsonRequest({ id: "missing", bookmarked: true }, "PATCH"))).status).toBe(404);
    findLeaveFirst.mockResolvedValueOnce(null as never);
    expect((await deleteLeave(new Request("http://localhost/api/student/leave?id=missing", { method: "DELETE" }))).status).toBe(404);
    deleteDocMany.mockResolvedValueOnce({ count: 0 } as never);
    expect((await deleteDoc(new Request("http://localhost/api/student/documents?id=missing", { method: "DELETE" }))).status).toBe(404);
  });

  it("leave DELETE returns 409 for non-pending requests", async () => {
    findLeaveFirst.mockResolvedValueOnce({ id: "l1", status: "Approved" } as never);
    expect((await deleteLeave(new Request("http://localhost/api/student/leave?id=l1", { method: "DELETE" }))).status).toBe(409);
  });
});

describe("401 handling without a session", () => {
  it("all guarded routes reject unauthenticated calls", async () => {
    cookieJar.clear();
    expect((await postNote(jsonRequest({ subject: "ML", semester: "4-1", title: "T", faculty: "F" }))).status).toBe(401);
    expect((await postLeave(jsonRequest({ type: "Medical", fromDate: "2026-08-10", toDate: "2026-08-10", reason: "x" }))).status).toBe(401);
    expect((await getBank()).status).toBe(401);
    expect((await postSurvey(jsonRequest({ survey: "Course End Survey", answers: { CO1: 5 } }))).status).toBe(401);
    expect((await deleteDoc(new Request("http://localhost/api/student/documents?id=d1", { method: "DELETE" }))).status).toBe(401);
  });
});
