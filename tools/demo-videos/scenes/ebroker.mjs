// ebroker: one whole deal, from the customer's first email to the signed contract. Runs against a separate local copy that
// holds only the made-up demo brokerage, with scripted AI and no real mail. The customer's email is delivered before it
// starts. Needs EBROKER_DIR, DATABASE_URL (the copy's), E2E_BASE_URL, E2E_BROKER_PASSWORD, E2E_BROKER_TOTP_SECRET and
// E2E_CUSTOMER_PASSWORD; nothing secret is kept here.
import { createHmac } from "node:crypto";
import { createRequire } from "node:module";

const BASE = process.env.E2E_BASE_URL, COMPANY = "Elm Grove Veterinary", CUSTOMER = "sofia.andersen@elmgrovevet.example";
if (!/^http:\/\/localhost:/.test(BASE ?? "")) throw new Error("This scene runs only against a local copy of ebroker");
if (!/\/ebroker_video$/.test(process.env.DATABASE_URL ?? "")) throw new Error("This scene reads only the video copy's database");

function code(secret) {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", bits = [...secret].map((c) => abc.indexOf(c).toString(2).padStart(5, "0")).join("");
  const m = Buffer.alloc(8);
  m.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const h = createHmac("sha1", Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)))).update(m).digest();
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1e6).padStart(6, "0");
}

/** The newest private signing link emailed to the customer, read from the demo's own mailbox. */
async function signingLink() {
  const { Client } = createRequire(`${process.env.EBROKER_DIR}/package.json`)("pg");
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    await db.query("BEGIN");
    await db.query("SELECT set_config('app.tenant_id', $1, true)", [process.env.EBROKER_TENANT]);
    const { rows } = await db.query("SELECT text, html FROM demo_mail_messages WHERE 'SENT' = ANY(labels) AND to_addresses::text ILIKE $1 ORDER BY seq DESC LIMIT 10", [`%${CUSTOMER}%`]);
    for (const r of rows) {
      const m = /https?:\/\/[^\s"'<>]+(\/sign\/[A-Za-z0-9_-]{20,})/.exec(`${r.text}\n${r.html ?? ""}`);
      if (m) return BASE + m[1];
    }
    return null;
  } finally {
    await db.end();
  }
}

