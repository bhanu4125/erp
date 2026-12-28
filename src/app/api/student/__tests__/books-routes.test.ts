import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (name: string) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => { cookieJar.set(name, value); },
  }),
}));

const book = {
  id: "b1", studentId: "s1", title: "Algorithms", author: "Cormen", isbn: "978",
  issuedAt: "2026-08-01", dueAt: "2026-08-20", returnedAt: null, fine: 0, renewals: 0,
};

vi.mock("@/lib/prisma", () => ({
  prisma: {
    bookIssue: {
      findMany: vi.fn(async () => [book]),
      findFirst: vi.fn(async () => ({ ...book })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => ({ ...book, ...args.data, renewals: 1 })),
    },
  },
}));

import { GET, PATCH } from "../books/route";
import { createToken } from "@/lib/auth";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/student/books", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "s1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("/api/student/books", () => {
  it("GET returns books with computed fines", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const data = (await res.json()) as { books: Array<{ fine: number }> };
    expect(data.books).toHaveLength(1);
    expect(typeof data.books[0]?.fine).toBe("number");
  });

  it("PATCH renew extends the due date", async () => {
    const res = await PATCH(jsonRequest({ id: "b1", action: "renew" }));
    expect(res.status).toBe(200);
    const data = (await res.json()) as { book: { dueAt: string } };
    expect(data.book.dueAt > "2026-08-20").toBe(true);
  });

  it("PATCH return marks the book returned", async () => {
    const res = await PATCH(jsonRequest({ id: "b1", action: "return" }));
    expect(res.status).toBe(200);
    const data = (await res.json()) as { book: { returnedAt: string | null } };
    expect(data.book.returnedAt).toBeTruthy();
  });

  it("validates action and returns 401 unauthenticated", async () => {
    expect((await PATCH(jsonRequest({ id: "b1", action: "burn" }))).status).toBe(400);
    cookieJar.clear();
    expect((await GET()).status).toBe(401);
  });
});
