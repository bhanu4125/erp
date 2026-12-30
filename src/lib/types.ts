export interface StudentProfile {
  id: string;
  rollNumber: string;
  name: string;
  batch: string;
  course: string;
  branch: string;
  academicYear: string;
  yearSemester: string;
  section: string;
  seatType: string;
  status: string;
  phone: string;
  email: string;
  address: string;
  avatarUrl: string | null;
  bankHolder: string;
  bankName: string;
  bankBranch: string;
  bankAccount: string;
  bankIfsc: string;
  collegeInfo: string;
  collegeBoard: string;
  collegeMarks: string;
  schoolInfo: string;
  schoolBoard: string;
  schoolMarks: string;
}

export interface SessionUser {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
}

export const DEMO_STUDENT = {
  rollNumber: "23BQ1A05M7",
  name: "TUMMA BHANU VENKATA PAVAN REDDY",
  batch: "2023-27",
  course: "Bachelor Of Technology",
  branch: "Computer Science And Engineering",
  academicYear: "2026-27",
  yearSemester: "4-1",
  section: "Section D",
  seatType: "Full Reimbursement",
  status: "Continue",
  phone: "8309154114",
  email: "23bq1a05m7@vvit.net",
  password: "vvit1234",
} as const;

export const FALLBACK_PROFILE: StudentProfile = {
  id: "demo-student",
  rollNumber: DEMO_STUDENT.rollNumber,
  name: DEMO_STUDENT.name,
  batch: DEMO_STUDENT.batch,
  course: DEMO_STUDENT.course,
  branch: DEMO_STUDENT.branch,
  academicYear: DEMO_STUDENT.academicYear,
  yearSemester: DEMO_STUDENT.yearSemester,
  section: DEMO_STUDENT.section,
  seatType: DEMO_STUDENT.seatType,
  status: DEMO_STUDENT.status,
  phone: DEMO_STUDENT.phone,
  email: DEMO_STUDENT.email,
  address: "Guntur, Andhra Pradesh",
  avatarUrl: null,
  bankHolder: "",
  bankName: "",
  bankBranch: "",
  bankAccount: "",
  bankIfsc: "",
  collegeInfo: "",
  collegeBoard: "",
  collegeMarks: "",
  schoolInfo: "",
  schoolBoard: "",
  schoolMarks: "",
};
