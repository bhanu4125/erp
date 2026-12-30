import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import {
  completionPercentage, parseSurveyResponse, satisfactionQuestionCount, toSubmittedView, unansweredIds,
} from "@/lib/surveys";
import { SatisfactionSurveyPage } from "../satisfaction-survey-page";
import { CourseEndSurveyPage } from "../course-end-survey-page";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("survey helpers", () => {
  it("computes completion and parses stored responses", () => {
    expect(satisfactionQuestionCount()).toBeGreaterThan(0);
    expect(completionPercentage({ a: 5, b: 3 }, 4)).toBe(50);
    expect(unansweredIds([{ id: "a", text: "A" }, { id: "b", text: "B" }], { a: 4 })).toEqual(["b"]);
    expect(parseSurveyResponse(JSON.stringify({ answers: { CO1: 5 }, comments: "Great", subject: "ML" }))).toEqual({ answers: { CO1: 5 }, comments: "Great", subject: "ML" });
    expect(parseSurveyResponse("Satisfied")).toEqual({ answers: {} });
    const view = toSubmittedView("Course End Survey", JSON.stringify({ answers: { CO1: 5, CO2: 4 } }), true);
    expect(view.completion).toBe(40);
  });
});

describe("SatisfactionSurveyPage", () => {
  it("renders Likert questions with live progress and receipt", async () => {
    render(
      <ToastProvider>
        <SatisfactionSurveyPage />
      </ToastProvider>
    );
    expect((await screen.findAllByText("Student Satisfaction Survey")).length).toBeGreaterThan(0);
    expect(screen.getByText("Submitted Surveys")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: /Survey completion/i })).toHaveAttribute("aria-valuenow", "0");
    const first = screen.getAllByRole("radio")[0];
    if (first) await userEvent.click(first);
    expect(screen.getByRole("progressbar", { name: /Survey completion/i })).toHaveAttribute("aria-valuenow", String(Math.round((1 / satisfactionQuestionCount()) * 100)));
  });

  it("blocks incomplete submission", async () => {
    render(
      <ToastProvider>
        <SatisfactionSurveyPage />
      </ToastProvider>
    );
    expect((await screen.findAllByText("Student Satisfaction Survey")).length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole("button", { name: /Submit Survey/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/rate all questions/i);
  });
});

describe("CourseEndSurveyPage", () => {
  it("renders subject selector and CO matrix, submits when complete", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body)) as { survey: string; subject?: string; answers: Record<string, number> };
        return { ok: true, status: 201, json: async () => ({ survey: { survey: body.survey, response: JSON.stringify({ answers: body.answers, subject: body.subject }), submitted: true } }) };
      }
      void url;
      return { ok: false, json: async () => ({}) };
    }));
    render(
      <ToastProvider>
        <CourseEndSurveyPage />
      </ToastProvider>
    );
    expect(await screen.findByText("Course End Survey")).toBeInTheDocument();
    expect(screen.getByLabelText(/Select subject/i)).toBeInTheDocument();
    for (const co of ["CO1", "CO2", "CO3", "CO4", "CO5"]) {
      await userEvent.click(screen.getByLabelText(new RegExp(`Rate ${co} as 5`, "i")));
    }
    expect(screen.getByText("5/5 outcomes rated")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Submit Survey/i }));
    expect((await screen.findAllByText(/Course End Survey submitted/i)).length).toBeGreaterThan(0);
  });
});
