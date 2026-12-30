import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildMonthGrid, eventsOnDate, filterEvents, monthRange, parseMonthParam, FALLBACK_EVENTS,
} from "@/lib/calendar";
import { currentSlotIndex, dayNameFor, liveHighlight, WEEKLY_ROUTINE } from "@/lib/routine";
import { CalendarPage } from "../calendar-page";
import { ClassRoutinePage } from "@/components/routine/class-routine-page";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("calendar helpers", () => {
  it("builds a Monday-first September 2026 grid", () => {
    const grid = buildMonthGrid(2026, 8);
    const flat = grid.flat();
    expect(flat[0]?.date).toBe("2026-08-31");
    expect(flat[1]?.date).toBe("2026-09-01");
    expect(grid.every((week) => week.length === 7)).toBe(true);
    expect(parseMonthParam("2026-09")).toEqual({ year: 2026, monthIndex: 8 });
    expect(parseMonthParam("2026-13")).toBeNull();
    expect(monthRange("2026-12")).toEqual({ from: "2026-12-01", toExclusive: "2027-01-01" });
  });

  it("filters events by category and date", () => {
    expect(filterEvents(FALLBACK_EVENTS, "Exam")).toHaveLength(1);
    expect(filterEvents(FALLBACK_EVENTS, "all")).toHaveLength(FALLBACK_EVENTS.length);
    expect(eventsOnDate(FALLBACK_EVENTS, "2026-09-14")[0]?.title).toContain("Mid-1");
  });
});

describe("routine helpers", () => {
  it("identifies weekday and current slot", () => {
    const monday1030 = new Date(2026, 8, 7, 10, 30); // Monday 2026-09-07
    expect(dayNameFor(monday1030)).toBe("Monday");
    const monday = WEEKLY_ROUTINE[0];
    expect(monday).toBeDefined();
    if (monday) expect(currentSlotIndex(monday, monday1030)).toBe(2 - 1); // Period 2
    expect(liveHighlight(monday1030).slotIndex).toBeGreaterThanOrEqual(0);
    expect(liveHighlight(new Date(2026, 8, 6, 10, 0)).slotIndex).toBe(-1); // Sunday
  });
});

describe("CalendarPage", () => {
  it("renders grid, category pills and day detail", async () => {
    render(<CalendarPage />);
    expect(await screen.findByText("Academic Calendar")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Exam" })).toBeInTheDocument();
    expect(screen.getAllByText("Mid-1 Examinations Begin").length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole("button", { name: /2026-09-21/ }));
    expect((await screen.findAllByText(/Tech Fest - InnovateX/)).length).toBeGreaterThan(0);
  });
});

describe("ClassRoutinePage", () => {
  it("renders weekly grid with faculty and rooms, toggles compact view", async () => {
    render(<ClassRoutinePage />);
    expect(await screen.findByText("Class Routine")).toBeInTheDocument();
    expect(screen.getAllByText("Machine Learning").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Dr\. K\. Sravani/).length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole("button", { name: /Compact view/i }));
    expect(screen.getByRole("button", { name: /Comfortable view/i })).toBeInTheDocument();
  });
});
