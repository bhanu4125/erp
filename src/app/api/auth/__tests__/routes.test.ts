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
      findUnique: vi.fn(async () => null),
      update: vi.fn(async () => null),
    },
  },
}));

import { POST as login } from "../login/route";
import { POST as logout } from "../logout/route";
import { GET as me } from "../me/route";
import { DEMO_STUDENT } from "@/lib/types";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => cookieJar.clear());

describe("auth API routes", () => {
  it("logs in with demo credentials and sets a session cookie", async () => {
    const res = await login(jsonRequest({ rollNumber: DEMO_STUDENT.rollNumber, password: DEMO_STUDENT.password }));
    expect(res.status).toBe(200);
    const data = (await res.json()) as { user: { rollNumber: string } };
    expect(data.user.rollNumber).toBe(DEMO_STUDENT.rollNumber);
    expect(cookieJar.get("vvit_session")).toBeTruthy();
  });

  it("rejects bad credentials with 401", async () => {
    const res = await login(jsonRequest({ rollNumber: DEMO_STUDENT.rollNumber, password: "nope1234" }));
    expect(res.status).toBe(401);
  });

  it("validates input with 400", async () => {
    const res = await login(jsonRequest({ rollNumber: "", password: "x" }));
    expect(res.status).toBe(400);
  });

  it("me returns 401 without a session and 200 with one", async () => {
    expect((await me()).status).toBe(401);
    await login(jsonRequest({ rollNumber: DEMO_STUDENT.rollNumber, password: DEMO_STUDENT.password }));
    const res = await me();
    expect(res.status).toBe(200);
  });

  it("logout clears the session", async () => {
    await login(jsonRequest({ rollNumber: DEMO_STUDENT.rollNumber, password: DEMO_STUDENT.password }));
    const res = await logout();
    expect(res.status).toBe(200);
    expect(cookieJar.get("vvit_session")).toBeFalsy();
    expect((await me()).status).toBe(401);
  });
});
