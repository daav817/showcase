import type { NextRequest } from "next/server";
import { adminGuard, json } from "@/lib/server/http.ts";
import { DbNotConfigured } from "@/lib/server/db.ts";
import { visitStats } from "@/lib/server/visits.ts";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const denied = await adminGuard(req);
  if (denied) return denied;
  const days = Number(req.nextUrl.searchParams.get("days") ?? 30);
  try {
    return json({ stats: await visitStats([7, 30, 90, 365].includes(days) ? days : 30) });
  } catch (e) {
    if (e instanceof DbNotConfigured) return json({ error: "The database isn't configured." }, 503);
    throw e;
  }
}
