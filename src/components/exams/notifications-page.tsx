"use client";

import { motion } from "framer-motion";
import { BadgeIndianRupee, Bell, Download, IdCard } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { DEMO_STUDENT } from "@/lib/types";
import {
  daysUntil, FALLBACK_NOTIFICATIONS, FALLBACK_ROUTINE, urgencyClass, urgencyFor, type ExamNotificationLike,
} from "@/lib/exams";

export function countdownLabel(dateStr: string, today: string): string {
  const days = daysUntil(dateStr, today);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 0) return `in ${days} days`;
  return `${Math.abs(days)} days ago`;
}

export function HallTicketModal({ open, onClose, notification }: { open: boolean; onClose: () => void; notification: ExamNotificationLike | null }) {
  if (!notification) return null;
  return (
    <Modal open={open} onClose={onClose} title="Hall Ticket Preview">
      <div className="space-y-4">
        <div className="rounded-xl border-2 border-academicNavy p-4">
          <p className="text-center font-serif text-base font-black text-academicNavy">Vasireddy Venkatadri Institute of Technology</p>
          <p className="text-center text-xs text-slate-600">Nambur, Guntur · Approved by AICTE · Affiliated to JNTUK</p>
          <h3 className="mt-3 text-center font-serif text-lg font-bold text-headingOrange">Examination Hall Ticket — {notification.semester}</h3>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-xs font-bold uppercase text-slate-500">Student</dt><dd className="font-semibold text-academicNavy">{DEMO_STUDENT.name}</dd></div>
            <div><dt className="text-xs font-bold uppercase text-slate-500">Roll Number</dt><dd className="font-semibold text-academicNavy">{DEMO_STUDENT.rollNumber}</dd></div>
            <div><dt className="text-xs font-bold uppercase text-slate-500">Branch / Section</dt><dd className="font-semibold text-academicNavy">CSE · Section D</dd></div>
            <div><dt className="text-xs font-bold uppercase text-slate-500">Examination</dt><dd className="font-semibold text-academicNavy">{notification.title}</dd></div>
          </dl>
          <ul className="mt-4 space-y-1.5">
            {FALLBACK_ROUTINE.filter((r) => r.session === "Mid-1").map((r) => (
              <li key={r.id} className="flex justify-between rounded-lg bg-stepperPanel px-3 py-1.5 text-sm">
                <span className="font-semibold text-academicNavy">{r.subject}</span>
                <span className="text-slate-600">{r.examDate} · {r.time} · {r.hall} · Seat {r.seatNo}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-center text-xs text-slate-500">Carry this hall ticket with your College ID card. Report 30 minutes before the examination.</p>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">Close</button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
            <Download className="h-4 w-4" aria-hidden /> Download / Print
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function ExamNotificationsPage() {
  const [notifications, setNotifications] = useState<ExamNotificationLike[]>(FALLBACK_NOTIFICATIONS);
  const [filter, setFilter] = useState("all");
  const [ticketFor, setTicketFor] = useState<ExamNotificationLike | null>(null);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let active = true;
    fetch("/api/exams/notifications")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { notifications?: ExamNotificationLike[] };
        if (active && data.notifications && data.notifications.length > 0) setNotifications(data.notifications);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const categories = useMemo(() => Array.from(new Set(notifications.map((n) => n.category))), [notifications]);
  const visible = filter === "all" ? notifications : notifications.filter((n) => n.category === filter);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell title="Exam Notifications" description="JNTUK / VVIT exam circulars, fee deadlines and hall ticket availability.">
        <div role="group" aria-label="Filter notifications by category" className="mt-4 flex flex-wrap gap-2">
          {["all", ...categories].map((c) => (
            <button key={c} type="button" onClick={() => setFilter(c)} aria-pressed={filter === c}
              className={cn("rounded-full border px-3.5 py-1.5 text-xs font-bold", filter === c ? "border-tabActive bg-tabActive text-white" : "border-cardBorder hover:bg-slate-50")}>
              {c === "all" ? "All circulars" : c}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {visible.map((n) => {
            const urgency = urgencyFor(n.examDate, today);
            return (
              <article key={n.id} className="rounded-xl border border-cardBorder p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-stepperPanel"><Bell className="h-5 w-5 text-stepperBlue" aria-hidden /></span>
                  <h2 className="min-w-0 flex-1 font-serif font-bold leading-snug text-academicNavy">{n.title}</h2>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", urgencyClass(urgency))}>{urgency}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  {n.category} · {n.semester} · {n.examDate} ({countdownLabel(n.examDate, today)})
                </p>
                {n.venue ? <p className="text-sm text-slate-500">Venue: {n.venue}</p> : null}
                {n.feeDeadline ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                    <BadgeIndianRupee className="h-3.5 w-3.5" aria-hidden /> Fee deadline: {n.feeDeadline} ({countdownLabel(n.feeDeadline, today)})
                  </p>
                ) : null}
                <div className="mt-3">
                  {n.hallTicketAvailable ? (
                    <button type="button" onClick={() => setTicketFor(n)} className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
                      <IdCard className="h-4 w-4" aria-hidden /> Hall Ticket Preview
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-slate-500">Hall ticket will be available soon</span>
                  )}
                </div>
              </article>
            );
          })}
          {visible.length === 0 ? <p className="text-sm text-slate-500">No notifications in this category.</p> : null}
        </div>
      </PageShell>
      <HallTicketModal open={ticketFor !== null} onClose={() => setTicketFor(null)} notification={ticketFor} />
    </motion.div>
  );
}
