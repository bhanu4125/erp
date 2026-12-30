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
    examNotification: { findMany: vi.fn(async () => [{ id: "n1", title: "Mid Exams", semester: "4-1", category: "Circular", examDate: "2026-09-14", venue: "VVIT", feeDeadline: "", hallTicketAvailable: true }]) },
    examRoutine: { findMany: vi.fn(async () => [{ id: "r1", subject: "ML", semester: "4-1", session: "Mid-1", examDate: "2026-09-14", time: "10:00 AM", hall: "Room 204", seatNo: "D-17" }]) },
    examResult: {
      findMany: vi.fn(async () => [
        { semester: "3-2", subject: "Data Science", credits: 4, grade: "A", sgpa: 8.7, internal: 28, external: 61, totalMarks: 89 },
        { semester: "3-2", subject: "Operating Systems", credits: 4, grade: "F", sgpa: 4.5, internal: 10, external: 20, totalMarks: 30 },
      ]),
    },
  },
}));

import { GET as getNotifications } from "../notifications/route";
import { GET as getRoutine } from "../routine/route";
import { GET as getResults } from "../results/route";
import { createToken } from "@/lib/auth";

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "stu1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("exams APIs", () => {
  it("returns notifications and routine", async () => {
    const notifications = (await (await getNotifications()).json()) as { notifications: Array<{ title: string }> };
    expect(notifications.notifications[0]?.title).toBe("Mid Exams");
    const routine = (await (await getRoutine()).json()) as { routine: Array<{ seatNo: string }> };
    expect(routine.routine[0]?.seatNo).toBe("D-17");
  });

  it("aggregates results with CGPA and backlog count", async () => {
    const data = (await (await getResults()).json()) as { semesters: Array<{ semester: string; backlog: number }>; cgpa: number; backlog: number };
    expect(data.semesters[0]?.semester).toBe("3-2");
    expect(data.backlog).toBe(1);
    expect(data.cgpa).toBeGreaterThan(0);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await getNotifications()).status).toBe(401);
    expect((await getResults()).status).toBe(401);
  });
});
