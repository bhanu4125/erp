export const FINE_PER_DAY = 2;
export const MAX_RENEWALS = 2;
export const RENEWAL_EXTENSION_DAYS = 14;

export interface BookInput {
  id: string;
  title: string;
  author: string;
  isbn: string;
  issuedAt: string;
  dueAt: string;
  returnedAt: string | null;
  fine: number;
  renewals?: number;
}

export function parseDate(value: string): Date {
  const [y = 0, m = 1, d = 1] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, days: number): string {
  const date = parseDate(dateStr);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

export function overdueDays(book: Pick<BookInput, "dueAt" | "returnedAt">, today = new Date()): number {
  const end = book.returnedAt ? parseDate(book.returnedAt) : today;
  const due = parseDate(book.dueAt);
  const diff = Math.floor((end.getTime() - due.getTime()) / 86_400_000);
  return Math.max(0, diff);
}

export function fineForBook(book: BookInput, today = new Date()): number {
  if (book.returnedAt) return book.fine;
  return overdueDays(book, today) * FINE_PER_DAY;
}

export function daysUntilDue(book: BookInput, today = new Date()): number {
  const due = parseDate(book.dueAt);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.floor((due.getTime() - start.getTime()) / 86_400_000);
}

export function canRenew(book: BookInput): boolean {
  return !book.returnedAt && (book.renewals ?? 0) < MAX_RENEWALS;
}

export function renewalDueDate(book: BookInput): string {
  const base = new Date();
  const currentDue = parseDate(book.dueAt);
  const start = currentDue > base ? currentDue : base;
  return formatDate(new Date(start.getTime() + RENEWAL_EXTENSION_DAYS * 86_400_000));
}
