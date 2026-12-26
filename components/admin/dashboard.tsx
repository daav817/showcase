"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { STATUSES, TOPICS, type ContactStatus, type ContactTopic } from "@/lib/contact.ts";
import { DocumentsPanel } from "./documents-panel";
import { VisitorsPanel } from "./visitors-panel";

type Message = {
  id: string;
  name: string;
  company: string | null;
  phone: string | null;
  email: string;
  message: string;
  topic: ContactTopic | null;
  status: ContactStatus;
  archived: boolean;
  createdAt: string;
};
type SortKey = "name" | "company" | "email" | "phone" | "status" | "createdAt";
type Tab = "messages" | "visitors" | "documents" | "settings";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "company", label: "Company" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "status", label: "Status" },
  { key: "createdAt", label: "Received" },
];
const STATUS_STYLE: Record<ContactStatus, string> = {
  new: "bg-signal text-white",
  read: "border border-ink text-ink",
  replied: "bg-green-ink text-white",
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  if (res.status === 401) {
    window.location.assign("/admin/login");
    throw new Error("Signed out.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status}).`);
  return data as T;
}

function csvCell(v: string) {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

function downloadCsv(rows: Message[]) {
  const head = ["Name", "Company", "Email", "Phone", "Status", "Archived", "Received", "About", "Message"];
  const body = rows.map((m) => [m.name, m.company ?? "", m.email, m.phone ?? "", m.status, m.archived ? "yes" : "no", m.createdAt, m.topic ? TOPICS[m.topic] : "", m.message]);
  // Guard against spreadsheet formulas in visitor-supplied text.
  const safe = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);
  const csv = [head, ...body].map((r) => r.map((c) => csvCell(safe(c))).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `showcase-messages-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("messages");
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<"active" | "archived">("active");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "createdAt", dir: -1 });
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setMessages((await api<{ contacts: Message[] }>("/api/admin/contacts")).contacts);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load messages.");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const all = messages ?? [];
    return {
      fresh: all.filter((m) => !m.archived && m.status === "new").length,
      active: all.filter((m) => !m.archived).length,
      archived: all.filter((m) => m.archived).length,
    };
  }, [messages]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (messages ?? [])
      .filter((m) => m.archived === (view === "archived"))
      .filter((m) => !q || [m.name, m.company, m.email, m.phone, m.message, m.status].some((v) => v?.toLowerCase().includes(q)))
      .sort((a, b) => {
        const av = a[sort.key] ?? "";
        const bv = b[sort.key] ?? "";
        return av < bv ? -sort.dir : av > bv ? sort.dir : 0;
      });
  }, [messages, view, search, sort]);

  async function change(m: Message, patch: { archived?: boolean; status?: ContactStatus }) {
    try {
      const { contact } = await api<{ contact: Message }>("/api/admin/contacts", { method: "PATCH", body: JSON.stringify({ id: m.id, ...patch }) });
      setMessages((prev) => prev?.map((x) => (x.id === m.id ? contact : x)) ?? null);
      if (patch.archived !== undefined) setOpen(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save the change.");
    }
  }

  async function remove(m: Message) {
    if (!window.confirm(`Delete the message from ${m.name} permanently?`)) return;
    try {
      await api(`/api/admin/contacts?id=${encodeURIComponent(m.id)}`, { method: "DELETE" });
      setMessages((prev) => prev?.filter((x) => x.id !== m.id) ?? null);
      setOpen(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't delete the message.");
    }
  }

  function toggle(m: Message) {
    const next = open === m.id ? null : m.id;
    setOpen(next);
    if (next && m.status === "new") change(m, { status: "read" });
  }

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    window.location.assign("/admin/login");
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-signal-ink">Admin</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl capitalize">{tab}</h1>
        </div>
        <button type="button" onClick={signOut} className="border-2 border-ink px-4 py-2 text-sm font-semibold transition hover:bg-ink hover:text-paper">
          Sign out
        </button>
      </div>

      {tab === "messages" && (
      <dl className="mt-8 grid grid-cols-3 border-y-[3px] border-ink">
          {[
            { label: "New", n: counts.fresh, cls: "text-signal-ink" },
            { label: "Active", n: counts.active, cls: "text-cobalt" },
            { label: "Archived", n: counts.archived, cls: "text-gold-dark" },
          ].map((s, i) => (
            <div key={s.label} className={`py-4 ${i > 0 ? "border-l border-ink pl-4 sm:pl-6" : ""}`}>
              <dt className="text-xs font-semibold uppercase tracking-wide">{s.label}</dt>
              <dd className={`display text-3xl tabular-nums sm:text-4xl ${s.cls}`}>{messages ? s.n : "–"}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-8 flex flex-wrap gap-1 border-b-2 border-ink" role="tablist">
        {(["messages", "visitors", "documents", "settings"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`-mb-0.5 border-2 px-4 py-2 text-sm font-semibold capitalize ${tab === t ? "border-ink border-b-paper bg-paper" : "border-transparent text-graphite hover:text-ink"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 border-l-4 border-signal bg-card px-3 py-2 text-sm text-signal-ink" role="alert">{error}</p>}

      {tab === "settings" ? (
        <SettingsPanel />
      ) : tab === "visitors" ? (
        <VisitorsPanel />
      ) : tab === "documents" ? (
        <DocumentsPanel />
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, company, email or message"
              aria-label="Search messages"
              className="min-w-0 flex-1 basis-64 border-2 border-ink bg-card px-3 py-2 outline-none focus:border-cobalt"
            />
            <div className="flex border-2 border-ink" role="group" aria-label="Which messages">
              {(["active", "archived"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => { setView(v); setOpen(null); }}
                  className={`px-4 py-2 text-sm font-semibold capitalize ${view === v ? "bg-ink text-paper" : "bg-card"}`}
                >
                  {v} ({v === "active" ? counts.active : counts.archived})
                </button>
              ))}
            </div>
            <button type="button" onClick={() => downloadCsv(rows)} disabled={!rows.length} className="border-2 border-ink bg-card px-4 py-2 text-sm font-semibold disabled:opacity-50">
              Export CSV
            </button>
            <button type="button" onClick={load} className="border-2 border-ink bg-card px-4 py-2 text-sm font-semibold">Refresh</button>
          </div>

          <div className="mt-4 overflow-x-auto border-2 border-ink bg-card">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b-2 border-ink bg-paper-2">
                <tr>
                  {COLUMNS.map((c) => (
                    <th key={c.key} scope="col" className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key ? (-s.dir as 1 | -1) : c.key === "createdAt" ? -1 : 1 }))}
                        className="font-semibold uppercase tracking-wide"
                      >
                        {c.label}
                        <span className="ml-1 text-graphite" aria-hidden>{sort.key === c.key ? (sort.dir === 1 ? "↑" : "↓") : ""}</span>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {messages === null ? (
                  <tr><td colSpan={COLUMNS.length} className="px-3 py-8 text-center text-graphite">Loading…</td></tr>
                ) : rows.length === 0 ? (
                  <tr><td colSpan={COLUMNS.length} className="px-3 py-8 text-center text-graphite">{search ? "No messages match your search." : `No ${view} messages.`}</td></tr>
                ) : (
                  rows.map((m) => (
                    <Fragment key={m.id}>
                      <tr
                        onClick={() => toggle(m)}
                        className={`cursor-pointer border-t border-ink/15 hover:bg-gold-light/40 ${open === m.id ? "bg-gold-light/40" : ""} ${m.status === "new" ? "font-semibold" : ""}`}
                      >
                        <td className="px-3 py-2.5">
                          <button type="button" aria-expanded={open === m.id} className="text-left underline-offset-2 hover:underline">{m.name}</button>
                        </td>
                        <td className="px-3 py-2.5">{m.company ?? "—"}</td>
                        <td className="px-3 py-2.5">{m.email}</td>
                        <td className="px-3 py-2.5 whitespace-nowrap">{m.phone ?? "—"}</td>
                        <td className="px-3 py-2.5"><span className={`px-2 py-0.5 text-xs font-semibold uppercase ${STATUS_STYLE[m.status]}`}>{m.status}</span></td>
                        <td className="px-3 py-2.5 whitespace-nowrap">{fmt(m.createdAt)}</td>
                      </tr>
                      {open === m.id && (
                        <tr className="border-t border-ink/15 bg-paper">
                          <td colSpan={COLUMNS.length} className="px-3 py-4">
                            {m.topic && <p className="mb-2 text-sm font-semibold">About: {TOPICS[m.topic]}</p>}
                            <p className="whitespace-pre-wrap break-words text-base font-normal leading-relaxed">{m.message}</p>
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              <a
                                href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message on my portfolio")}`}
                                onClick={() => m.status !== "replied" && change(m, { status: "replied" })}
                                className="bg-cobalt px-3 py-1.5 text-sm font-semibold text-white hover:bg-cobalt-deep"
                              >
                                Reply by email
                              </a>
                              <label className="flex items-center gap-2 text-sm">
                                <span className="font-semibold">Status</span>
                                <select
                                  value={m.status}
                                  onChange={(e) => change(m, { status: e.target.value as ContactStatus })}
                                  className="border-2 border-ink bg-card px-2 py-1"
                                >
                                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                </select>
                              </label>
                              <button type="button" onClick={() => change(m, { archived: !m.archived })} className="border-2 border-ink px-3 py-1 text-sm font-semibold hover:bg-ink hover:text-paper">
                                {m.archived ? "Restore" : "Archive"}
                              </button>
                              {m.archived && (
                                <button type="button" onClick={() => remove(m)} className="border-2 border-signal px-3 py-1 text-sm font-semibold text-signal-ink hover:bg-signal hover:text-white">
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function SettingsPanel() {
  const [email, setEmail] = useState("");
  const [emailEnabled, setEmailEnabled] = useState<boolean | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    api<{ settings: { notificationEmail: string | null }; emailEnabled: boolean }>("/api/admin/settings")
      .then((d) => {
        setEmail(d.settings.notificationEmail ?? "");
        setEmailEnabled(d.emailEnabled);
      })
      .catch((e) => setNote(e.message));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setNote("");
    try {
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify({ notificationEmail: email }) });
      setNote("Saved.");
    } catch (err) {
      setNote(err instanceof Error ? err.message : "Couldn't save.");
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start">
    <form onSubmit={save} className="border-2 border-ink bg-card">
      <div className="h-2 bg-cobalt" aria-hidden />
      <div className="space-y-4 p-6">
        <div>
          <label htmlFor="notify" className="block text-sm font-semibold uppercase tracking-wide">Notification email</label>
          <p className="mt-1 text-sm text-graphite">New messages are emailed here. Leave it empty to only collect them on this page.</p>
          <input
            id="notify"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full border-2 border-ink bg-paper px-3 py-2 outline-none focus:border-cobalt"
          />
        </div>
        {emailEnabled === false && (
          <p className="bg-gold-light px-3 py-2 text-sm text-gold-dark">Email sending is off on this server (no RESEND_API_KEY), so messages are only stored.</p>
        )}
        <div className="flex items-center gap-3">
          <button type="submit" className="bg-ink px-4 py-2 font-semibold text-paper hover:bg-signal">Save</button>
          {note && <span className="text-sm" role="status">{note}</span>}
        </div>
      </div>
    </form>
    <PasswordPanel />
    </div>
  );
}

const field = "mt-2 w-full border-2 border-ink bg-paper px-3 py-2 outline-none focus:border-cobalt";
const label = "block text-sm font-semibold uppercase tracking-wide";

function PasswordPanel() {
  const [username, setUsername] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ username: string }>("/api/admin/password").then((d) => setUsername(d.username)).catch(() => {});
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setNote(null);
    if (next.length < 12) return setNote({ ok: false, text: "The new password must be at least 12 characters." });
    if (next !== repeat) return setNote({ ok: false, text: "The new passwords don't match." });
    setBusy(true);
    try {
      const d = await api<{ username: string }>("/api/admin/password", {
        method: "PUT",
        body: JSON.stringify({ username, currentPassword: current, newPassword: next }),
      });
      setUsername(d.username);
      setCurrent(""); setNext(""); setRepeat("");
      setNote({ ok: true, text: "Password changed. Other devices are signed out." });
    } catch (err) {
      setNote({ ok: false, text: err instanceof Error ? err.message : "Couldn't change the password." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="border-2 border-ink bg-card" autoComplete="on">
      <div className="h-2 bg-signal" aria-hidden />
      <div className="space-y-4 p-6">
        <div>
          <h2 className="text-lg font-bold">Sign-in</h2>
          <p className="mt-1 text-sm text-graphite">Change your username or password. Every other signed-in device is signed out.</p>
        </div>
        <div>
          <label htmlFor="acct-user" className={label}>Username</label>
          <input id="acct-user" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} className={field} required minLength={3} maxLength={64} />
        </div>
        <div>
          <label htmlFor="acct-current" className={label}>Current password</label>
          <input id="acct-current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={field} required />
        </div>
        <div>
          <label htmlFor="acct-new" className={label}>New password</label>
          <input id="acct-new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={field} required minLength={12} maxLength={512} />
          <p className="mt-1 text-xs text-graphite">At least 12 characters. A short phrase is easiest to remember.</p>
        </div>
        <div>
          <label htmlFor="acct-repeat" className={label}>Repeat new password</label>
          <input id="acct-repeat" type="password" autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} className={field} required />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy} className="bg-ink px-4 py-2 font-semibold text-paper hover:bg-signal disabled:opacity-50">
            {busy ? "Saving…" : "Change password"}
          </button>
          {note && <span className={`text-sm ${note.ok ? "text-green-ink" : "text-signal-ink"}`} role="status">{note.text}</span>}
        </div>
      </div>
    </form>
  );
}
