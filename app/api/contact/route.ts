import type { NextRequest } from "next/server";
import { validateContact } from "@/lib/contact.ts";
import { DbNotConfigured, getSettings, insertMessage } from "@/lib/server/db.ts";
import { clientIp, json, sameOrigin } from "@/lib/server/http.ts";
import { notifyNewMessage } from "@/lib/server/notify.ts";
import { RateLimiter } from "@/lib/server/rate-limit.ts";

export const dynamic = "force-dynamic";

const perVisitor = new RateLimiter(5, 60 * 60_000); // 5 messages an hour from one address
const sitewide = new RateLimiter(200, 24 * 60 * 60_000); // and 200 a day in total
const THANKS = { message: "Thank you. I'll reply by email." };

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ error: "Forbidden" }, 403);
  if (Number(req.headers.get("content-length") ?? 0) > 16_000) return json({ error: "Message is too long." }, 413);
  if (!perVisitor.take(clientIp(req)) || !sitewide.take("all")) {
    return json({ error: "Too many messages. Please try again later, or reach me on LinkedIn." }, 429);
  }

  const result = validateContact(await req.json().catch(() => null));
  // Spam gets the same answer as a real message, so bots learn nothing.
  if (result.ok === "spam") return json(THANKS, 201);
  if (!result.ok) return json({ error: result.error }, 400);

  try {
    const saved = await insertMessage(result.value);
    try {
      await notifyNewMessage(saved, (await getSettings()).notificationEmail);
    } catch (e) {
      console.error("Contact notification failed:", e instanceof Error ? e.message : e);
    }
    return json(THANKS, 201);
  } catch (e) {
    if (e instanceof DbNotConfigured) return json({ error: "The contact form isn't available yet. Please use LinkedIn or email." }, 503);
    console.error("Contact submission failed:", e instanceof Error ? e.message : e);
    return json({ error: "Couldn't send your message. Please try again later." }, 500);
  }
}
