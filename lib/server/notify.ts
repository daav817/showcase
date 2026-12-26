// Emails the admin when a message arrives, through Resend's HTTP API. Optional: without
// RESEND_API_KEY or a notification address in Settings, messages are only stored.
import { TOPICS, escapeHtml } from "../contact.ts";
import type { ContactMessage } from "./db.ts";

export async function notifyNewMessage(m: ContactMessage, to: string | null): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return;
  const from = process.env.NOTIFY_FROM ?? "Showcase contact form <admin@energiapower.llc>";
  const row = (k: string, v: string | null) => `<tr><td style="padding:2px 12px 2px 0;color:#555">${k}</td><td>${escapeHtml(v ?? "—")}</td></tr>`;
  const html =
    `<p>New message from the showcase contact form:</p><table>` +
    row("About", m.topic && TOPICS[m.topic]) + row("Name", m.name) + row("Company", m.company) + row("Email", m.email) + row("Phone", m.phone) +
    `</table><p style="white-space:pre-wrap">${escapeHtml(m.message)}</p>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], reply_to: m.email, subject: `Showcase message from ${m.name}`.slice(0, 150), html }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend returned ${res.status}`);
}
