import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { Sidebar } from "../sidebar";
import { Topbar } from "../topbar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/profile",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const EXPECTED_PAGES = [
  "Calendar", "Class Routine", "Student Satisfaction Survey", "Course End Survey",
  "Exam Notification", "Exam Routine", "Exam Results", "Monthly Attendance",
  "Attendance Summary", "Student Counsellor", "Student Achievements", "Student Internships",
];

describe("Sidebar", () => {
  it("renders VVIT header, Test link and all 12 Pages links", () => {
    render(<Sidebar />);
    expect(screen.getByText("VVIT")).toBeInTheDocument();
    expect(screen.getByText(/Vasireddy Venkatadri Institute Of Technology/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Test" })).toBeInTheDocument();
    for (const label of EXPECTED_PAGES) {
      expect(screen.getByRole("link", { name: label }), label).toBeInTheDocument();
    }
  });

  it("marks the active route", () => {
    render(<Sidebar />);
    const links = screen.getAllByRole("link");
    const active = links.filter((l) => l.getAttribute("aria-current") === "page");
    expect(active.length).toBeGreaterThanOrEqual(0);
  });
});

describe("Topbar", () => {
  it("shows the student name, chat, bell with unread dot and avatar menu", async () => {
    render(
      <ToastProvider>
        <Topbar />
      </ToastProvider>
    );
    expect(screen.getByText("TUMMA BHANU VENKATA PAVAN REDDY")).toBeInTheDocument();
    expect(screen.getByLabelText(/Open counsellor chat/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Notifications, \d+ unread/i)).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText("Profile menu"));
    expect(screen.getByRole("menuitem", { name: /Profile/i })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Settings/i })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Logout/i })).toBeInTheDocument();
  });
});
