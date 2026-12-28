import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { canRenew, fineForBook, overdueDays } from "@/lib/library";
import { BookIssuesTab, FALLBACK_BOOKS } from "../book-issues-tab";
import { BookRenewModal } from "../book-renew-modal";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/tabs/books" }));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("fine calculation (₹2/day)", () => {
  const today = new Date(2026, 7, 20); // 2026-08-20

  it("charges ₹2 per overdue day for active books", () => {
    const book = { ...FALLBACK_BOOKS[1] } as (typeof FALLBACK_BOOKS)[number]; // due 2026-08-10
    expect(overdueDays(book, today)).toBe(10);
    expect(fineForBook(book, today)).toBe(20);
  });

  it("keeps the stored fine for returned books", () => {
    const returned = FALLBACK_BOOKS[2] as (typeof FALLBACK_BOOKS)[number];
    expect(fineForBook(returned, today)).toBe(8);
  });

  it("enforces the max-renewal check", () => {
    expect(canRenew({ ...(FALLBACK_BOOKS[0] as (typeof FALLBACK_BOOKS)[number]), renewals: 2 })).toBe(false);
    expect(canRenew({ ...(FALLBACK_BOOKS[0] as (typeof FALLBACK_BOOKS)[number]), renewals: 1 })).toBe(true);
    expect(canRenew({ ...(FALLBACK_BOOKS[2] as (typeof FALLBACK_BOOKS)[number]) })).toBe(false); // returned
  });
});

describe("BookIssuesTab", () => {
  it("renders active books with countdown/fine badges and searches", async () => {
    render(
      <ToastProvider>
        <BookIssuesTab />
      </ToastProvider>
    );
    expect(await screen.findByText("Pattern Recognition and Machine Learning")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Search library books"), "Cormen");
    expect(screen.queryByText("Pattern Recognition and Machine Learning")).toBeNull();
    expect(screen.getByText("Introduction to Algorithms")).toBeInTheDocument();
  });
});

describe("BookRenewModal", () => {
  it("blocks renewal beyond the maximum", async () => {
    const book = { ...(FALLBACK_BOOKS[1] as (typeof FALLBACK_BOOKS)[number]), renewals: 2 };
    render(
      <ToastProvider>
        <BookRenewModal open book={book} onClose={vi.fn()} onRenewed={vi.fn()} />
      </ToastProvider>
    );
    const button = screen.getByRole("button", { name: /Renew for 14 Days/i });
    expect(button).toBeDisabled();
  });

  it("renews through the API and calls back", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ book: { ...(FALLBACK_BOOKS[0] as (typeof FALLBACK_BOOKS)[number]), dueAt: "2026-09-12", renewals: 1 } }),
    })));
    const onRenewed = vi.fn();
    render(
      <ToastProvider>
        <BookRenewModal open book={FALLBACK_BOOKS[0] as (typeof FALLBACK_BOOKS)[number]} onClose={vi.fn()} onRenewed={onRenewed} />
      </ToastProvider>
    );
    await userEvent.click(screen.getByRole("button", { name: /Renew for 14 Days/i }));
    expect(onRenewed).toHaveBeenCalledWith(expect.objectContaining({ dueAt: "2026-09-12" }));
  });
});
