import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { FALLBACK_PROFILE } from "@/lib/types";
import { StepperPanel } from "../stepper-panel";
import { HistoryModal } from "../history-modals";

describe("StepperPanel", () => {
  it("shows Current step with academic summary and empty college/school steps", () => {
    render(<StepperPanel profile={FALLBACK_PROFILE} />);
    expect(screen.getByText("Current")).toBeInTheDocument();
    expect(screen.getByText("2023-27")).toBeInTheDocument();
    expect(screen.getByText("Section D")).toBeInTheDocument();
    expect(screen.getByText("College Information")).toBeInTheDocument();
    expect(screen.getByText("School Information")).toBeInTheDocument();
    expect(screen.getAllByText("No Data Added Yet!")).toHaveLength(2);
  });

  it("fires Add callbacks for college and school steps", async () => {
    const onAddCollege = vi.fn();
    const onAddSchool = vi.fn();
    render(<StepperPanel profile={FALLBACK_PROFILE} onAddCollege={onAddCollege} onAddSchool={onAddSchool} />);
    const adds = screen.getAllByRole("button", { name: /Add/i });
    await userEvent.click(adds[0] as HTMLElement);
    await userEvent.click(adds[1] as HTMLElement);
    expect(onAddCollege).toHaveBeenCalledOnce();
    expect(onAddSchool).toHaveBeenCalledOnce();
  });
});

describe("HistoryModal", () => {
  it("requires all fields before saving", async () => {
    render(
      <ToastProvider>
        <HistoryModal open onClose={vi.fn()} kind="college" onSaved={vi.fn()} />
      </ToastProvider>
    );
    await userEvent.click(screen.getByRole("button", { name: /^Save$/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/required/i);
  });

  it("saves school history through the API", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ ok: true }) })));
    const onSaved = vi.fn();
    render(
      <ToastProvider>
        <HistoryModal open onClose={vi.fn()} kind="school" onSaved={onSaved} />
      </ToastProvider>
    );
    await userEvent.type(screen.getByLabelText(/School \(SSC\)/), "ZPHS Guntur");
    await userEvent.type(screen.getByLabelText(/Board of Secondary Education/), "SSC Board AP");
    await userEvent.type(screen.getByLabelText(/Marks \/ GPA/), "9.5 GPA");
    await userEvent.click(screen.getByRole("button", { name: /^Save$/ }));
    expect(await screen.findByText(/School Information saved successfully/i)).toBeInTheDocument();
    expect(onSaved).toHaveBeenCalledWith("ZPHS Guntur", "SSC Board AP", "9.5 GPA");
  });
});
