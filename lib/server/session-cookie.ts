import type { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE_S, createSessionToken } from "./auth.ts";

export function setSessionCookie(res: NextResponse, version: string): NextResponse {
  res.cookies.set(SESSION_COOKIE, createSessionToken(Date.now(), version), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE_S,
  });
  return res;
}
