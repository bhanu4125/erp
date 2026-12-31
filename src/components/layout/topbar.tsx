"use client";

import { ChevronDown, LogOut, Menu, Settings, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CounsellorChatLauncher } from "@/components/counselling/counsellor-chat-launcher";
import { SettingsModal } from "@/components/settings/settings-modal";
import { NotificationCenter } from "@/components/notifications/notification-center";
import { DEMO_STUDENT } from "@/lib/types";

interface TopbarProps {
  onMenuClick?: () => void;
  studentName?: string;
  unreadCount?: number;
}

export function Topbar({ onMenuClick, studentName = DEMO_STUDENT.name, unreadCount = 1 }: TopbarProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [liveUnread, setLiveUnread] = useState(unreadCount);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-cardBorder bg-white px-4 shadow-sm sm:px-6">
      <button type="button" onClick={onMenuClick} aria-label="Open sidebar" className="rounded-lg p-2 hover:bg-slate-100 lg:hidden">
        <Menu className="h-5 w-5" />
      </button>
      <p className="min-w-0 flex-1 truncate font-serif text-sm font-bold tracking-wide text-academicNavy sm:text-base">
        {studentName}
      </p>

      <CounsellorChatLauncher />

      <span data-unread-count={liveUnread} className="contents">
        <NotificationCenter onUnreadChange={setLiveUnread} />
      </span>

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="Profile menu"
          className="flex items-center gap-1 rounded-full p-1 hover:bg-slate-100"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-academicNavy text-sm font-bold text-white">
            {studentName.charAt(0)}
          </span>
          <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden />
        </button>
        {menuOpen ? (
          <div role="menu" className="absolute right-0 top-12 w-48 rounded-xl border border-cardBorder bg-white py-2 shadow-elevated">
            <Link href="/dashboard/profile" role="menuitem" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50">
              <User className="h-4 w-4" aria-hidden /> Profile
            </Link>
            <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setSettingsOpen(true); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50">
              <Settings className="h-4 w-4" aria-hidden /> Settings
            </button>
            <button type="button" role="menuitem" onClick={() => void logout()} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-700 hover:bg-red-50">
              <LogOut className="h-4 w-4" aria-hidden /> Logout
            </button>
          </div>
        ) : null}
      </div>
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </header>
  );
}
