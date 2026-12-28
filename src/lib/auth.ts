import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import type { SessionUser } from "./types";

export const SESSION_COOKIE = "vvit_session";
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12;

function secret(): string {
  return process.env.AUTH_SECRET ?? "vvit-dev-secret-change-in-production";
}

export function hashPassword(password: string): string {
  return createHash("sha256").update(`${password}:vvit-salt`).digest("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  const candidate = Buffer.from(hashPassword(password));
  const expected = Buffer.from(hash);
  if (candidate.length !== expected.length) return false;
  return timingSafeEqual(candidate, expected);
}

interface TokenPayload {
  sub: string;
  roll: string;
  name: string;
  email: string;
  exp: number;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createToken(user: SessionUser): string {
  const payload: TokenPayload = {
    sub: user.id,
    roll: user.rollNumber,
    name: user.name,
    email: user.email,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function verifyToken(token: string | undefined | null): SessionUser | null {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = sign(encoded);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as TokenPayload;
    if (payload.exp < Date.now()) return null;
    return { id: payload.sub, rollNumber: payload.roll, name: payload.name, email: payload.email };
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAgeSeconds = 60 * 60 * 12) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: maxAgeSeconds,
  };
}
