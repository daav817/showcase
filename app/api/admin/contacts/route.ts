import type { NextRequest } from "next/server";
import { isStatus } from "@/lib/contact.ts";
import { deleteArchivedMessage, listMessages, updateMessage } from "@/lib/server/db.ts";
import { adminGuard, json } from "@/lib/server/http.ts";

export const dynamic = "force-dynamic";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  const denied = await adminGuard(req);
  if (denied) return denied;
  return json({ contacts: await listMessages() });
}

export async function PATCH(req: NextRequest) {
  const denied = await adminGuard(req, { write: true });
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  const { id, archived, status } = body ?? {};
  if (typeof id !== "string" || !UUID_RE.test(id)) return json({ error: "Invalid id." }, 400);
  if (archived !== undefined && typeof archived !== "boolean") return json({ error: "Invalid request." }, 400);
  if (status !== undefined && !isStatus(status)) return json({ error: "Invalid status." }, 400);
  if (archived === undefined && status === undefined) return json({ error: "Nothing to change." }, 400);
  const contact = await updateMessage(id, { archived, status });
  return contact ? json({ contact }) : json({ error: "Not found." }, 404);
}

export async function DELETE(req: NextRequest) {
  const denied = await adminGuard(req, { write: true });
  if (denied) return denied;
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!UUID_RE.test(id)) return json({ error: "Invalid id." }, 400);
  return (await deleteArchivedMessage(id)) ? json({ ok: true }) : json({ error: "Only archived messages can be deleted." }, 409);
}
