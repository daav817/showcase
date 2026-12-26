"use client";

import { FormEvent, useEffect, useState } from "react";
import { LIMITS, TOPICS, isTopic } from "@/lib/contact.ts";

type State = "idle" | "sending" | "sent" | "error";

const input =
  "w-full border-2 border-ink bg-card px-3 py-2.5 text-base outline-none transition focus:border-cobalt focus:ring-2 focus:ring-cobalt/30";
const label = "mb-1.5 block text-sm font-semibold uppercase tracking-wide";
const req = <span className="text-signal-ink" aria-hidden> *</span>;

export function ContactForm() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [startedAt, setStartedAt] = useState(0);
  const [topic, setTopic] = useState("");
  // Links such as /contact?topic=advisory choose the subject in advance.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("topic");
    if (isTopic(t)) setTopic(t);
  }, []);
  useEffect(() => setStartedAt(Date.now()), [state]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setError("");
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"), company: f.get("company"), phone: f.get("phone"), email: f.get("email"),
          message: f.get("message"), website: f.get("website"), topic: topic || null, startedAt,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't send your message.");
      form.reset();
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="border-2 border-ink bg-card p-8" role="status">
        <div className="mb-4 h-2 w-16 bg-green-ink" aria-hidden />
        <h2 className="display text-3xl">Message sent</h2>
        <p className="mt-3 text-graphite">Thank you for reaching out. I&apos;ll reply by email, usually within a day or two.</p>
        <button type="button" onClick={() => setState("idle")} className="mt-6 font-semibold text-cobalt underline underline-offset-4">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate={false}>
      <div>
        <label htmlFor="topic" className={label}>What is this about?</label>
        <select id="topic" name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={input}>
          <option value="">Choose one (optional)</option>
          {Object.entries(TOPICS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Name{req}</label>
          <input id="name" name="name" required maxLength={LIMITS.name} autoComplete="name" className={input} />
        </div>
        <div>
          <label htmlFor="company" className={label}>Company</label>
          <input id="company" name="company" maxLength={LIMITS.company} autoComplete="organization" className={input} />
        </div>
        <div>
          <label htmlFor="email" className={label}>Email{req}</label>
          <input id="email" name="email" type="email" required maxLength={LIMITS.email} autoComplete="email" className={input} />
        </div>
        <div>
          <label htmlFor="phone" className={label}>Phone</label>
          <input id="phone" name="phone" type="tel" maxLength={LIMITS.phone} autoComplete="tel" className={input} />
        </div>
      </div>
      <div>
        <label htmlFor="message" className={label}>Message{req}</label>
        <textarea id="message" name="message" required rows={7} maxLength={LIMITS.message} className={input} />
      </div>
      {/* Hidden from people and screen readers; bots that fill every field get caught by it. */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state === "error" && <p className="border-l-4 border-signal bg-card px-3 py-2 text-sm text-signal-ink" role="alert">{error}</p>}
      <button
        type="submit"
        disabled={state === "sending"}
        className="w-full bg-cobalt px-6 py-3 font-semibold text-white transition hover:bg-cobalt-deep disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
