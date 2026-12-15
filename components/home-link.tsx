"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Goes to the top of the home page: navigates there from other pages, scrolls up when already on it. */
export function HomeLink({ className, children }: { className?: string; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <Link
      href="/"
      scroll
      className={className}
      onClick={(e) => {
        if (pathname !== "/") return;
        e.preventDefault();
        // Drop a #apps hash so a reload stays at the top too.
        if (window.location.hash) history.replaceState(null, "", "/");
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    >
      {children}
    </Link>
  );
}
