import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { COMMAND_ITEMS, filterCommands, fuzzyScore } from "@/lib/commands";
import { CommandPalette, CommandPaletteHost } from "../command-palette";

const pushMock = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: pushMock }) }));

beforeEach(() => { pushMock.mockClear(); });

describe("fuzzy command search", () => {
  it("scores substring and subsequence matches", () => {
    expect(fuzzyScore("leave", "LEAVE")).toBeGreaterThan(0);
    expect(fuzzyScore("lv", "Leave")).toBeGreaterThanOrEqual(0);
    expect(fuzzyScore("xyz", "Leave")).toBe(-1);
    expect(fuzzyScore("", "Leave")).toBe(0);
  });

  it("includes all tabs, pages, portal and quick actions", () => {
    const ids = COMMAND_ITEMS.map((c) => c.id);
    expect(ids).toContain("tab-attendance");
    expect(ids).toContain("portal-test");
    expect(ids).toContain("action-apply-leave");
    expect(ids).toContain("action-download-receipt");
    expect(ids).toContain("action-edit-profile");
    expect(COMMAND_ITEMS).toHaveLength(10 + 12 + 1 + 3);
  });

  it("filters and ranks results", () => {
    const results = filterCommands(COMMAND_ITEMS, "exam results");
    expect(results[0]?.label).toBe("Exam Results");
    expect(filterCommands(COMMAND_ITEMS, "zzzz")).toHaveLength(0);
  });
});

describe("CommandPalette", () => {
  it("opens via Ctrl+K host, filters and navigates on click", async () => {
    render(<CommandPaletteHost />);
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(await screen.findByLabelText("Search commands")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Search commands"), "bank");
    const option = await screen.findByRole("option", { name: /BANK INFO/i });
    await userEvent.click(option);
    expect(pushMock).toHaveBeenCalledWith("/dashboard/tabs/bank");
  });

  it("navigates with keyboard and closes on Escape", async () => {
    render(<CommandPaletteHost />);
    fireEvent.keyDown(document, { key: "k", metaKey: true });
    const input = await screen.findByLabelText("Search commands");
    await userEvent.type(input, "calendar");
    await userEvent.keyboard("{Enter}");
    expect(pushMock).toHaveBeenCalledWith("/dashboard/calendar");

    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(await screen.findByLabelText("Search commands")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByLabelText("Search commands")).toBeNull());
  });

  it("renders closed when open=false", () => {
    render(<CommandPalette open={false} onClose={vi.fn()} />);
    expect(screen.queryByLabelText("Search commands")).toBeNull();
  });
});
