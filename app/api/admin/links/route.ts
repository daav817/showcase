import type { NextRequest } from "next/server";
import { adminGuard, json } from "@/lib/server/http.ts";
import { removeRefLink, saveRefLink } from "@/lib/server/visits.ts";
import { cleanRef } from "@/lib/visits.ts";

export const dynamic = "force-dynamic";

async function label(req: NextRequest) {
  const body = await req.json().catch(() => null);
  return cleanRef(body?.label);
}

export async function POST(req: NextRequest) {
  const denied = await adminGuard(req, { write: true });
  if (denied) return denied;
  const l = await label(req);
  if (!l) return json({ error: "Use letters, digits, - and _ (up to 40)." }, 400);
  await saveRefLink(l);
  return json({ ok: true, label: l });
}

export async function DELETE(req: NextRequest) {
  const denied = await adminGuard(req, { write: true });
  if (denied) return denied;
  const l = await label(req);
  if (!l) return json({ error: "Unknown label." }, 400);
  await removeRefLink(l);
  return json({ ok: true });
}
