// Visit counting: cleaning what the page sends, and telling bots and devices apart.
// No cookies and no IP addresses are kept: a visitor is a hash of the address and browser
// with a salt that changes every day (lib/server/visits.ts), so one person counts once a day.

export type VisitKind = "view" | "demo";
export type Visit = { kind: VisitKind; path: string; target: string | null; referrer: string | null; ref: string | null };

const REF = /^[a-z0-9][a-z0-9_-]{0,39}$/;
const SLUG = /^[a-z0-9][a-z0-9-]{0,39}$/;

/** A link label from ?ref=: lower case letters, digits, - and _, up to 40. Anything else is dropped. */
export function cleanRef(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const v = raw.trim().toLowerCase();
  return REF.test(v) ? v : null;
}

/** The site the visitor came from, as a host without www. Links within this site are not a source. */
export function referrerHost(raw: unknown, ownHost: string | null): string | null {
  if (typeof raw !== "string" || !raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    if (ownHost && host === ownHost.toLowerCase().replace(/^www\./, "").replace(/:\d+$/, "")) return null;
    return host.slice(0, 100);
  } catch {
    return null;
  }
}

/** Validates what the page sent. Admin and API paths are never counted. */
export function parseVisit(body: unknown, ownHost: string | null): Visit | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const kind: VisitKind | null = b.kind === "demo" ? "demo" : b.kind === "view" || b.kind === undefined ? "view" : null;
  if (!kind || typeof b.path !== "string") return null;
  const path = b.path.split(/[?#]/)[0].slice(0, 200);
  if (!path.startsWith("/") || /^\/(admin|api)(\/|$)/.test(path)) return null;
  const target = kind === "demo" && typeof b.target === "string" && SLUG.test(b.target) ? b.target : null;
  if (kind === "demo" && !target) return null;
  return { kind, path, target, referrer: referrerHost(b.referrer, ownHost), ref: cleanRef(b.ref) };
}

const BOT = /bot|crawl|spider|slurp|scrape|preview|fetch|monitor|uptime|headless|lighthouse|pagespeed|facebookexternalhit|embedly|whatsapp|telegram|discord|curl|wget|python|java\/|go-http|axios|node-fetch|okhttp|phantom|selenium|playwright|puppeteer/i;

export function isBot(ua: string | null): boolean {
  return !ua || ua.length < 20 || BOT.test(ua);
}

export function deviceOf(ua: string | null): "phone" | "tablet" | "computer" {
  if (!ua) return "computer";
  if (/ipad|tablet|kindle|silk|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android/i.test(ua)) return "phone";
  return "computer";
}

/** Cloudflare's two-letter country code, or null for unknown (XX) and Tor (T1). */
export function countryOf(raw: string | null): string | null {
  const v = (raw ?? "").toUpperCase();
  return /^[A-Z]{2}$/.test(v) && v !== "XX" && v !== "T1" ? v : null;
}
