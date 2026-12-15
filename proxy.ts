// Keeps /admin and its API behind the admin session. Each admin route also checks the session
// itself (lib/server/http.ts adminGuard), so this is the first gate, not the only one.
import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "./lib/server/http.ts";

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login" || pathname === "/api/admin/login") return NextResponse.next();
  if (isAdmin(req)) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.redirect(new URL("/admin/login", req.url));
}
