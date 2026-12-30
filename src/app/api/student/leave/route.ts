import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { leaveCreateSchema, leavePatchSchema } from "@/lib/validation";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const leaves = await prisma.leaveRequest.findMany({
    where: { studentId: user.id },
    orderBy: { fromDate: "desc" },
  });
  return NextResponse.json({ leaves });
}

export async function POST(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = leaveCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid leave data", details: parsed.error.flatten() }, { status: 400 });
  }
  if (parsed.data.toDate < parsed.data.fromDate) {
    return NextResponse.json({ error: "End date must be on or after start date" }, { status: 400 });
  }
  const leave = await prisma.leaveRequest.create({ data: { studentId: user.id, ...parsed.data } });
  return NextResponse.json({ leave }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Leave id is required" }, { status: 400 });
  const existing = await prisma.leaveRequest.findFirst({ where: { id, studentId: user.id } });
  if (!existing) return NextResponse.json({ error: "Leave request not found" }, { status: 404 });
  if (existing.status !== "Pending") {
    return NextResponse.json({ error: "Only pending leave requests can be withdrawn" }, { status: 409 });
  }
  await prisma.leaveRequest.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = leavePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid leave update", details: parsed.error.flatten() }, { status: 400 });
  }
  const existing = await prisma.leaveRequest.findFirst({ where: { id: parsed.data.id, studentId: user.id } });
  if (!existing) return NextResponse.json({ error: "Leave request not found" }, { status: 404 });
  const leave = await prisma.leaveRequest.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status } });
  return NextResponse.json({ leave });
}
