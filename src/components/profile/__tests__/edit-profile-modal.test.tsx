import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { FALLBACK_PROFILE } from "@/lib/types";
import { EditProfileModal } from "../edit-profile-modal";

function renderModal(onSaved = vi.fn()) {
  render(
    <ToastProvider>
      <EditProfileModal open onClose={vi.fn()} profile={FALLBACK_PROFILE} onSaved={onSaved} />
    </ToastProvider>
  );
  return onSaved;
}

describe("EditProfileModal", () => {
  it("validates a bad phone number", async () => {
    renderModal();
    const phone = screen.getByLabelText("Phone");
    await userEvent.clear(phone);
    await userEvent.type(phone, "123");
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/10 digits/i);
  });

  it("saves through the API and shows a success toast", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ profile: { ...FALLBACK_PROFILE, phone: "9999999999" } }),
    })));
    const onSaved = renderModal();
    const phone = screen.getByLabelText("Phone");
    await userEvent.clear(phone);
    await userEvent.type(phone, "9999999999");
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(await screen.findByText(/Profile updated successfully/i)).toBeInTheDocument();
    expect(onSaved).toHaveBeenCalled();
  });

  it("shows an error state when the API fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
    renderModal();
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Could not save/i);
  });
});
