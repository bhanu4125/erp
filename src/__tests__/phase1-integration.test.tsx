import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { ProfileWorkspace, FALLBACK_PROFILE } from "@/components/profile/profile-workspace";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard/profile" }));

describe("Phase 1 integration flow", () => {
  it("renders the profile, edits academic details and adds college info", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (String(url).includes("/api/student/history")) {
          return { ok: true, json: async () => ({ ok: true }) };
        }
        if (String(url).includes("/api/student/profile")) {
          return { ok: true, json: async () => ({ profile: FALLBACK_PROFILE }) };
        }
        return { ok: true, json: async () => ({}) };
      })
    );

    render(
      <ToastProvider>
        <ProfileWorkspace />
      </ToastProvider>
    );

    expect(await screen.findByRole("heading", { name: "TUMMA BHANU VENKATA PAVAN REDDY" })).toBeInTheDocument();
    expect(screen.getByText("Academic Details")).toBeInTheDocument();
    expect(screen.getAllByText("No Data Added Yet!")).toHaveLength(2);

    // Edit academic details (phone) through the modal.
    await userEvent.click(screen.getAllByRole("button", { name: /Edit/i })[0] as HTMLElement);
    const phone = await screen.findByLabelText("Phone");
    await userEvent.clear(phone);
    await userEvent.type(phone, "8309154114");
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(await screen.findByText(/Profile updated successfully/i)).toBeInTheDocument();

    // Add college information through the stepper modal.
    await userEvent.click(screen.getAllByRole("button", { name: /Add/i })[0] as HTMLElement);
    await userEvent.type(await screen.findByLabelText(/College \/ Intermediate \/ Diploma/), "Narayana Junior College");
    await userEvent.type(screen.getByLabelText(/Board \/ University/), "BIEAP");
    await userEvent.type(screen.getByLabelText(/Marks \/ CGPA/), "92%");
    await userEvent.click(screen.getByRole("button", { name: /^Save$/ }));
    expect(await screen.findByText("Narayana Junior College")).toBeInTheDocument();
    expect(screen.getAllByText("No Data Added Yet!")).toHaveLength(1);
  });
});
