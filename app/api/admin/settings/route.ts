import type { NextRequest } from "next/server";
import { LIMITS } from "@/lib/contact.ts";
import { getSettings, saveSettings } from "@/lib/server/db.ts";
import { adminGuard, json } from "@/lib/server/http.ts";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const denied = await adminGuard(req);
  if (denied) return denied;
  return json({ settings: await getSettings(), emailEnabled: Boolean(process.env.RESEND_API_KEY) });
}

export async function PUT(req: NextRequest) {
  const denied = await adminGuard(req, { write: true });
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  const raw = typeof body?.notificationEmail === "string" ? body.notificationEmail.trim() : "";
  if (raw && (raw.length > LIMITS.email || !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(raw))) return json({ error: "Enter a valid email address." }, 400);
  await saveSettings(raw || null);
  return json({ settings: await getSettings() });
}
