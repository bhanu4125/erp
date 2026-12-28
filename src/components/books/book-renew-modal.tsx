"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";
import { canRenew, renewalDueDate, type BookInput } from "@/lib/library";

interface BookRenewModalProps {
  open: boolean;
  book: BookInput | null;
  onClose: () => void;
  onRenewed: (book: BookInput) => void;
}

export function BookRenewModal({ open, book, onClose, onRenewed }: BookRenewModalProps) {
  const { showToast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!book) return;
    if (!canRenew(book)) {
      setError("Maximum renewals (2) reached for this book. Please return it to the library.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/student/books", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: book.id, action: "renew" }),
      });
      const data = (await res.json().catch(() => null)) as { book?: BookInput; error?: string } | null;
      if (!res.ok || !data?.book) {
        setError(data?.error ?? "Renewal could not be processed.");
        return;
      }
      onRenewed(data.book);
      showToast("Success", "Book renewed for 14 more days!");
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Request Renewal">
      {book ? (
        <form onSubmit={submit} className="space-y-3" noValidate>
          <p className="text-sm text-slate-600">
            Renew <b className="text-academicNavy">{book.title}</b> by {book.author}?
          </p>
          <dl className="grid grid-cols-2 gap-2 rounded-xl bg-stepperPanel p-3 text-sm">
            <div><dt className="text-slate-500">Current due date</dt><dd className="font-semibold">{book.dueAt}</dd></div>
            <div><dt className="text-slate-500">New due date</dt><dd className="font-semibold text-editGreen">{renewalDueDate(book)}</dd></div>
            <div><dt className="text-slate-500">Renewals used</dt><dd className="font-semibold">{book.renewals ?? 0} / 2</dd></div>
            <div><dt className="text-slate-500">Extension</dt><dd className="font-semibold">+14 days</dd></div>
          </dl>
          {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={saving || !canRenew(book)} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
              {saving ? "Renewing…" : "Renew for 14 Days"}
            </button>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}
