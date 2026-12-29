// Every project on the showcase in a little over two minutes: what each one is for, and the best evidence for it on a real screen.
// The screens are the pictures already on the site. To add a project, add a line to PROJECTS.
import { existsSync, readFileSync } from "node:fs";

const SITE = process.env.SHOWCASE_URL ?? "https://showcase.energiapower.llc";
const MEDIA = new URL("../../../public/media/", import.meta.url);
const BLUE = "#2340e0", RED = "#e63a00", GOLD = "#d4a017", GREEN = "#0b7a3b"; // the colours of the tiles on the home page
const BEAT = 134.0, END = 146.5; // seconds: the last strong beat of the music, and its end
const GROUPS = ["AI agents", "Energy business", "Documents and email", "Security and finance"];

// view: the part of the picture to zoom to [left, top, width]. mark: what to point at [left, top, width, height]. Both in the picture's own pixels.
const PROJECTS = [
  { group: 0, color: BLUE, name: "Agent Clearance Gateway", status: "Prototype, tested with scripts", skills: "AI security, access rules, attack testing",
    what: ["Lets a company give AI agents real work without giving up control of its private data.", "It checks every request and remembers what the agent has read."],
    img: "agent-clearance-gateway/thefts.webp", view: [0, 470, 1400], mark: [690, 700, 690, 545], side: "left", say: "Ten scripted data thefts. All ten worked without the gateway. With it, none did." },
  { group: 0, color: BLUE, name: "AI Agent Factory", status: "Prototype, tested with scripts", skills: "AI agents, sandboxing, signed audit logs",
    what: ["Builds AI agents that can be held to account.", "Each one gets its rules first, then one agreed task, and a person approves every action."],
    img: "agent-factory/record.webp", view: [0, 250, 1290], mark: [18, 322, 1256, 92], side: "bottom", say: "Afterward, a signed record shows every request, what was decided and when." },
  { group: 0, color: RED, name: "Petros AI", status: "Prototype", skills: "Simulation, reinforcement learning", dark: true,
    what: ["Shows what an ordering decision could cost before any money is spent.", "It simulates demand, delays and price shocks, and trains an AI agent to do the ordering."],
    img: "petros/sim-results.webp", view: [270, 95, 1170], mark: [298, 143, 1096, 362], side: "bottom", say: "One business, three possible futures, and the profit in each. The middle one is a port strike." },
  { group: 1, color: RED, name: "ebroker", status: "Beta", skills: "AI document reading, workflow, e-signature",
    what: ["Runs an energy deal from the customer's bill to the signed contract.", "AI does the reading and writing. The broker makes the decisions."],
    img: "ebroker/pipeline.webp", view: [330, 306, 1590], mark: [385, 790, 1512, 400], side: "top", say: "Asking every supplier for a price took about two hours by hand. Now it takes about 10 minutes." },
  { group: 1, color: GOLD, name: "Energia CRM", status: "In daily use, with ebroker taking over", skills: "Business software, Google Workspace integration",
    what: ["Runs an energy brokerage from one place.", "Customers, contracts, commissions, quotes and renewals sit beside the email and calendar."],
    img: "energia-app/dashboard.webp", view: [0, 60, 1440], mark: [28, 188, 1385, 145], side: "bottom", say: "The owner sees what the whole contract book earns, and how much is still to come." },
  { group: 1, color: GOLD, name: "Energia Power website", status: "Live", skills: "Web design, market data",
    what: ["Helps businesses make sense of energy prices before they buy, and brings the brokerage new inquiries."],
    img: "energia-website/seasonal-guide.webp", view: [330, 491, 1260], mark: [395, 740, 1135, 445], side: "top", say: "It answers a buyer's real question: which months are cheaper for locking in a price?" },
  { group: 2, color: GOLD, name: "Sign", status: "Beta", skills: "Digital seals, trusted timestamps",
    what: ["Gets contracts signed online with no outside service holding the documents.", "Each finished PDF records who signed and when, and shows if anything was changed."],
    img: "sign/envelope-history.webp", view: [130, 230, 1660], mark: [1270, 335, 490, 820], side: "left", say: "Every step is on record, and anyone can check the finished file." },
  { group: 2, color: GREEN, name: "PDF Edit", status: "In daily use", skills: "Data privacy, document processing", dark: true,
    what: ["Makes a document safe to share.", "It deletes private details from the file itself, and it also edits, merges, splits and converts PDFs."],
    img: "pdf-edit/redact-applied.webp", view: [380, 230, 1180], mark: [545, 435, 600, 137], side: "bottom", say: "Under these boxes there is nothing left to copy. Automated tests confirm it." },
  { group: 2, color: GREEN, name: "dagmail", status: "In daily use", skills: "Email systems, access control, encryption",
    what: ["Brings many email addresses and several people into one private app.", "It replaced Outlook, and the mail stays on my own servers."],
    img: "dagmail/permissions.webp", view: [300, 350, 1230], mark: [365, 604, 1085, 374], side: "top", say: "For each address, an admin decides who can read, organize or send." },
  { group: 3, color: BLUE, name: "Virus Scan", status: "In daily use", skills: "Endpoint security, Go and Python", dark: true,
    what: ["Watches every PC and shared drive from one screen.", "Ordinary antivirus covers one machine at a time and shows little detail."],
    img: "virus-scan/fleet.webp", view: [100, 160, 1720], mark: [130, 476, 1660, 529], side: "top", say: "Which machines are protected, which need attention, and a scan one click away." },
  { group: 3, color: RED, name: "Investco", status: "In daily use", skills: "Data import, financial analysis",
    what: ["Puts every brokerage and bank account into one picture.", "It also tests trading ideas on past prices before any money is at risk."],
    img: "investco/backtest.webp", view: [240, 250, 1160], mark: [292, 363, 440, 498], side: "right", say: "Five years of made-up prices show how a trading rule would have done against simply holding." },
];

