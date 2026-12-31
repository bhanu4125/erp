# VVIT Student ERP — REST API Reference

Base URL: same origin as the Next.js app (App Router route handlers under `src/app/api/`).
All endpoints are JSON. All authenticated endpoints require the `vvit_session` HttpOnly cookie issued by
`POST /api/auth/login` (**401** `{ error: "Unauthorized" }` otherwise).

## Conventions

- **Validation:** Zod schemas in `src/lib/validation.ts` (+ route-local schemas). Invalid payloads →
  **400** `{ error, details }` (Zod flatten). Malformed JSON bodies are caught and also return **400**.
- **Not found:** **404** `{ error: "... not found" }`. **Conflicts:** **409** (e.g. duplicate survey,
  withdrawing a non-pending leave, re-submitting a test).
- **Dates:** strings `YYYY-MM-DD`; months `YYYY-MM`. Money is integer rupees unless noted.
- Demo student: roll `23BQ1A05M7`, password `vvit1234` (seeded).

## Auth

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/api/auth/login` | `{ rollNumber, password }` | 200 `{ user }` + session cookie; client redirects to `/dashboard?loggedIn=true` | 400 invalid, 401 bad credentials |
| POST | `/api/auth/logout` | — | 200 `{ ok: true }`, cookie cleared | — |
| GET | `/api/auth/me` | — | 200 `{ user }` | 401 |
| POST | `/api/auth/password` | `{ currentPassword, newPassword(min 8) }` | 200 `{ ok: true }` | 400 short/invalid, 401 wrong current password, 404 student missing |

## Profile & Dashboard Tabs (`/api/student/*`)

| Method | Path | Notes |
|---|---|---|
| GET/PATCH | `/api/student/profile` | Full student profile (bank + history fields); PATCH validates 10-digit phone, email, avatar data URL ≤ 2M chars |
| PATCH | `/api/student/history` | `{ kind: "college"\|"school", info, board, marks }` |
| GET | `/api/student/attendance` | Query: `subject, semester, from, to`. Returns `{ records, summary: { perSubject, overallPercentage, totalClasses } }` |
| GET | `/api/attendance/monthly` | Query: `month=YYYY-MM` (default 2026-08). Returns `{ month, matrix[], subjects[], overallPercentage, records[] }`; invalid month → 400 |
| GET/POST/PATCH | `/api/student/fees` | POST simulated payment `{ semester, amount>0, mode: UPI\|NetBanking\|Card }` → receipt (`transactionId`, `receiptNo`); see Fees tab |
| GET/PATCH | `/api/student/books` | PATCH `{ id, action: "renew"\|"return" }` — renewal +14 days (max 2), return applies ₹2/day fine |
| GET/POST/PATCH/DELETE | `/api/student/notes` | GET filters `subject, semester, q, bookmarked=true\|false`; PATCH `{ id, bookmarked?, title? }` (id-only toggles bookmark); DELETE `?id=` |
| GET/POST/DELETE | `/api/student/leave` | POST `{ type, fromDate, toDate, reason, attachmentName? }` — date-range refine, types `Medical/Personal/On-Duty` (+ legacy); DELETE `?id=` withdraws **Pending only** (409 otherwise); PATCH status |
| GET/POST/PATCH/DELETE | `/api/student/documents` | Vault records `{ name, category, verified, fileUrl }`; fileUrl may be a link or base64 data URL (≤ 2M chars); DELETE `?id=` (404 unknown) |
| GET/PATCH | `/api/student/bank` | PATCH `{ bankHolder?, bankName, bankBranch?, bankAccount(9–18 digits), bankIfsc(/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/) }` |
| GET | `/api/student/summary` | Aggregates attendance %, breakdown, fees, CGPA, pending fees, active books, pending leaves, documents `{total, verified}`, notes count, `recentActivity[]`, next exam |
| GET/POST | `/api/student/counselling` | POST discriminated: `{kind:"session", mentorName, topic?, date, remarks?}` or `{kind:"chat", body}`; GET returns `{ sessions, messages, counsellor }` |
| GET/POST/DELETE | `/api/student/achievements` | `{ title, category: Hackathon\|Certification\|Sports\|Academic\|Other, date, description?, issuer?, certificateUrl? }` |
| GET/POST/PATCH/DELETE | `/api/student/internships` | `{ company, role, mode: Remote\|Onsite, duration?, stipend≥0, status, vivaStatus, offerLetterName? }`; PATCH `{ id, ...partial }` |

## Online Tests

| Method | Path | Notes |
|---|---|---|
| GET | `/api/tests` | Lists the student's tests (summary fields only) |
| GET | `/api/tests/[id]` | `{ test, questions[] }` — stored answers are never exposed |
| POST | `/api/tests/[id]/submit` | `{ answers: { [questionId]: optionIndex } }` → `{ test, evaluation: { score, total, percentage, results[] } }`; 409 if already submitted, 404 unknown test |

## Calendar & Routine

| Method | Path | Notes |
|---|---|---|
| GET | `/api/calendar` | Query `month=YYYY-MM` (400 invalid), `category` (Holiday/Exam/Fest/Assignment/Academic). Returns `{ events, month }` ordered by date |
| GET | `/api/routine/class` | Returns Mon–Sat CSE Section D (4-1) timetable: `{ routine[], section, semester, batch }` with faculty, rooms, lab slots |

## Surveys

| Method | Path | Notes |
|---|---|---|
| GET | `/api/surveys` | The student's survey responses (`{ surveys[] }`) |
| POST | `/api/surveys` | `{ survey: "Student Satisfaction Survey"\|"Course End Survey", answers: {id: 1–5}, comments?, subject? }` → 201; **409** if already submitted (duplicate prevention) |

## Exams Suite

| Method | Path | Notes |
|---|---|---|
| GET | `/api/exams/notifications` | Circulars with `category`, `feeDeadline`, `hallTicketAvailable`, ordered by exam date |
| GET | `/api/exams/routine` | Exam schedule rows with `session` (Mid-1/Mid-2/Semester), hall and seat number |
| GET | `/api/exams/results` | `{ results[], semesters[] (SGPA/credits/backlog per semester), cgpa, backlog }` |

## Power Features

| Method | Path | Notes |
|---|---|---|
| GET | `/api/notifications` | `{ notifications[], unreadCount }`, newest first |
| PATCH | `/api/notifications` | `{ id }` marks one read (404 unknown) or `{ all: true }` marks all read → `{ ok, updated }` |
| GET | `/api/chat` | `{ messages[], counsellor }` conversation with the assigned faculty counsellor |
| POST | `/api/chat` | `{ body: non-empty string ≤2000 }` → 201 `{ message }`; empty/oversized/malformed → 400 |

## Status Code Summary

| Code | Meaning in this API |
|---|---|
| 200 / 201 | OK / created (messages, notes, payments, surveys, applications) |
| 400 | Malformed JSON, Zod validation, invalid month/date-range/IFSC/account formats |
| 401 | Missing/invalid session cookie, or wrong current password |
| 404 | Unknown note/leave/document/achievement/internship/notification/test id |
| 409 | Duplicate survey, non-pending leave withdrawal, already-submitted test |
