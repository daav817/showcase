import type { NextRequest } from "next/server";
import { countryOf, deviceOf, isBot, parseVisit } from "@/lib/visits.ts";
import { DbNotConfigured } from "@/lib/server/db.ts";
import { clientIp, isAdmin, sameOrigin } from "@/lib/server/http.ts";
import { RateLimiter } from "@/lib/server/rate-limit.ts";
import { recordVisit } from "@/lib/server/visits.ts";

export const dynamic = "force-dynamic";

const perVisitor = new RateLimiter(120, 60 * 60_000); // page views an hour from one address
const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

/** Counts a page view or a demo click. Always answers 204, so the page learns nothing either way. */
export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent");
  // The owner's own visits (signed in to the admin) and bots are not counted.
  if (!sameOrigin(req) || isAdmin(req) || isBot(ua)) return done();
  if (Number(req.headers.get("content-length") ?? 0) > 2_000) return done();
  const ip = clientIp(req);
  if (!perVisitor.take(ip)) return done();
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const visit = parseVisit(await req.json().catch(() => null), host);
  if (!visit) return done();
  try {
    await recordVisit(visit, { ip, ua: ua ?? "", country: countryOf(req.headers.get("cf-ipcountry")), device: deviceOf(ua) });
  } catch (e) {
    if (!(e instanceof DbNotConfigured)) console.error("Visit not recorded:", e instanceof Error ? e.message : e);
  }
  return done();
}
