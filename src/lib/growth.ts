export const ACHIEVEMENT_CATEGORIES = ["Hackathon", "Certification", "Sports", "Academic", "Other"] as const;
export type AchievementCategory = (typeof ACHIEVEMENT_CATEGORIES)[number];

export const INTERNSHIP_MODES = ["Remote", "Onsite"] as const;
export const INTERNSHIP_STATUSES = ["Applied", "In Progress", "Completed", "Rejected"] as const;
export const VIVA_STATUSES = ["Pending", "Scheduled", "Completed"] as const;

export interface AchievementLike {
  id: string;
  title: string;
  category: string;
  date: string;
  description: string;
  issuer: string;
  certificateUrl: string;
}

export interface InternshipLike {
  id: string;
  company: string;
  role: string;
  status: string;
  stipend: number;
  mode: string;
  duration: string;
  vivaStatus: string;
  offerLetterName: string;
}

export function formatStipend(amount: number): string {
  if (!amount || amount <= 0) return "Unpaid";
  return `₹${amount.toLocaleString("en-IN")}/month`;
}

export function filterAchievements<T extends { category: string }>(items: T[], category: string): T[] {
  if (category === "all") return items;
  return items.filter((i) => i.category === category);
}

export const FALLBACK_ACHIEVEMENTS: AchievementLike[] = [
  { id: "ach-1", title: "Smart India Hackathon Finalist", category: "Hackathon", date: "2026-03-15", description: "Built an AI attendance assistant", issuer: "MoE, Govt. of India", certificateUrl: "" },
  { id: "ach-2", title: "AWS Cloud Practitioner", category: "Certification", date: "2026-05-20", description: "Cloud fundamentals certification", issuer: "Amazon Web Services", certificateUrl: "" },
];

export const FALLBACK_INTERNSHIPS: InternshipLike[] = [
  { id: "int-1", company: "Tech Mahindra", role: "Software Intern", status: "Completed", stipend: 15000, mode: "Remote", duration: "Jun 2026 – Aug 2026", vivaStatus: "Completed", offerLetterName: "techm-offer.pdf" },
  { id: "int-2", company: "Zoho Corporation", role: "Frontend Intern", status: "In Progress", stipend: 20000, mode: "Onsite", duration: "Dec 2026 – Feb 2027", vivaStatus: "Scheduled", offerLetterName: "zoho-offer.pdf" },
];
