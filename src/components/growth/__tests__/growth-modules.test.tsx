import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { filterAchievements, formatStipend, FALLBACK_ACHIEVEMENTS } from "@/lib/growth";
import { CounsellorPage } from "../counsellor-page";
import { AchievementsPage } from "../achievements-page";
import { InternshipsPage } from "../internships-page";
import { InternshipModal } from "../internship-modal";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
});

describe("growth helpers", () => {
  it("filters achievements and formats stipends", () => {
    expect(filterAchievements(FALLBACK_ACHIEVEMENTS, "Hackathon")).toHaveLength(1);
    expect(filterAchievements(FALLBACK_ACHIEVEMENTS, "all")).toHaveLength(FALLBACK_ACHIEVEMENTS.length);
    expect(formatStipend(15000)).toContain("15,000");
    expect(formatStipend(0)).toBe("Unpaid");
  });
});

describe("CounsellorPage", () => {
  it("shows mentor card, office hours and submits a ticket", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body)) as Record<string, unknown>;
        return { ok: true, status: 201, json: async () => ({ session: { id: "s9", mentorName: body.mentorName, topic: body.topic, date: body.date, remarks: body.remarks, status: "Scheduled" } }) };
      }
      void url;
      return { ok: false, json: async () => ({}) };
    }));
    render(
      <ToastProvider>
        <CounsellorPage />
      </ToastProvider>
    );
    expect(await screen.findByText("Student Counsellor")).toBeInTheDocument();
    expect(screen.getByText(/sravani\.k@vvit\.net/)).toBeInTheDocument();
    expect(screen.getByText("Office hours")).toBeInTheDocument();
    expect(screen.getByText("Session remarks history")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/Topic/i), "SGPA plan");
    await userEvent.type(screen.getByLabelText(/Preferred date/i), "2026-09-10");
    await userEvent.type(screen.getByLabelText(/Message/i), "Need guidance");
    await userEvent.click(screen.getByRole("button", { name: /Submit Ticket/i }));
    expect((await screen.findAllByText(/Ticket submitted/i)).length).toBeGreaterThan(0);
  });
});

describe("AchievementsPage", () => {
  it("filters by category pills", async () => {
    render(
      <ToastProvider>
        <AchievementsPage />
      </ToastProvider>
    );
    expect(await screen.findByText("Smart India Hackathon Finalist")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Certification" }));
    expect(screen.queryByText("Smart India Hackathon Finalist")).toBeNull();
    expect(screen.getByText("AWS Cloud Practitioner")).toBeInTheDocument();
  });
});

describe("InternshipsPage + modal", () => {
  it("renders timeline cards with mode, stipend and viva", async () => {
    render(
      <ToastProvider>
        <InternshipsPage />
      </ToastProvider>
    );
    expect(await screen.findByText("Tech Mahindra")).toBeInTheDocument();
    expect(screen.getByText(/Remote/)).toBeInTheDocument();
    expect(screen.getByText(/15,000/)).toBeInTheDocument();
    expect(screen.getByText(/techm-offer\.pdf/)).toBeInTheDocument();
  });

  it("creates an internship through the modal", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      status: 201,
      json: async () => ({ internship: { id: "i9", company: "Zoho", role: "Frontend Intern", status: "Applied", stipend: 20000, mode: "Onsite", duration: "", vivaStatus: "Pending", offerLetterName: "" } }),
    })));
    const onSaved = vi.fn();
    render(
      <ToastProvider>
        <InternshipModal open onClose={vi.fn()} internship={null} onSaved={onSaved} />
      </ToastProvider>
    );
    await userEvent.type(screen.getByLabelText(/Company/i), "Zoho");
    await userEvent.type(screen.getByLabelText(/Role/i), "Frontend Intern");
    await userEvent.click(screen.getByRole("button", { name: "Add Internship" }));
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ company: "Zoho" }));
  });
});
