"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { PROFILE_TABS } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function ProfileTabsNav() {
  const pathname = usePathname();
  const listRef = useRef<HTMLDivElement>(null);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const links = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a[role='tab']") ?? []);
    const idx = links.findIndex((el) => document.activeElement === el);
    if (idx < 0) return;
    const next = e.key === "ArrowRight" ? (idx + 1) % links.length : (idx - 1 + links.length) % links.length;
    links[next]?.focus();
    e.preventDefault();
  }

  return (
    <div ref={listRef} role="tablist" aria-label="Profile sections" onKeyDown={onKeyDown}
      className="flex w-full max-w-full gap-1 overflow-x-auto rounded-xl border border-cardBorder bg-white p-1.5 shadow-card">
      {PROFILE_TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.slug}
            href={tab.href}
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            className={cn(
              "relative whitespace-nowrap rounded-lg px-3.5 py-2 text-[12px] font-bold tracking-wide transition sm:text-[13px]",
              active ? "text-white" : "text-slate-600 hover:bg-slate-100 hover:text-academicNavy"
            )}
          >
            {active ? (
              <motion.span
                layoutId="activeProfileTab"
                className="absolute inset-0 rounded-lg bg-tabActive"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            ) : null}
            <span className="relative z-10">{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
