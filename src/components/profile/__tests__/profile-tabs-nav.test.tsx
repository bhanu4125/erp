import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProfileTabsNav } from "../profile-tabs-nav";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/profile",
}));

const LABELS = [
  "PROFILE", "ATTENDANCE", "FEES ASSIGN", "BOOK ISSUES", "NOTES",
  "LEAVE", "DOCUMENTS", "BANK INFO", "SUMMARY", "COUNSELLING",
];

describe("ProfileTabsNav", () => {
  it("renders exactly the 10 VVIT tabs", () => {
    render(<ProfileTabsNav />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(10);
    expect(tabs.map((t) => t.textContent)).toEqual(LABELS);
  });

  it("marks PROFILE selected with the active cyan state", () => {
    render(<ProfileTabsNav />);
    const active = screen.getByRole("tab", { name: "PROFILE" });
    expect(active).toHaveAttribute("aria-selected", "true");
    expect(active.className).toContain("text-white");
    expect(screen.getByRole("tab", { name: "ATTENDANCE" })).toHaveAttribute("aria-selected", "false");
  });

  it("links each tab to its route", () => {
    render(<ProfileTabsNav />);
    expect(screen.getByRole("tab", { name: "FEES ASSIGN" })).toHaveAttribute("href", "/dashboard/tabs/fees");
    expect(screen.getByRole("tab", { name: "COUNSELLING" })).toHaveAttribute("href", "/dashboard/tabs/counselling");
  });
});
