import { NextResponse } from "next/server";
import { getSessionUser, unauthorized } from "@/lib/server-auth";
import { WEEKLY_ROUTINE } from "@/lib/routine";

export async function GET() {
  const user = getSessionUser();
  if (!user) return unauthorized();
  return NextResponse.json({
    routine: WEEKLY_ROUTINE,
    section: "CSE Section D",
    semester: "4-1",
    batch: "2023-27",
  });
}
