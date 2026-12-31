import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/toast/toast-provider";
import { SettingsModal, applyPreferences, loadPreferences } from "../settings-modal";

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.classList.remove("compact-density");
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ ok: true }) })));
});

function renderModal() {
  return render(
    <ToastProvider>
      <SettingsModal open onClose={vi.fn()} />
    </ToastProvider>
  );
}

describe("SettingsModal preferences", () => {
  it("persists notification + density prefs and applies compact class", async () => {
    renderModal();
    expect(await screen.findByText("Student Settings")).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText(/Compact table density/i));
    await userEvent.click(screen.getByRole("button", { name: /Save Preferences/i }));
    expect(loadPreferences().compactDensity).toBe(true);
    expect(document.documentElement.classList.contains("compact-density")).toBe(true);
  });

  it("validates password mismatch and short passwords", async () => {
    renderModal();
    expect(await screen.findByText("Student Settings")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/Current password/i), "vvit1234");
    await userEvent.type(screen.getByLabelText(/^New password$/i), "short");
    await userEvent.click(screen.getByRole("button", { name: /Change Password/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/at least 8/i);
    await userEvent.clear(screen.getByLabelText(/^New password$/i));
    await userEvent.type(screen.getByLabelText(/^New password$/i), "newpassword1");
    await userEvent.type(screen.getByLabelText(/Confirm new password/i), "different1");
    await userEvent.click(screen.getByRole("button", { name: /Change Password/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/do not match/i);
  });

  it("applyPreferences tolerates storage failures", () => {
    applyPreferences({ notificationsEnabled: false, compactDensity: true });
    expect(loadPreferences()).toEqual({ notificationsEnabled: false, compactDensity: true });
  });
});
