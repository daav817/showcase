"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const REF_KEY = "showcase_ref";
// Per page load: the outside site is sent with the first view only (later views are clicks within
// this site), and a view repeated within a second (React's development double run) is skipped.
let firstView = true;
let last = { path: "", at: 0 };

function send(body: Record<string, unknown>) {
  fetch("/api/visit", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
}

/** Counts each page view, and clicks on demo links (data-demo). Admin pages are never counted. */
export function VisitBeacon() {
  const path = usePathname();

  useEffect(() => {
    if (!path || path.startsWith("/admin")) return;
    let ref: string | null = null;
    try {
      const fromUrl = new URLSearchParams(window.location.search).get("ref");
      if (fromUrl) sessionStorage.setItem(REF_KEY, fromUrl);
      ref = sessionStorage.getItem(REF_KEY);
    } catch {
      // Storage can be blocked; the view still counts.
    }
    if (last.path === path && Date.now() - last.at < 1000) return;
    last = { path, at: Date.now() };
    send({ kind: "view", path, referrer: firstView ? document.referrer || null : null, ref });
    firstView = false;
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[data-demo]");
      if (!a) return;
      let ref: string | null = null;
      try {
        ref = sessionStorage.getItem(REF_KEY);
      } catch {}
      send({ kind: "demo", path: window.location.pathname, target: a.getAttribute("data-demo"), ref });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
