"use client";

import { motion } from "framer-motion";
import { ExternalLink, Plus, Trash2, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/skeleton";
import { PageShell } from "@/components/layout/page-shell";
import { useToast } from "@/components/toast/toast-provider";
import { cn } from "@/lib/utils";
import { ACHIEVEMENT_CATEGORIES, FALLBACK_ACHIEVEMENTS, filterAchievements, type AchievementLike } from "@/lib/growth";
import { StaggerItem, StaggerList } from "@/components/ui/motion-primitives";
import { AchievementModal } from "./achievement-modal";

export function AchievementsPage() {
  const { showToast } = useToast();
  const [achievements, setAchievements] = useState<AchievementLike[]>(FALLBACK_ACHIEVEMENTS);
  const [filter, setFilter] = useState("all");
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/student/achievements")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { achievements?: AchievementLike[] };
        if (active && data.achievements && data.achievements.length > 0) setAchievements(data.achievements);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => filterAchievements(achievements, filter), [achievements, filter]);

  async function remove(achievement: AchievementLike) {
    try {
      const res = await fetch(`/api/student/achievements?id=${encodeURIComponent(achievement.id)}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Could not delete", "The achievement could not be removed.");
        return;
      }
      setAchievements((prev) => prev.filter((a) => a.id !== achievement.id));
      showToast("Success", "Achievement deleted!");
    } catch {
      showToast("Could not delete", "Network error. Please try again.");
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell
        title="Student Achievements"
        description="Hackathons, certifications, sports and academic awards."
        actions={
          <button type="button" onClick={() => setAddOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
            <Plus className="h-4 w-4" aria-hidden /> Add Achievement
          </button>
        }
      >
        <div role="group" aria-label="Filter achievements by category" className="mt-4 flex flex-wrap gap-2">
          {["all", ...ACHIEVEMENT_CATEGORIES].map((c) => (
            <button key={c} type="button" onClick={() => setFilter(c)} aria-pressed={filter === c}
              className={cn("rounded-full border px-3.5 py-1.5 text-xs font-bold", filter === c ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50")}>
              {c === "all" ? "All achievements" : c}
            </button>
          ))}
        </div>
        <StaggerList className="mt-5 grid gap-4 md:grid-cols-2">
          {visible.map((a) => (
            <StaggerItem key={a.id}>
            <article className="h-full rounded-xl border border-cardBorder p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stepperPanel">
                  <Trophy className="h-5 w-5 text-headingOrange" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-serif font-bold leading-snug text-academicNavy">{a.title}</h2>
                  <p className="text-sm text-slate-600">
                    {a.category} · {a.date}{a.issuer ? ` · ${a.issuer}` : ""}
                  </p>
                  {a.description ? <p className="mt-1 text-sm text-slate-600">{a.description}</p> : null}
                </div>
                <button type="button" onClick={() => void remove(a)} aria-label={`Delete ${a.title}`} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
              {a.certificateUrl ? (
                <a href={a.certificateUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-stepperBlue hover:underline">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden /> View certificate
                </a>
              ) : null}
            </article>
            </StaggerItem>
          ))}
          {visible.length === 0 ? <EmptyState title="No achievements here yet" message="No achievements in this category yet." actionLabel="Add Achievement" onAction={() => setAddOpen(true)} /> : null}
        </StaggerList>
      </PageShell>
      <AchievementModal open={addOpen} onClose={() => setAddOpen(false)} onAdded={(a) => setAchievements((prev) => [a, ...prev])} />
    </motion.div>
  );
}
