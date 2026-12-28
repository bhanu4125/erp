import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (name: string) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => { cookieJar.set(name, value); },
  }),
}));

const storedStudent = {
  id: "student-1",
  rollNumber: "23BQ1A05M7",
  name: "TUMMA BHANU VENKATA PAVAN REDDY",
  passwordHash: "hidden",
  batch: "2023-27",
  course: "Bachelor Of Technology",
  branch: "Computer Science And Engineering",
  academicYear: "2026-27",
  yearSemester: "4-1",
  section: "Section D",
  seatType: "Full Reimbursement",
  status: "Continue",
  phone: "8309154114",
  email: "23bq1a05m7@vvit.net",
  address: "",
  avatarUrl: null,
  bankName: "", bankAccount: "", bankIfsc: "",
  collegeInfo: "", collegeBoard: "", collegeMarks: "",
  schoolInfo: "", schoolBoard: "", schoolMarks: "",
  createdAt: new Date(), updatedAt: new Date(),
};

vi.mock("@/lib/prisma", () => ({
  prisma: {
    student: {
      findUnique: vi.fn(async () => ({ ...storedStudent })),
      update: vi.fn(async (args: { data: Record<string, string> }) => ({ ...storedStudent, ...args.data })),
    },
  },
}));

import { GET as getProfile, PATCH as patchProfile } from "../profile/route";
import { POST as postHistory } from "../history/route";
import { createToken } from "@/lib/auth";

function jsonRequest(url: string, body: unknown): Request {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({
    id: "student-1", rollNumber: "23BQ1A05M7",
    name: "TUMMA BHANU VENKATA PAVAN REDDY", email: "23bq1a05m7@vvit.net",
  }));
});

describe("/api/student/profile", () => {
  it("returns the profile without the password hash", async () => {
    const res = await getProfile();
    expect(res.status).toBe(200);
    const data = (await res.json()) as { profile: Record<string, unknown> };
    expect(data.profile.rollNumber).toBe("23BQ1A05M7");
    expect(data.profile.passwordHash).toBeUndefined();
  });

  it("PATCH updates valid fields", async () => {
    const res = await patchProfile(jsonRequest("http://localhost/api/student/profile", { phone: "9999999999" }));
    expect(res.status).toBe(200);
    const data = (await res.json()) as { profile: { phone: string } };
    expect(data.profile.phone).toBe("9999999999");
  });

  it("PATCH rejects an invalid phone with 400", async () => {
    const res = await patchProfile(jsonRequest("http://localhost/api/student/profile", { phone: "123" }));
    expect(res.status).toBe(400);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await getProfile()).status).toBe(401);
    expect((await patchProfile(jsonRequest("http://localhost/api/student/profile", { phone: "9999999999" }))).status).toBe(401);
  });
});

describe("/api/student/history", () => {
  it("POST saves college history", async () => {
    const res = await postHistory(jsonRequest("http://localhost/api/student/history", {
      kind: "college", info: "Narayana Junior College", board: "BIEAP", marks: "92%",
    }));
    expect(res.status).toBe(201);
  });

  it("POST validates required fields", async () => {
    const res = await postHistory(jsonRequest("http://localhost/api/student/history", {
      kind: "school", info: "", board: "", marks: "",
    }));
    expect(res.status).toBe(400);
  });

  it("POST returns 401 without a session", async () => {
    cookieJar.clear();
    const res = await postHistory(jsonRequest("http://localhost/api/student/history", {
      kind: "school", info: "ZPHS", board: "SSC", marks: "88%",
    }));
    expect(res.status).toBe(401);
  });
});
