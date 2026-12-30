"use client";

import { motion } from "framer-motion";
import { Clock3, HeartHandshake, Mail, MapPin, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { FALLBACK_SESSIONS } from "@/components/counselling/counselling-tab";
import type { CounsellingSessionInput } from "@/components/counselling/counselling-session-modal";
import { PageShell } from "@/components/layout/page-shell";
import { useToast } from "@/components/toast/toast-provider";
import { cn } from "@/lib/utils";
import { COUNSELLOR_OFFICE_HOURS, COUNSELLOR_PROFILE } from "@/lib/counselling";

export function CounsellorPage() {
  const { showToast } = useToast();
  const [sessions, setSessions] = useState<CounsellingSessionInput[]>(FALLBACK_SESSIONS);
  const [topic, setTopic] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ticketSent, setTicketSent] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/student/counselling")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { sessions?: CounsellingSessionInput[] };
        if (active && data.sessions && data.sessions.length > 0) setSessions(data.sessions);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim() || !date || !message.trim()) {
      setError("Topic, preferred date and message are required.");
      return;
    }
    setError(null);
    try {
      const res = await fetch("/api/student/counselling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "session", mentorName: COUNSELLOR_PROFILE.name, topic: topic.trim(), date, remarks: message.trim() }),
      });
      const data = (await res.json().catch(() => null)) as { session?: CounsellingSessionInput; error?: string } | null;
      if (!res.ok || !data?.session) {
        setError(data?.error ?? "Could not submit the counselling ticket.");
        return;
      }
      setSessions((prev) => [data.session as CounsellingSessionInput, ...prev]);
      setTicketSent(true);
      setTopic("");
      setMessage("");
      setDate("");
      showToast("Success", "Counselling ticket submitted!");
    } catch {
      setError("Network error. Please try again.");
    }
  }

  const field = "w-full rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive";

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <PageShell title="Student Counsellor" description="Your faculty counsellor, office hours, and counselling tickets.">
        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_360px]">
          <section aria-labelledby="mentor-profile-heading" className="rounded-xl border border-cardBorder p-4">
            <h2 id="mentor-profile-heading" className="flex items-center gap-2 font-serif font-bold text-academicNavy">
              <HeartHandshake className="h-5 w-5 text-stepperBlue" aria-hidden /> {COUNSELLOR_PROFILE.name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{COUNSELLOR_PROFILE.department}</p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-700">
              <Mail className="h-4 w-4 text-stepperBlue" aria-hidden />
              <a href={`mailto:${COUNSELLOR_PROFILE.email}`} className="font-semibold text-stepperBlue hover:underline">{COUNSELLOR_PROFILE.email}</a>
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-700">
              <MapPin className="h-4 w-4 text-stepperBlue" aria-hidden /> {COUNSELLOR_PROFILE.cabin}
            </p>
            <h3 className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              <Clock3 className="h-4 w-4" aria-hidden /> Office hours
            </h3>
            <ul className="mt-2 space-y-1.5">
              {COUNSELLOR_OFFICE_HOURS.map((h) => (
                <li key={h.day} className="flex justify-between rounded-lg bg-stepperPanel px-3 py-1.5 text-sm">
                  <span className="font-semibold text-academicNavy">{h.day}</span>
                  <span className="text-slate-600">{h.time}</span>
                </li>
              ))}
            </ul>
          </section>

          <form onSubmit={submitTicket} className="space-y-3 rounded-xl border border-cardBorder p-4" noValidate aria-labelledby="ticket-heading">
            <h2 id="ticket-heading" className="font-serif font-bold text-headingOrange">Submit a counselling ticket</h2>
            {ticketSent ? <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-800">Ticket submitted — your counsellor will confirm the session.</p> : null}
            <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Topic</span>
              <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. SGPA improvement plan" className={field} /></label>
            <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Preferred date</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} /></label>
            <label className="block"><span className="mb-1 block text-sm font-medium text-slate-700">Message</span>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} placeholder="Briefly describe what you would like to discuss…" className={field} /></label>
            {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
              <Send className="h-4 w-4" aria-hidden /> Submit Ticket
            </button>
          </form>
        </div>

        <section aria-labelledby="session-remarks-heading" className="mt-6">
          <h2 id="session-remarks-heading" className="font-serif text-base font-bold text-headingOrange">Session remarks history</h2>
          <ol className="mt-3">
            {sessions.map((s, index) => (
              <li key={s.id} className="relative flex gap-3 pb-4 last:pb-0">
                {index < sessions.length - 1 ? <span aria-hidden className="absolute left-[7px] top-4 h-full w-px bg-cardBorder" /> : null}
                <span aria-hidden className="z-10 mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-stepperBlue bg-white" />
                <div className="min-w-0 flex-1 rounded-xl border border-cardBorder p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="text-academicNavy">{s.topic || "Counselling session"}</b>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", s.status === "Completed" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800")}>{s.status}</span>
                    <span className="text-xs text-slate-500">{s.date}</span>
                  </div>
                  {s.remarks ? <p className="mt-1 text-sm text-slate-700">{s.remarks}</p> : null}
                </div>
              </li>
            ))}
            {sessions.length === 0 ? <p className="text-sm text-slate-500">No sessions yet.</p> : null}
          </ol>
        </section>
      </PageShell>
    </motion.div>
  );
}
