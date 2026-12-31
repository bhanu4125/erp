"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Clock, Eye, FileCheck2, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/ui/skeleton";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { useToast } from "@/components/toast/toast-provider";
import { DocumentUploadModal, type DocumentInput } from "./document-upload-modal";
import { DocumentViewerModal } from "./document-viewer-modal";

export const FALLBACK_DOCUMENTS: DocumentInput[] = [
  { id: "doc-1", name: "SSC Memo", category: "Academic", verified: true, fileUrl: "" },
  { id: "doc-2", name: "Intermediate Memo", category: "Academic", verified: true, fileUrl: "" },
  { id: "doc-3", name: "Aadhaar Card", category: "Identity", verified: true, fileUrl: "" },
  { id: "doc-4", name: "College ID", category: "Identity", verified: false, fileUrl: "" },
  { id: "doc-5", name: "Bonafide Certificate", category: "Academic", verified: false, fileUrl: "" },
];

export function DocumentsTab() {
  const { showToast } = useToast();
  const [documents, setDocuments] = useState<DocumentInput[]>(FALLBACK_DOCUMENTS);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [viewing, setViewing] = useState<DocumentInput | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/student/documents")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { documents?: DocumentInput[] };
        if (active && data.documents && data.documents.length > 0) setDocuments(data.documents);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const verifiedCount = documents.filter((d) => d.verified).length;

  async function remove(doc: DocumentInput) {
    try {
      const res = await fetch(`/api/student/documents?id=${encodeURIComponent(doc.id)}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Could not delete", "The document could not be removed.");
        return;
      }
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      if (viewing?.id === doc.id) setViewing(null);
      showToast("Success", "Document deleted!");
    } catch {
      showToast("Could not delete", "Network error. Please try again.");
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5" data-upload-open={uploadOpen}>
      <ProfileTabsNav />
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-xl font-black text-academicNavy">Documents</h2>
          <span className="rounded-full bg-green-100 px-3 py-0.5 text-xs font-bold text-green-800">{verifiedCount} verified</span>
          <button type="button" onClick={() => setUploadOpen(true)} className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
            <Plus className="h-4 w-4" aria-hidden /> Upload Document
          </button>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {documents.map((doc) => (
            <article key={doc.id} className="rounded-xl border border-cardBorder p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stepperPanel">
                  <FileCheck2 className="h-5 w-5 text-stepperBlue" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif font-bold text-academicNavy">{doc.name}</h3>
                  <p className="text-sm text-slate-500">{doc.category}</p>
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
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => setViewing(doc)} aria-label={`View ${doc.name}`} className="inline-flex items-center gap-1.5 rounded-lg border border-cardBorder px-3 py-1.5 text-xs font-bold hover:bg-slate-50">
                  <Eye className="h-3.5 w-3.5" aria-hidden /> View
                </button>
                <button type="button" onClick={() => void remove(doc)} aria-label={`Delete ${doc.name}`} className="inline-flex items-center gap-1.5 rounded-lg border border-cardBorder px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
                </button>
              </div>
            </article>
          ))}
          {documents.length === 0 ? <EmptyState title="No documents yet" message="No documents uploaded yet. Upload your first document to start the vault." actionLabel="Upload Document" onAction={() => setUploadOpen(true)} /> : null}
        </div>
      </section>
      <DocumentUploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} onAdded={(d) => setDocuments((prev) => [d, ...prev])} />
      <DocumentViewerModal open={viewing !== null} document={viewing} onClose={() => setViewing(null)} />
    </motion.div>
  );
}
