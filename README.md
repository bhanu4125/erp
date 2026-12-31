# VVIT Student ERP (`bhanu4125/erp`)

![Next.js](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38BDF8) ![Prisma](https://img.shields.io/badge/Prisma-SQLite-2D3748) ![Vitest](https://img.shields.io/badge/Vitest+RTL-6E9F18) ![Playwright](https://img.shields.io/badge/Playwright-E2E-45BA4B)

A production-grade, pixel-accurate clone of the **Vasireddy Venkatadri Institute of
Technology (VVIT)** Student ERP portal — all 10 profile tabs, the Online Test portal,
all 12 sidebar pages, and Phase 4 power features (Ctrl+K palette, notification centre,
counsellor chat drawer, settings), built with Next.js 14 (App Router), strict TypeScript,
Tailwind, Framer Motion, Prisma + SQLite, Zod, Vitest and Playwright.

## Feature Checklist

- **Auth & shell** — signed-cookie login, green “Success — You Are Just Logged In!” toast,
  260px sidebar (Test + 12 Pages), sticky topbar, Ctrl+K/Cmd+K command palette with fuzzy search.
- **PROFILE tab** — identity card + avatar upload, Academic/Personal details with edit modal,
  college/school stepper with add modals.
- **ATTENDANCE** — subject table, search/date filters, 75% safe-bunk & classes-needed calculator, charts.
- **FEES ASSIGN** — semester ledger with reimbursement breakdown, Pay modal (UPI/NetBanking/Card), printable receipt.
- **BOOK ISSUES** — issue list with due countdowns, ₹2/day fines, renewal modal (+14 days, max 2).
- **NOTES** — semester/subject pills, bookmark toggle/filter, preview modal with unit syllabus, download/copy-link.
- **LEAVE** — Total/Approved/Pending/Rejected counters, status filter, withdraw pending, Apply modal (Medical/Personal/On-Duty + attachment).
- **DOCUMENTS** — SSC/Intermediate/Aadhaar/College ID/Bonafide vault, Verified/Pending badges, upload (base64 preview) + Document Viewer.
- **BANK INFO** — holder/bank/branch/IFSC, masked account with show/hide, live IFSC validation edit modal.
- **SUMMARY** — animated KPI counters (Attendance %, CGPA, Pending Fees, Active Books), SGPA/attendance charts, activity timeline.
- **COUNSELLING** — counsellor card (department/email/cabin), session timeline, request-session modal, chat drawer.
- **Online Test portal** — `/test` list, `/test/[id]` runner with countdown timer, question palette, auto-submit, instant score breakdown.
- **Calendar & Class Routine** — monthly grid with category pills/day panel; Mon–Sat timetable with live period highlight and print view.
- **Surveys** — satisfaction Likert form with progress, course-end CO1–CO5 matrix, duplicate-guarded submit, submitted-surveys receipts.
- **Exams suite** — notifications with urgency/fee countdowns + hall-ticket modal, routine with seats, results with Internal/External marks, SGPA/CGPA charts, Target GPA Simulator, printable grade card.
- **Attendance analytics** — monthly heatmap + chart, summary with shortage alerts and **CSV export**.
- **Student growth** — counsellor page (office hours + ticket form), achievements CRUD, internships CRUD (mode/stipend/viva/offer-letter).
- **Power features** — notification centre popover (category filters, mark-all-read), topbar counsellor chat drawer with optimistic send, settings modal (preferences + password change), unified printable-document generator (hall tickets, receipts, grade cards, attendance reports).

## Design Tokens (exact VVIT match)

| Token | Value | Use |
|---|---|---|
| Canvas | `#F3F4F8` | Page background |
| Active tab | `#00C0EF` | Active tab fill, accents |
| Primary action | `#15803D` | Edit / green buttons (hover `#166534`) |
| Headings & pills | `#EA580C` / `#E67E22` | Section headings, “Continue” pill |
| Academic text | `#1E3A8A` | Navy serif values |
| Stepper | `#1D4ED8` circles, `#EA580C` connector | Right history stepper |
| Toast | `#5CB85C` | Success toast (top-right slide-in) |
| Typography | Merriweather (serif) + Inter (sans) | Headers/values vs UI text |

## Tech Stack

Next.js 14 App Router · React 18 · TypeScript (strict, no `any`) · Tailwind CSS ·
Framer Motion · Recharts · Prisma ORM + SQLite · Zod · Vitest + React Testing Library ·
Playwright · Lucide icons · GitHub Actions CI (lint/typecheck/coverage/build + E2E job).

## Getting Started

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open http://localhost:3000 — you’ll be redirected to `/login`.

**Demo login:** Roll No `23BQ1A05M7` · Password `vvit1234` (or the “Use Demo Login” button).

## Testing Guide

```bash
npm run lint && npm run typecheck && npm test     # unit/integration (Vitest)
npm run test:coverage                              # with v8 coverage summary
npm run test:e2e:install                           # Playwright Chromium (once)
npm run test:e2e                                   # E2E vs build+start on seeded SQLite
npm run build
```

## Documentation

- [API Reference](docs/API.md) — every REST endpoint, schemas and status codes.
- [Architecture Guide](docs/ARCHITECTURE.md) — system/layer diagrams, Prisma ER model, folder breakdown.
- [SPEC.md](SPEC.md) — the original 4-phase engineering specification and design tokens.
- [PROGRESS.md](PROGRESS.md) — PR-by-PR delivery log with verified cumulative metrics.

## Project Status

Phases 1–4 are complete: profile workspace, all nine remaining tabs, the Test portal,
all twelve sidebar pages, and Phase 4 power features/polish/E2E/docs. See `PROGRESS.md`
for the final verified metrics (merged PRs, commits, test count and LOC).