import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { CounsellingTab } from "../counselling-tab";
import { CounsellingSessionModal } from "../counselling-session-modal";
import { CounsellingChatDrawer } from "../counselling-chat-drawer";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/tabs/counselling" }));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("CounsellingTab", () => {
  it("renders mentor, sessions and latest message", async () => {
    render(
      <ToastProvider>
        <CounsellingTab />
      </ToastProvider>
    );
    expect(await screen.findByText("Student Counsellor")).toBeInTheDocument();
    expect(screen.getAllByText("Dr. K. Sravani").length).toBeGreaterThan(0);
    expect(screen.getByText(/please upload your income certificate/i)).toBeInTheDocument();
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });
});

describe("CounsellingSessionModal", () => {
  it("schedules a session through the API", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ session: { id: "s9", mentorName: "Dr. K. Sravani", date: "2026-09-10", remarks: "", status: "Scheduled" } }),
    })));
    const onAdded = vi.fn();
    render(
      <ToastProvider>
        <CounsellingSessionModal open onClose={vi.fn()} onAdded={onAdded} />
      </ToastProvider>
    );
    await userEvent.type(screen.getByLabelText(/Preferred date/i), "2026-09-10");
    await userEvent.click(screen.getByRole("button", { name: "Request Session" }));
    expect(onAdded).toHaveBeenCalledWith(expect.objectContaining({ status: "Scheduled" }));
  });
});

describe("CounsellingChatDrawer", () => {
  it("sends a chat message through the API", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ message: { id: "m9", sender: "student", body: "Hello ma'am" } }),
    })));
    const onSent = vi.fn();
    render(<CounsellingChatDrawer open onClose={vi.fn()} messages={[]} onSent={onSent} />);
    await userEvent.type(screen.getByLabelText(/Message your counsellor/i), "Hello ma'am");
    await userEvent.click(screen.getByRole("button", { name: /Send/i }));
    expect(onSent).toHaveBeenCalledWith(expect.objectContaining({ body: "Hello ma'am" }));
  });
});
