"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Send, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface ChatMessageInput {
  id: string;
  sender: string;
  body: string;
  createdAt?: string;
}

interface CounsellingChatDrawerProps {
  open: boolean;
  onClose: () => void;
  messages: ChatMessageInput[];
  onSent: (message: ChatMessageInput) => void;
  /** Called with a temporary bubble before the server responds (optimistic UI). */
  onOptimistic?: (message: ChatMessageInput) => void;
  endpoint?: string;
}

export function formatMessageTime(createdAt: string | undefined): string {
  if (!createdAt) return "";
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return createdAt.slice(0, 16);
  return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

export function CounsellingChatDrawer({ open, onClose, messages, onSent, onOptimistic, endpoint = "/api/chat" }: CounsellingChatDrawerProps) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    const optimistic: ChatMessageInput = { id: `temp-${Date.now()}`, sender: "student", body, createdAt: new Date().toISOString() };
    if (onOptimistic) {
      onOptimistic(optimistic);
      setDraft("");
    }
    setSending(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(endpoint === "/api/chat" ? { body } : { kind: "chat", body }),
      });
      const data = (await res.json().catch(() => null)) as { message?: ChatMessageInput } | null;
      if (res.ok && data?.message) {
        onSent(data.message);
        if (!onOptimistic) setDraft("");
      }
    } catch { /* keep draft / optimistic bubble */ } finally {
      setSending(false);
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button type="button" aria-label="Close chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 z-[80] bg-slate-900/40" />
          <motion.aside
            initial={{ x: 380 }} animate={{ x: 0 }} exit={{ x: 380 }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className="fixed inset-y-0 right-0 z-[85] flex w-[min(92vw,380px)] flex-col bg-white shadow-elevated"
            aria-label="Counsellor chat"
          >
            <div className="flex items-center gap-3 border-b border-cardBorder px-5 py-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-academicNavy font-bold text-white">S</span>
              <div className="flex-1">
                <p className="font-serif font-bold text-academicNavy">Dr. K. Sravani</p>
                <p className="text-xs text-slate-500">Faculty counsellor · CSE</p>
              </div>
              <button type="button" onClick={onClose} aria-label="Close chat drawer" className="rounded-lg p-1.5 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <div key={m.id} className={cn("max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm", m.sender === "student" ? "ml-auto bg-tabActive text-white" : "bg-stepperPanel text-slate-800", m.id.startsWith("temp-") && "opacity-70")}>
                  <p>{m.body}</p>
                  {m.createdAt ? <p className={cn("mt-1 text-right text-[10px]", m.sender === "student" ? "text-white/80" : "text-slate-400")}>{formatMessageTime(m.createdAt)}</p> : null}
                </div>
              ))}
              {messages.length === 0 ? <p className="text-center text-sm text-slate-500">No messages yet. Say hello to your counsellor.</p> : null}
            </div>
            <form onSubmit={send} className="flex gap-2 border-t border-cardBorder p-3">
              <label className="sr-only" htmlFor="chat-draft">Message your counsellor</label>
              <input id="chat-draft" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type a message…"
                className="min-w-0 flex-1 rounded-lg border border-cardBorder px-3 py-2 text-sm outline-none focus:border-tabActive" />
              <button type="submit" disabled={sending || !draft.trim()} className="inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-3 py-2 text-sm font-semibold text-white hover:bg-editGreenHover disabled:opacity-60">
                <Send className="h-4 w-4" aria-hidden /> Send
              </button>
            </form>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
