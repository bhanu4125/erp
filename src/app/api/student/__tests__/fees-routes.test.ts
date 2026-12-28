import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: (name: string) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => { cookieJar.set(name, value); },
  }),
}));

const pending = [
  { id: "f1", studentId: "s1", semester: "4-1", category: "JNTUK Exam Fee", amount: 3500, reimbursement: 3500, paid: 0, status: "Pending", receiptNo: "" },
  { id: "f2", studentId: "s1", semester: "4-1", category: "Bus / Hostel Fee", amount: 20000, reimbursement: 0, paid: 0, status: "Pending", receiptNo: "" },
];

vi.mock("@/lib/prisma", () => ({
  prisma: {
    feeRecord: {
      findMany: vi.fn(async () => pending),
      update: vi.fn(async (args: { where: { id: string }; data: Record<string, unknown> }) => {
        const base = pending.find((p) => p.id === args.where.id) ?? pending[0];
        return { ...base, ...args.data };
      }),
    },
  },
}));

import { GET, POST } from "../fees/route";
import { createToken } from "@/lib/auth";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/student/fees", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  cookieJar.set("vvit_session", createToken({ id: "s1", rollNumber: "23BQ1A05M7", name: "T", email: "e@vvit.net" }));
});

describe("/api/student/fees", () => {
  it("GET returns fee records", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const data = (await res.json()) as { records: unknown[] };
    expect(data.records).toHaveLength(2);
  });

  it("POST applies a simulated payment and generates a transaction id", async () => {
    const res = await POST(jsonRequest({ semester: "4-1", amount: 5000, mode: "UPI" }));
    expect(res.status).toBe(201);
    const data = (await res.json()) as { transactionId: string; applied: number; records: Array<{ category: string }> };
    expect(data.transactionId).toMatch(/^VVITTXN/);
    expect(data.applied).toBe(5000);
    expect(data.records.map((r) => r.category)).toContain("Bus / Hostel Fee");
  });

  it("POST validates amount and mode", async () => {
    expect((await POST(jsonRequest({ semester: "4-1", amount: -5, mode: "UPI" }))).status).toBe(400);
    expect((await POST(jsonRequest({ semester: "4-1", amount: 100, mode: "Cash" }))).status).toBe(400);
  });

  it("returns 401 without a session", async () => {
    cookieJar.clear();
    expect((await GET()).status).toBe(401);
    expect((await POST(jsonRequest({ semester: "4-1", amount: 100, mode: "Card" }))).status).toBe(401);
  });
});
