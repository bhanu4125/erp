import { PrismaClient } from "@prisma/client";
import { createHash } from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  return createHash("sha256").update(`${password}:vvit-salt`).digest("hex");
}

async function main() {
  const student = await prisma.student.upsert({
    where: { rollNumber: "23BQ1A05M7" },
    update: {},
    create: {
      rollNumber: "23BQ1A05M7",
      name: "TUMMA BHANU VENKATA PAVAN REDDY",
      passwordHash: hashPassword("vvit1234"),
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
      address: "Guntur, Andhra Pradesh",
      bankName: "",
      bankAccount: "",
      bankIfsc: "",
    },
  });

  const id = student.id;
  await prisma.attendanceRecord.deleteMany({ where: { studentId: id } });
  await prisma.feeRecord.deleteMany({ where: { studentId: id } });
  await prisma.bookIssue.deleteMany({ where: { studentId: id } });
  await prisma.studyNote.deleteMany({ where: { studentId: id } });
  await prisma.leaveRequest.deleteMany({ where: { studentId: id } });
  await prisma.studentDocument.deleteMany({ where: { studentId: id } });
  await prisma.counsellingSession.deleteMany({ where: { studentId: id } });
  await prisma.examResult.deleteMany({ where: { studentId: id } });
  await prisma.surveyResponse.deleteMany({ where: { studentId: id } });
  await prisma.achievement.deleteMany({ where: { studentId: id } });
  await prisma.internship.deleteMany({ where: { studentId: id } });
  await prisma.onlineTest.deleteMany({ where: { studentId: id } });
  await prisma.notification.deleteMany({ where: { studentId: id } });
  await prisma.chatMessage.deleteMany({ where: { studentId: id } });

  await prisma.attendanceRecord.createMany({
    data: [
      { studentId: id, subject: "Machine Learning", date: "2026-08-03", period: 1, status: "PRESENT" },
      { studentId: id, subject: "Machine Learning", date: "2026-08-04", period: 1, status: "PRESENT" },
      { studentId: id, subject: "Web Technologies", date: "2026-08-03", period: 2, status: "PRESENT" },
      { studentId: id, subject: "Compiler Design", date: "2026-08-05", period: 3, status: "ABSENT" },
      { studentId: id, subject: "Cloud Computing", date: "2026-08-06", period: 2, status: "OD" },
    ],
  });
  await prisma.feeRecord.create({
    data: {
      studentId: id, semester: "4-1", category: "Tuition Fee", amount: 135000,
      reimbursement: 135000, paid: 135000, status: "Paid", receiptNo: "VVIT-2026-4-1-001",
    },
  });
  await prisma.bookIssue.create({
    data: {
      studentId: id, title: "Pattern Recognition and Machine Learning",
      author: "Christopher Bishop", isbn: "978-0262035613",
      issuedAt: "2026-08-01", dueAt: "2026-08-29", fine: 0,
    },
  });
  await prisma.studyNote.create({
    data: {
      studentId: id, subject: "Machine Learning", semester: "4-1",
      title: "Unit 1 — Introduction to ML", faculty: "Dr. K. Sravani", bookmarked: true,
    },
  });
  await prisma.leaveRequest.create({
    data: { studentId: id, type: "Casual Leave", fromDate: "2026-08-10", toDate: "2026-08-11", reason: "Family function", status: "Pending" },
  });
  await prisma.studentDocument.createMany({
    data: [
      { studentId: id, name: "Aadhaar Card", category: "Identity", verified: true },
      { studentId: id, name: "SSC Marks Memo", category: "Academic", verified: true },
      { studentId: id, name: "Income Certificate", category: "Fee", verified: false },
    ],
  });
  await prisma.counsellingSession.create({
    data: { studentId: id, mentorName: "Dr. K. Sravani", date: "2026-08-08", remarks: "Progress reviewed", status: "Completed" },
  });
  await prisma.examResult.createMany({
    data: [
      { studentId: id, semester: "3-2", subject: "Data Science", credits: 4, grade: "A", sgpa: 8.7 },
      { studentId: id, semester: "3-2", subject: "Operating Systems", credits: 4, grade: "A+", sgpa: 9.1 },
    ],
  });
  await prisma.examNotification.upsert({
    where: { id: "seed-exam-notification" },
    update: {},
    create: { id: "seed-exam-notification", title: "Mid Examinations — 4-1", semester: "4-1", examDate: "2026-09-14", venue: "VVIT Main Block" },
  });
  await prisma.examRoutine.upsert({
    where: { id: "seed-exam-routine" },
    update: {},
    create: { id: "seed-exam-routine", subject: "Machine Learning", semester: "4-1", examDate: "2026-09-14", time: "10:00 AM", hall: "Room 204" },
  });
  await prisma.surveyResponse.createMany({
    data: [
      { studentId: id, survey: "Student Satisfaction Survey", response: "Satisfied", submitted: true },
      { studentId: id, survey: "Course End Survey", response: "", submitted: false },
    ],
  });
  await prisma.achievement.create({
    data: { studentId: id, title: "Smart India Hackathon Finalist", category: "Hackathon", date: "2026-03-15", description: "Built an AI attendance assistant" },
  });
  await prisma.internship.create({
    data: { studentId: id, company: "Tech Mahindra", role: "Software Intern", status: "Completed", stipend: 15000 },
  });
  await prisma.onlineTest.create({
    data: { studentId: id, title: "Aptitude Mock Test 1", subject: "Aptitude", score: 72, total: 100, status: "Completed" },
  });
  await prisma.notification.create({
    data: { studentId: id, title: "Welcome to VVIT ERP", message: "Your profile for 2026-27 is active.", read: false },
  });
  await prisma.chatMessage.create({
    data: { studentId: id, sender: "counsellor", body: "Hello, please upload your income certificate." },
  });

  console.log(`Seeded VVIT data for ${student.rollNumber} (${student.name})`);
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
