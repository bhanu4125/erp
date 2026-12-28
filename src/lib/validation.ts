import { z } from "zod";

export const loginSchema = z.object({
  rollNumber: z.string().trim().min(1, "Roll number is required"),
  password: z.string().min(4, "Password must be at least 4 characters"),
});

export const profilePatchSchema = z.object({
  name: z.string().trim().min(1).optional(),
  batch: z.string().trim().min(1).optional(),
  course: z.string().trim().min(1).optional(),
  branch: z.string().trim().min(1).optional(),
  academicYear: z.string().trim().min(1).optional(),
  yearSemester: z.string().trim().min(1).optional(),
  section: z.string().trim().min(1).optional(),
  seatType: z.string().trim().min(1).optional(),
  status: z.string().trim().min(1).optional(),
  phone: z.string().trim().regex(/^\d{10}$/, "Phone must be 10 digits").optional(),
  email: z.string().trim().email().optional(),
  address: z.string().trim().max(500).optional(),
  avatarUrl: z.string().trim().max(2_000_000).nullable().optional(),
  bankName: z.string().trim().max(120).optional(),
  bankAccount: z.string().trim().max(40).optional(),
  bankIfsc: z.string().trim().max(20).optional(),
});

export const historyPatchSchema = z.object({
  kind: z.enum(["college", "school"]),
  info: z.string().trim().min(1, "Institution is required"),
  board: z.string().trim().min(1, "Board / university is required"),
  marks: z.string().trim().min(1, "Marks / CGPA is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ProfilePatchInput = z.infer<typeof profilePatchSchema>;
export type HistoryPatchInput = z.infer<typeof historyPatchSchema>;
