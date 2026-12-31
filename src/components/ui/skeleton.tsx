"use client";

import { motion } from "framer-motion";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

/** Animated shimmering placeholder block (data-loading state). */
export function Skeleton({ className }: { className?: string }) {
  return (
    <motion.div
      aria-hidden
      animate={{ opacity: [0.55, 1, 0.55] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
      className={cn("rounded-lg bg-stepperPanel", className)}
    />
  );
}

/** Card-shaped skeleton mimicking async list content. */
export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-cardBorder p-4 shadow-sm" aria-hidden>
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="mt-3 h-3 w-1/2" />
      <Skeleton className="mt-2 h-3 w-1/3" />
    </div>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Clean empty-state card used across async data views. */
export function EmptyState({ title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-cardBorder bg-stepperPanel/50 px-4 py-8 text-center" role="status">
      <Inbox className="h-8 w-8 text-slate-400" aria-hidden />
      <p className="font-serif font-bold text-academicNavy">{title}</p>
      {message ? <p className="max-w-sm text-sm text-slate-600">{message}</p> : null}
      {actionLabel && onAction ? (
        <button type="button" onClick={onAction} className="mt-1 rounded-lg bg-editGreen px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-editGreenHover">
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
