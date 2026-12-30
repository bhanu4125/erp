import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { noteShareLink, syllabusUnitsFor } from "@/lib/notes";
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
    await userEvent.click(screen.getByRole("button", { name: "Web Technologies" }));
    expect(screen.queryByText("Unit 1 — Introduction to ML")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "All subjects" }));
    const toggle = screen.getByLabelText(/Bookmark React Hooks/i);
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("filters by semester pill and bookmarked-only, and opens the preview modal", async () => {
    render(
      <ToastProvider>
        <NotesTab />
      </ToastProvider>
    );
    expect(await screen.findByText(/React Hooks Complete Guide/)).toBeInTheDocument();
    expect(screen.getAllByText("Faculty-uploaded").length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/Download React Hooks/i)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Bookmarked only" }));
    expect(screen.queryByText(/React Hooks Complete Guide/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Bookmarked only" }));

    await userEvent.click(screen.getByLabelText(/Preview React Hooks/i));
    expect(await screen.findByText("Unit syllabus")).toBeInTheDocument();
    expect(screen.getByText(/Unit 5 - Deployment/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Copy link/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Download$/i })).toBeInTheDocument();
  });
});

describe("notes helpers", () => {
  it("builds syllabus units and share links", () => {
    const note = { subject: "Machine Learning", semester: "4-1", title: "Unit 1 - Intro", faculty: "Dr. S", fileUrl: "", bookmarked: false };
    expect(syllabusUnitsFor(note)).toHaveLength(5);
    expect(noteShareLink(note)).toContain("/notes/4-1/");
    expect(noteShareLink({ ...note, fileUrl: "https://example.com/a.pdf" })).toBe("https://example.com/a.pdf");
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
