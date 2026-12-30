import { PROFILE_TABS, SIDEBAR_LINKS } from "./nav";

export type CommandKind = "tab" | "page" | "portal" | "action";

export interface CommandItem {
  id: string;
  label: string;
  hint: string;
  kind: CommandKind;
  href: string;
}

export const COMMAND_ITEMS: CommandItem[] = [
  ...PROFILE_TABS.map((tab) => ({
    id: `tab-${tab.slug}`,
    label: tab.label,
    hint: "Profile tab",
    kind: "tab" as const,
    href: tab.href,
  })),
  ...SIDEBAR_LINKS.map((link) => ({
    id: `page-${link.href}`,
    label: link.label,
    hint: "Sidebar page",
    kind: "page" as const,
    href: link.href,
  })),
  { id: "portal-test", label: "Test", hint: "Online test portal", kind: "portal" as const, href: "/test" },
  { id: "action-apply-leave", label: "Apply Leave", hint: "Quick action", kind: "action" as const, href: "/dashboard/tabs/leave" },
  { id: "action-download-receipt", label: "Download Receipt", hint: "Quick action", kind: "action" as const, href: "/dashboard/tabs/fees" },
  { id: "action-edit-profile", label: "Edit Profile", hint: "Quick action", kind: "action" as const, href: "/dashboard/profile" },
];

/** Subsequence fuzzy score: higher is better; -1 means no match. Case-insensitive. */
export function fuzzyScore(query: string, target: string): number {
  const q = query.trim().toLowerCase();
  if (q === "") return 0;
  const t = target.toLowerCase();
  if (t.includes(q)) return 100 - t.indexOf(q);
  let qi = 0;
  let score = 0;
  let lastMatch = -2;
  for (let ti = 0; ti < t.length && qi < q.length; ti += 1) {
    if (t[ti] === q[qi]) {
      score += ti === lastMatch + 1 ? 3 : 1;
      lastMatch = ti;
      qi += 1;
    }
  }
  return qi === q.length ? score : -1;
}

/** Fuzzy-filters commands by label+hint, best matches first. */
export function filterCommands(items: CommandItem[], query: string): CommandItem[] {
  if (query.trim() === "") return items;
  return items
    .map((item) => ({ item, score: Math.max(fuzzyScore(query, item.label), fuzzyScore(query, item.hint)) }))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}
