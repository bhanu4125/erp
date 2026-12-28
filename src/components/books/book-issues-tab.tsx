"use client";

import { motion } from "framer-motion";
import { BookOpen, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { daysUntilDue, fineForBook, overdueDays, type BookInput } from "@/lib/library";
import { BookRenewModal } from "./book-renew-modal";
import { cn } from "@/lib/utils";

export const FALLBACK_BOOKS: BookInput[] = [
  { id: "book-1", title: "Pattern Recognition and Machine Learning", author: "Christopher Bishop", isbn: "978-0262035613", issuedAt: "2026-08-01", dueAt: "2026-08-29", returnedAt: null, fine: 0, renewals: 0 },
  { id: "book-2", title: "Introduction to Algorithms", author: "Thomas H. Cormen", isbn: "978-0262033848", issuedAt: "2026-07-10", dueAt: "2026-08-10", returnedAt: null, fine: 0, renewals: 1 },
  { id: "book-3", title: "Computer Networks", author: "Andrew S. Tanenbaum", isbn: "978-0132125538", issuedAt: "2026-06-01", dueAt: "2026-07-01", returnedAt: "2026-07-05", fine: 8, renewals: 0 },
];

type Filter = "active" | "returned" | "all";

export function BookIssuesTab() {
  const [books, setBooks] = useState<BookInput[]>(FALLBACK_BOOKS);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("active");
  const [renewBook, setRenewBook] = useState<BookInput | null>(null);
  const [renewOpen, setRenewOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/student/books")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { books?: BookInput[] };
        if (active && data.books && data.books.length > 0) setBooks(data.books);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const filtered = useMemo(
    () =>
      books.filter((b) => {
        if (filter === "active" && b.returnedAt) return false;
        if (filter === "returned" && !b.returnedAt) return false;
        const q = query.toLowerCase();
        return !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q);
      }),
    [books, filter, query]
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5" data-renew-open={renewOpen}>
      <ProfileTabsNav />
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <h2 className="font-serif text-xl font-black text-academicNavy">Book Issues</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <label className="relative block min-w-[220px] flex-1">
            <span className="sr-only">Search library books</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, author or ISBN…" aria-label="Search library books"
              className="w-full rounded-lg border border-cardBorder py-2 pl-9 pr-3 text-sm outline-none focus:border-tabActive" />
          </label>
          <div className="flex gap-1" role="group" aria-label="Book filter">
            {(["active", "returned", "all"] as Filter[]).map((f) => (
              <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f}
                className={cn("rounded-lg px-3 py-2 text-sm font-semibold capitalize", filter === f ? "bg-tabActive text-white" : "border border-cardBorder hover:bg-slate-50")}>
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {filtered.map((book) => {
            const fine = fineForBook(book);
            const overdue = !book.returnedAt && overdueDays(book) > 0;
            const remaining = daysUntilDue(book);
            return (
              <article key={book.id} className="rounded-xl border border-cardBorder p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stepperPanel">
                    <BookOpen className="h-5 w-5 text-stepperBlue" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif font-bold text-academicNavy">{book.title}</h3>
                    <p className="text-sm text-slate-600">{book.author} · ISBN {book.isbn}</p>
                  </div>
                  {book.returnedAt ? (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">Returned</span>
                  ) : overdue ? (
                    <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">Overdue · ₹{fine}</span>
                  ) : (
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", remaining <= 3 ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800")}>
                      {remaining} days left
                    </span>
                  )}
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-600">
                  <div><dt className="text-slate-400">Issued</dt><dd className="font-semibold">{book.issuedAt}</dd></div>
                  <div><dt className="text-slate-400">Due</dt><dd className={cn("font-semibold", overdue && "text-red-700")}>{book.dueAt}</dd></div>
                  <div><dt className="text-slate-400">Fine</dt><dd className={cn("font-semibold", fine > 0 && "text-red-700")}>₹{fine}</dd></div>
                </dl>
                {!book.returnedAt ? (
                  <button type="button" onClick={() => { setRenewBook(book); setRenewOpen(true); }}
                    className="mt-3 rounded-lg bg-editGreen px-3 py-1.5 text-sm font-semibold text-white hover:bg-editGreenHover">
                    Request Renewal
                  </button>
                ) : null}
              </article>
            );
          })}
          {filtered.length === 0 ? <p className="text-sm text-slate-500">No books match this search.</p> : null}
        </div>
      </section>
      <BookRenewModal open={renewOpen} book={renewBook} onClose={() => setRenewOpen(false)} onRenewed={(b) => setBooks((prev) => prev.map((x) => (x.id === b.id ? b : x)))} />
    </motion.div>
  );
}
