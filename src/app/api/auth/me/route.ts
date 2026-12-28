import { NextResponse } from "next/server";
import { getSessionUser, unauthorized } from "@/lib/server-auth";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  return NextResponse.json({ user });
}
