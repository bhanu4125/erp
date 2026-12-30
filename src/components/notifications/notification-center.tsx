"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  filterNotifications, NOTIFICATION_CATEGORIES, unreadCount, type StudentNotification,
} from "@/lib/notifications";

export const FALLBACK_NOTIFICATIONS: StudentNotification[] = [
  { id: "fn-1", title: "Mid-1 Exam Hall Tickets Available", message: "Download your hall ticket from Exam Notifications.", read: false, createdAt: "2026-09-01" },
  { id: "fn-2", title: "Fee Receipt Generated", message: "Your tuition fee receipt for 4-1 is ready.", read: true, createdAt: "2026-08-20" },
  { id: "fn-3", title: "Attendance Shortage Alert", message: "Web Technologies attendance is below 75%.", read: false, createdAt: "2026-08-18" },
  { id: "fn-4", title: "Welcome to VVIT ERP", message: "Your profile for 2026-27 is active.", read: true, createdAt: "2026-08-03" },
];

interface NotificationCenterProps {
  onUnreadChange?: (count: number) => void;
}

/** Animated Notification Center popover anchored to the topbar bell. */
export function NotificationCenter({ onUnreadChange }: NotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<StudentNotification[]>(FALLBACK_NOTIFICATIONS);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let active = true;
    fetch("/api/notifications")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { notifications?: StudentNotification[] };
        if (active && data.notifications && data.notifications.length > 0) setItems(data.notifications);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => { onUnreadChange?.(unreadCount(items)); }, [items, onUnreadChange]);

  const visible = useMemo(() => filterNotifications(items, filter), [items, filter]);
  const unread = unreadCount(items);

  async function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
    } catch { /* optimistic UI keeps read state */ }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications, ${unread} unread`}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative rounded-full p-2 hover:bg-slate-100"
      >
        <Bell className="h-5 w-5 text-slate-700" />
        {unread > 0 ? (
          <span aria-hidden className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-white" />
        ) : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.section
            initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            aria-label="Notification center"
            className="absolute right-0 top-12 z-50 w-[min(92vw,380px)] rounded-2xl border border-cardBorder bg-white p-4 shadow-elevated"
          >
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-base font-bold text-academicNavy">Notifications</h2>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">{unread} unread</span>
              <button type="button" onClick={() => void markAllRead()} className="ml-auto inline-flex items-center gap-1 rounded-lg border border-cardBorder px-2.5 py-1 text-xs font-bold hover:bg-slate-50">
                <CheckCheck className="h-3.5 w-3.5" aria-hidden /> Mark all read
              </button>
            </div>

            <div role="group" aria-label="Filter notifications by category" className="mt-3 flex flex-wrap gap-1.5">
              {["all", ...NOTIFICATION_CATEGORIES].map((c) => (
                <button key={c} type="button" onClick={() => setFilter(c)} aria-pressed={filter === c}
                  className={cn("rounded-full border px-2.5 py-1 text-[11px] font-bold", filter === c ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50")}>
                  {c === "all" ? "All" : c}
                </button>
              ))}
            </div>

            <ul className="mt-3 max-h-80 space-y-2 overflow-y-auto">
              {visible.map((n) => (
                <li key={n.id} className={cn("rounded-xl border border-cardBorder p-3", !n.read && "bg-tabActive/5")}>
                  <p className="flex items-start gap-2 text-sm font-bold text-academicNavy">
                    {!n.read ? <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600" /> : null}
                    <span className="flex-1">{n.title}</span>
                    {!n.read ? <span className="sr-only">unread</span> : null}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">{n.message}</p>
                  {n.createdAt ? <p className="mt-1 text-xs text-slate-400">{String(n.createdAt).slice(0, 10)}</p> : null}
                </li>
              ))}
              {visible.length === 0 ? <li className="py-4 text-center text-sm text-slate-500">No notifications in this category.</li> : null}
            </ul>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
