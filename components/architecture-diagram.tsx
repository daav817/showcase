"use client";

import { useId, useRef } from "react";
import type { Diagram } from "@/content/diagrams";

// The colours in scripts/render-diagrams.mjs.
const legend = [
  { label: "People", className: "border-gold-dark bg-gold-light" },
  { label: "Entry and delivery", className: "border-signal-ink bg-[#ffd2c2]" },
  { label: "App code", className: "border-ink bg-cobalt" },
  { label: "Checks and triggers", className: "border-ink bg-signal" },
  { label: "AI and detection", className: "border-[#5b2a9d] bg-[#e3d3fb]" },
  { label: "Stored data", className: "border-green-ink bg-[#bfe8cd]" },
  { label: "Outside services", className: "border-dashed border-graphite bg-white" },
];

/** A link that opens the app's architecture diagram in a large dialog. */
export function ArchitectureDiagram({ slug, name, diagram, label = "View the architecture diagram" }: { slug: string; name: string; diagram: Diagram; label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const src = `/diagrams/${slug}.svg`;

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        className="mb-5 font-semibold text-cobalt underline underline-offset-4 hover:text-signal-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
      >
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto max-h-[94dvh] w-[min(96vw,64rem)] overflow-y-auto border-2 border-ink bg-card p-0 text-ink backdrop:bg-ink/50"
      >
        <div className="sticky top-0 z-10 border-b-2 border-ink bg-card">
          <div className="h-2 bg-cobalt" aria-hidden />
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <h3 id={titleId} className="display text-xl sm:text-2xl">{name} architecture</h3>
            <form method="dialog">
              <button className="bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-signal-ink">Close</button>
            </form>
          </div>
        </div>
        <div className="p-4 sm:p-6">
          <p className="leading-relaxed">{diagram.caption}</p>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold" aria-label="Color key">
            {legend.map((l) => (
              <li key={l.label} className="flex items-center gap-1.5">
                <span className={`inline-block size-4 border-2 ${l.className}`} aria-hidden />{l.label}
              </li>
            ))}
          </ul>
          {/* Kept at a readable size on phones: the picture scrolls sideways instead of shrinking. */}
          <div className="mt-5 overflow-x-auto" tabIndex={0} role="group" aria-label="Diagram, scrolls sideways on small screens">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} loading="lazy" alt={`Architecture diagram of ${name}. The steps below describe it.`} className="mx-auto w-full min-w-[38rem] max-w-[52rem]" />
          </div>
          <a href={src} target="_blank" rel="noopener" className="mt-3 inline-block text-sm font-semibold text-cobalt underline underline-offset-4">
            Open full size ↗
          </a>
          <h4 className="mt-6 font-bold">Description</h4>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
            {diagram.steps.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </div>
      </dialog>
    </>
  );
}
