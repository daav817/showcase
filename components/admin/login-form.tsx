"use client";

import { FormEvent, useState } from "react";

const input = "w-full border-2 border-ink bg-card px-3 py-2.5 outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/30";

export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: f.get("username"), password: f.get("password") }),
    }).catch(() => null);
    if (res?.ok) {
      window.location.assign("/admin");
      return;
    }
    const data = await res?.json().catch(() => ({}));
    setError(data?.error ?? "Couldn't sign in.");
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-1.5 block text-sm font-semibold uppercase tracking-wide">Username</label>
        <input id="username" name="username" required autoComplete="username" className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold uppercase tracking-wide">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={input} />
      </div>
      {error && <p className="text-sm text-signal-ink" role="alert">{error}</p>}
      <button type="submit" disabled={busy} className="w-full bg-ink px-5 py-3 font-semibold text-paper transition hover:bg-signal disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
