import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationCenter } from "../notification-center";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === "PATCH") return { ok: true, json: async () => ({ ok: true, updated: 2 }) };
    void url;
    return { ok: false, json: async () => ({}) };
  }));
});

describe("NotificationCenter", () => {
  it("opens, filters by category and marks all read", async () => {
    const onUnreadChange = vi.fn();
    render(<NotificationCenter onUnreadChange={onUnreadChange} />);
    await userEvent.click(screen.getByLabelText(/Notifications, 2 unread/i));
    expect(await screen.findByLabelText("Notification center")).toBeInTheDocument();
    expect(screen.getByText("Mid-1 Exam Hall Tickets Available")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Fee" }));
    expect(screen.queryByText("Mid-1 Exam Hall Tickets Available")).toBeNull();
    expect(screen.getByText("Fee Receipt Generated")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Mark all read/i }));
    expect(await screen.findByText("0 unread")).toBeInTheDocument();
    expect(screen.getByLabelText(/Notifications, 0 unread/i)).toBeInTheDocument();
  });
});
