export interface SemesterSgpa {
  semester: string;
  sgpa: number;
  credits?: number;
}

export interface ActivityItem {
  id: string;
  kind: "leave" | "book" | "document" | "fee" | "note" | "counselling";
  label: string;
  detail: string;
  date: string;
}

export interface AttendanceStatusCounts {
  present: number;
  absent: number;
  od: number;
  total: number;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** CGPA across semesters, weighted by credits when supplied, otherwise a plain average. */
export function computeCGPA(semesters: SemesterSgpa[]): number {
  if (semesters.length === 0) return 0;
  const weighted = semesters.reduce(
    (acc, s) => {
      const weight = s.credits && s.credits > 0 ? s.credits : 1;
      return { sum: acc.sum + s.sgpa * weight, weight: acc.weight + weight };
    },
    { sum: 0, weight: 0 }
  );
  return weighted.weight === 0 ? 0 : round2(weighted.sum / weighted.weight);
}

export function attendanceBreakdown(records: Array<{ status: string }>): AttendanceStatusCounts {
  const counts: AttendanceStatusCounts = { present: 0, absent: 0, od: 0, total: records.length };
  for (const r of records) {
    if (r.status === "PRESENT") counts.present += 1;
    else if (r.status === "OD") counts.od += 1;
    else counts.absent += 1;
  }
  return counts;
}

interface ActivitySources {
  leaves?: Array<{ id: string; type: string; fromDate: string; status: string }>;
  books?: Array<{ id: string; title: string; issuedAt: string; returnedAt?: string | null }>;
  documents?: Array<{ id: string; name: string; verified: boolean; createdAt?: Date | string }>;
  notes?: Array<{ id: string; title: string; subject: string; createdAt?: Date | string }>;
  sessions?: Array<{ id: string; date: string; status: string; mentorName: string }>;
}

function toDateString(value: Date | string | undefined): string {
  if (!value) return "";
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

/** Merges leave/book/document/note/session events into a newest-first activity timeline. */
export function buildRecentActivity(sources: ActivitySources, limit = 8): ActivityItem[] {
  const items: ActivityItem[] = [];
  for (const l of sources.leaves ?? []) {
    items.push({ id: `leave-${l.id}`, kind: "leave", label: `${l.type} leave`, detail: l.status, date: l.fromDate ?? "" });
  }
  for (const b of sources.books ?? []) {
    items.push({ id: `book-${b.id}`, kind: "book", label: b.title, detail: b.returnedAt ? "Returned" : "Issued", date: b.issuedAt ?? "" });
  }
  for (const d of sources.documents ?? []) {
    items.push({ id: `doc-${d.id}`, kind: "document", label: d.name, detail: d.verified ? "Verified" : "Pending verification", date: toDateString(d.createdAt) });
  }
  for (const n of sources.notes ?? []) {
    items.push({ id: `note-${n.id}`, kind: "note", label: n.title, detail: n.subject, date: toDateString(n.createdAt) });
  }
  for (const s of sources.sessions ?? []) {
    items.push({ id: `session-${s.id}`, kind: "counselling", label: `Counselling with ${s.mentorName}`, detail: s.status, date: s.date ?? "" });
  }
  return items
    .filter((i) => i.date !== "")
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);
}
