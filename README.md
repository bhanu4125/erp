# VVIT Student ERP (`bhanu4125/erp`)

A production-grade, pixel-accurate clone of the **Vasireddy Venkatadri Institute of
Technology (VVIT)** Student ERP portal, built with Next.js 14 (App Router),
TypeScript (strict), Tailwind CSS, Framer Motion, Prisma + SQLite, Zod and Vitest.

## Tech Stack

- **Framework:** Next.js 14+ App Router, React 18, TypeScript strict (no `any`)
- **Styling:** Tailwind CSS with exact VVIT tokens (`#F3F4F8` canvas, `#00C0EF`
  active tab, `#15803D` Edit button, `#EA580C` headings, `#1D4ED8` stepper,
  `#1E3A8A` academic text, `#5CB85C` success toast, Merriweather + Inter)
- **Animation:** Framer Motion (tab `layoutId`, modals, toast slide-in)
- **Data:** Prisma ORM + SQLite, idempotent seed (`23BQ1A05M7`, Batch 2023-27)
- **Validation:** Zod on every API route and form
- **Tests:** Vitest + React Testing Library + jsdom

## Getting Started

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open http://localhost:3000 — you will be redirected to `/login`.

**Demo login:** Roll No `23BQ1A05M7` · Password `vvit1234`
(or use the “Use Demo Login” button). A green
“Success — You Are Just Logged In!” toast appears on the dashboard.

## Verification

```bash
npm run lint && npm run typecheck && npm test
npm run build
```

## Phase 1 Architecture

- `src/app/(erp)/` — authenticated shell: fixed 260px sidebar (VVIT header,
  `Test` link, 12 Pages links), sticky topbar (serif student name, chat,
  notification bell with unread dot, avatar menu), `#F3F4F8` canvas.
- `src/app/(erp)/dashboard/profile/` — the PROFILE tab workspace: identity
  card, Academic Details (navy serif values, orange `Continue` pill, green
  Edit button), Personal Details, and the right-hand `#F8F9FA` stepper
  (Current → College Information → School Information) with add/edit modals.
- `src/app/api/auth/*` — session/JWT-style signed-token auth (login/logout/me).
- `src/app/api/student/profile` & `/history` — Prisma-backed profile APIs
  with Zod validation and 401 guards.
- Remaining 9 tabs and 12 sidebar routes are wired to typed placeholder
  shells (Phase 2/3) so no link 404s.

See `SPEC.md` for the full 4-phase roadmap and `PROGRESS.md` for the
PR-by-PR delivery log.
