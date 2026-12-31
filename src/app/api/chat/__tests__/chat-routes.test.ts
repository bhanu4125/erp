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
    chatMessage: {
      findMany: vi.fn(async () => [{ id: "m1", sender: "counsellor", body: "Hello", createdAt: "2026-08-03T10:00:00.000Z" }]),
      create: vi.fn(async (args: { data: Record<string, unknown> }) => ({ id: "m2", createdAt: "2026-08-03T10:05:00.000Z", ...args.data })),
    },
  },
}));

import { GET, POST } from "../route";
import { createToken } from "@/lib/auth";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "stu1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("chat API", () => {
  it("returns history with counsellor profile", async () => {
    const data = (await (await GET()).json()) as { messages: Array<{ body: string }>; counsellor: { name: string; cabin: string } };
    expect(data.messages[0]?.body).toBe("Hello");
    expect(data.counsellor.name).toBe("Dr. K. Sravani");
    expect(data.counsellor.cabin).toContain("CSE Block");
  });

  it("accepts trimmed messages and rejects empty/invalid", async () => {
    const res = await POST(jsonRequest({ body: "  Need guidance  " }));
    expect(res.status).toBe(201);
    const data = (await res.json()) as { message: { sender: string } };
    expect(data.message.sender).toBe("student");
    expect((await POST(jsonRequest({ body: "   " }))).status).toBe(400);
    expect((await POST(jsonRequest({ body: "x".repeat(2001) }))).status).toBe(400);
    expect((await POST(jsonRequest("{not json"))).status).toBe(400);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await GET()).status).toBe(401);
    expect((await POST(jsonRequest({ body: "hi" }))).status).toBe(401);
  });
});
