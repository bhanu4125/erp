import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";

const patchSchema = z.object({
  id: z.string().min(1).optional(),
  all: z.boolean().optional(),
}).refine((data) => data.all === true || (typeof data.id === "string" && data.id.length > 0), {
  message: "Provide an id or all: true",
});

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const notifications = await prisma.notification.findMany({
    where: { studentId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ notifications, unreadCount: notifications.filter((n) => !n.read).length });
}

export async function PATCH(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid notification update", details: parsed.error.flatten() }, { status: 400 });
  }
  if (parsed.data.all) {
    const result = await prisma.notification.updateMany({
      where: { studentId: user.id, read: false },
      data: { read: true },
    });
    return NextResponse.json({ ok: true, updated: result.count });
  }
  const result = await prisma.notification.updateMany({
    where: { id: parsed.data.id, studentId: user.id },
    data: { read: true },
  });
  if (result.count === 0) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
  return NextResponse.json({ ok: true, updated: result.count });
}
