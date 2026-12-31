"use client";

import {
  Award, BarChart3, Bell, Briefcase, CalendarClock, CalendarDays, CalendarRange,
  ClipboardCheck, ClipboardList, FileText, GraduationCap, HeartHandshake, Trophy,
  UserCheck, X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SIDEBAR_LINKS } from "@/lib/nav";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  CalendarDays, CalendarClock, ClipboardList, ClipboardCheck, Bell, CalendarRange,
  Award, UserCheck, BarChart3, HeartHandshake, Trophy, Briefcase,
};

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-cardBorder px-5 py-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white shadow-card ring-1 ring-cardBorder">
          <GraduationCap className="h-7 w-7 text-headingOrange" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="font-serif text-xl font-black leading-tight text-academicNavy">VVIT</p>
          <p className="text-[11px] leading-snug text-slate-600">
            Vasireddy Venkatadri Institute Of Technology
          </p>
        </div>
        {onClose ? (
          <button type="button" onClick={onClose} aria-label="Close sidebar" className="ml-auto rounded p-1 hover:bg-slate-100 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        ) : null}
      </div>

      <nav aria-label="ERP pages" className="flex-1 overflow-y-auto px-3 py-4">
        <Link
          href="/dashboard/test"
          onClick={onClose}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100",
            pathname === "/dashboard/test" && "bg-tabActive/15 text-academicNavy"
          )}
        >
          <FileText className="h-4 w-4 text-stepperBlue" aria-hidden />
          Test
        </Link>

        <p className="mt-6 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">Pages</p>
        <ul className="mt-2 space-y-1">
          {SIDEBAR_LINKS.map((link) => {
            const Icon = ICONS[link.icon] ?? FileText;
            const active = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100",
                    active && "bg-tabActive font-semibold text-white hover:bg-tabActive"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="leading-tight">{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <p className="border-t border-cardBorder px-5 py-3 text-[11px] text-slate-400">
        CSE · Batch 2023-27 · Section D
      </p>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] border-r border-cardBorder bg-white lg:block" aria-label="Sidebar">
        {content}
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu overlay" onClick={onClose} className="absolute inset-0 bg-black/40" />
          <aside className="absolute inset-y-0 left-0 w-[260px] bg-white shadow-elevated" aria-label="Mobile sidebar">
            {content}
          </aside>
        </div>
      ) : null}
    </>
  );
}
