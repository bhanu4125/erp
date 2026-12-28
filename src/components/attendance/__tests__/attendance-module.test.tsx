import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { classesNeededFor, computeSubjectStats, safeBunksFor } from "@/lib/attendance";
import { AttendanceTab, FALLBACK_ATTENDANCE } from "../attendance-tab";
import { AttendanceCalculator } from "../attendance-calculator";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/tabs/attendance" }));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("75% calculator logic", () => {
  it("computes safe bunks and classes needed", () => {
    expect(safeBunksFor(30, 32)).toBe(8); // 30/40 = 75%
    expect(safeBunksFor(10, 20)).toBe(0);
    expect(classesNeededFor(15, 20)).toBe(0); // exactly 75%
    expect(classesNeededFor(10, 20)).toBe(20); // (30)/(50)=60 -> wait: ceil((15-10)/0.25)=20 -> 30/40=75%
    expect(classesNeededFor(18, 20)).toBe(0);
  });

  it("aggregates subject stats with color status thresholds", () => {
    const stats = computeSubjectStats(FALLBACK_ATTENDANCE);
    const ml = stats.find((s) => s.subject === "Machine Learning");
    expect(ml?.percentage).toBe(75);
    expect(ml?.status).toBe("safe");
    const cd = stats.find((s) => s.subject === "Compiler Design");
    expect(cd?.percentage).toBe(50);
    expect(cd?.status).toBe("danger");
  });
});

describe("AttendanceTab", () => {
  it("renders subject rows with percentage badges and filters by search", async () => {
    render(<AttendanceTab />);
    expect((await screen.findAllByText("Machine Learning")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("75%").length).toBeGreaterThan(0);
    await userEvent.type(screen.getByLabelText("Search subject"), "Cloud");
    expect(screen.queryAllByText("Machine Learning")).toHaveLength(0);
    expect(screen.getAllByText("Cloud Computing").length).toBeGreaterThan(0);
  });
});

describe("AttendanceCalculator", () => {
  it("shows bunkable and needed counts for the selected subject", async () => {
    const stats = computeSubjectStats(FALLBACK_ATTENDANCE);
    render(<AttendanceCalculator stats={stats} />);
    expect(screen.getByText(/75% Safe-Bunk/i)).toBeInTheDocument();
    expect(screen.getByText("You can bunk")).toBeInTheDocument();
    expect(screen.getByText("Classes needed")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText(/Subject/i), "Compiler Design");
    expect(screen.getByText("50%")).toBeInTheDocument();
  });
});
