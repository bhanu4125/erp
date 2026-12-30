/** Escapes a single CSV cell per RFC 4180: quotes fields containing commas, quotes or newlines. */
export function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (/[" ,\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** Builds CSV text from headers and row tuples. */
export function toCsv(headers: string[], rows: Array<Array<string | number>>): string {
  const lines = [headers.map(escapeCsvCell).join(","), ...rows.map((row) => row.map(escapeCsvCell).join(","))];
  return lines.join("\r\n");
}

export interface AttendanceCsvRow {
  date: string;
  subject: string;
  period: number;
  status: string;
  semester: string;
}

export function buildAttendanceCsv(records: AttendanceCsvRow[]): string {
  return toCsv(
    ["Date", "Subject", "Period", "Status", "Semester"],
    records.map((r) => [r.date, r.subject, r.period, r.status, r.semester])
  );
}

/** Triggers a client-side download of CSV text via a temporary anchor/blob URL. */
export function downloadCsv(filename: string, csvText: string): void {
  if (typeof document === "undefined" || typeof URL === "undefined" || !("createObjectURL" in URL)) return;
  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  if ("revokeObjectURL" in URL) URL.revokeObjectURL(url);
}
