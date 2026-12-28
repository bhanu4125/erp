import { notFound } from "next/navigation";
import { AttendanceTab } from "@/components/attendance/attendance-tab";
import { BankTab } from "@/components/bank/bank-tab";
import { BookIssuesTab } from "@/components/books/book-issues-tab";
import { CounsellingTab } from "@/components/counselling/counselling-tab";
import { DocumentsTab } from "@/components/documents/documents-tab";
import { FeesTab } from "@/components/fees/fees-tab";
import { LeaveTab } from "@/components/leave/leave-tab";
import { NotesTab } from "@/components/notes/notes-tab";
import { SummaryTab } from "@/components/summary/summary-tab";
import { PROFILE_TABS } from "@/lib/nav";

export default function ProfileTabPage({ params }: { params: { tab: string } }) {
  switch (params.tab) {
    case "attendance":
      return <AttendanceTab />;
    case "fees":
      return <FeesTab />;
    case "books":
      return <BookIssuesTab />;
    case "notes":
      return <NotesTab />;
    case "leave":
      return <LeaveTab />;
    case "documents":
      return <DocumentsTab />;
    case "bank":
      return <BankTab />;
    case "summary":
      return <SummaryTab />;
    case "counselling":
      return <CounsellingTab />;
    default:
      notFound();
  }
}

export function generateStaticParams() {
  return PROFILE_TABS.filter((t) => t.slug !== "profile").map((t) => ({ tab: t.slug }));
}
