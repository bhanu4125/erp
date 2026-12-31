# VVIT Student ERP — Architecture Guide

## System Overview

```mermaid
flowchart LR
  Browser["Browser (Next.js client components)"] --> Pages["App Router pages<br/>src/app/(erp) · /login"]
  Pages --> Components["Feature components<br/>src/components/*"]
  Components -->|"fetch JSON"| API["Route handlers<br/>src/app/api/**"]
  API --> Auth["Session cookie<br/>HMAC token (lib/auth)"]
  API --> Zod["Zod validation<br/>lib/validation + route schemas"]
  API --> Prisma["Prisma Client"]
  Prisma --> SQLite[("SQLite<br/>prisma/schema.prisma")]
  Libre["Pure domain libraries<br/>src/lib/*.ts"] --> Components
  Libre --> API
```

Request flow for a typical CRUD action (e.g. Apply Leave):
UI modal → validates locally → `POST /api/student/leave` → session check
(`getSessionUser`) → Zod parse (400 on failure) → business rule (date range, pending-only
withdraw, duplicate survey…) → Prisma write → JSON response → optimistic/local state update + toast.

## Layering

| Layer | Location | Responsibility |
|---|---|---|
| Pages | `src/app/(erp)/…`, `src/app/login` | Routes: dashboard + 10 profile tabs, `/test`, 12 sidebar pages, spec top-level routes (`/calendar`, `/exams/results`, `/attendance/monthly`, …) |
| Shell | `src/components/layout` | 260px sidebar, sticky topbar (chat launcher, notification centre, avatar/Settings menu), `PageShell`, command palette host, skip-link |
| Features | `src/components/<feature>` | Tab/page components + modals/drawers, client `fetch` with optimistic fallbacks |
| API | `src/app/api/**` | Thin route handlers: auth → Zod → Prisma → JSON (see [API.md](./API.md)) |
| Domain libs | `src/lib/*.ts` | Pure, unit-tested logic: attendance calculators, fees, library fines, GPA/exam math, calendar grids, routine highlighting, CSV/PDF generation, fuzzy commands, notifications, surveys, growth |
| Data | `prisma/schema.prisma`, `prisma/seed.ts` | 18 models; idempotent seed for roll `23BQ1A05M7` |

## Data Model (ER)

```mermaid
erDiagram
  Student ||--o{ AttendanceRecord : has
  Student ||--o{ FeeRecord : has
  Student ||--o{ BookIssue : has
  Student ||--o{ StudyNote : has
  Student ||--o{ LeaveRequest : has
  Student ||--o{ StudentDocument : has
  Student ||--o{ CounsellingSession : has
  Student ||--o{ ExamResult : has
  Student ||--o{ SurveyResponse : has
  Student ||--o{ Achievement : has
  Student ||--o{ Internship : has
  Student ||--o{ OnlineTest : has
  Student ||--o{ Notification : has
  Student ||--o{ ChatMessage : has
  ExamNotification }o--|| ExamRoutine : "scheduled beside"
  AcademicEvent }o--o{ Student : "global calendar"
```

Key model notes: `Student` carries profile + bank fields; `OnlineTest.questionsJson/answersJson`
store JSON text scored server-side; `SurveyResponse.response` stores the JSON payload
(answers/comments/subject); global tables `ExamNotification`, `ExamRoutine`, `AcademicEvent`
are shared across students.

## Folder Structure

```
src/
  app/
    (erp)/            authenticated shell (sidebar+topbar+palette), dashboard, tabs, spec pages
    api/              29 route handlers (auth, student/*, tests, exams, calendar, surveys, chat, notifications)
    login/            login page (+ tests)
  components/
    layout/           sidebar, topbar, page-shell, section placeholder
    profile/ attendance/ fees/ books/ notes/ leave/ documents/ bank/ summary/ counselling/
    tests/ calendar/ routine/ surveys/ exams/ attendance-analytics/ growth/   (Phase 3 pages)
    command-palette/ notifications/ settings/ toast/ ui/   (Phase 4 power features + primitives)
  lib/                pure domain libraries + validation/nav/types
  __tests__/          (feature tests live beside components in __tests__ folders)
e2e/                  Playwright suites (auth/profile, tabs, sidebar pages, power features) + helpers
prisma/               schema.prisma, seed.ts, dev.db (gitignored)
docs/                 API.md, ARCHITECTURE.md (this file)
.playwright config    playwright.config.ts (webServer: build + start against seeded SQLite)
```

## Cross-Cutting Concerns

- **Auth:** HMAC-signed session cookie (`vvit_session`, 12h TTL) verified in `lib/server-auth`;
  passwords hashed with salted SHA-256 (`lib/auth`); every API handler calls `getSessionUser()`.
- **Validation:** Zod everywhere at the boundary; helpers in `src/lib/validation.ts`.
- **Design tokens:** canvas `#F3F4F8`, active cyan `#00C0EF`, edit green `#15803D`,
  heading orange `#EA580C`, academic navy `#1E3A8A`; Merriweather (serif) + Inter (sans) —
  centralised in `tailwind.config.ts` + CSS variables in `globals.css`.
- **Motion:** Framer Motion primitives (`PageTransition`, `StaggerList`, `CardHover`,
  `AnimatedCounter`) in `components/ui/motion-primitives.tsx`.
- **Accessibility:** skip-to-content link, landmarks, modal focus trap, arrow-key tab bar,
  labelled icon buttons (`aria-label`), `aria-live` toasts.
- **Testing:** Vitest + RTL unit/integration tests beside code; Playwright E2E in `e2e/`
  against a built app + seeded SQLite; CI runs coverage + a dedicated E2E job.
- **Offline resilience:** client pages ship seeded fallback data and optimistic updates,
  so tabs render even before/without a successful API round-trip (demo behaviour).
