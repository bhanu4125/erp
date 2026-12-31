"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";

const PREFS_KEY = "vvit-settings";

export interface StudentPreferences {
  notificationsEnabled: boolean;
  compactDensity: boolean;
}

export const DEFAULT_PREFERENCES: StudentPreferences = {
  notificationsEnabled: true,
  compactDensity: false,
};

export function loadPreferences(): StudentPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<StudentPreferences>;
    return {
      notificationsEnabled: parsed.notificationsEnabled ?? DEFAULT_PREFERENCES.notificationsEnabled,
      compactDensity: parsed.compactDensity ?? DEFAULT_PREFERENCES.compactDensity,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function applyPreferences(prefs: StudentPreferences): void {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("compact-density", prefs.compactDensity);
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* storage unavailable (privacy mode) */
  }
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { showToast } = useToast();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [compactDensity, setCompactDensity] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prefs = loadPreferences();
    setNotificationsEnabled(prefs.notificationsEnabled);
    setCompactDensity(prefs.compactDensity);
    setError(null);
  }, [open]);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(data?.error ?? "Could not change the password.");
        return;
      }
      showToast("Success", "Password changed!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function savePreferences() {
    applyPreferences({ notificationsEnabled, compactDensity });
    showToast("Success", "Settings saved!");
    onClose();
  }

  const field = "w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive";

  return (
    <Modal open={open} onClose={onClose} title="Student Settings">
      <div className="space-y-6">
        <section aria-labelledby="prefs-heading" className="space-y-3">
          <h3 id="prefs-heading" className="font-serif text-base font-bold text-headingOrange">Preferences</h3>
          <label className="flex items-center justify-between gap-3 rounded-xl border border-cardBorder px-3 py-2.5">
            <span>
              <span className="block text-sm font-semibold text-slate-800">Notifications</span>
              <span className="block text-xs text-slate-500">Master switch for bell notifications</span>
            </span>
            <input type="checkbox" checked={notificationsEnabled} onChange={(e) => setNotificationsEnabled(e.target.checked)} aria-label="Enable notifications" className="h-5 w-5 accent-[#15803D]" />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-xl border border-cardBorder px-3 py-2.5">
            <span>
              <span className="block text-sm font-semibold text-slate-800">Compact table density</span>
              <span className="block text-xs text-slate-500">Denser rows in tables across the ERP</span>
            </span>
            <input type="checkbox" checked={compactDensity} onChange={(e) => setCompactDensity(e.target.checked)} aria-label="Compact table density" className="h-5 w-5 accent-[#15803D]" />
          </label>
        </section>

        <form onSubmit={changePassword} className="space-y-3" aria-labelledby="password-heading" noValidate>
          <h3 id="password-heading" className="font-serif text-base font-bold text-headingOrange">Change password</h3>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Current password</span>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={field} autoComplete="current-password" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">New password</span>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={field} autoComplete="new-password" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Confirm new password</span>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={field} autoComplete="new-password" /></label>
          {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <button type="submit" disabled={saving} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Changing…" : "Change Password"}
          </button>
        </form>

        <div className="flex justify-end gap-2 border-t border-cardBorder pt-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="button" onClick={savePreferences} className="rounded-lg bg-academicNavy px-4 py-2 text-sm font-semibold text-white hover:opacity-90">Save Preferences</button>
        </div>
      </div>
    </Modal>
  );
}
