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
    academicEvent: {
      findMany: vi.fn(async () => [{ id: "e1", title: "Mid-1", date: "2026-09-14", category: "Exam", description: "" }]),
    },
  },
}));

import { GET as getCalendar } from "../route";
import { GET as getRoutine } from "../../routine/class/route";
import { prisma } from "@/lib/prisma";
import { createToken } from "@/lib/auth";

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "s1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("calendar API", () => {
  it("filters by month range and category, validates month", async () => {
    const res = await getCalendar(new Request("http://localhost/api/calendar?month=2026-09&category=Exam"));
    expect(res.status).toBe(200);
    const findMany = prisma.academicEvent.findMany as unknown as { mock: { calls: unknown[][] } };
    const where = (findMany.mock.calls[0]?.[0] as { where: Record<string, unknown> }).where;
    expect(where.category).toBe("Exam");
    expect((await getCalendar(new Request("http://localhost/api/calendar?month=bad"))).status).toBe(400);
  });
});

describe("class routine API", () => {
  it("returns Monday-Saturday timetable with faculty and rooms", async () => {
    const res = await getRoutine();
    expect(res.status).toBe(200);
    const data = (await res.json()) as { routine: Array<{ day: string; slots: Array<{ faculty: string; room: string }> }>; section: string };
    expect(data.section).toContain("Section D");
    expect(data.routine.map((d) => d.day)).toEqual(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);
    expect(data.routine[0]?.slots.some((s) => s.faculty.includes("Sravani") && s.room.includes("Room"))).toBe(true);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await getCalendar(new Request("http://localhost/api/calendar?month=2026-09"))).status).toBe(401);
    expect((await getRoutine()).status).toBe(401);
  });
});
