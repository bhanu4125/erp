"use client";

import { motion } from "framer-motion";
import { Clock3, FileText, Play } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/skeleton";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { CardHover, StaggerItem, StaggerList } from "@/components/ui/motion-primitives";
import { cn } from "@/lib/utils";
import { testBucket, type OnlineTestSummary } from "@/lib/tests";

export const FALLBACK_TESTS: OnlineTestSummary[] = [
  { id: "test-ml-quiz", title: "Machine Learning - Unit 1 Quiz", subject: "Machine Learning", score: null, total: 5, status: "Not Started", durationMinutes: 30, startsAt: "2026-08-03", endsAt: "2026-12-31" },
  { id: "test-react-quiz", title: "Web Technologies - React Hooks Quiz", subject: "Web Technologies", score: null, total: 5, status: "Not Started", durationMinutes: 20, startsAt: "2027-01-10", endsAt: "2027-01-20" },
  { id: "test-aptitude", title: "Aptitude Mock Test 1", subject: "Aptitude", score: 72, total: 100, status: "Completed", durationMinutes: 60, startsAt: "2026-08-01", endsAt: "2026-08-01" },
];

function statusBadge(test: OnlineTestSummary, bucket: "active" | "upcoming" | "completed") {
  if (bucket === "completed") return <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800">Completed{test.score !== null ? ` · ${test.score}/${test.total}` : ""}</span>;
  if (bucket === "upcoming") return <span className="rounded-full bg-stepperPanel px-2.5 py-0.5 text-xs font-bold text-stepperBlue">Upcoming{test.startsAt ? ` · ${test.startsAt}` : ""}</span>;
  return <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">Active</span>;
}

export function TestList() {
  const [tests, setTests] = useState<OnlineTestSummary[]>(FALLBACK_TESTS);
  const [filter, setFilter] = useState<"all" | "active" | "upcoming" | "completed">("all");
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let active = true;
    fetch("/api/tests")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { tests?: OnlineTestSummary[] };
        if (active && data.tests && data.tests.length > 0) setTests(data.tests);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const visible = useMemo(
    () => tests.filter((t) => filter === "all" || testBucket(t, today) === filter),
    [tests, filter, today]
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell title="Online Tests" description="Active, upcoming and completed assessments for CSE Section D (4-1).">
        <div role="group" aria-label="Filter tests by status" className="mt-4 flex flex-wrap gap-2">
          {(["all", "active", "upcoming", "completed"] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f}
              className={cn("rounded-full border px-3.5 py-1.5 text-xs font-bold capitalize", filter === f ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50")}>
              {f === "all" ? "All tests" : f}
            </button>
          ))}
        </div>
        <StaggerList className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((test) => {
            const bucket = testBucket(test, today);
            return (
              <StaggerItem key={test.id}>
              <CardHover className="h-full">
              <article className="h-full rounded-xl border border-cardBorder p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stepperPanel">
                    <FileText className="h-5 w-5 text-stepperBlue" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-serif font-bold leading-snug text-academicNavy">{test.title}</h2>
                    <p className="text-sm text-slate-600">{test.subject}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <Clock3 className="h-3.5 w-3.5" aria-hidden /> {test.durationMinutes} min · {test.total} marks
                    </p>
                  </div>
                  {statusBadge(test, bucket)}
                </div>
                {bucket === "active" ? (
                  <Link href={`/test/${test.id}`} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
                    <Play className="h-4 w-4" aria-hidden /> Start Test
                  </Link>
                ) : null}
              </article>
              </CardHover>
              </StaggerItem>
            );
          })}
          {visible.length === 0 ? <EmptyState title="No tests here" message="No tests in this category. Check back after your faculty schedules one." /> : null}
        </StaggerList>
      </PageShell>
    </motion.div>
  );
}
