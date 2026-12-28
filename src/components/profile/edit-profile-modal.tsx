"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";
import type { StudentProfile } from "@/lib/types";

interface EditProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: StudentProfile;
  onSaved: (profile: StudentProfile) => void;
}

const FIELDS: Array<{ key: "batch" | "course" | "branch" | "academicYear" | "yearSemester" | "section" | "seatType" | "phone" | "email" | "address"; label: string; type?: string }> = [
  { key: "batch", label: "Batch" },
  { key: "course", label: "Course" },
  { key: "branch", label: "Branch" },
  { key: "academicYear", label: "Academic Year" },
  { key: "yearSemester", label: "Year & Semester" },
  { key: "section", label: "Section" },
  { key: "seatType", label: "Seat Type" },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "email", label: "Email", type: "email" },
  { key: "address", label: "Address" },
];

export function EditProfileModal({ open, onClose, profile, onSaved }: EditProfileModalProps) {
  const { showToast } = useToast();
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function valueFor(key: string): string {
    return form[key] ?? String(profile[key as keyof StudentProfile] ?? "");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const payload: Record<string, string> = {};
    for (const f of FIELDS) {
      const v = valueFor(f.key).trim();
      if (!v) { setError(`${f.label} is required.`); return; }
      payload[f.key] = v;
    }
    if (!/^\d{10}$/.test(payload.phone ?? "")) { setError("Phone must be 10 digits."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email ?? "")) { setError("Enter a valid email."); return; }

    const previous = profile;
    onSaved({ ...profile, ...(payload as Partial<StudentProfile>) });
    setSaving(true);
    try {
      const res = await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("save failed");
      const data = (await res.json()) as { profile: StudentProfile };
      onSaved(data.profile);
      showToast("Success", "Profile updated successfully!");
      setForm({});
      onClose();
    } catch {
      onSaved(previous);
      setError("Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit Academic & Personal Details">
      <form onSubmit={submit} className="space-y-3" noValidate>
        {FIELDS.map((f) => (
          <label key={f.key} className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">{f.label}</span>
            <input
              type={f.type ?? "text"}
              value={valueFor(f.key)}
              onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
              className="w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive focus:ring-2 focus:ring-tabActive/30"
            />
          </label>
        ))}
        {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
