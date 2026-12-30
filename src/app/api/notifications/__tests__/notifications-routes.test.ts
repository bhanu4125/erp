import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (name: string) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => { cookieJar.set(name, value); },
  }),
}));

const rows = [
  { id: "n1", title: "Mid Exam Hall Ticket", message: "Available now", read: false },
  { id: "n2", title: "Fee Receipt", message: "Generated", read: true },
];

vi.mock("@/lib/prisma", () => ({
  prisma: {
    notification: {
      findMany: vi.fn(async () => rows),
      updateMany: vi.fn(async (args: { where: Record<string, unknown> }) => {
        if (args.where.id === "missing") return { count: 0 };
        return { count: args.where.read === false ? 1 : 1 };
      }),
    },
  },
}));

import { GET, PATCH } from "../route";
import { categorizeNotification, filterNotifications, unreadCount } from "@/lib/notifications";
import { createToken } from "@/lib/auth";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/notifications", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "stu1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("notifications API", () => {
  it("lists with unread count", async () => {
    const data = (await (await GET()).json()) as { notifications: unknown[]; unreadCount: number };
    expect(data.notifications).toHaveLength(2);
    expect(data.unreadCount).toBe(1);
  });

  it("marks single and all read, 404s unknown, validates body", async () => {
    expect((await PATCH(jsonRequest({ id: "n1" }))).status).toBe(200);
    expect((await PATCH(jsonRequest({ all: true }))).status).toBe(200);
    expect((await PATCH(jsonRequest({ id: "missing" }))).status).toBe(404);
    expect((await PATCH(jsonRequest({}))).status).toBe(400);
    expect((await PATCH(new Request("http://localhost/api/notifications", { method: "PATCH", body: "{bad" }))).status).toBe(400);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await GET()).status).toBe(401);
  });
});

describe("notification helpers", () => {
  it("categorizes, counts and filters", () => {
    expect(categorizeNotification({ title: "Exam schedule", message: "" })).toBe("Exam");
    expect(categorizeNotification({ title: "Fee due", message: "" })).toBe("Fee");
    expect(categorizeNotification({ title: "Attendance alert", message: "" })).toBe("Attendance");
    expect(categorizeNotification({ title: "Welcome", message: "Hello" })).toBe("General");
    expect(unreadCount(rows)).toBe(1);
    expect(filterNotifications(rows, "Exam")).toHaveLength(1);
    expect(filterNotifications(rows, "all")).toHaveLength(2);
  });
});
