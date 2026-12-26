import type { NextRequest } from "next/server";
import { getDocument, pdfFilename } from "@/lib/server/documents.ts";
import { adminGuard, json } from "@/lib/server/http.ts";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await adminGuard(req);
  if (denied) return denied;
  const doc = await getDocument((await params).id);
  if (!doc) return json({ error: "Document not found." }, 404);
  return new Response(new Uint8Array(doc.pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${pdfFilename(doc.title)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
