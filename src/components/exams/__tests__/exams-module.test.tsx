import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cgpaProgression, computeSemesterSummaries, daysUntil, deriveMarks, FALLBACK_RESULTS,
  predictCgpa, predictSgpa, urgencyFor,
} from "@/lib/exams";
import { ExamNotificationsPage } from "../notifications-page";
import { ExamResultsPage } from "../results-page";
import { ExamRoutinePage } from "../routine-page";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("exam helpers", () => {
  it("computes semester summaries, progression and backlogs", () => {
    const summaries = computeSemesterSummaries(FALLBACK_RESULTS);
    expect(summaries.map((s) => s.semester)).toEqual(["1-1", "1-2", "2-1", "2-2", "3-1", "3-2"]);
    expect(summaries[summaries.length - 1]?.sgpa).toBeCloseTo(8.9, 1);
    expect(summaries.every((s) => s.backlog === 0)).toBe(true);
    const progression = cgpaProgression(summaries);
    expect(progression[progression.length - 1]?.cgpa).toBeGreaterThan(8);
  });

  it("predicts SGPA/CGPA, dates and marks", () => {
    expect(predictSgpa([{ subject: "ML", credits: 4, expectedGrade: "A+" }, { subject: "Web", credits: 4, expectedGrade: "A" }])).toBe(8.5);
    expect(predictCgpa([{ sgpa: 8.5, credits: 20 }], [{ subject: "ML", credits: 4, expectedGrade: "A+" }])).toBeCloseTo(8.58, 1);
    expect(daysUntil("2026-09-14", "2026-09-07")).toBe(7);
    expect(urgencyFor("2026-09-14", "2026-09-07")).toBe("Urgent");
    expect(deriveMarks({ semester: "3-2", subject: "OS", credits: 4, grade: "A+", sgpa: 9.1 }).totalMarks).toBeGreaterThan(0);
  });
});

describe("ExamNotificationsPage", () => {
  it("filters circulars and opens the hall ticket preview", async () => {
    render(<ExamNotificationsPage />);
    expect(await screen.findByText("Mid Examinations — 4-1")).toBeInTheDocument();
    expect(screen.getByText(/Fee deadline: 2026-09-10/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Fee Deadline" }));
    expect(screen.queryByText("Mid Examinations — 4-1")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "All circulars" }));
    await userEvent.click(screen.getByRole("button", { name: /Hall Ticket Preview/i }));
    expect(await screen.findByText("Examination Hall Ticket — 4-1")).toBeInTheDocument();
    expect(screen.getByText(/23BQ1A05M7/)).toBeInTheDocument();
  });
});

describe("ExamRoutinePage", () => {
  it("renders Mid and Semester schedules with seats", async () => {
    render(<ExamRoutinePage />);
    expect(await screen.findByText("Mid-1 Exams")).toBeInTheDocument();
    expect(screen.getByText("Semester End Exams")).toBeInTheDocument();
    expect(screen.getAllByText("D-17").length).toBeGreaterThan(0);
  });
});

describe("ExamResultsPage + simulator", () => {
  it("switches semesters and reacts to expected grades", async () => {
    render(<ExamResultsPage />);
    expect(await screen.findByText("Overall CGPA")).toBeInTheDocument();
    expect(screen.getByText("Target CGPA / SGPA Simulator")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "1-1" }));
    expect((await screen.findAllByText("Mathematics-I")).length).toBeGreaterThan(0);
    const mlGrade = screen.getByLabelText(/Expected grade for Machine Learning/i);
    await userEvent.selectOptions(mlGrade, "O");
    expect(screen.getByText("Predicted SGPA (4-1)")).toBeInTheDocument();
    expect(screen.getByText("Semester Grade Card — 1-1")).toBeInTheDocument();
  });
});
