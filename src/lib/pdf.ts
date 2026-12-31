/**
 * Unified client-side printable document generator.
 * Builds VVIT-branded standalone HTML documents (hall tickets, fee receipts,
 * grade cards, attendance reports) intended for the browser's Print → Save as PDF flow.
 */

export interface PdfDocumentOptions {
  title: string;
  heading: string;
  /** Key/value summary rows rendered under the heading. */
  fields?: Array<[string, string]>;
  /** Optional table columns + rows. */
  table?: { headers: string[]; rows: Array<Array<string | number>> };
  footerNote?: string;
}

const BRAND = {
  institute: "Vasireddy Venkatadri Institute of Technology",
  place: "Nambur, Guntur · Approved by AICTE · Affiliated to JNTUK",
  navy: "#1E3A8A",
  orange: "#EA580C",
  cyan: "#00C0EF",
  border: "#E5E7EB",
} as const;

function escapeHtml(value: string | number): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildPrintableHtml(options: PdfDocumentOptions): string {
  const fieldsHtml = (options.fields ?? [])
    .map(([label, value]) => `<div class="field"><span>${escapeHtml(label)}</span><b>${escapeHtml(value)}</b></div>`)
    .join("");
  const tableHtml = options.table
    ? `<table><thead><tr>${options.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead><tbody>${options.table.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table>`
    : "";
  const footerHtml = options.footerNote ? `<p class="footer">${escapeHtml(options.footerNote)}</p>` : "";
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" /><title>${escapeHtml(options.title)}</title>
<style>
  body { font-family: Georgia, 'Merriweather', serif; color: #111827; margin: 32px; }
  .brand { text-align: center; border-bottom: 3px solid ${BRAND.cyan}; padding-bottom: 12px; }
  .brand h1 { font-size: 20px; color: ${BRAND.navy}; margin: 0; }
  .brand p { font-size: 12px; color: #64748b; margin: 2px 0 0; }
  h2 { text-align: center; color: ${BRAND.orange}; font-size: 18px; margin: 18px 0 8px; }
  .fields { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin: 12px 0; }
  .field span { display: block; font-size: 11px; text-transform: uppercase; color: #64748b; font-family: Arial, sans-serif; }
  .field b { color: ${BRAND.navy}; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 12px; }
  th { text-align: left; border-bottom: 2px solid ${BRAND.navy}; padding: 6px 8px; color: #475569; }
  td { border-bottom: 1px solid ${BRAND.border}; padding: 6px 8px; }
  .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 20px; }
</style></head>
<body>
  <div class="brand"><h1>${BRAND.institute}</h1><p>${BRAND.place}</p></div>
  <h2>${escapeHtml(options.heading)}</h2>
  ${fieldsHtml ? `<div class="fields">${fieldsHtml}</div>` : ""}
  ${tableHtml}
  ${footerHtml}
</body></html>`;
}

export interface HallTicketData {
  studentName: string;
  rollNumber: string;
  branchSection: string;
  examination: string;
  rows: Array<{ subject: string; date: string; time: string; hall: string; seatNo: string }>;
}

export function hallTicketHtml(data: HallTicketData): string {
  return buildPrintableHtml({
    title: `Hall Ticket - ${data.rollNumber}`,
    heading: `Examination Hall Ticket — ${data.examination}`,
    fields: [
      ["Student", data.studentName],
      ["Roll Number", data.rollNumber],
      ["Branch / Section", data.branchSection],
      ["Examination", data.examination],
    ],
    table: {
      headers: ["Subject", "Date", "Time", "Hall", "Seat"],
      rows: data.rows.map((r) => [r.subject, r.date, r.time, r.hall, r.seatNo]),
    },
    footerNote: "Carry this hall ticket with your College ID card. Report 30 minutes before the examination.",
  });
}

export interface FeeReceiptData {
  studentName: string;
  rollNumber: string;
  semester: string;
  rows: Array<{ category: string; amount: number }>;
  paid: number;
  receiptNo: string;
}

export function feeReceiptHtml(data: FeeReceiptData): string {
  const total = data.rows.reduce((sum, r) => sum + r.amount, 0);
  return buildPrintableHtml({
    title: `Fee Receipt - ${data.receiptNo || data.semester}`,
    heading: `Fee Receipt — Semester ${data.semester}`,
    fields: [
      ["Student", data.studentName],
      ["Roll Number", data.rollNumber],
      ["Receipt No", data.receiptNo || "—"],
      ["Amount Paid", `₹${data.paid.toLocaleString("en-IN")}`],
    ],
    table: {
      headers: ["Category", "Amount (₹)"],
      rows: [...data.rows.map((r) => [r.category, r.amount.toLocaleString("en-IN")]), ["Total", total.toLocaleString("en-IN")]],
    },
    footerNote: "This is a computer-generated fee receipt of VVIT Student ERP.",
  });
}

export interface GradeCardData {
  studentName: string;
  rollNumber: string;
  semester: string;
  sgpa: number;
  rows: Array<{ subject: string; internal: number; external: number; total: number; credits: number; grade: string }>;
}

export function gradeCardHtml(data: GradeCardData): string {
  return buildPrintableHtml({
    title: `Grade Card - ${data.rollNumber} - ${data.semester}`,
    heading: `Semester Grade Card — ${data.semester}`,
    fields: [
      ["Student", data.studentName],
      ["Roll Number", data.rollNumber],
      ["Semester", data.semester],
      ["SGPA", data.sgpa.toFixed(2)],
    ],
    table: {
      headers: ["Subject", "Internal", "External", "Total", "Credits", "Grade"],
      rows: data.rows.map((r) => [r.subject, r.internal, r.external, r.total, r.credits, r.grade]),
    },
    footerNote: "Autonomous examination grade card — VVIT, Nambur.",
  });
}

export interface AttendanceReportData {
  studentName: string;
  rollNumber: string;
  rows: Array<{ subject: string; present: number; absent: number; od: number; total: number; percentage: number }>;
}

export function attendanceReportHtml(data: AttendanceReportData): string {
  return buildPrintableHtml({
    title: `Attendance Summary - ${data.rollNumber}`,
    heading: "Attendance Summary Report",
    fields: [
      ["Student", data.studentName],
      ["Roll Number", data.rollNumber],
    ],
    table: {
      headers: ["Subject", "Present", "Absent", "OD", "Total", "%"],
      rows: data.rows.map((r) => [r.subject, r.present, r.absent, r.od, r.total, `${r.percentage}%`]),
    },
    footerNote: "Generated from VVIT Student ERP attendance records.",
  });
}

/** Opens a print window populated with generated HTML (browser Print → Save as PDF). */
export function openPrintWindow(html: string): boolean {
  if (typeof window === "undefined") return false;
  const win = window.open("", "_blank", "noopener,width=900,height=700");
  if (!win) return false;
  win.document.write(html);
  win.document.close();
  win.focus();
  return true;
}

/** Prints generated HTML in a new window; returns false when popups are blocked. */
export function printDocument(html: string): boolean {
  return openPrintWindow(html);
}
