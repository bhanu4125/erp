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
      findUnique: vi.fn(async () => ({
        id: "stu1",
        passwordHash: "8f3a2d1c9b4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8",
      })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "stu1", ...args.data })),
    },
  },
}));

import { POST } from "../route";
import { createToken, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/auth/password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "stu1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
  const findUnique = prisma.student.findUnique as unknown as { mockImplementation: (fn: () => Promise<unknown>) => void };
  findUnique.mockImplementation(async () => ({ id: "stu1", passwordHash: hashPassword("vvit1234") }));
});

describe("password change API", () => {
  it("changes password with correct current and validates length", async () => {
    expect((await POST(jsonRequest({ currentPassword: "vvit1234", newPassword: "newpassword1" }))).status).toBe(200);
    expect((await POST(jsonRequest({ currentPassword: "vvit1234", newPassword: "short" }))).status).toBe(400);
  });

  it("rejects wrong current password with 401", async () => {
    expect((await POST(jsonRequest({ currentPassword: "wrong-password", newPassword: "newpassword1" }))).status).toBe(401);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await POST(jsonRequest({ currentPassword: "vvit1234", newPassword: "newpassword1" }))).status).toBe(401);
  });
});
