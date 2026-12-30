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
  bankHolder: z.string().trim().max(120).optional(),
  bankName: z.string().trim().max(120).optional(),
  bankBranch: z.string().trim().max(120).optional(),
  bankAccount: z.string().trim().max(40).optional(),
  bankIfsc: z.string().trim().max(20).optional(),
});

export const historyPatchSchema = z.object({
  kind: z.enum(["college", "school"]),
  info: z.string().trim().min(1, "Institution is required"),
  board: z.string().trim().min(1, "Board / university is required"),
  marks: z.string().trim().min(1, "Marks / CGPA is required"),
});

export const attendanceQuerySchema = z.object({
  subject: z.string().trim().optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  semester: z.string().trim().optional(),
});

export const feePaymentSchema = z.object({
  semester: z.string().trim().min(1, "Semester is required"),
  amount: z.number().positive("Amount must be positive"),
  mode: z.enum(["UPI", "NetBanking", "Card"]),
  category: z.string().trim().optional(),
});

export const bookPatchSchema = z.object({
  id: z.string().min(1),
  action: z.enum(["renew", "return"]),
});

export const noteCreateSchema = z.object({
  subject: z.string().trim().min(1),
  semester: z.string().trim().min(1),
  title: z.string().trim().min(1),
  faculty: z.string().trim().min(1),
  fileUrl: z.string().trim().url().optional().or(z.literal("")),
});

export const notePatchSchema = z.object({
  id: z.string().min(1),
  bookmarked: z.boolean().optional(),
  title: z.string().trim().min(1).optional(),
});

export const LEAVE_TYPES = ["Medical", "Personal", "On-Duty", "Casual Leave", "Sick Leave", "On Duty (OD)", "Exam Leave"] as const;

export const leaveCreateSchema = z
  .object({
    type: z.enum(LEAVE_TYPES),
    fromDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    toDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    reason: z.string().trim().min(1),
    attachmentName: z.string().trim().max(200).optional(),
  })
  .refine((data) => data.toDate >= data.fromDate, {
    message: "End date must be on or after start date",
    path: ["toDate"],
  });

export const leavePatchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["Approved", "Rejected", "Pending"]),
});

export const documentCreateSchema = z.object({
  name: z.string().trim().min(1),
  category: z.string().trim().min(1),
  // Link URL or base64 data URL from the upload preview (size-capped).
  fileUrl: z.string().trim().max(2_000_000).optional(),
});

export const documentPatchSchema = z.object({
  id: z.string().min(1),
  verified: z.boolean().optional(),
  name: z.string().trim().min(1).optional(),
});

export const bankPatchSchema = z.object({
  bankHolder: z.string().trim().max(120).optional(),
  bankName: z.string().trim().min(1),
  bankBranch: z.string().trim().max(120).optional(),
  bankAccount: z.string().trim().regex(/^\d{9,18}$/, "Account number must be 9-18 digits"),
  bankIfsc: z.string().trim().regex(/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/, "Enter a valid IFSC (e.g. SBIN0123456)"),
});

export const surveyPostSchema = z.object({
  survey: z.enum(["Student Satisfaction Survey", "Course End Survey"]),
  answers: z.record(z.string(), z.number().int().min(1).max(5)),
  comments: z.string().trim().max(1000).optional(),
  subject: z.string().trim().max(120).optional(),
});

export const counsellingPostSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("session"),
    mentorName: z.string().trim().min(1),
    topic: z.string().trim().max(200).optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    remarks: z.string().trim().optional(),
  }),
  z.object({ kind: z.literal("chat"), body: z.string().trim().min(1) }),
]);

export const achievementCreateSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  category: z.enum(["Hackathon", "Certification", "Sports", "Academic", "Other"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  description: z.string().trim().max(500).optional(),
  issuer: z.string().trim().max(160).optional(),
  certificateUrl: z.string().trim().max(2000).optional(),
});

export const internshipCreateSchema = z.object({
  company: z.string().trim().min(1, "Company is required"),
  role: z.string().trim().min(1, "Role is required"),
  mode: z.enum(["Remote", "Onsite"]).default("Remote"),
  duration: z.string().trim().max(120).optional(),
  stipend: z.number().nonnegative("Stipend cannot be negative").default(0),
  status: z.enum(["Applied", "In Progress", "Completed", "Rejected"]).default("Applied"),
  vivaStatus: z.enum(["Pending", "Scheduled", "Completed"]).default("Pending"),
  offerLetterName: z.string().trim().max(200).optional(),
});

export const internshipPatchSchema = internshipCreateSchema.partial().extend({
  id: z.string().min(1),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ProfilePatchInput = z.infer<typeof profilePatchSchema>;
export type HistoryPatchInput = z.infer<typeof historyPatchSchema>;
