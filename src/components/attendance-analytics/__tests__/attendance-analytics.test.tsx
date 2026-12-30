import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FALLBACK_ATTENDANCE } from "@/components/attendance/attendance-tab";
import { monthlyMatrix, monthlySubjectStats, semesterBreakdown, shortageSubjects, computeSubjectStats } from "@/lib/attendance";
import { buildAttendanceCsv, escapeCsvCell, toCsv } from "@/lib/csv";
import { MonthlyAttendancePage } from "../monthly-attendance-page";
import { AttendanceSummaryPage } from "../attendance-summary-page";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("monthly aggregation helpers", () => {
  it("builds the August 2026 matrix with Sundays as holidays", () => {
    const matrix = monthlyMatrix(FALLBACK_ATTENDANCE, "2026-08");
    expect(matrix).toHaveLength(31);
    expect(matrix.find((d) => d.date === "2026-08-03")?.status).toBe("PRESENT");
    expect(matrix.find((d) => d.date === "2026-08-06")?.status).toBe("PRESENT"); // OD day with attendance elsewhere
    expect(matrix.find((d) => d.date === "2026-08-02")?.status).toBe("HOLIDAY"); // Sunday
    const absentOnly = monthlyMatrix([{ subject: "ML", date: "2026-08-10", period: 1, status: "ABSENT" }], "2026-08");
    expect(absentOnly.find((d) => d.date === "2026-08-10")?.status).toBe("ABSENT");
    const odOnly = monthlyMatrix([{ subject: "ML", date: "2026-08-10", period: 1, status: "OD" }], "2026-08");
    expect(odOnly.find((d) => d.date === "2026-08-10")?.status).toBe("OD");
  });

  it("computes monthly subjects, semester breakdown and shortages", () => {
    const subjects = monthlySubjectStats(FALLBACK_ATTENDANCE, "2026-08");
    expect(subjects.map((s) => s.subject)).toContain("Machine Learning");
    expect(monthlySubjectStats(FALLBACK_ATTENDANCE, "2026-01")).toHaveLength(0);
    const semesters = semesterBreakdown(FALLBACK_ATTENDANCE);
    expect(semesters[0]?.semester).toBe("4-1");
    const stats = computeSubjectStats(FALLBACK_ATTENDANCE);
    expect(shortageSubjects(stats).some((s) => s.subject === "Web Technologies")).toBe(true);
  });
});

describe("csv utility", () => {
  it("escapes commas, quotes and newlines", () => {
    expect(escapeCsvCell("plain")).toBe("plain");
    expect(escapeCsvCell("a,b")).toBe('"a,b"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(toCsv(["A", "B"], [["x,y", 2]])).toBe('A,B\r\n"x,y",2');
    const csv = buildAttendanceCsv([{ date: "2026-08-03", subject: "ML, Advanced", period: 1, status: "PRESENT", semester: "4-1" }]);
    expect(csv).toContain('"ML, Advanced"');
  });
});

describe("MonthlyAttendancePage", () => {
  it("renders heatmap with legend and chart heading", async () => {
    render(<MonthlyAttendancePage />);
    expect(await screen.findByText("Monthly Attendance")).toBeInTheDocument();
    expect(screen.getByText("Monthly attendance by subject")).toBeInTheDocument();
    expect(screen.getByLabelText(/2026-08-03: PRESENT/)).toBeInTheDocument();
    expect(screen.getByText(/On Duty/)).toBeInTheDocument();
  });
});

describe("AttendanceSummaryPage", () => {
  it("shows shortage alerts, breakdowns and export button", async () => {
    render(<AttendanceSummaryPage />);
    expect(await screen.findByText("Attendance Summary")).toBeInTheDocument();
    expect(screen.getByText(/Shortage alerts/)).toBeInTheDocument();
    expect(screen.getByText("Subject-wise breakdown")).toBeInTheDocument();
    expect(screen.getByText("Semester-wise breakdown")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Export CSV/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Export CSV/i }));
  });
});
