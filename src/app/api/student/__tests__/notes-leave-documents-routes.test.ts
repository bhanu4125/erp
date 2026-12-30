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
    studyNote: {
      findMany: vi.fn(async () => [{ id: "n1", title: "ML Unit 1" }]),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "n2", ...args.data })),
      findFirst: vi.fn(async () => ({ id: "n1" })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "n1", ...args.data })),
    },
    leaveRequest: {
      findMany: vi.fn(async () => [{ id: "l1", type: "Casual Leave" }]),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "l2", status: "Pending", ...args.data })),
      findFirst: vi.fn(async () => ({ id: "l1", status: "Pending" })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "l1", ...args.data })),
      delete: vi.fn(async () => ({ id: "l1" })),
    },
    studentDocument: {
      findMany: vi.fn(async () => [{ id: "d1", name: "Aadhaar" }]),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "d2", verified: false, ...args.data })),
      findFirst: vi.fn(async () => ({ id: "d1" })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "d1", ...args.data })),
      deleteMany: vi.fn(async () => ({ count: 1 })),
    },
  },
}));

import { GET as getNotes, POST as postNote, PATCH as patchNote } from "../notes/route";
import { GET as getLeaves, POST as postLeave, PATCH as patchLeave, DELETE as deleteLeave } from "../leave/route";
import { GET as getDocs, POST as postDoc, PATCH as patchDoc, DELETE as deleteDoc } from "../documents/route";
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

describe("notes API", () => {
  it("lists, creates and bookmarks notes; validates input", async () => {
    expect((await getNotes(new Request("http://localhost/api/student/notes"))).status).toBe(200);
    expect((await postNote(jsonRequest({ subject: "ML", semester: "4-1", title: "Regression", faculty: "Dr. S" }))).status).toBe(201);
    expect((await postNote(jsonRequest({ subject: "", semester: "", title: "", faculty: "" }))).status).toBe(400);
    expect((await patchNote(jsonRequest({ id: "n1", bookmarked: true }))).status).toBe(200);
  });

  it("filters by bookmarked and toggles when no value is given", async () => {
    const { prisma } = await import("@/lib/prisma");
    const findMany = prisma.studyNote.findMany as unknown as { mock: { calls: unknown[][] } };
    await getNotes(new Request("http://localhost/api/student/notes?bookmarked=true&semester=4-1"));
    const where = (findMany.mock.calls.at(-1)?.[0] as { where: Record<string, unknown> }).where;
    expect(where.bookmarked).toBe(true);
    expect(where.semester).toBe("4-1");
    const res = await patchNote(jsonRequest({ id: "n1" }));
    expect(res.status).toBe(200);
    const data = (await res.json()) as { note: { bookmarked?: boolean } };
    expect(data.note.bookmarked).toBe(true);
  });
});

describe("leave API", () => {
  it("lists, creates, validates date range and updates status", async () => {
    expect((await getLeaves()).status).toBe(200);
    expect((await postLeave(jsonRequest({ type: "Sick Leave", fromDate: "2026-08-10", toDate: "2026-08-11", reason: "Fever" }))).status).toBe(201);
    expect((await postLeave(jsonRequest({ type: "Sick Leave", fromDate: "2026-08-12", toDate: "2026-08-11", reason: "Fever" }))).status).toBe(400);
    expect((await patchLeave(jsonRequest({ id: "l1", status: "Approved" }))).status).toBe(200);
  });

  it("accepts Medical/Personal/On-Duty with attachment, rejects bad types and withdraws pending", async () => {
    expect((await postLeave(jsonRequest({ type: "Medical", fromDate: "2026-08-10", toDate: "2026-08-11", reason: "Fever", attachmentName: "cert.pdf" }))).status).toBe(201);
    expect((await postLeave(jsonRequest({ type: "On-Duty", fromDate: "2026-08-10", toDate: "2026-08-11", reason: "Hackathon" }))).status).toBe(201);
    expect((await postLeave(jsonRequest({ type: "Vacation", fromDate: "2026-08-10", toDate: "2026-08-11", reason: "Fun" }))).status).toBe(400);
    expect((await deleteLeave(new Request("http://localhost/api/student/leave?id=l1", { method: "DELETE" }))).status).toBe(200);
    expect((await deleteLeave(new Request("http://localhost/api/student/leave", { method: "DELETE" }))).status).toBe(400);
  });
});

describe("documents API", () => {
  it("lists, uploads and verifies documents; validates input", async () => {
    expect((await getDocs()).status).toBe(200);
    expect((await postDoc(jsonRequest({ name: "Bonafide", category: "Academic" }))).status).toBe(201);
    expect((await postDoc(jsonRequest({ name: "", category: "Academic" }))).status).toBe(400);
    expect((await patchDoc(jsonRequest({ id: "d1", verified: true }))).status).toBe(200);
    expect((await postDoc(jsonRequest({ name: "Aadhaar", category: "Identity", fileUrl: "data:image/png;base64,AAAA" }))).status).toBe(201);
    expect((await deleteDoc(new Request("http://localhost/api/student/documents?id=d1", { method: "DELETE" }))).status).toBe(200);
    expect((await deleteDoc(new Request("http://localhost/api/student/documents", { method: "DELETE" }))).status).toBe(400);
  });

  it("all three return 401 without a session", async () => {
    cookieJar.clear();
    expect((await getNotes(new Request("http://localhost/api/student/notes"))).status).toBe(401);
    expect((await getLeaves()).status).toBe(401);
    expect((await getDocs()).status).toBe(401);
  });
});
