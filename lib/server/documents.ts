// Private PDFs for the admin area. They live only in the database, never in this public repository.
import { pool } from "./db.ts";

export type AdminDocument = { id: string; title: string; size: number; updatedAt: string };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isDocumentId = (id: string) => UUID.test(id);

/** A plain file name for the browser, so a title can't alter the response header. */
export const pdfFilename = (title: string) => `${title.replace(/[^A-Za-z0-9 _-]/g, "").trim().slice(0, 80) || "document"}.pdf`;

export async function listDocuments(): Promise<AdminDocument[]> {
  const { rows } = await (await pool()).query<{ id: string; title: string; size: number; updated_at: Date }>(
    "SELECT id, title, octet_length(pdf) AS size, updated_at FROM admin_documents ORDER BY updated_at DESC",
  );
  return rows.map((r) => ({ id: r.id, title: r.title, size: r.size, updatedAt: r.updated_at.toISOString() }));
}

export async function getDocument(id: string): Promise<{ title: string; pdf: Buffer } | null> {
  if (!isDocumentId(id)) return null;
  const { rows } = await (await pool()).query<{ title: string; pdf: Buffer }>("SELECT title, pdf FROM admin_documents WHERE id = $1", [id]);
  return rows[0] ?? null;
}
