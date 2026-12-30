import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { LeaveTab, leaveCounts, leaveStatusClass } from "../leave-tab";
import { LeaveRequestModal } from "../leave-request-modal";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/tabs/leave" }));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("LeaveTab", () => {
  it("renders leave rows with status pills", async () => {
    render(
      <ToastProvider>
        <LeaveTab />
      </ToastProvider>
    );
    expect(await screen.findByText("Casual Leave")).toBeInTheDocument();
    expect(screen.getAllByText("Approved").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Pending").length).toBeGreaterThan(0);
    expect(screen.getByText("Total")).toBeInTheDocument();
    expect(screen.getAllByText("Rejected").length).toBeGreaterThan(0);
    expect(leaveCounts([{ id: "x", type: "Medical", fromDate: "2026-01-01", toDate: "2026-01-01", reason: "r", status: "Rejected" }])).toEqual({ total: 1, approved: 0, pending: 0, rejected: 1 });
    expect(leaveStatusClass("Approved")).toContain("green");
    expect(leaveStatusClass("Rejected")).toContain("red");
    expect(leaveStatusClass("Pending")).toContain("amber");
  });

  it("filters by status pill and withdraws a pending request", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === "DELETE") return { ok: true, json: async () => ({ ok: true }) };
      void url;
      return { ok: false, json: async () => ({}) };
    }));
    render(
      <ToastProvider>
        <LeaveTab />
      </ToastProvider>
    );
    expect(await screen.findByText("Casual Leave")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Approved" }));
    expect(screen.queryByText("Casual Leave")).toBeNull();
    expect(screen.getByText("Sick Leave")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Pending" }));
    await userEvent.click(screen.getByLabelText(/Withdraw Casual Leave/i));
    expect(await screen.findByText(/Leave request withdrawn/i)).toBeInTheDocument();
    expect(screen.queryByText("Casual Leave")).toBeNull();
  });
});

describe("LeaveRequestModal", () => {
  it("rejects an end date before the start date and submits valid requests", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ leave: { id: "l9", type: "Sick Leave", fromDate: "2026-08-12", toDate: "2026-08-13", reason: "Fever", status: "Pending" } }),
    })));
    const onAdded = vi.fn();
    render(
      <ToastProvider>
        <LeaveRequestModal open onClose={vi.fn()} onAdded={onAdded} />
      </ToastProvider>
    );
    await userEvent.type(screen.getByLabelText(/^From$/i), "2026-08-13");
    await userEvent.type(screen.getByLabelText(/^To$/i), "2026-08-12");
    await userEvent.type(screen.getByLabelText(/Reason/i), "Fever");
    await userEvent.click(screen.getByRole("button", { name: "Submit Request" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/End date/i);

    await userEvent.clear(screen.getByLabelText(/^From$/i));
    await userEvent.type(screen.getByLabelText(/^From$/i), "2026-08-12");
    await userEvent.clear(screen.getByLabelText(/^To$/i));
    await userEvent.type(screen.getByLabelText(/^To$/i), "2026-08-13");
    await userEvent.click(screen.getByRole("button", { name: "Submit Request" }));
    expect(onAdded).toHaveBeenCalledWith(expect.objectContaining({ id: "l9" }));
  });
});
