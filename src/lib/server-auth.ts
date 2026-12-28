import { cookies } from "next/headers";
import { SESSION_COOKIE, verifyToken } from "./auth";
import type { SessionUser } from "./types";

export function getSessionUser(): SessionUser | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return verifyToken(token);
}

export function unauthorized(): Response {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}
