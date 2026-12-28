# VVIT Student ERP — Engineering Specification (`bhanu4125/erp`)

## 1. Project Overview & Goals
A production-grade, pixel-accurate clone of the Vasireddy Venkatadri Institute of Technology (VVIT) Student ERP portal, enhanced with smooth Framer Motion animations, interactive CRUD modals, PDF/CSV exports, and real-time analytics.

- **Target Metrics:** 20,000+ LOC | 150+ Atomic Commits | 130+ PRs | 25%+ Test File Ratio | 7+ Repo Quality Rating
- **Tech Stack:** Next.js 14+ (App Router), TypeScript (strict), Tailwind CSS, Framer Motion, Recharts, Prisma ORM + SQLite, Zod, Vitest, React Testing Library, Playwright, Lucide React.

---

## 2. Exact UI/UX Design Tokens (Top-to-Bottom Match)
- **Page Background:** `#F3F4F8`
- **Card Surface:** `#FFFFFF` with `1px solid #E5E7EB` and subtle elevation shadow
- **Right Stepper Panel Background:** `#F8F9FA`
- **Active Tab Fill:** `#00C0EF` (white uppercase text)
- **Edit Button Fill:** `#15803D` (hover `#166534`, white text + edit icon)
- **Section Headings & Status Pill:** `#EA580C` / `#E67E22` (`Continue` pill)
- **Stepper Circles:** `#1D4ED8` (white bold numbers `1`, `2`, `3`) with `#EA580C` vertical connector line
- **Academic Data Text:** `#1E3A8A` (deep navy)
- **Success Toast:** `#5CB85C` (top-right slide-in: `"Success — You Are Just Logged In!"`)
- **Typography:**
  - Serif (`Merriweather` / `Georgia`): VVIT header, student name, `Academic Details`, `Personal Details`, stepper titles, academic values.
  - Sans-Serif (`Inter`): Sidebar links, horizontal tab labels, buttons, badges, table cells.

---

## 3. Layout & Navigation Structure
1. **Left Sidebar (Fixed `260px`):**
   - Header: VVIT Red/White Logo + `VVIT` + `Vasireddy Venkatadri Institute Of Technology`
   - Top Item: `Test` (blue document icon)
   - Section `Pages`:
     1. Calendar
     2. Class Routine
     3. Student Satisfaction Survey
     4. Course End Survey
     5. Exam Notification
     6. Exam Routine
     7. Exam Results
     8. Monthly Attendance
     9. Attendance Summary
     10. Student Counsellor
     11. Student Achievements
     12. Student Internships
2. **Top Header Bar:**
   - Left: `TUMMA BHANU VENKATA PAVAN REDDY`
   - Right: Chat Icon (opens Counsellor Chat Drawer), Notification Bell with red unread dot (opens Notification Popover), Profile Avatar (opens Logout/Settings menu)
3. **Horizontal 10-Tab Bar (Profile Workspace):**
   `PROFILE` | `ATTENDANCE` | `FEES ASSIGN` | `BOOK ISSUES` | `NOTES` | `LEAVE` | `DOCUMENTS` | `BANK INFO` | `SUMMARY` | `COUNSELLING`

---

## 4. Database Schema (Prisma + SQLite)
Core models seeded with realistic VVIT CSE Section D (Batch 2023–27, Roll `#23BQ1A05M7`) data:
- `Student` (profile, academic details, personal details, bank info, college/school history)
- `AttendanceRecord` (subject, date, period, status: PRESENT/ABSENT/OD)
- `FeeRecord` (semester, category, amount, reimbursement, paid, status, receiptNo)
- `BookIssue` (title, author, isbn, issuedAt, dueAt, returnedAt, fine)
- `StudyNote` (subject, semester, title, faculty, fileUrl, bookmarked)
- `LeaveRequest` (type, fromDate, toDate, reason, status)
- `StudentDocument` (name, category, verified, fileUrl)
- `CounsellingSession` (mentorName, date, remarks, status)
- `ExamNotification`, `ExamRoutine`, `ExamResult` (semester, subject, credits, grade, sgpa)
- `SurveyResponse`, `Achievement`, `Internship`, `OnlineTest`, `Notification`, `ChatMessage`

---

## 5. 4-Phase Roadmap
- **Phase 1 (35 PRs | ~5,500 LOC):** Repo setup, CI/CD, Prisma schema + seed, Auth + Toast, Exact Sidebar/Topbar/10-Tab Shell, Complete `PROFILE` Tab (Academic Edit Modal + Right Stepper Modals) + Unit Tests.
- **Phase 2 (38 PRs | ~6,500 LOC):** Full CRUD + Animations + Tests for the remaining 9 Horizontal Tabs (`ATTENDANCE` with 75% calculator, `FEES ASSIGN` with PDF receipt, `BOOK ISSUES`, `NOTES`, `LEAVE`, `DOCUMENTS`, `BANK INFO`, `SUMMARY`, `COUNSELLING`).
- **Phase 3 (36 PRs | ~6,000 LOC):** Online `Test` Portal + all 12 Sidebar Pages (`Calendar`, `Class Routine`, `Surveys`, `Exam Notification/Routine/Results` with GPA Simulator, `Monthly/Summary Attendance`, `Counsellor`, `Achievements`, `Internships`) + Unit Tests.
- **Phase 4 (28 PRs | ~5,000 LOC):** `Ctrl+K` Command Palette, Chat Drawer, Notification Center, PDF Generators, Framer Motion polish, Mobile Responsiveness, Playwright E2E Suite, and Documentation.
