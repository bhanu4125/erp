import { NextResponse } from "next/server";
import { canRenew, fineForBook, formatDate, renewalDueDate } from "@/lib/library";
import { prisma } from "@/lib/prisma";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { bookPatchSchema } from "@/lib/validation";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const books = await prisma.bookIssue.findMany({
    where: { studentId: user.id },
    orderBy: { dueAt: "asc" },
  });
  return NextResponse.json({ books: books.map((b) => ({ ...b, fine: fineForBook(b) })) });
}

export async function PATCH(request: Request) {
  const user = getSessionUser();
  if (!user) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = bookPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid book action", details: parsed.error.flatten() }, { status: 400 });
  }
  const { id, action } = parsed.data;
  const book = await prisma.bookIssue.findFirst({ where: { id, studentId: user.id } });
  if (!book) return NextResponse.json({ error: "Book not found" }, { status: 404 });
  if (book.returnedAt) return NextResponse.json({ error: "Book already returned" }, { status: 400 });

  if (action === "renew") {
    if (!canRenew(book)) {
      return NextResponse.json({ error: "Maximum renewals reached for this book" }, { status: 400 });
    }
    const saved = await prisma.bookIssue.update({
      where: { id },
      data: { dueAt: renewalDueDate(book), renewals: { increment: 1 } },
    });
    return NextResponse.json({ book: { ...saved, fine: fineForBook(saved) } });
  }

  const todayStr = formatDate(new Date());
  const fine = fineForBook({ ...book, returnedAt: null });
  const saved = await prisma.bookIssue.update({
    where: { id },
    data: { returnedAt: todayStr, fine },
  });
  return NextResponse.json({ book: saved });
}
