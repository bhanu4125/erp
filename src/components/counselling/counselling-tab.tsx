"use client";

import { motion } from "framer-motion";
import { CalendarPlus, HeartHandshake, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { ProfileTabsNav } from "@/components/profile/profile-tabs-nav";
import { cn } from "@/lib/utils";
import { CounsellingSessionModal, type CounsellingSessionInput } from "./counselling-session-modal";
import { CounsellingChatDrawer, type ChatMessageInput } from "./counselling-chat-drawer";

export const FALLBACK_SESSIONS: CounsellingSessionInput[] = [
  { id: "sess-1", mentorName: "Dr. K. Sravani", date: "2026-08-08", remarks: "Progress reviewed", status: "Completed" },
  { id: "sess-2", mentorName: "Dr. K. Sravani", date: "2026-09-05", remarks: "Subjects and SGPA plan", status: "Scheduled" },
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
            <p className="text-sm text-slate-600">Mentor: <b className="text-academicNavy">Dr. K. Sravani</b> · CSE</p>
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

        <div className="mt-5 space-y-3">
          {sessions.map((s) => (
            <article key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-cardBorder p-4">
              <div className="min-w-0 flex-1">
                <h3 className="font-serif font-bold text-academicNavy">{s.mentorName}</h3>
                <p className="text-sm text-slate-600">{s.date}{s.remarks ? ` · ${s.remarks}` : ""}</p>
              </div>
              <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", s.status === "Completed" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800")}>
                {s.status}
              </span>
            </article>
          ))}
          {sessions.length === 0 ? <p className="text-sm text-slate-500">No counselling sessions yet.</p> : null}
        </div>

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
