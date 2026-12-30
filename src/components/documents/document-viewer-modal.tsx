"use client";

import { BadgeCheck, Clock, ExternalLink, FileCheck2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { isDataUrl, isImagePreview } from "@/lib/documents";
import type { DocumentInput } from "./document-upload-modal";

interface DocumentViewerModalProps {
  open: boolean;
  document: DocumentInput | null;
  onClose: () => void;
}

export function DocumentViewerModal({ open, document: doc, onClose }: DocumentViewerModalProps) {
  if (!doc) return null;
  const meta: Array<[string, string]> = [
    ["Category", doc.category],
    ["Status", doc.verified ? "Verified" : "Pending"],
    ["Storage", isDataUrl(doc.fileUrl) ? "Uploaded file (base64 preview)" : doc.fileUrl ? "Linked file" : "Metadata only"],
  ];

  return (
    <Modal open={open} onClose={onClose} title="Document Viewer">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stepperPanel">
            <FileCheck2 className="h-6 w-6 text-stepperBlue" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-serif text-lg font-bold text-academicNavy">{doc.name}</h3>
            <p className="text-sm text-slate-600">{doc.category}</p>
          </div>
          {doc.verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              <Clock className="h-3.5 w-3.5" aria-hidden /> Pending
            </span>
          )}
        </div>

        {isImagePreview(doc.fileUrl) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={doc.fileUrl} alt={`Preview of ${doc.name}`} className="max-h-64 w-full rounded-xl border border-cardBorder object-contain" />
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl bg-stepperPanel px-4 py-8 text-center">
            <FileCheck2 className="h-10 w-10 text-stepperBlue" aria-hidden />
            <p className="text-sm text-slate-600">
              {doc.fileUrl ? "Preview is not available for this file type." : "No file attached yet - metadata only."}
            </p>
          </div>
        )}

        <dl className="grid grid-cols-3 gap-3">
          {meta.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-stepperPanel p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-academicNavy">{value}</dd>
            </div>
          ))}
        </dl>

        {doc.fileUrl && !isDataUrl(doc.fileUrl) ? (
          <div className="flex justify-end">
            <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
              <ExternalLink className="h-4 w-4" aria-hidden /> Open document
            </a>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
