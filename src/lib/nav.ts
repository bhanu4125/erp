export interface SidebarLink {
  label: string;
  href: string;
  icon: string;
}

export const SIDEBAR_LINKS: SidebarLink[] = [
  { label: "Calendar", href: "/dashboard/calendar", icon: "CalendarDays" },
  { label: "Class Routine", href: "/dashboard/class-routine", icon: "CalendarClock" },
  { label: "Student Satisfaction Survey", href: "/dashboard/student-satisfaction-survey", icon: "ClipboardList" },
  { label: "Course End Survey", href: "/dashboard/course-end-survey", icon: "ClipboardCheck" },
  { label: "Exam Notification", href: "/dashboard/exam-notification", icon: "Bell" },
  { label: "Exam Routine", href: "/dashboard/exam-routine", icon: "CalendarRange" },
  { label: "Exam Results", href: "/dashboard/exam-results", icon: "Award" },
  { label: "Monthly Attendance", href: "/dashboard/monthly-attendance", icon: "UserCheck" },
  { label: "Attendance Summary", href: "/dashboard/attendance-summary", icon: "BarChart3" },
  { label: "Student Counsellor", href: "/dashboard/student-counsellor", icon: "HeartHandshake" },
  { label: "Student Achievements", href: "/dashboard/student-achievements", icon: "Trophy" },
  { label: "Student Internships", href: "/dashboard/student-internships", icon: "Briefcase" },
];

export const SIDEBAR_PAGE_SLUGS = SIDEBAR_LINKS.map((l) => l.href.replace("/dashboard/", ""));

export interface ProfileTab {
  label: string;
  slug: string;
  href: string;
}

export const PROFILE_TABS: ProfileTab[] = [
  { label: "PROFILE", slug: "profile", href: "/dashboard/profile" },
  { label: "ATTENDANCE", slug: "attendance", href: "/dashboard/tabs/attendance" },
  { label: "FEES ASSIGN", slug: "fees", href: "/dashboard/tabs/fees" },
  { label: "BOOK ISSUES", slug: "books", href: "/dashboard/tabs/books" },
  { label: "NOTES", slug: "notes", href: "/dashboard/tabs/notes" },
  { label: "LEAVE", slug: "leave", href: "/dashboard/tabs/leave" },
  { label: "DOCUMENTS", slug: "documents", href: "/dashboard/tabs/documents" },
  { label: "BANK INFO", slug: "bank", href: "/dashboard/tabs/bank" },
  { label: "SUMMARY", slug: "summary", href: "/dashboard/tabs/summary" },
  { label: "COUNSELLING", slug: "counselling", href: "/dashboard/tabs/counselling" },
];
