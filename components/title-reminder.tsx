"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/** A slim bar under the site header that names the project once the page's own title has scrolled out of view. */
export function TitleReminder({ name, titleId, barClass, textClass }: { name: string; titleId: string; barClass: string; textClass: string }) {
  const [header, setHeader] = useState<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const bar = document.getElementById("site-header");
    const title = document.getElementById(titleId);
    if (!bar || !title) return;
    const update = () => {
      setHeader(bar);
      setShown(title.getBoundingClientRect().bottom <= bar.getBoundingClientRect().bottom);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [titleId]);

  if (!header) return null;
  return createPortal(
    <div className={`absolute inset-x-0 top-full mt-[3px] border-b-2 border-ink bg-card transition-opacity duration-200 motion-reduce:transition-none ${shown ? "opacity-100" : "invisible opacity-0"}`}>
      <div className={`h-1 ${barClass}`} aria-hidden />
      <a href="#top" title="Back to top" className="group mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-1.5">
        <span className={`display truncate text-base ${textClass}`}>{name}</span>
        <span className="flex shrink-0 items-center gap-1.5 text-xs font-semibold group-hover:text-signal-ink">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden><path d="M8 14V3M3 8l5-5 5 5" /></svg>
          Top
        </span>
      </a>
    </div>,
    header,
  );
}
