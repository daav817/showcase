"use client";

import { useId, useRef, useState } from "react";
import type { Tech } from "@/content/platform";

/** Tool chips for a platform pillar. Each opens a small dialog explaining the tool's part in that pillar. */
export function TechChips({ pillar, items, barClass }: { pillar: string; items: Tech[]; barClass: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Tech | null>(null);
  const titleId = useId();

  function show(t: Tech) {
    setOpen(t);
    dialog.current?.showModal();
  }

  return (
    <>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((t) => (
          <li key={t.name}>
            <button
              type="button"
              onClick={() => show(t)}
              aria-haspopup="dialog"
              className="border border-ink/25 bg-card px-2 py-0.5 text-xs transition hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
            >
              {t.name}
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto w-[min(92vw,28rem)] border-2 border-ink bg-card p-0 text-ink backdrop:bg-ink/50"
      >
        {open && (
          <div>
            <div className={`h-2 ${barClass}`} aria-hidden />
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-graphite">{pillar}</p>
              <h3 id={titleId} className="display mt-1 text-2xl">{open.name}</h3>
              <p className="mt-3 text-sm leading-relaxed">{open.role}</p>
              <form method="dialog" className="mt-5">
                <button className="bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-signal">Close</button>
              </form>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
