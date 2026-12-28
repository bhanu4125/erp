import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
    expect(screen.getByText("Overall Attendance")).toBeInTheDocument();
    expect(screen.getByText("Net Fee Payable")).toBeInTheDocument();
    expect(screen.getByText("Active Library Books")).toBeInTheDocument();
    expect(screen.getByText(/Next exam:/)).toBeInTheDocument();
  });
});

describe("SummaryCharts", () => {
  it("renders SGPA and attendance chart headings", () => {
    render(<SummaryCharts summary={FALLBACK_SUMMARY} />);
    expect(screen.getByText("SGPA by Semester")).toBeInTheDocument();
    expect(screen.getByText("Attendance by Subject")).toBeInTheDocument();
  });
});
