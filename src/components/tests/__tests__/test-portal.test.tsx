import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { evaluateAnswers, formatCountdown, paletteStateFor, testBucket, type TestQuestion } from "@/lib/tests";
import { TestList } from "../test-list";
import { TestRunner } from "../test-runner";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({ error: "offline" }) })));
});

const QUESTIONS: TestQuestion[] = [
  { id: "q1", question: "Which algorithm is supervised?", options: ["K-Means", "Linear Regression", "PCA", "Apriori"], correctIndex: 1 },
  { id: "q2", question: "What does overfitting mean?", options: ["High bias", "Memorising training data", "Too few features", "Slow training"], correctIndex: 1 },
];

describe("test scoring helpers", () => {
  it("scores correct answers and formats countdowns", () => {
    const result = evaluateAnswers(QUESTIONS, { q1: 1, q2: 0 });
    expect(result.score).toBe(1);
    expect(result.total).toBe(2);
    expect(result.percentage).toBe(50);
    expect(evaluateAnswers(QUESTIONS, {}).score).toBe(0);
    expect(formatCountdown(90)).toBe("01:30");
    expect(formatCountdown(-5)).toBe("00:00");
  });

  it("classifies palette states and buckets", () => {
    expect(paletteStateFor("q1", { q1: 1 }, new Set(["q2"]), "q1")).toBe("current");
    expect(paletteStateFor("q1", { q1: 1 }, new Set(), "q2")).toBe("answered");
    expect(paletteStateFor("q2", {}, new Set(["q2"]), "q1")).toBe("marked");
    expect(paletteStateFor("q2", {}, new Set(), "q1")).toBe("unvisited");
    expect(testBucket({ status: "Not Started", startsAt: "2027-01-01", endsAt: "" }, "2026-09-01")).toBe("upcoming");
    expect(testBucket({ status: "Completed", startsAt: "", endsAt: "" }, "2026-09-01")).toBe("completed");
  });
});

describe("TestList", () => {
  it("renders assessments with status badges and start buttons", async () => {
    render(<TestList />);
    expect(await screen.findByText("Machine Learning - Unit 1 Quiz")).toBeInTheDocument();
    expect(screen.getByText("Aptitude Mock Test 1")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Start Test/i }).length).toBeGreaterThan(0);
  });
});

describe("TestRunner", () => {
  it("answers questions, updates palette and shows score breakdown", async () => {
    render(
      <ToastProvider>
        <TestRunner testId="test-ml-quiz" />
      </ToastProvider>
    );
    expect(await screen.findByText("Which algorithm is supervised?")).toBeInTheDocument();
    expect(screen.getByRole("timer")).toBeInTheDocument();
    const option = screen.getByLabelText(/Linear Regression/i);
    await userEvent.click(option);
    expect(screen.getByLabelText(/Question 1 \(answered\)|Question 1 \(current\)/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Mark for review/i }));
    await userEvent.click(screen.getByRole("button", { name: /Next/i }));
    expect(await screen.findByText("What does overfitting mean?")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Submit Test/i }));
    expect(await screen.findByText(/Test Result/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Correct answer:/).length).toBeGreaterThan(0);
  });
});
