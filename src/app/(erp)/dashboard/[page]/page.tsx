import { notFound } from "next/navigation";
import { SectionPlaceholder } from "@/components/layout/section-placeholder";
import { CalendarPage } from "@/components/calendar/calendar-page";
import { ClassRoutinePage } from "@/components/routine/class-routine-page";
import { CourseEndSurveyPage } from "@/components/surveys/course-end-survey-page";
import { SatisfactionSurveyPage } from "@/components/surveys/satisfaction-survey-page";
import { TestList } from "@/components/tests/test-list";
import { SIDEBAR_LINKS, SIDEBAR_PAGE_SLUGS } from "@/lib/nav";

export default function SidebarPage({ params }: { params: { page: string } }) {
  if (params.page === "test") {
    return <TestList />;
  }
  if (params.page === "calendar") {
    return <CalendarPage />;
  }
  if (params.page === "class-routine") {
    return <ClassRoutinePage />;
  }
  if (params.page === "student-satisfaction-survey") {
    return <SatisfactionSurveyPage />;
  }
  if (params.page === "course-end-survey") {
    return <CourseEndSurveyPage />;
  }
  const link = SIDEBAR_LINKS.find((l) => l.href === `/dashboard/${params.page}`);
  if (!link) notFound();
  return (
    <SectionPlaceholder
      title={link.label}
      description={`${link.label} for Batch 2023-27, CSE Section D — full workflow arrives in Phase 3.`}
    />
  );
}

export function generateStaticParams() {
  return [...SIDEBAR_PAGE_SLUGS, "test"].map((page) => ({ page }));
}
