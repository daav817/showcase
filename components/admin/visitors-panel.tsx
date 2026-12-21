"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { VisitStats } from "@/lib/server/visits.ts";
import { cleanRef } from "@/lib/visits.ts";

const RANGES = [7, 30, 90, 365] as const;
const SITE = "https://showcase.energiapower.llc";

const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const dayLabel = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

function countryName(code: string | null) {
  if (!code) return "–";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

const pageName = (p: string) => (p === "/" ? "Home" : p);
const sameMinute = (a: string, b: string) => Math.floor(Date.parse(a) / 60_000) === Math.floor(Date.parse(b) / 60_000);

function source(r: { referrer: string | null; ref: string | null }) {
  return r.ref ? `Link: ${r.ref}` : r.referrer ?? "Direct";
}

function TopList({ title, rows, label = (k: string) => k, empty = "Nothing yet" }: { title: string; rows: { key: string; visitors: number }[]; label?: (k: string) => string; empty?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.visitors));
  return (
    <div className="border-2 border-ink bg-card p-4">
      <h3 className="text-xs font-bold uppercase tracking-wide">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-graphite">{empty}</p>
      ) : (
        <ul className="mt-3 space-y-1.5 text-sm">
          {rows.map((r) => (
            <li key={r.key} className="relative flex justify-between gap-3 px-2 py-1">
              <span className="absolute inset-y-0 left-0 bg-cobalt/10" style={{ width: `${(r.visitors / max) * 100}%` }} aria-hidden />
              <span className="relative truncate">{label(r.key)}</span>
              <span className="relative tabular-nums font-semibold">{r.visitors}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function VisitorsPanel() {
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);
  const [stats, setStats] = useState<VisitStats | null>(null);
  const [error, setError] = useState("");
  const [label, setLabel] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/visits?days=${days}`);
      if (res.status === 401) return window.location.assign("/admin/login");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status}).`);
      setStats(data.stats);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load visits.");
    }
  }, [days]);
  useEffect(() => {
    load();
  }, [load]);

  const cleaned = cleanRef(label.replace(/\s+/g, "-"));
  const link = cleaned ? `${SITE}/?ref=${cleaned}` : "";
  const maxDay = useMemo(() => Math.max(1, ...(stats?.daily ?? []).map((d) => d.visitors)), [stats]);

  async function copy(url: string) {
    await navigator.clipboard.writeText(url).catch(() => null);
    setCopied(url);
    setTimeout(() => setCopied(null), 1500);
  }

  async function links(method: "POST" | "DELETE", l: string) {
    try {
      const res = await fetch("/api/admin/links", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ label: l }) });
      if (res.status === 401) return window.location.assign("/admin/login");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status}).`);
      if (method === "POST") setLabel("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save the link.");
    }
  }

  return (
    <div className="mt-6 space-y-8">
      {error && <p className="border-l-4 border-signal bg-card px-3 py-2 text-sm text-signal-ink" role="alert">{error}</p>}

      <dl className="grid grid-cols-2 border-y-[3px] border-ink sm:grid-cols-4">
        {(stats?.totals ?? [{ label: "Today" }, { label: "Last 7 days" }, { label: "Last 30 days" }, { label: "All time" }]).map((t, i) => (
          <div key={t.label} className={`py-4 ${i % 2 ? "border-l border-ink pl-4" : ""} ${i > 1 ? "border-t border-ink sm:border-t-0" : ""} ${i === 2 ? "sm:border-l sm:pl-4" : ""}`}>
            <dt className="text-xs font-semibold uppercase tracking-wide">{t.label}</dt>
            <dd className="display text-3xl tabular-nums text-cobalt sm:text-4xl">{"visitors" in t ? t.visitors : "–"}</dd>
            <dd className="text-xs text-graphite">{"views" in t ? `${t.views} page views` : ""}</dd>
          </div>
        ))}
      </dl>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="display text-2xl">Visitors per day</h2>
          <div className="flex border-2 border-ink" role="group" aria-label="Range">
            {RANGES.map((r) => (
              <button key={r} type="button" aria-pressed={days === r} onClick={() => setDays(r)} className={`px-3 py-1.5 text-sm font-semibold ${days === r ? "bg-ink text-paper" : "bg-card"}`}>
                {r === 365 ? "12 months" : `${r} days`}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex h-40 items-end gap-px border-b-2 border-ink" role="img" aria-label="Visitors per day">
          {(stats?.daily ?? []).map((d) => (
            <div key={d.day} className="group relative flex h-full flex-1 items-end" title={`${dayLabel(d.day)}: ${d.visitors} visitors, ${d.views} page views`}>
              <div className="w-full bg-cobalt group-hover:bg-signal" style={{ height: `${(d.visitors / maxDay) * 100}%`, minHeight: d.visitors ? 2 : 0 }} />
            </div>
          ))}
        </div>
        {stats && stats.daily.length > 0 && (
          <div className="mt-1 flex justify-between text-xs text-graphite">
            <span>{dayLabel(stats.daily[0].day)}</span>
            <span>{dayLabel(stats.daily[stats.daily.length - 1].day)}</span>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <TopList title="Pages" rows={stats?.pages ?? []} label={pageName} />
        <TopList title="Came from" rows={stats?.referrers ?? []} empty="No outside sites yet" />
        <TopList title="Demo clicks (Try it)" rows={stats?.demos ?? []} empty="No demo clicks yet" />
        <TopList title="Countries" rows={stats?.countries ?? []} label={countryName} />
        <TopList title="Devices" rows={stats?.devices ?? []} label={(k) => k[0].toUpperCase() + k.slice(1)} />
      </div>

      <div className="border-2 border-ink bg-card p-5">
        <h2 className="display text-2xl">Labeled links</h2>
        <p className="mt-1 text-sm text-graphite">Make a link for each application, message or post. Save it to list it here before anyone has used it; visits through any labeled link are counted either way.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label, e.g. acme-application" aria-label="Link label" maxLength={40} className="min-w-0 flex-1 basis-56 border-2 border-ink bg-paper px-3 py-2 outline-none focus:border-cobalt" />
          <code className="min-w-0 flex-1 basis-72 truncate border-2 border-dashed border-ink/40 px-3 py-2 text-sm">{link || "Type a label (letters, digits, - and _)"}</code>
          <button type="button" onClick={() => cleaned && links("POST", cleaned)} disabled={!link} className="bg-ink px-4 py-2 text-sm font-semibold text-paper disabled:opacity-40">
            Save link
          </button>
          <button type="button" onClick={() => copy(link)} disabled={!link} className="border-2 border-ink px-4 py-1.5 text-sm font-semibold disabled:opacity-40">
            {copied === link && link ? "Copied" : "Copy"}
          </button>
        </div>
        <table className="mt-4 w-full text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink">
              <th className="py-2 pr-4">Label</th>
              <th className="py-2 pr-4 text-right">Visits</th>
              <th className="py-2 pr-4 text-right">Page views</th>
              <th className="py-2 pr-4">Last visit</th>
              <th className="py-2"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {(stats?.refs ?? []).length === 0 ? (
              <tr><td colSpan={5} className="py-3 text-graphite">No labeled links yet.</td></tr>
            ) : (
              stats!.refs.map((r) => (
                <tr key={r.key} className="border-b border-ink/20">
                  <td className="py-2 pr-4">
                    <span className="font-semibold">{r.key}</span>
                    <span className="block truncate text-xs text-graphite">{SITE}/?ref={r.key}</span>
                  </td>
                  <td className="py-2 pr-4 text-right tabular-nums">{r.visitors}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{r.views}</td>
                  <td className="py-2 pr-4">{r.last ? when(r.last) : <span className="text-graphite">Not opened yet</span>}</td>
                  <td className="whitespace-nowrap py-2 text-right">
                    <button type="button" onClick={() => copy(`${SITE}/?ref=${r.key}`)} className="px-2 py-1 text-xs font-semibold underline underline-offset-2">
                      {copied === `${SITE}/?ref=${r.key}` ? "Copied" : "Copy"}
                    </button>
                    {r.saved ? (
                      <button type="button" onClick={() => links("DELETE", r.key)} className="px-2 py-1 text-xs font-semibold text-signal-ink underline underline-offset-2" title="Remove from this list. Visits already made are kept.">
                        Remove
                      </button>
                    ) : (
                      <button type="button" onClick={() => links("POST", r.key)} className="px-2 py-1 text-xs font-semibold underline underline-offset-2">
                        Save
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="display text-2xl">Recent visits</h2>
        <p className="mt-1 text-sm text-graphite">One row per visitor per day. Times are in your browser&apos;s time zone.</p>
        <div className="mt-3 overflow-x-auto border-2 border-ink bg-card">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink">
                <th className="px-3 py-2">When</th>
                <th className="px-3 py-2">Pages viewed</th>
                <th className="px-3 py-2">Came from</th>
                <th className="px-3 py-2">Country</th>
                <th className="px-3 py-2">Device</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.recent ?? []).length === 0 ? (
                <tr><td colSpan={5} className="px-3 py-3 text-graphite">{stats ? "No visits in this range yet." : "Loading…"}</td></tr>
              ) : (
                stats!.recent.map((r, i) => (
                  <tr key={i} className="border-b border-ink/20 align-top">
                    <td className="whitespace-nowrap px-3 py-2">{when(r.first)}{!sameMinute(r.first, r.last) && <span className="text-graphite"> – {new Date(r.last).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>}</td>
                    <td className="px-3 py-2">
                      {r.pages.map(pageName).join(", ") || "–"}
                      {r.demos.length > 0 && <span className="ml-1 bg-gold-light px-1 text-xs font-semibold text-gold-dark">Tried {r.demos.join(", ")}</span>}
                    </td>
                    <td className="px-3 py-2">{source(r)}</td>
                    <td className="px-3 py-2">{countryName(r.country)}</td>
                    <td className="px-3 py-2 capitalize">{r.device ?? "–"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
