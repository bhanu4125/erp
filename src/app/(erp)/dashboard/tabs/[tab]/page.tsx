import { notFound } from "next/navigation";
import { SectionPlaceholder } from "@/components/layout/section-placeholder";
import { PROFILE_TABS } from "@/lib/nav";

const DESCRIPTIONS: Record<string, string> = {
  attendance: "Monthly and subject-wise attendance for CSE Section D, Batch 2023-27.",
  fees: "Fee assignment, reimbursement status and receipts for 2026-27.",
  books: "Library book issues, due dates and fines.",
  notes: "Subject study notes shared by faculty for semester 4-1.",
  leave: "Leave applications and approval status.",
  documents: "Uploaded certificates and verification status.",
  bank: "Bank account details used for fee reimbursement.",
  summary: "Semester-wise academic summary and SGPA trend.",
  counselling: "Counselling sessions with your faculty mentor.",
};

export default function ProfileTabPage({ params }: { params: { tab: string } }) {
  const tab = PROFILE_TABS.find((t) => t.slug === params.tab);
  if (!tab || tab.slug === "profile") notFound();
  return (
    <SectionPlaceholder
      title={tab.label.charAt(0) + tab.label.slice(1).toLowerCase()}
      description={DESCRIPTIONS[tab.slug] ?? "VVIT profile section."}
      showTabs
      showChart={tab.slug === "summary"}
    />
  );
}

export function generateStaticParams() {
  return PROFILE_TABS.filter((t) => t.slug !== "profile").map((t) => ({ tab: t.slug }));
}
