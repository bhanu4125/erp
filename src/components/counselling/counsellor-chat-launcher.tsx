"use client";

import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { CounsellingChatDrawer, type ChatMessageInput } from "./counselling-chat-drawer";

export const FALLBACK_CHAT_MESSAGES: ChatMessageInput[] = [
  { id: "seed-msg-1", sender: "counsellor", body: "Hello, please upload your income certificate.", createdAt: "2026-08-03T10:00:00" },
];

/** Topbar chat button + slide-over counsellor drawer (optimistic send, /api/chat backed). */
export function CounsellorChatLauncher() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessageInput[]>(FALLBACK_CHAT_MESSAGES);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch("/api/chat")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { messages?: ChatMessageInput[] };
        if (active && data.messages && data.messages.length > 0) setMessages(data.messages);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [open]);

  function handleOptimistic(message: ChatMessageInput) {
    setMessages((prev) => [...prev, message]);
  }

  function handleSent(serverMessage: ChatMessageInput) {
    setMessages((prev) => {
      const tempIndex = prev.findIndex((m) => m.id.startsWith("temp-"));
      if (tempIndex >= 0) {
        const next = [...prev];
        next[tempIndex] = serverMessage;
        return next;
      }
      return [...prev, serverMessage];
    });
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Open counsellor chat" className="relative rounded-full p-2 hover:bg-slate-100">
        <MessageCircle className="h-5 w-5 text-slate-700" />
      </button>
      <CounsellingChatDrawer
        open={open}
        onClose={() => setOpen(false)}
        messages={messages}
        onSent={handleSent}
        onOptimistic={handleOptimistic}
      />
    </>
  );
}
