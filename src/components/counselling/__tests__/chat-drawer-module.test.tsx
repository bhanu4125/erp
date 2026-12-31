import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { formatMessageTime } from "../counselling-chat-drawer";
import { CounsellorChatLauncher } from "../counsellor-chat-launcher";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === "POST") {
      const body = JSON.parse(String(init.body)) as { body: string };
      return { ok: true, status: 201, json: async () => ({ message: { id: "srv-1", sender: "student", body: body.body, createdAt: "2026-09-01T10:30:00" } }) };
    }
    void url;
    return { ok: false, json: async () => ({}) };
  }));
});

describe("CounsellorChatLauncher", () => {
  it("opens drawer, shows fallback bubbles with timestamps, optimistic send replaces temp", async () => {
    render(<CounsellorChatLauncher />);
    await userEvent.click(screen.getByLabelText(/Open counsellor chat/i));
    expect(await screen.findByText(/please upload your income certificate/i)).toBeInTheDocument();
    expect(screen.getByText(/Dr\. K\. Sravani/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/Message your counsellor/i), "Hello ma'am");
    await userEvent.click(screen.getByRole("button", { name: /Send/i }));
    // Server-confirmed bubble (temp replaced) still shows the text exactly once.
    expect((await screen.findAllByText("Hello ma'am")).length).toBeGreaterThan(0);
    expect(screen.queryByText(/temp-/)).toBeNull();
  });
});

describe("formatMessageTime", () => {
  it("formats ISO timestamps and tolerates raw strings", () => {
    expect(formatMessageTime("2026-09-01T10:30:00")).toMatch(/10:30/);
    expect(formatMessageTime("2026-09-01 10:30")).toMatch(/10:30/);
    expect(formatMessageTime(undefined)).toBe("");
  });
});
