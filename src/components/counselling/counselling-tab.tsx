"use client";

import { motion } from "framer-motion";
import { CalendarPlus, HeartHandshake, Mail, MapPin, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { cn } from "@/lib/utils";
import { COUNSELLOR_PROFILE } from "@/lib/counselling";
import { CounsellingSessionModal, type CounsellingSessionInput } from "./counselling-session-modal";
import { CounsellingChatDrawer, type ChatMessageInput } from "./counselling-chat-drawer";

export const FALLBACK_SESSIONS: CounsellingSessionInput[] = [
  { id: "sess-1", mentorName: "Dr. K. Sravani", topic: "Semester progress", date: "2026-08-08", remarks: "Progress reviewed", status: "Completed" },
  { id: "sess-2", mentorName: "Dr. K. Sravani", topic: "SGPA improvement", date: "2026-09-05", remarks: "Subjects and SGPA plan", status: "Scheduled" },
];

export const FALLBACK_MESSAGES: ChatMessageInput[] = [
  { id: "msg-1", sender: "counsellor", body: "Hello, please upload your income certificate." },
];

export function CounsellingTab() {
  const [sessions, setSessions] = useState<CounsellingSessionInput[]>(FALLBACK_SESSIONS);
  const [messages, setMessages] = useState<ChatMessageInput[]>(FALLBACK_MESSAGES);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/student/counselling")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { sessions?: CounsellingSessionInput[]; messages?: ChatMessageInput[] };
        if (!active) return;
        if (data.sessions && data.sessions.length > 0) setSessions(data.sessions);
        if (data.messages && data.messages.length > 0) setMessages(data.messages);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5" data-session-open={sessionOpen} data-chat-open={chatOpen}>
      <ProfileTabsNav />
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-stepperPanel">
            <HeartHandshake className="h-6 w-6 text-stepperBlue" aria-hidden />
          </span>
          <div>
            <h2 className="font-serif text-xl font-black text-academicNavy">Student Counsellor</h2>
            <p className="text-sm text-slate-600">Mentor: <b className="text-academicNavy">{COUNSELLOR_PROFILE.name}</b> · CSE</p>
          </div>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={() => setChatOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-cardBorder px-4 py-2 text-sm font-semibold hover:bg-slate-50">
              <MessageCircle className="h-4 w-4" aria-hidden /> Chat
            </button>
            <button type="button" onClick={() => setSessionOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
              <CalendarPlus className="h-4 w-4" aria-hidden /> Request Session
            </button>
          </div>
        </div>

        <section aria-labelledby="counsellor-card-heading" className="mt-5 rounded-xl border border-cardBorder bg-stepperPanel p-4">
          <h3 id="counsellor-card-heading" className="text-xs font-bold uppercase tracking-wide text-slate-500">Faculty Counsellor</h3>
          <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-serif font-bold text-academicNavy">{COUNSELLOR_PROFILE.name}</p>
              <p className="text-xs text-slate-500">Name</p>
            </div>
            <div>
              <p className="font-serif font-bold text-academicNavy">{COUNSELLOR_PROFILE.department}</p>
              <p className="text-xs text-slate-500">Department</p>
            </div>
            <div>
              <a href={`mailto:${COUNSELLOR_PROFILE.email}`} className="inline-flex items-center gap-1.5 font-serif font-bold text-stepperBlue hover:underline">
                <Mail className="h-4 w-4" aria-hidden /> {COUNSELLOR_PROFILE.email}
              </a>
              <p className="text-xs text-slate-500">Email</p>
            </div>
            <div>
              <p className="inline-flex items-center gap-1.5 font-serif font-bold text-academicNavy">
                <MapPin className="h-4 w-4" aria-hidden /> {COUNSELLOR_PROFILE.cabin}
              </p>
              <p className="text-xs text-slate-500">Cabin</p>
            </div>
          </div>
        </section>

        <h3 className="mt-6 font-serif text-base font-bold text-headingOrange">Session history</h3>
        <ol className="mt-3">
          {sessions.map((s, index) => (
            <li key={s.id} className="relative flex gap-3 pb-5 last:pb-0">
              {index < sessions.length - 1 ? <span aria-hidden className="absolute left-[7px] top-4 h-full w-px bg-cardBorder" /> : null}
              <span aria-hidden className="z-10 mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-stepperBlue bg-white" />
              <article className="min-w-0 flex-1 rounded-xl border border-cardBorder p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-serif font-bold text-academicNavy">{s.topic || s.mentorName}</h4>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", s.status === "Completed" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800")}>
                    {s.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {s.date} · {s.mentorName}
                </p>
                {s.remarks ? <p className="mt-1 text-sm text-slate-700">{s.remarks}</p> : null}
              </article>
            </li>
          ))}
          {sessions.length === 0 ? <p className="text-sm text-slate-500">No counselling sessions yet.</p> : null}
        </ol>

        <div className="mt-5 rounded-xl bg-stepperPanel p-4">
          <h3 className="text-sm font-bold text-academicNavy">Latest counsellor message</h3>
          <p className="mt-1 text-sm text-slate-700">{messages[messages.length - 1]?.body ?? "No messages yet."}</p>
        </div>
      </section>
      <CounsellingSessionModal open={sessionOpen} onClose={() => setSessionOpen(false)} onAdded={(s) => setSessions((prev) => [s, ...prev])} />
      <CounsellingChatDrawer open={chatOpen} onClose={() => setChatOpen(false)} messages={messages} onSent={(m) => setMessages((prev) => [...prev, m])} />
    </motion.div>
  );
}
