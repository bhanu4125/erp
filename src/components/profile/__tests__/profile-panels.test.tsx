import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FALLBACK_PROFILE } from "@/lib/types";
import { IdentityCard } from "../identity-card";
import { AcademicDetails } from "../academic-details";
import { PersonalDetails } from "../personal-details";

describe("IdentityCard", () => {
  it("shows the uppercase name and roll number with hash", () => {
    render(<IdentityCard profile={FALLBACK_PROFILE} />);
    expect(screen.getByRole("heading", { name: "TUMMA BHANU VENKATA PAVAN REDDY" })).toBeInTheDocument();
    expect(screen.getByText(/#23BQ1A05M7/)).toBeInTheDocument();
  });
});

describe("AcademicDetails", () => {
  it("renders all navy academic values and the Continue pill", () => {
    render(<AcademicDetails profile={FALLBACK_PROFILE} />);
    expect(screen.getByRole("heading", { name: "Academic Details" })).toBeInTheDocument();
    for (const value of ["2023-27", "Bachelor Of Technology", "Computer Science And Engineering", "2026-27", "4-1", "Section D", "Full Reimbursement"]) {
      expect(screen.getByText(value), value).toBeInTheDocument();
    }
    expect(screen.getByText("Continue")).toBeInTheDocument();
  });

  it("calls onEdit from the green Edit button", async () => {
    const onEdit = vi.fn();
    render(<AcademicDetails profile={FALLBACK_PROFILE} onEdit={onEdit} />);
    await userEvent.click(screen.getByRole("button", { name: /Edit/i }));
    expect(onEdit).toHaveBeenCalledOnce();
  });
});

describe("PersonalDetails", () => {
  it("renders phone, email and lowercase seat type under the orange heading", () => {
    render(<PersonalDetails profile={FALLBACK_PROFILE} />);
    expect(screen.getByRole("heading", { name: "Personal Details" })).toBeInTheDocument();
    expect(screen.getByText("8309154114")).toBeInTheDocument();
    expect(screen.getByText("23bq1a05m7@vvit.net")).toBeInTheDocument();
    expect(screen.getByText("full reimbursement")).toBeInTheDocument();
  });
});
