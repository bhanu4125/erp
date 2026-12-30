import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { attendanceBreakdown, buildRecentActivity, computeCGPA } from "@/lib/summary";
import { SummaryTab } from "../summary-tab";
import { SummaryCharts } from "../summary-charts";
import { FALLBACK_SUMMARY } from "../summary-tab";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/tabs/summary" }));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("SummaryTab", () => {
  it("renders aggregate cards from attendance, fees, books and leaves", async () => {
    render(<SummaryTab />);
    expect(await screen.findByText("Summary")).toBeInTheDocument();
    expect(screen.getByText("Overall Attendance %")).toBeInTheDocument();
    expect(screen.getByText("Current CGPA")).toBeInTheDocument();
    expect(screen.getByText("Pending Fees")).toBeInTheDocument();
    expect(screen.getByText("Active Library Books")).toBeInTheDocument();
    expect(screen.getByText(/Next exam:/)).toBeInTheDocument();
  });
});

describe("SummaryCharts", () => {
  it("renders SGPA and attendance chart headings", () => {
    render(<SummaryCharts summary={FALLBACK_SUMMARY} />);
    expect(screen.getByText("SGPA by Semester")).toBeInTheDocument();
    expect(screen.getByText("Attendance by Subject")).toBeInTheDocument();
    expect(screen.getByText("Recent activity")).toBeInTheDocument();
  });

  it("computes CGPA, attendance breakdown and activity timeline helpers", () => {
    expect(computeCGPA([{ semester: "1-1", sgpa: 8 }, { semester: "1-2", sgpa: 9 }])).toBe(8.5);
    expect(computeCGPA([])).toBe(0);
    expect(attendanceBreakdown([{ status: "PRESENT" }, { status: "ABSENT" }, { status: "OD" }])).toEqual({ present: 1, absent: 1, od: 1, total: 3 });
    const activity = buildRecentActivity({
      leaves: [{ id: "l1", type: "Medical", fromDate: "2026-08-01", status: "Pending" }],
      documents: [{ id: "d1", name: "Aadhaar", verified: true, createdAt: "2026-09-01" }],
    });
    expect(activity[0]?.kind).toBe("document");
    expect(activity).toHaveLength(2);
  });
});
