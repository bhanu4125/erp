"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Clock, FileCheck2, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { DocumentUploadModal, type DocumentInput } from "./document-upload-modal";

export const FALLBACK_DOCUMENTS: DocumentInput[] = [
  { id: "doc-1", name: "Aadhaar Card", category: "Identity", verified: true, fileUrl: "" },
  { id: "doc-2", name: "SSC Marks Memo", category: "Academic", verified: true, fileUrl: "" },
  { id: "doc-3", name: "Income Certificate", category: "Fee", verified: false, fileUrl: "" },
];

export function DocumentsTab() {
  const [documents, setDocuments] = useState<DocumentInput[]>(FALLBACK_DOCUMENTS);
  const [uploadOpen, setUploadOpen] = useState(false);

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
            </article>
          ))}
          {documents.length === 0 ? <p className="text-sm text-slate-500">No documents uploaded yet.</p> : null}
        </div>
      </section>
      <DocumentUploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} onAdded={(d) => setDocuments((prev) => [d, ...prev])} />
    </motion.div>
  );
}
