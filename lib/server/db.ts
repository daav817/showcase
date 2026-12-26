// Postgres for contact messages and admin settings. The schema is created on first use;
// every query is parameterized.
import { Pool } from "pg";
import type { ContactInput, ContactStatus, ContactTopic } from "../contact.ts";

export class DbNotConfigured extends Error {}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS contact_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  company     text,
  phone       text,
  email       text NOT NULL,
  message     text NOT NULL,
  status      text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  archived    boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS topic text;
CREATE INDEX IF NOT EXISTS contact_messages_created_at ON contact_messages (created_at DESC);
CREATE TABLE IF NOT EXISTS admin_settings (
  id                 int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  notification_email text,
  updated_at         timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS page_views (
  id        bigserial PRIMARY KEY,
  at        timestamptz NOT NULL DEFAULT now(),
  day       date NOT NULL,
  visitor   text NOT NULL,
  kind      text NOT NULL CHECK (kind IN ('view', 'demo')),
  path      text NOT NULL,
  target    text,
  referrer  text,
  ref       text,
  country   text,
  device    text
);
CREATE INDEX IF NOT EXISTS page_views_day ON page_views (day);
CREATE INDEX IF NOT EXISTS page_views_ref ON page_views (ref) WHERE ref IS NOT NULL;
CREATE TABLE IF NOT EXISTS visit_daily (
  day          date PRIMARY KEY,
  views        int NOT NULL,
  visitors     int NOT NULL,
  demo_clicks  int NOT NULL
);
CREATE TABLE IF NOT EXISTS ref_links (
  label       text PRIMARY KEY,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS visit_salts (
  day   date PRIMARY KEY,
  salt  bytea NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_credentials (
  id            int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  username      text NOT NULL,
  password_hash text NOT NULL,
  based_on      text NOT NULL,
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_documents (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL UNIQUE,
  pdf         bytea NOT NULL CHECK (substring(pdf from 1 for 5) = '%PDF-'::bytea),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
`;

type Cache = { pool?: Pool; ready?: Promise<void> };
// Kept on globalThis so dev-mode reloads don't open a new pool each time.
const cache = ((globalThis as unknown as { __showcaseDb?: Cache }).__showcaseDb ??= {});

/** The shared pool, with the schema in place. */
export async function pool(): Promise<Pool> {
  return db();
}

async function db(): Promise<Pool> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new DbNotConfigured("DATABASE_URL is not set.");
  cache.pool ??= new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5_000 });
  cache.ready ??= cache.pool.query(SCHEMA).then(() => undefined).catch((e) => {
    cache.ready = undefined;
    throw e;
  });
  await cache.ready;
  return cache.pool;
}

export type ContactMessage = ContactInput & { id: string; status: ContactStatus; archived: boolean; createdAt: string };

const COLS = "id, name, company, phone, email, message, topic, status, archived, created_at";
type Row = { id: string; name: string; company: string | null; phone: string | null; email: string; message: string; topic: ContactTopic | null; status: ContactStatus; archived: boolean; created_at: Date };
const toMessage = (r: Row): ContactMessage => ({
  id: r.id, name: r.name, company: r.company, phone: r.phone, email: r.email, message: r.message, topic: r.topic,
  status: r.status, archived: r.archived, createdAt: r.created_at.toISOString(),
});

export async function insertMessage(m: ContactInput): Promise<ContactMessage> {
  const { rows } = await (await db()).query<Row>(
    `INSERT INTO contact_messages (name, company, phone, email, message, topic) VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLS}`,
    [m.name, m.company, m.phone, m.email, m.message, m.topic],
  );
  return toMessage(rows[0]);
}

export async function listMessages(): Promise<ContactMessage[]> {
  const { rows } = await (await db()).query<Row>(`SELECT ${COLS} FROM contact_messages ORDER BY created_at DESC LIMIT 5000`);
  return rows.map(toMessage);
}

export async function updateMessage(id: string, change: { archived?: boolean; status?: ContactStatus }): Promise<ContactMessage | null> {
  const { rows } = await (await db()).query<Row>(
    `UPDATE contact_messages SET archived = COALESCE($2, archived), status = COALESCE($3, status) WHERE id = $1 RETURNING ${COLS}`,
    [id, change.archived ?? null, change.status ?? null],
  );
  return rows[0] ? toMessage(rows[0]) : null;
}

/** Only archived messages can be deleted, so nothing disappears with a single click. */
export async function deleteArchivedMessage(id: string): Promise<boolean> {
  const { rowCount } = await (await db()).query("DELETE FROM contact_messages WHERE id = $1 AND archived = true", [id]);
  return (rowCount ?? 0) > 0;
}

export async function getSettings(): Promise<{ notificationEmail: string | null }> {
  const { rows } = await (await db()).query<{ notification_email: string | null }>("SELECT notification_email FROM admin_settings WHERE id = 1");
  return { notificationEmail: rows[0]?.notification_email ?? null };
}

export async function saveSettings(notificationEmail: string | null): Promise<void> {
  await (await db()).query(
    `INSERT INTO admin_settings (id, notification_email, updated_at) VALUES (1, $1, now())
     ON CONFLICT (id) DO UPDATE SET notification_email = EXCLUDED.notification_email, updated_at = now()`,
    [notificationEmail],
  );
}

/** A sign-in saved from Admin -> Settings. `basedOn` is the deploy secret's version it replaced. */
export async function getStoredCredentials(): Promise<{ username: string; passwordHash: string; basedOn: string } | null> {
  const { rows } = await (await db()).query<{ username: string; password_hash: string; based_on: string }>(
    "SELECT username, password_hash, based_on FROM admin_credentials WHERE id = 1",
  );
  return rows[0] ? { username: rows[0].username, passwordHash: rows[0].password_hash, basedOn: rows[0].based_on } : null;
}

export async function saveStoredCredentials(username: string, passwordHash: string, basedOn: string): Promise<void> {
  await (await db()).query(
    `INSERT INTO admin_credentials (id, username, password_hash, based_on, updated_at) VALUES (1, $1, $2, $3, now())
     ON CONFLICT (id) DO UPDATE SET username = EXCLUDED.username, password_hash = EXCLUDED.password_hash,
       based_on = EXCLUDED.based_on, updated_at = now()`,
    [username, passwordHash, basedOn],
  );
}
