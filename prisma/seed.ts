import { PrismaClient } from "@prisma/client";
import { createHash } from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  return createHash("sha256").update(`${password}:vvit-salt`).digest("hex");
}

async function main() {
  const student = await prisma.student.upsert({
    where: { rollNumber: "23BQ1A05M7" },
    update: { collegeInfo: "", collegeBoard: "", collegeMarks: "", schoolInfo: "", schoolBoard: "", schoolMarks: "" },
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
      bankHolder: "TUMMA BHANU VENKATA PAVAN REDDY",
      bankName: "State Bank of India",
      bankBranch: "VVIT Campus Branch, Guntur",
      bankAccount: "37482910564",
      bankIfsc: "SBIN0123456",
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
      { studentId: id, subject: "Machine Learning", date: "2026-08-03", period: 1, status: "PRESENT", semester: "4-1" },
      { studentId: id, subject: "Machine Learning", date: "2026-08-04", period: 1, status: "PRESENT", semester: "4-1" },
      { studentId: id, subject: "Machine Learning", date: "2026-08-05", period: 1, status: "PRESENT", semester: "4-1" },
      { studentId: id, subject: "Machine Learning", date: "2026-08-06", period: 1, status: "ABSENT", semester: "4-1" },
      { studentId: id, subject: "Web Technologies", date: "2026-08-03", period: 2, status: "PRESENT", semester: "4-1" },
      { studentId: id, subject: "Web Technologies", date: "2026-08-04", period: 2, status: "PRESENT", semester: "4-1" },
      { studentId: id, subject: "Web Technologies", date: "2026-08-05", period: 2, status: "ABSENT", semester: "4-1" },
      { studentId: id, subject: "Compiler Design", date: "2026-08-05", period: 3, status: "ABSENT", semester: "4-1" },
      { studentId: id, subject: "Compiler Design", date: "2026-08-06", period: 3, status: "PRESENT", semester: "4-1" },
      { studentId: id, subject: "Cloud Computing", date: "2026-08-06", period: 4, status: "OD", semester: "4-1" },
      { studentId: id, subject: "Cloud Computing", date: "2026-08-07", period: 4, status: "PRESENT", semester: "4-1" },
    ],
  });
  await prisma.feeRecord.createMany({
    data: [
      { studentId: id, semester: "4-1", category: "Tuition Fee", amount: 85000, reimbursement: 85000, paid: 0, status: "Paid", receiptNo: "VVIT-2026-4-1-001" },
      { studentId: id, semester: "4-1", category: "JNTUK Exam Fee", amount: 3500, reimbursement: 3500, paid: 0, status: "Paid", receiptNo: "VVIT-2026-4-1-002" },
      { studentId: id, semester: "4-1", category: "Library Fee", amount: 1500, reimbursement: 1500, paid: 0, status: "Paid", receiptNo: "VVIT-2026-4-1-003" },
      { studentId: id, semester: "4-1", category: "Bus / Hostel Fee", amount: 20000, reimbursement: 0, paid: 0, status: "Pending", receiptNo: "" },
      { studentId: id, semester: "3-2", category: "Tuition Fee", amount: 85000, reimbursement: 85000, paid: 0, status: "Paid", receiptNo: "VVIT-2026-3-2-001" },
      { studentId: id, semester: "3-2", category: "JNTUK Exam Fee", amount: 3500, reimbursement: 3500, paid: 0, status: "Paid", receiptNo: "VVIT-2026-3-2-002" },
    ],
  });
  await prisma.bookIssue.createMany({
    data: [
      { studentId: id, title: "Pattern Recognition and Machine Learning", author: "Christopher Bishop", isbn: "978-0262035613", issuedAt: "2026-08-01", dueAt: "2026-08-29", fine: 0 },
      { studentId: id, title: "Introduction to Algorithms", author: "Thomas H. Cormen", isbn: "978-0262033848", issuedAt: "2026-07-10", dueAt: "2026-08-10", fine: 0 },
      { studentId: id, title: "Computer Networks", author: "Andrew S. Tanenbaum", isbn: "978-0132125538", issuedAt: "2026-06-01", dueAt: "2026-07-01", returnedAt: "2026-07-05", fine: 8 },
    ],
  });
  await prisma.studyNote.createMany({
    data: [
      { studentId: id, subject: "Machine Learning", semester: "4-1", title: "Unit 1 — Introduction to ML", faculty: "Dr. K. Sravani", bookmarked: true },
      { studentId: id, subject: "Web Technologies", semester: "4-1", title: "React Hooks Complete Guide", faculty: "Prof. R. Anitha", bookmarked: false },
      { studentId: id, subject: "Compiler Design", semester: "4-1", title: "Lexical Analysis Notes", faculty: "Dr. P. Venkatesh", bookmarked: false },
    ],
  });
  await prisma.leaveRequest.createMany({
    data: [
      { studentId: id, type: "Casual Leave", fromDate: "2026-08-10", toDate: "2026-08-11", reason: "Family function", status: "Pending" },
      { studentId: id, type: "Sick Leave", fromDate: "2026-07-20", toDate: "2026-07-21", reason: "Fever", attachmentName: "medical-certificate.pdf", status: "Approved" },
    ],
  });
  await prisma.studentDocument.createMany({
    data: [
      { studentId: id, name: "SSC Memo", category: "Academic", verified: true },
      { studentId: id, name: "Intermediate Memo", category: "Academic", verified: true },
      { studentId: id, name: "Aadhaar Card", category: "Identity", verified: true },
      { studentId: id, name: "College ID", category: "Identity", verified: false },
      { studentId: id, name: "Bonafide Certificate", category: "Academic", verified: false },
    ],
  });
  await prisma.counsellingSession.create({
    data: { studentId: id, mentorName: "Dr. K. Sravani", topic: "Semester progress", date: "2026-08-08", remarks: "Progress reviewed", status: "Completed" },
  });
  await prisma.examResult.createMany({
    data: [
      { studentId: id, semester: "1-1", subject: "Mathematics-I", credits: 4, grade: "A", sgpa: 8.2, internal: 26, external: 58, totalMarks: 84 },
      { studentId: id, semester: "1-2", subject: "Data Structures", credits: 4, grade: "A", sgpa: 8.4, internal: 27, external: 60, totalMarks: 87 },
      { studentId: id, semester: "2-1", subject: "DBMS", credits: 4, grade: "A+", sgpa: 8.6, internal: 28, external: 63, totalMarks: 91 },
      { studentId: id, semester: "2-2", subject: "Computer Networks", credits: 4, grade: "A", sgpa: 8.5, internal: 27, external: 59, totalMarks: 86 },
      { studentId: id, semester: "3-1", subject: "Machine Learning", credits: 4, grade: "A+", sgpa: 8.9, internal: 29, external: 66, totalMarks: 95 },
      { studentId: id, semester: "3-2", subject: "Data Science", credits: 4, grade: "A", sgpa: 8.7, internal: 28, external: 61, totalMarks: 89 },
      { studentId: id, semester: "3-2", subject: "Operating Systems", credits: 4, grade: "A+", sgpa: 9.1, internal: 29, external: 68, totalMarks: 97 },
    ],
  });
  await prisma.examNotification.deleteMany({});
  await prisma.examNotification.createMany({
    data: [
      { id: "seed-exam-notification", title: "Mid Examinations — 4-1", semester: "4-1", category: "Circular", examDate: "2026-09-14", venue: "VVIT Main Block", hallTicketAvailable: true },
      { id: "seed-exam-fee", title: "JNTUK Exam Fee Payment — 4-1", semester: "4-1", category: "Fee Deadline", examDate: "2026-09-20", venue: "Online (Student Portal)", feeDeadline: "2026-09-10" },
      { id: "seed-exam-semester", title: "Semester End Examinations Circular", semester: "4-1", category: "Circular", examDate: "2026-11-02", venue: "VVIT Main Block", feeDeadline: "2026-10-15" },
    ],
  });
  await prisma.examRoutine.deleteMany({});
  await prisma.examRoutine.createMany({
    data: [
      { id: "seed-exam-routine", subject: "Machine Learning", semester: "4-1", session: "Mid-1", examDate: "2026-09-14", time: "10:00 AM", hall: "Room 204", seatNo: "D-17" },
      { id: "seed-routine-web", subject: "Web Technologies", semester: "4-1", session: "Mid-1", examDate: "2026-09-16", time: "10:00 AM", hall: "Room 204", seatNo: "D-17" },
      { id: "seed-routine-compiler", subject: "Compiler Design", semester: "4-1", session: "Mid-2", examDate: "2026-10-26", time: "10:00 AM", hall: "Room 305", seatNo: "D-04" },
      { id: "seed-routine-sem-ml", subject: "Machine Learning", semester: "4-1", session: "Semester", examDate: "2026-11-02", time: "10:00 AM", hall: "Room 204", seatNo: "D-17" },
      { id: "seed-routine-sem-cloud", subject: "Cloud Computing", semester: "4-1", session: "Semester", examDate: "2026-11-04", time: "10:00 AM", hall: "Room 305", seatNo: "D-04" },
    ],
  });
  await prisma.surveyResponse.createMany({
    data: [
      { studentId: id, survey: "Student Satisfaction Survey", response: JSON.stringify({ answers: { "teach-clarity": 4, "teach-engagement": 5, "infra-classrooms": 4 }, comments: "Good labs this semester." }), submitted: true },
      { studentId: id, survey: "Course End Survey", response: "", submitted: false },
    ],
  });
  await prisma.achievement.create({
    data: { studentId: id, title: "Smart India Hackathon Finalist", category: "Hackathon", date: "2026-03-15", description: "Built an AI attendance assistant", issuer: "MoE, Govt. of India" },
  });
  await prisma.internship.createMany({
    data: [
      { studentId: id, company: "Tech Mahindra", role: "Software Intern", status: "Completed", stipend: 15000, mode: "Remote", duration: "Jun 2026 – Aug 2026", vivaStatus: "Completed", offerLetterName: "techm-offer.pdf" },
      { studentId: id, company: "Zoho Corporation", role: "Frontend Intern", status: "In Progress", stipend: 20000, mode: "Onsite", duration: "Dec 2026 – Feb 2027", vivaStatus: "Scheduled", offerLetterName: "zoho-offer.pdf" },
    ],
  });
  await prisma.onlineTest.createMany({
    data: [
      { studentId: id, title: "Aptitude Mock Test 1", subject: "Aptitude", score: 72, total: 100, status: "Completed", durationMinutes: 60, startsAt: "2026-08-01", endsAt: "2026-08-01" },
      {
        studentId: id, title: "Machine Learning - Unit 1 Quiz", subject: "Machine Learning", total: 5, status: "Not Started", durationMinutes: 30, startsAt: "2026-08-03", endsAt: "2026-12-31",
        questionsJson: JSON.stringify([
          { id: "q1", question: "Which algorithm is supervised?", options: ["K-Means", "Linear Regression", "PCA", "Apriori"], correctIndex: 1 },
          { id: "q2", question: "What does overfitting mean?", options: ["High bias", "Memorising training data", "Too few features", "Slow training"], correctIndex: 1 },
          { id: "q3", question: "Which metric suits imbalanced classification?", options: ["Accuracy", "MSE", "F1-score", "SSE"], correctIndex: 2 },
          { id: "q4", question: "K-Means needs which input upfront?", options: ["Number of clusters", "Labels", "Learning rate", "Epochs"], correctIndex: 0 },
          { id: "q5", question: "Gradient descent minimises what?", options: ["Weights", "Loss function", "Dataset size", "Features"], correctIndex: 1 },
        ]),
      },
      { studentId: id, title: "Web Technologies - React Hooks Quiz", subject: "Web Technologies", total: 5, status: "Not Started", durationMinutes: 20, startsAt: "2027-01-10", endsAt: "2027-01-20" },
    ],
  });
  await prisma.academicEvent.deleteMany({});
  await prisma.academicEvent.createMany({
    data: [
      { id: "seed-ev-commence", title: "Semester 4-1 Commences", date: "2026-08-03", category: "Academic", description: "Classes begin for Batch 2023-27" },
      { id: "seed-ev-independence", title: "Independence Day Holiday", date: "2026-08-15", category: "Holiday", description: "College holiday" },
      { id: "seed-ev-ml-assignment", title: "ML Assignment - Unit 1", date: "2026-09-05", category: "Assignment", description: "Submit regression report" },
      { id: "seed-ev-mid1", title: "Mid-1 Examinations Begin", date: "2026-09-14", category: "Exam", description: "Mid-1 schedule starts" },
      { id: "seed-ev-fest", title: "Tech Fest - InnovateX", date: "2026-09-21", category: "Fest", description: "Annual technical fest" },
      { id: "seed-ev-gandhi", title: "Gandhi Jayanti Holiday", date: "2026-10-02", category: "Holiday", description: "College holiday" },
    ],
  });
  await prisma.notification.createMany({
    data: [
      { studentId: id, title: "Welcome to VVIT ERP", message: "Your profile for 2026-27 is active.", read: false },
      { studentId: id, title: "Mid-1 Exam Hall Tickets Available", message: "Download your hall ticket for the Mid-1 examinations from Exam Notifications.", read: false },
      { studentId: id, title: "Fee Receipt Generated", message: "Your tuition fee receipt for semester 4-1 is ready in Fees.", read: true },
      { studentId: id, title: "Attendance Shortage Alert", message: "Your Web Technologies attendance is below 75%. Please attend upcoming classes.", read: false },
    ],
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
