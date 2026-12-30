"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/toast/toast-provider";
import { describeFile, isImagePreview } from "@/lib/documents";

export interface DocumentInput {
  id: string;
  name: string;
  category: string;
  verified: boolean;
  fileUrl: string;
}

interface DocumentUploadModalProps {
  open: boolean;
  onClose: () => void;
  onAdded: (doc: DocumentInput) => void;
}

export function DocumentUploadModal({ open, onClose, onAdded }: DocumentUploadModalProps) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Academic");
  const [fileUrl, setFileUrl] = useState("");
  const [fileMeta, setFileMeta] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError("Document name is required."); return; }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/student/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), category, fileUrl: fileUrl.trim() }),
      });
      const data = (await res.json().catch(() => null)) as { document?: DocumentInput; error?: string } | null;
      if (!res.ok || !data?.document) { setError(data?.error ?? "Could not upload the document."); return; }
      onAdded(data.document);
      showToast("Success", "Document uploaded — verification pending.");
      setName(""); setFileUrl(""); setFileMeta(null);
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileMeta(describeFile(file));
    if (!name.trim()) setName(file.name.replace(/\.[^.]+$/, ""));
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (result.length > 2_000_000) {
        setError("File is too large (max about 1.5 MB after encoding).");
        return;
      }
      setFileUrl(result);
    };
    reader.onerror = () => setError("Could not read the selected file.");
    reader.readAsDataURL(file);
  }

  const field = "w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive";

  return (
    <Modal open={open} onClose={onClose} title="Upload Document">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Document name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bonafide Certificate" className={field} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
            <option>Academic</option><option>Identity</option><option>Fee</option><option>Personal</option>
          </select></label>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">File link (optional)</span>
          <input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="https://…" className={field} /></label>
        <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Or choose a file (base64 preview)</span>
          <input type="file" accept="image/*,.pdf" aria-label="Choose document file" onChange={handleFile} className={field} /></label>
        {fileMeta ? <p className="rounded-lg bg-stepperPanel px-3 py-2 text-sm text-slate-700">{fileMeta}</p> : null}
        {fileUrl && isImagePreview(fileUrl) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fileUrl} alt="Document preview" className="max-h-40 w-full rounded-xl border border-cardBorder object-contain" />
        ) : null}
        {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
            {saving ? "Uploading…" : "Upload Document"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
