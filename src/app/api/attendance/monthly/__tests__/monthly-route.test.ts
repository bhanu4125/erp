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
    attendanceRecord: {
      findMany: vi.fn(async () => [
        { subject: "Machine Learning", date: "2026-08-03", period: 1, status: "PRESENT", semester: "4-1" },
        { subject: "Machine Learning", date: "2026-08-04", period: 1, status: "ABSENT", semester: "4-1" },
      ]),
    },
  },
}));

import { GET } from "../route";
import { createToken } from "@/lib/auth";

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "stu1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("monthly attendance API", () => {
  it("returns matrix, subjects and overall percentage", async () => {
    const res = await GET(new Request("http://localhost/api/attendance/monthly?month=2026-08"));
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      matrix: Array<{ date: string; status: string }>;
      subjects: Array<{ subject: string; percentage: number }>;
      overallPercentage: number;
    };
    expect(data.matrix).toHaveLength(31);
    expect(data.matrix.find((d) => d.date === "2026-08-03")?.status).toBe("PRESENT");
    expect(data.matrix.find((d) => d.date === "2026-08-04")?.status).toBe("ABSENT");
    expect(data.overallPercentage).toBe(50);
  });

  it("validates month and requires auth", async () => {
    expect((await GET(new Request("http://localhost/api/attendance/monthly?month=2026-13"))).status).toBe(400);
    cookieJar.clear();
    expect((await GET(new Request("http://localhost/api/attendance/monthly?month=2026-08"))).status).toBe(401);
  });
});
