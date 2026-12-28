export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function formatRoll(rollNumber: string): string {
  return `#${rollNumber}`;
}
