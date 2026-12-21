// Stores and summarizes visits (see lib/visits.ts). Rows older than 12 months are folded into
// daily totals and deleted; each day's salt is deleted after two days, so visitor hashes can't
// be matched back to an address later.
import { createHash, randomBytes } from "node:crypto";
import { pool } from "./db.ts";
import type { Visit } from "../visits.ts";

/** Days are counted in the owner's time zone. */
export const TZ = "America/New_York";
const KEEP_DAYS = 365;

let lastPrune = 0;

async function saltFor(day: string): Promise<Buffer> {
  const db = await pool();
  await db.query("INSERT INTO visit_salts (day, salt) VALUES ($1, $2) ON CONFLICT (day) DO NOTHING", [day, randomBytes(32)]);
  const { rows } = await db.query<{ salt: Buffer }>("SELECT salt FROM visit_salts WHERE day = $1", [day]);
  return rows[0].salt;
}

export function today(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function visitorHash(salt: Buffer, ip: string, ua: string): string {
  return createHash("sha256").update(salt).update("\0").update(ip).update("\0").update(ua).digest("hex").slice(0, 20);
}

export async function recordVisit(v: Visit, meta: { ip: string; ua: string; country: string | null; device: string }) {
  const day = today();
  const visitor = visitorHash(await saltFor(day), meta.ip, meta.ua);
  const db = await pool();
  await db.query(
    `INSERT INTO page_views (day, visitor, kind, path, target, referrer, ref, country, device) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [day, visitor, v.kind, v.path, v.target, v.referrer, v.ref, meta.country, meta.device],
  );
  if (Date.now() - lastPrune > 60 * 60_000) {
    lastPrune = Date.now();
    await prune().catch((e) => console.error("Visit pruning failed:", e instanceof Error ? e.message : e));
  }
}

/** Folds rows older than a year into daily totals, deletes them, and deletes old salts. */
export async function prune() {
  const db = await pool();
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const cutoff = `(($1::date) - ${KEEP_DAYS})`;
    await client.query(
      `INSERT INTO visit_daily (day, views, visitors, demo_clicks)
       SELECT day, count(*) FILTER (WHERE kind = 'view'), count(DISTINCT visitor), count(*) FILTER (WHERE kind = 'demo')
       FROM page_views WHERE day < ${cutoff} GROUP BY day
       ON CONFLICT (day) DO NOTHING`,
      [today()],
    );
    await client.query(`DELETE FROM page_views WHERE day < ${cutoff}`, [today()]);
    await client.query("DELETE FROM visit_salts WHERE day < ($1::date) - 1", [today()]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => null);
    throw e;
  } finally {
    client.release();
  }
}

type Count = { key: string; views: number; visitors: number };
export type VisitStats = {
  timeZone: string;
  totals: { label: string; visitors: number; views: number }[];
  daily: { day: string; visitors: number; views: number }[];
  pages: Count[];
  referrers: Count[];
  /** Saved labels and any label seen in a visit, newest activity first. `last` is null before the first visit. */
  refs: (Count & { last: string | null; saved: boolean })[];
  countries: Count[];
  devices: Count[];
  demos: Count[];
  recent: { day: string; first: string; last: string; pages: string[]; demos: string[]; referrer: string | null; ref: string | null; country: string | null; device: string | null }[];
};

const n = (v: unknown) => Number(v ?? 0);

export async function visitStats(days: number): Promise<VisitStats> {
  const db = await pool();
  const d0 = today();
  const since = `(($1::date) - ${Math.max(1, Math.min(KEEP_DAYS, Math.floor(days))) - 1})`;
  // Visitors are counted per day (the salt changes daily), so a range's figure is the sum of days.
  const span = async (from: string) => {
    const { rows } = await db.query<{ visitors: string; views: string }>(
      `SELECT coalesce(sum(v), 0) AS visitors, coalesce(sum(p), 0) AS views FROM (
         SELECT count(DISTINCT visitor) AS v, count(*) FILTER (WHERE kind = 'view') AS p FROM page_views WHERE day >= ${from} GROUP BY day
       ) t`,
      [d0],
    );
    return rows[0];
  };
  const [t0, t7, t30] = await Promise.all([span("($1::date)"), span("(($1::date) - 6)"), span("(($1::date) - 29)")]);
  const all = await db.query<{ visitors: string; views: string }>(
    `SELECT (SELECT coalesce(sum(visitors), 0) FROM visit_daily) + (SELECT coalesce(sum(v), 0) FROM (SELECT count(DISTINCT visitor) v FROM page_views GROUP BY day) a) AS visitors,
            (SELECT coalesce(sum(views), 0) FROM visit_daily) + (SELECT count(*) FROM page_views WHERE kind = 'view') AS views`,
  );
  const daily = await db.query<{ day: string; visitors: string; views: string }>(
    `SELECT to_char(g.day, 'YYYY-MM-DD') AS day, coalesce(count(DISTINCT p.visitor), 0) AS visitors, count(p.*) FILTER (WHERE p.kind = 'view') AS views
     FROM generate_series(${since}, ($1::date), interval '1 day') AS g(day)
     LEFT JOIN page_views p ON p.day = g.day::date
     GROUP BY g.day ORDER BY g.day`,
    [d0],
  );
  const top = async (col: string, where = "kind = 'view'", limit = 15): Promise<Count[]> => {
    const { rows } = await db.query<{ key: string; views: string; visitors: string }>(
      `SELECT ${col} AS key, count(*) AS views, count(DISTINCT (day, visitor)) AS visitors FROM page_views
       WHERE day >= ${since} AND ${col} IS NOT NULL AND ${where} GROUP BY 1 ORDER BY 3 DESC, 2 DESC LIMIT ${limit}`,
      [d0],
    );
    return rows.map((r) => ({ key: r.key, views: n(r.views), visitors: n(r.visitors) }));
  };
  const refs = await db.query<{ key: string; views: string; visitors: string; last: Date | null; saved: boolean }>(
    `WITH seen AS (
       SELECT ref, count(*) FILTER (WHERE kind = 'view') AS views, count(DISTINCT (day, visitor)) AS visitors, max(at) AS last
       FROM page_views WHERE ref IS NOT NULL GROUP BY ref
     )
     SELECT coalesce(l.label, s.ref) AS key, coalesce(s.views, 0) AS views, coalesce(s.visitors, 0) AS visitors, s.last,
            l.label IS NOT NULL AS saved
     FROM ref_links l FULL JOIN seen s ON s.ref = l.label
     ORDER BY s.last DESC NULLS LAST, l.created_at DESC LIMIT 200`,
  );
  const recent = await db.query<{ day: string; first: Date; last: Date; pages: string[]; demos: string[] | null; referrer: string | null; ref: string | null; country: string | null; device: string | null }>(
    `SELECT to_char(day, 'YYYY-MM-DD') AS day, min(at) AS first, max(at) AS last,
            (array_agg(path ORDER BY at) FILTER (WHERE kind = 'view'))[1:30] AS pages,
            array_agg(DISTINCT target) FILTER (WHERE kind = 'demo') AS demos,
            max(referrer) AS referrer, max(ref) AS ref, max(country) AS country, max(device) AS device
     FROM page_views WHERE day >= ${since} GROUP BY day, visitor ORDER BY max(at) DESC LIMIT 300`,
    [d0],
  );
  return {
    timeZone: TZ,
    totals: [
      { label: "Today", visitors: n(t0.visitors), views: n(t0.views) },
      { label: "Last 7 days", visitors: n(t7.visitors), views: n(t7.views) },
      { label: "Last 30 days", visitors: n(t30.visitors), views: n(t30.views) },
      { label: "All time", visitors: n(all.rows[0].visitors), views: n(all.rows[0].views) },
    ],
    daily: daily.rows.map((r) => ({ day: r.day, visitors: n(r.visitors), views: n(r.views) })),
    pages: await top("path"),
    referrers: await top("referrer"),
    refs: refs.rows.map((r) => ({ key: r.key, views: n(r.views), visitors: n(r.visitors), last: r.last ? r.last.toISOString() : null, saved: r.saved })),
    countries: await top("country"),
    devices: await top("device"),
    demos: await top("target", "kind = 'demo'"),
    recent: recent.rows.map((r) => ({ day: r.day, first: r.first.toISOString(), last: r.last.toISOString(), pages: r.pages ?? [], demos: r.demos ?? [], referrer: r.referrer, ref: r.ref, country: r.country, device: r.device })),
  };
}

/** Saves a link label so it is listed before anyone has used it. */
export async function saveRefLink(label: string) {
  await (await pool()).query("INSERT INTO ref_links (label) VALUES ($1) ON CONFLICT DO NOTHING", [label]);
}

/** Removes a saved label from the list. Visits already made through it are kept. */
export async function removeRefLink(label: string) {
  await (await pool()).query("DELETE FROM ref_links WHERE label = $1", [label]);
}
