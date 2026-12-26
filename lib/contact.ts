// Validation for the public contact form. Pure functions, shared by the API route and the tests.

export const LIMITS = { name: 100, company: 120, phone: 40, email: 254, message: 5000 } as const;
/** A real person takes longer than this to fill in the form; bots usually post at once. */
export const MIN_FILL_MS = 3000;
export const STATUSES = ["new", "read", "replied"] as const;
/** What the message is about. The keys are stored; the labels are shown on the form and in the admin. */
export const TOPICS = { job: "A job or role", advisory: "Using AI in my company", project: "A project on this site", other: "Something else" } as const;
export type ContactTopic = keyof typeof TOPICS;
export type ContactStatus = (typeof STATUSES)[number];

export type ContactInput = { name: string; company: string | null; phone: string | null; email: string; message: string; topic: ContactTopic | null };
export type Validation = { ok: true; value: ContactInput } | { ok: false; error: string } | { ok: "spam" };

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;
// Control characters other than tab and newline never belong in a message.
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function clean(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const v = value.replace(CONTROL_RE, "").trim();
  return v.length === 0 ? null : v.slice(0, max + 1);
}

/** Checks a submission. `now` and `startedAt` let the tests control the timing check. */
export function validateContact(body: unknown, now = Date.now()): Validation {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request." };
  const b = body as Record<string, unknown>;

  // Hidden field humans never see; anything in it means a bot filled the form.
  if (typeof b.website === "string" && b.website.trim() !== "") return { ok: "spam" };
  const startedAt = typeof b.startedAt === "number" ? b.startedAt : NaN;
  if (!Number.isFinite(startedAt) || now - startedAt < MIN_FILL_MS || now - startedAt > 24 * 3600_000) return { ok: "spam" };

  const name = clean(b.name, LIMITS.name);
  const email = clean(b.email, LIMITS.email);
  const message = typeof b.message === "string" ? b.message.replace(CONTROL_RE, "").trim() : "";
  const company = clean(b.company, LIMITS.company);
  const phone = clean(b.phone, LIMITS.phone);

  if (!name || !email || !message) return { ok: false, error: "Name, email and message are required." };
  if (name.length > LIMITS.name) return { ok: false, error: `Name must be ${LIMITS.name} characters or fewer.` };
  if (company && company.length > LIMITS.company) return { ok: false, error: `Company must be ${LIMITS.company} characters or fewer.` };
  if (phone && (phone.length > LIMITS.phone || !/^[0-9+().\-\s x]+$/i.test(phone))) return { ok: false, error: "Please enter a valid phone number." };
  if (email.length > LIMITS.email || !EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." };
  if (message.length > LIMITS.message) return { ok: false, error: `Message must be ${LIMITS.message} characters or fewer.` };

  return { ok: true, value: { name, company, phone, email, message, topic: isTopic(b.topic) ? b.topic : null } };
}

export function isTopic(v: unknown): v is ContactTopic {
  return typeof v === "string" && Object.hasOwn(TOPICS, v);
}

export function isStatus(v: unknown): v is ContactStatus {
  return typeof v === "string" && (STATUSES as readonly string[]).includes(v);
}

/** Escapes text for HTML email bodies, so a message can't inject markup or links. */
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
