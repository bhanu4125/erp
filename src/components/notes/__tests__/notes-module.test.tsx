import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { NotesTab } from "../notes-tab";
import { NotesUploadModal } from "../notes-upload-modal";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/tabs/notes" }));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("NotesTab", () => {
  it("renders notes, filters by subject and toggles bookmarks", async () => {
    render(
      <ToastProvider>
        <NotesTab />
      </ToastProvider>
    );
    expect(await screen.findByText("Unit 1 — Introduction to ML")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Filter by subject"), "Web Technologies");
    expect(screen.queryByText("Unit 1 — Introduction to ML")).toBeNull();
    await userEvent.selectOptions(screen.getByLabelText("Filter by subject"), "all");
    const toggle = screen.getByLabelText(/Bookmark React Hooks/i);
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });
});

describe("NotesUploadModal", () => {
  it("validates required fields and adds a note through the API", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ note: { id: "n9", subject: "ML", semester: "4-1", title: "Regression", faculty: "Dr. S", fileUrl: "", bookmarked: false } }),
    })));
    const onAdded = vi.fn();
    render(
      <ToastProvider>
        <NotesUploadModal open onClose={vi.fn()} onAdded={onAdded} />
      </ToastProvider>
    );
    await userEvent.type(screen.getByLabelText(/Title/i), "Regression");
    await userEvent.type(screen.getByLabelText(/Subject/i), "ML");
    await userEvent.type(screen.getByLabelText(/Faculty/i), "Dr. S");
    await userEvent.click(screen.getByRole("button", { name: "Add Note" }));
    expect(onAdded).toHaveBeenCalledWith(expect.objectContaining({ title: "Regression" }));
  });
});
