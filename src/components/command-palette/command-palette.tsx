"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Command, CornerDownLeft, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { COMMAND_ITEMS, filterCommands } from "@/lib/commands";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => filterCommands(COMMAND_ITEMS, query), [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => { setActiveIndex(0); }, [query]);

  function navigate(href: string) {
    onClose();
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      const item = results[activeIndex] ?? results[0];
      if (item) navigate(item.href);
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-900/50 p-4 pt-[12vh] backdrop-blur-sm"
          onClick={onClose} role="presentation"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            role="dialog" aria-modal="true" aria-label="Command palette"
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-cardBorder px-4">
              <Search className="h-5 w-5 text-slate-400" aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search tabs, pages and actions…"
                aria-label="Search commands"
                className="w-full py-3.5 text-base outline-none"
              />
              <kbd className="rounded border border-cardBorder bg-stepperPanel px-1.5 py-0.5 text-[10px] font-bold text-slate-500">ESC</kbd>
              <button type="button" onClick={onClose} aria-label="Close command palette" className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label="Commands">
              {results.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  onClick={() => navigate(item.href)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left", index === activeIndex ? "bg-tabActive/10" : "hover:bg-slate-50")}
                >
                  <Command className={cn("h-4 w-4 shrink-0", index === activeIndex ? "text-stepperBlue" : "text-slate-400")} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-academicNavy">{item.label}</span>
                    <span className="block text-xs text-slate-500">{item.hint}</span>
                  </span>
                  {index === activeIndex ? <CornerDownLeft className="h-4 w-4 shrink-0 text-slate-400" aria-hidden /> : null}
                </button>
              ))}
              {results.length === 0 ? <p className="px-3 py-6 text-center text-sm text-slate-500">No commands match “{query}”.</p> : null}
            </div>
            <p className="border-t border-cardBorder bg-stepperPanel px-4 py-2 text-xs text-slate-500">
              ↑↓ to navigate · Enter to open · Esc to close
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** Global Ctrl/Cmd+K listener + palette host, mounted once in the ERP layout. */
export function CommandPaletteHost() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return <CommandPalette open={open} onClose={() => setOpen(false)} />;
}
