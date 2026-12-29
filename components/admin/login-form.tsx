"use client";

import { FormEvent, useState } from "react";

const input = "w-full border-2 border-ink bg-card px-3 py-2.5 outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/30";

export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setShown(false);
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
        <div className="relative">
          <input id="password" name="password" type={shown ? "text" : "password"} required autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={`${input} pr-12 [&::-ms-reveal]:hidden`} />
          <button
            type="button"
            onClick={() => setShown(!shown)}
            aria-label={shown ? "Hide password" : "Show password"}
            title={shown ? "Hide password" : "Show password"}
            aria-controls="password"
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-graphite hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cobalt"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {shown && <path d="m4 3 16 18" />}
            </svg>
          </button>
        </div>
      </div>
      {error && <p className="text-sm text-signal-ink" role="alert">{error}</p>}
      <button type="submit" disabled={busy} className="w-full bg-ink px-5 py-3 font-semibold text-paper transition hover:bg-signal disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
