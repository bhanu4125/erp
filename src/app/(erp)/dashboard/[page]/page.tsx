import { notFound } from "next/navigation";
import { SectionPlaceholder } from "@/components/layout/section-placeholder";
import { CalendarPage } from "@/components/calendar/calendar-page";
import { ClassRoutinePage } from "@/components/routine/class-routine-page";
import { CourseEndSurveyPage } from "@/components/surveys/course-end-survey-page";
import { ExamNotificationsPage } from "@/components/exams/notifications-page";
import { ExamResultsPage } from "@/components/exams/results-page";
import { ExamRoutinePage } from "@/components/exams/routine-page";
import { AttendanceSummaryPage } from "@/components/attendance-analytics/attendance-summary-page";
import { MonthlyAttendancePage } from "@/components/attendance-analytics/monthly-attendance-page";
import { AchievementsPage } from "@/components/growth/achievements-page";
import { CounsellorPage } from "@/components/growth/counsellor-page";
import { InternshipsPage } from "@/components/growth/internships-page";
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
  if (params.page === "exam-notification") {
    return <ExamNotificationsPage />;
  }
  if (params.page === "exam-routine") {
    return <ExamRoutinePage />;
  }
  if (params.page === "exam-results") {
    return <ExamResultsPage />;
  }
  if (params.page === "monthly-attendance") {
    return <MonthlyAttendancePage />;
  }
  if (params.page === "attendance-summary") {
    return <AttendanceSummaryPage />;
  }
  if (params.page === "student-counsellor") {
    return <CounsellorPage />;
  }
  if (params.page === "student-achievements") {
    return <AchievementsPage />;
  }
  if (params.page === "student-internships") {
    return <InternshipsPage />;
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