const STAGE = `<!doctype html><meta charset="utf-8"><title>overview</title><style>
  html, body { margin: 0; height: 100%; overflow: hidden; background: #f2f0eb; }
  img { position: fixed; left: 0; top: 0; transform-origin: 0 0; opacity: 0; transition: opacity .5s; will-change: transform; }
  img.on { opacity: 1; }
</style>`;

export default async function overview({ page, context, start, open, card, uncard, chapters, chapter, say, move, click, reveal, frame, until, cut, wait }) {
  await context.route("**/api/visit", (r) => r.fulfill({ status: 204 })); // recording is not a visit
  for (const p of PROJECTS) if (!existsSync(new URL(p.img, MEDIA))) throw new Error(`missing picture ${p.img}`);
  // The stage lives at the site's own address, so a window can stay up while the page behind it changes.
  await context.route(`${SITE}/__stage`, (r) => r.fulfill({ contentType: "text/html", body: STAGE }));
  await context.route(`${SITE}/__stage/**`, (r) => r.fulfill({ body: readFileSync(new URL(r.request().url().split("/__stage/")[1], MEDIA)), contentType: "image/webp" }));
  const toWork = (pg) => pg.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    scrollTo(0, document.querySelector("#apps").getBoundingClientRect().top + scrollY);
  });
  const home = async () => { await open(SITE); await toWork(page); await wait(400); };
  // A picture of the same view stands in behind the blurred windows, so the real page can be swapped in or out without a jump.
  const spare = await context.newPage();
  await spare.goto(SITE, { waitUntil: "networkidle" });
  await toWork(spare);
  await spare.waitForTimeout(800);
  const still = await spare.screenshot();
  await spare.close();
  await context.route(`${SITE}/__stage/home.png`, (r) => r.fulfill({ body: still, contentType: "image/png" }));
  const show = (src, dark, now) => page.evaluate(async ({ src, dark, now }) => { // the picture changes behind the blurred window
    const img = Object.assign(new Image(), { src }), old = document.querySelector("img");
    await img.decode();
    img.style.transform = `scale(${innerWidth / img.naturalWidth})`;
    if (now) img.style.transition = "none";
    document.body.append(img);
    img.getBoundingClientRect();
    img.className = "on";
    window.__dv.dark(!!dark);
    setTimeout(() => old?.remove(), 550);
  }, { src: `/__stage/${src}`, dark, now });

  await home();
  await card({ label: "Showcase", title: "A quick tour of my projects", lines: ["Each one began with a real problem. I designed, built and tested them, and I run them myself."], small: "Apart from public energy prices, the data on these screens is made up." }, 0);
  await start();
  await wait(5300);
  chapters(GROUPS);

  let first = true;
  for (const p of PROJECTS) {
    chapter(p.group);
    const window_ = { label: `${GROUPS[p.group]} · ${p.status}`, title: p.name, lines: p.what, small: `Skills: ${p.skills}`, color: p.color };
    await card(window_, 0);
    if (first) { await cut(async () => { await open(`${SITE}/__stage`); await show("home.png", false, true); }); first = false; }
    await show(p.img, p.dark);
    await wait(4550);
    const k = await page.evaluate(([x, y, w]) => { // zoom to the part that matters as the window clears
      const img = [...document.querySelectorAll("img")].at(-1), k = innerWidth / w;
      img.style.transition = "transform 1s cubic-bezier(.4, 0, .2, 1)";
      img.style.transform = `scale(${k}) translate(${-x}px, ${-y}px)`;
      return k;
    }, p.view);
    await uncard();
    const [x, y, w, h] = p.mark, [px, py] = p.point ?? [x + w * 0.9, y + h * 0.78]; // the pointer goes to the detail
    await move({ waitFor: async () => {}, boundingBox: async () => ({ x: (px - p.view[0]) * k, y: (py - p.view[1]) * k, width: 0, height: 0 }) }, 750);
    await say(p.say, { x: (x - p.view[0]) * k, y: (y - p.view[1]) * k, width: w * k, height: h * k }, { side: p.side, label: p.name, top: 12, hold: Math.max(3400, 900 + p.say.length * 38) });
  }

  // The ending is timed to the music: the top of the main page appears on the last strong beat and stays while the music fades.
  chapter(GROUPS.length);
  await card({ label: "On the site", title: "Every project has its own page", lines: ["What it does, how it's tested and how it's built. There are more than 1,500 automated tests across them."] }, 0);
  await show("home.png");
  await wait(700);
  await cut(home);
  await wait(1700);
  await uncard();
  await click(page.locator("#apps h3 a", { hasText: "ebroker" }).first(), { ms: 700 });
  const watch = page.getByRole("button", { name: /Watch the demo video/ }), logo = page.locator("#site-header a").first();
  await cut(() => watch.waitFor());
  await wait(500);
  await move(watch, 600);
  await say("Look here for a longer video. Many projects also have a demo you can try yourself.", watch, { side: "left", label: "On each page", hold: 3500 });
  await move(logo, 700);
  await until(BEAT - 0.5); // the page takes about this long to change
  await click(logo, { ms: 1 });
  await cut(() => page.waitForURL(`${SITE}/`));
  await wait(1200);
  await move({ waitFor: async () => {}, boundingBox: async () => ({ x: 800, y: 470, width: 0, height: 0 }) }, 1100); // out of the way
  await wait(1300);
  await say("Pick a project and try it. showcase.energiapower.llc", null, { plain: true, hold: 4600 });
  await until(END);
}
