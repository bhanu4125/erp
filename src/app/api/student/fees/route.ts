import { NextResponse } from "next/server";
import { generateTransactionId } from "@/lib/fees";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { feePaymentSchema } from "@/lib/validation";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const records = await prisma.feeRecord.findMany({
    where: { studentId: user.id },
    orderBy: [{ semester: "desc" }, { category: "asc" }],
  });
  return NextResponse.json({ records });
}

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = feePaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment data", details: parsed.error.flatten() }, { status: 400 });
  }
  const { semester, amount, mode, category } = parsed.data;

  const pending = await prisma.feeRecord.findMany({
    where: {
      studentId: user.id,
      semester,
      ...(category ? { category } : {}),
      status: { not: "Paid" },
    },
    orderBy: { category: "asc" },
  });
  if (pending.length === 0) {
    return NextResponse.json({ error: "No pending fee found for this semester" }, { status: 400 });
  }

  const transactionId = generateTransactionId();
  let remaining = amount;
  const updated: Array<{ id: string; category: string; paid: number; status: string; receiptNo: string }> = [];
  for (const record of pending) {
    if (remaining <= 0) break;
    const due = Math.max(0, record.amount - record.reimbursement - record.paid);
    const applied = Math.min(due, remaining);
    if (applied <= 0) continue;
    remaining -= applied;
    const paid = record.paid + applied;
    const status = paid + record.reimbursement >= record.amount ? "Paid" : "Partial";
    const receiptNo = record.receiptNo || `VVIT-${semester}-${transactionId.slice(-6)}`;
    const saved = await prisma.feeRecord.update({
      where: { id: record.id },
      data: { paid, status, receiptNo },
    });
    updated.push({ id: saved.id, category: saved.category, paid: saved.paid, status: saved.status, receiptNo: saved.receiptNo });
  }

  return NextResponse.json(
    { transactionId, mode, semester, amount, applied: amount - remaining, records: updated },
    { status: 201 }
  );
}
