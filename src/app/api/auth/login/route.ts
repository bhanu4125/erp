import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createToken, sessionCookieOptions, SESSION_COOKIE, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEMO_STUDENT } from "@/lib/types";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid login data", details: parsed.error.flatten() }, { status: 400 });
  }
  const { rollNumber, password } = parsed.data;

  let student = null;
  try {
    student = await prisma.student.findUnique({ where: { rollNumber } });
  } catch {
    student = null;
  }

  const demo =
    rollNumber === DEMO_STUDENT.rollNumber && password === DEMO_STUDENT.password;

  if (student) {
    if (!verifyPassword(password, student.passwordHash)) {
      return NextResponse.json({ error: "Invalid roll number or password" }, { status: 401 });
    }
  } else if (!demo) {
    return NextResponse.json({ error: "Invalid roll number or password" }, { status: 401 });
  }

  const user = {
    id: student?.id ?? "demo-student",
    rollNumber: student?.rollNumber ?? DEMO_STUDENT.rollNumber,
    name: student?.name ?? DEMO_STUDENT.name,
    email: student?.email ?? DEMO_STUDENT.email,
  };
  const token = createToken(user);
  cookies().set(SESSION_COOKIE, token, sessionCookieOptions());
  return NextResponse.json({ user });
}