export default async function ebroker({ page, context, start, open, card, uncard, chapters, chapter, say, click, type, move, sped, skip, frame, wait }) {
  const button = (name, on = page) => on.getByRole("button", { name });
  const calls = (on, path) => on.waitForResponse((r) => path.test(new URL(r.url()).pathname) && r.request().method() !== "GET" && (r.ok() || Promise.reject(new Error(`${r.url()} ${r.status()}`))));
  const until = async (what, test, ms = 60_000) => {
    for (const end = Date.now() + ms; ; await new Promise((r) => setTimeout(r, 500))) {
      const got = await test();
      if (got) return got;
      if (Date.now() > end) throw new Error(`waited too long for ${what}`);
    }
  };

  // Before recording: the broker signs in, and a second window, never on screen, does the waiting and plays the suppliers.
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.locator("#email").fill("e2e-broker@example.test");
  await page.locator("#password").fill(process.env.E2E_BROKER_PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.locator("#code").fill(code(process.env.E2E_BROKER_TOTP_SECRET));
  await page.getByRole("button", { name: "Verify", exact: true }).click();
  await page.waitForURL(/dashboard/);
  await page.evaluate(() => localStorage.setItem("eb.sidebar.collapsed", "1"));
  const broker = await context.storageState();
  const side = await context.browser().newContext({ storageState: broker, viewport: { width: 1152, height: 648 } }), off = await side.newPage();
  off.setDefaultTimeout(20_000);
  off.on("dialog", (d) => d.accept());
  page.on("dialog", (d) => d.accept());

  const waiting = (on) => on.locator(".card").filter({ hasText: COMPANY }).filter({ has: on.locator('button[data-help="approve-send"]') });
  const approveOne = async (company = COMPANY) => {
    await off.goto(`${BASE}/dashboard/approvals`, { waitUntil: "networkidle" });
    const b = off.locator(".card").filter({ hasText: company }).locator('button[data-help="approve-send"]:enabled').first();
    if (await b.count()) await Promise.all([calls(off, /\/api\/communications\//), b.click()]);
  };
  let deal;
  const state = async () => {
    await off.goto(deal);
    return (await off.locator("main [data-deal-state]").first().getAttribute("data-deal-state")).trim();
  };
  const reaches = (want, approving) => until(`the deal to reach ${want}`, async () => (approving && (await approveOne()), (await state()) === want));
  const act = (kind, extra = {}) => until(`the other side's "${kind}"`, async () => {
    const { actions } = await (await side.request.get(`${BASE}/api/demo`)).json();
    const a = actions.find((x) => x.kind === kind && x.customer.includes(COMPANY));
    if (!a) return false;
    const r = await side.request.post(`${BASE}/api/demo/act`, { data: { kind, id: a.id, ...extra }, headers: { origin: BASE } });
    if (!r.ok()) throw new Error(`${kind}: ${await r.text()}`);
    return true;
  });
  /** Changes who is at the screen: the broker, or the customer on their own computer. */
  const as = async (cookies) => { await context.clearCookies(); await context.addCookies(cookies); };

  await approveOne("Blue Heron"); // another made-up deal's email, so Approvals shows only this one
  await page.bringToFront();
  deal = await until("the deal", async () => {
    await off.goto(`${BASE}/dashboard/pipeline?closed=1`, { waitUntil: "networkidle" });
    const row = off.locator("tr[data-state]").filter({ hasText: COMPANY }).first();
    return (await row.count()) && (await row.getAttribute("data-state")).trim() === "RFP_DRAFTED" && BASE + (await row.getByRole("link").first().getAttribute("href"));
  });
  const customer = await context.browser().newContext(), cx = await customer.newPage();
  await cx.goto(`${BASE}/customer/login`, { waitUntil: "networkidle" });
  await cx.locator("#cx-email").fill(CUSTOMER);
  await cx.locator("#cx-password").fill(process.env.E2E_CUSTOMER_PASSWORD);
  await cx.locator("button.cx-submit").click();
  await cx.waitForURL(/\/portal/);
  const sofia = (await customer.storageState()).cookies;
  await customer.close();

  // 1. The customer writes.
  chapters(["The bill", "Supplier prices", "The customer's choice", "The contract", "Signatures"]);
  await open(`${BASE}/dashboard/inbox`);
  const mail = page.getByText("Can you find us a better electricity price?").first();
  await card({ label: "ebroker", title: "From a power bill to a signed contract", lines: ["An energy broker finds a business a better price for its electricity or gas. Follow one deal through ebroker, from the customer's first email to the last signature."], small: "The people, companies and prices are made up. The AI's answers are scripted, and no real email is sent." }, 0);
  await start();
  await wait(9000);
  await uncard();
  await click(mail);
  await wait(900);
  const letter = page.locator("iframe").first();
  await say("Sofia's electricity contract ends this spring. She emails her broker and attaches her power bill.", (await letter.count()) ? letter : mail, { side: "left" });

  await open(deal);
  const accounts = page.locator("main table").first();
  await frame(accounts, 0.45);
  await say("ebroker has already thanked Sofia, started the deal and read her bill: the account, the usage and the contract's end date. Nobody typed it in.", accounts, { side: "bottom" });

  // 2. Prices from the suppliers.
  chapter(1);
  const allIn = button("All bills are in");
  if (await allIn.count()) {
    await Promise.all([calls(page, /bills-complete$/), click(allIn.first())]);
    await wait(900);
  }
  const request = page.locator("main .card").filter({ hasText: "RFP of" }).first();
  await frame(request, 0.62);
  await say("The price request to four suppliers is already written. At Energia Power, this step took about two hours by hand. Now it takes about 10 minutes.", request, { side: "top" });
  await Promise.all([calls(page, /\/send$/), click(button("Send now (to approvals)").first())]);

  await open(`${BASE}/dashboard/approvals`);
  const approve = () => waiting(page).first().locator('button[data-help="approve-send"]').first();
  await frame(approve(), 0.72);
  await say("The requests wait here. They go out only when the broker approves them.", approve(), { side: "right" });
  await Promise.all([calls(page, /\/api\/communications\//), click(approve())]);
  await wait(700);

  await open(`${BASE}/dashboard/settings/oversight`);
  const presets = page.locator('[data-help="oversight-presets"]');
  await say("The broker is in full control of the AI assistant. By default it prepares and the broker decides. With \"No AI\", it prepares and sends nothing.", presets, { side: "bottom", label: "Who decides" });
  const steps = page.locator('[data-help="oversight-rfp"]');
  await frame(steps, 0.5);
  await say("Each step has its own setting: I do it, the AI prepares it and I send it, or the AI sends it.", steps, { side: "top", label: "Who decides" });

  await skip({ label: "A few days later", title: "The suppliers send their prices", lines: ["ebroker watches the mailbox, matches each reply to the right deal and reads the prices. The broker can get on with other customers."] }, async () => {
    await reaches("RFP_SENT", true);
    await act("quotes");
    await reaches("COMPARISON_READY");
    await open(deal);
    await frame(page.getByRole("heading", { name: "Quotes", exact: true }), 0.14);
  }, 7);
  const quotes = page.locator("main table").filter({ hasText: "Valid until" }).first();
  const [first, fourth] = await Promise.all([1, 4].map((i) => quotes.locator("tr").nth(i).boundingBox()));
  await say("Each supplier sent its own PDF. ebroker put every price in one table.", { x: first.x, y: first.y, width: first.width, height: fourth.y + fourth.height - first.y }, { side: "bottom" });

  // 3. The customer chooses.
  chapter(2);
  const best = page.locator("main .card").filter({ hasText: "Comparison of" }).first();
  await frame(best, 0.6);
  await say("It waited for all four suppliers, then picked the lowest price for each contract length. The broker checks it and sends it to Sofia.", best.locator("ul").first(), { side: "top" });
  await Promise.all([calls(page, /\/send$/), click(button("Send to customer").first())]);
  await wait(500);
  await skip({ label: "The broker approves the email", title: "Sofia gets her prices", lines: ["She can answer by email, or sign in to her own customer page. We'll look at her screen."] }, async () => {
    await reaches("COMPARISON_SENT", true);
    await as(sofia);
    await open(`${BASE}/portal`);
    const go = page.getByRole("link", { name: /choose an option/i }).first();
    await open(() => go.click().then(() => page.waitForURL(/comparisons/)));
  }, 6);
  const options = page.locator("table").first();
  await say("This is what Sofia sees: the prices side by side, and only her own company's records.", options, { side: "bottom" });
  await click(button("Choose").first());
  await wait(500);
  await Promise.all([calls(page, /./), click(button("Choose this option", page.getByRole("dialog")))]);
  const done = page.getByText("Your choice is recorded.").first();
  await done.waitFor();
  await say("Her broker sees it right away.", done, { side: "bottom", hold: 3200 });

  // 4. The contract.
  chapter(3);
  await skip({ label: "Back at the broker's desk", title: "ebroker writes the next emails", lines: ["One confirms Sofia's choice. The other asks the supplier for the contract."] }, async () => {
    await as(broker.cookies);
    await until("both emails", async () => (await off.goto(`${BASE}/dashboard/approvals`, { waitUntil: "networkidle" }), (await waiting(off).count()) >= 2));
    await open(`${BASE}/dashboard/approvals`);
  }, 5);
  await say("Both are waiting for the broker, who can change any word before they go.", waiting(page).first(), { side: "bottom" });
  await click(approve());
  await wait(900);

  await skip({ label: "A day or two later", title: "The supplier sends its contract", lines: ["ebroker reads it line by line and compares it with what Sofia agreed to."] }, async () => {
    await reaches("CONTRACT_REQUESTED", true);
    await act("contract", { wrongRate: true });
    await reaches("CONTRACT_UNDER_REVIEW");
    await open(`${deal}/contract`);
    await wait(1500);
  }, 5.5);
  const rate = page.locator("tr").filter({ has: page.locator("td:first-child", { hasText: /^\s*Rate(?! unit)/ }) }).first();
  await frame(rate, 0.42);
  const [should, says] = await Promise.all([1, 2].map(async (i) => /\$[\d.]+/.exec(await rate.locator("td").nth(i).innerText())[0]));
  await say(`Sofia agreed to ${should}. The contract says ${says}. ebroker caught the mistake before anyone signed.`, rate, { side: "bottom", hold: 6500 });
  await open(`${BASE}/dashboard/approvals`);
  await say("It also wrote the email asking the supplier to fix the price. The broker reads it and approves.", waiting(page).first().locator("textarea").first(), { side: "bottom" });
  await Promise.all([calls(page, /\/api\/communications\//), click(approve())]);
  await wait(500);

  await skip({ label: "Later that day", title: "A corrected contract arrives", lines: ["ebroker checks the new version the same way."] }, async () => {
    await reaches("CORRECTIONS_REQUESTED");
    await act("contract");
    await reaches("CONTRACT_UNDER_REVIEW");
    await open(`${deal}/contract`);
    await wait(1200);
    await frame(rate, 0.42);
  }, 4.5);
  await say("Now the price matches.", rate, { side: "bottom", hold: 3200 });
  await sped(3, async () => {
    for (let i = 0; i < 20; i++) {
      const right = button("It's right").first();
      if (!(await right.count())) break;
      await click(right, { ms: 400 });
      await Promise.all([calls(page, /\/discrepancies$/), click(button("Save").first(), { ms: 300 })]);
      await wait(300);
      await open(`${deal}/contract`);
    }
  });
  const ok = button("Approve this version");
  await say("The broker confirms the last details and approves the contract.", ok, { side: "bottom" });
  await Promise.all([calls(page, /\/approve$/), click(ok)]);
  await wait(600);

  // 5. Signatures.
  chapter(4);
  await open(deal);
  const place = page.getByRole("link", { name: "Place fields and send" }), prepare = button("Prepare for signature");
  await until("signing", async () => { if ((await place.count()) + (await prepare.count())) return true; await open(deal); return false; });
  if (await prepare.count()) {
    await page.getByLabel("Supplier countersignature").selectOption({ label: "Supplier countersigns in ebroker" });
    await open(() => click(prepare).then(() => page.waitForURL(/\/sign\//)));
  } else await open(() => click(place).then(() => page.waitForURL(/\/sign\//)));
  await page.getByText("Loading the document…").waitFor({ state: "hidden" });
  await wait(800);
  const spots = await Promise.all([/^Signature · Sofia/, /^Signature · Alana/].map((t) => page.getByText(t).first().boundingBox()));
  const [a, z] = spots;
  await say("Signing is built in. The signature places are marked on the contract, and it goes to each person in turn.", { x: a.x - 90, y: a.y - 6, width: z.x + z.width - a.x + 190, height: a.height + 12 }, { side: "top" });
  const all = button("Use all");
  if (await all.count()) await click(all);
  await Promise.all([calls(page, /\/send$/), click(button("Send by email (to Approvals)"))]);
  await wait(500);

  let link;
  await skip({ label: "The broker approves the invitation", title: "Sofia gets a private link to sign", lines: ["No account and nothing to print. We'll look at her screen again."] }, async () => {
    await reaches("AWAITING_CUSTOMER_SIGNATURE", true);
    link = await until("the signing link", signingLink);
    await as(sofia);
    await open(link);
    await page.getByText("Loading the document…").waitFor({ state: "hidden" });
  }, 5);
  const agree = page.getByLabel("I agree to use electronic records and signatures.");
  await say("Sofia agrees to sign electronically, then signs.", page.locator("label").filter({ has: agree }).first(), { side: "top" });
  await click(agree);
  await type(page.getByLabel("Your full name"), "Sofia Andersen");
  const title = page.getByPlaceholder("Your title, e.g. Owner");
  if (await title.count()) await type(title, "Office Manager");
  await click(button("Adopt signature"));
  await wait(500);
  for (let i = 0; i < 20; i++) {
    const here = page.getByRole("button", { name: /^(Sign|Initial) here$/ }).first();
    if (!(await here.count())) break;
    await click(here);
    await wait(500);
  }
  await wait(900);
  await Promise.all([calls(page, /\/sign$/), click(button("Finish"))]);
  await wait(1200);

  await skip({ label: "The next morning", title: "The supplier signs too", lines: ["ebroker seals the finished contract and sends Sofia her copy, once the broker approves."] }, async () => {
    await as(broker.cookies);
    await reaches("AWAITING_SUPPLIER_COUNTERSIGN");
    await until("the supplier's signature", async () => {
      await approveOne();
      const { actions } = await (await side.request.get(`${BASE}/api/demo`)).json();
      const a = actions.find((x) => x.kind === "sign" && x.customer.includes(COMPANY) && /supplier/.test(x.label));
      if (a) await side.request.post(`${BASE}/api/demo/act`, { data: { kind: "sign", id: a.id }, headers: { origin: BASE } });
      return (await state()) === "CLOSED_WON";
    });
    await until("Sofia's signed copy", async () => {
      await approveOne();
      await off.goto(deal);
      return !(await off.getByText("copy not yet with the customer").count());
    });
    await open(deal);
  }, 5.5);
  await say("Signed by both sides. Any later change to the sealed file would show.", page.locator("main [data-deal-state]").first(), { side: "bottom" });

  await open(`${BASE}/dashboard/audit`);
  const log = page.getByText("Every recorded action, newest first").first();
  await say("Every step is on record: what was done, when, and by whom. Entries cannot be changed or deleted.", log, { side: "bottom", label: "On the record" });
  await open(`${BASE}/dashboard/contracts`);
  const mine = page.getByRole("row").filter({ hasText: COMPANY }).filter({ hasText: "/2028" }).first();
  await say("The new contract joins the broker's book with its end date, so the next renewal isn't missed.", mine, { side: "top", label: "What comes next" });
  chapter(5);
  await card({ label: "One deal, start to finish", title: "ebroker did the reading and writing. The broker made every decision.", lines: ["Safety is built in: a password and a code to sign in, a record of every action, a sealed contract, and each brokerage sees only its own records."], small: "showcase.energiapower.llc" }, 7500);
  await side.close();
}
