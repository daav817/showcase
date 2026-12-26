"use client";

import { useEffect, useState } from "react";
import type { AdminDocument } from "@/lib/server/documents.ts";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function DocumentsPanel() {
  const [documents, setDocuments] = useState<AdminDocument[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/documents");
        if (res.status === 401) return window.location.assign("/admin/login");
        if (!res.ok) throw new Error();
        setDocuments((await res.json()).documents);
      } catch {
        setError("Couldn't load documents.");
      }
    })();
  }, []);

  if (error) return <p className="mt-6 text-sm text-signal-ink" role="alert">{error}</p>;
  if (!documents) return <p className="mt-6 text-sm text-graphite">Loading…</p>;
  return (
    <div className="mt-6">
      <p className="text-sm text-graphite">Only you can open these, while signed in. Each opens as a PDF in a new tab.</p>
      {documents.length === 0 && <p className="mt-4 text-sm">No documents yet.</p>}
      <ul className="mt-4 space-y-3">
        {documents.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-card p-4">
            <div>
              <p className="font-semibold">{d.title}</p>
              <p className="text-sm text-graphite">Updated {day(d.updatedAt)} · {Math.max(1, Math.round(d.size / 1024))} KB</p>
            </div>
            <a href={`/api/admin/documents/${d.id}`} target="_blank" rel="noopener" aria-label={`Open ${d.title} (PDF, new tab)`} className="bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-signal">
              Open PDF
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
