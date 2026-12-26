import type { NextRequest } from "next/server";
import { listDocuments } from "@/lib/server/documents.ts";
import { adminGuard, json } from "@/lib/server/http.ts";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const denied = await adminGuard(req);
  if (denied) return denied;
  return json({ documents: await listDocuments() });
}
