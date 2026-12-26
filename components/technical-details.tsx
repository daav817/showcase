"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The engineering layer of a project page, closed at first. Links to #technical open it. */
export function TechnicalDetails({ name, children }: { name: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash !== "#technical" || !ref.current) return;
      ref.current.open = true;
      ref.current.scrollIntoView();
    };
    openFromHash();
    // A second click on the same link changes no hash, so clicks are watched as well.
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a[href="#technical"]')) requestAnimationFrame(openFromHash);
    };
    window.addEventListener("hashchange", openFromHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <details ref={ref} id="technical" className="group mt-14 scroll-mt-24 border-2 border-ink bg-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 hover:bg-gold-light/40 sm:px-8 [&::-webkit-details-marker]:hidden">
        <h2>
          <span className="display block text-2xl">Technical detail</span>
          <span className="mt-1 block text-sm font-normal text-graphite">{name}: architecture, stack, operations, tests and security</span>
        </h2>
        <span className="shrink-0 font-semibold text-cobalt">
          <span className="group-open:hidden">Show ↓</span><span className="hidden group-open:inline">Hide ↑</span>
        </span>
      </summary>
      <div className="border-t-2 border-ink p-5 sm:p-8">{children}</div>
    </details>
  );
}
