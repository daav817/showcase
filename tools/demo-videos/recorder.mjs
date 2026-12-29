// Drives a real app in a browser and records it as a guided video. A scene file calls the helpers below.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";

const overlay = readFileSync(new URL("./overlay.js", import.meta.url), "utf8");
const REHEARSE = !!process.env.REHEARSE; // runs the scene without the reading time or the video, and keeps a picture of each step
const wait = (ms) => new Promise((r) => setTimeout(r, REHEARSE ? Math.min(ms, 350) : ms));

export async function record(name, scene, { out = "out", headed = false, width = 1152, dark = false } = {}) {
  const VIEW = { width, height: width * 9 / 16 }, SCALE = 1920 / width; // 1920 x 1080 frames, with the app drawn large
  if (!REHEARSE && spawnSync("ffmpeg", ["-version"]).status !== 0) throw new Error("ffmpeg is not on the PATH, so the video could not be saved");
  const dir = join(out, name), frames = join(dir, "frames");
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge", headless: !headed, args: [`--force-device-scale-factor=${SCALE}`] }); // full-size frames need this as well as deviceScaleFactor
  const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: SCALE, acceptDownloads: true });
  await context.addInitScript({ content: `window.__dvDark = ${dark};\n${overlay}` });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);

  const shots = [], steps = [], fast = [], cards = [], problems = [];
  let speed = "";
  let mouse = { x: VIEW.width / 2, y: VIEW.height * 0.62 }, n = 0, pics = 0;
  page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
  const dv = (fn, ...args) => page.evaluate(([f, a]) => window.__dv[f](...a), [fn, args]);
  const clock = () => (shots.at(-1)?.at ?? 0);

  const center = async (target) => {
    await target.waitFor({ state: "visible" });
    const b = await target.boundingBox();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, box: b };
  };
  let stages, stage = 0, began, hidden = false;
  const win = (c) => (typeof c === "string" ? { title: c } : c);
  const g = {
    page, context, wait,
    /** Names the stages of the story. Windows then show how far along it is, and callouts carry the stage's name. */
    chapters(names) { stages = names; stage = 0; },
    chapter(i) { stage = i; },
    /** Scrolls smoothly until the target sits comfortably in view. */
    async reveal(target, where = 0.45) {
      await target.waitFor({ state: "visible" });
      await target.evaluate((e, k) => {
        const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, on = document.elementFromPoint(x, y);
        const clear = r.top >= 60 && r.bottom <= innerHeight - 20 && on && (e.contains(on) || on.contains(e));
        if (clear) return;
        let pane = e.parentElement; // a panel that scrolls by itself moves instead of the page
        while (pane && !(pane.scrollHeight > pane.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(pane).overflowY))) pane = pane.parentElement;
        if (pane && pane !== document.body && pane !== document.documentElement) e.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
        else scrollBy({ top: y - innerHeight * k, behavior: "smooth" });
      }, where);
      let last = NaN;
      for (let i = 0; i < 40; i++) {
        const { y } = await target.boundingBox();
        if (y === last) break;
        last = y;
        await wait(90);
      }
    },
    /** Scrolls the page, or the panel the target is in, so the target's middle sits at this share of the screen height. */
    async frame(target, where) {
      await target.evaluate((e, k) => {
        let pane = e.parentElement;
        while (pane && !(pane.scrollHeight > pane.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(pane).overflowY))) pane = pane.parentElement;
        const r = e.getBoundingClientRect(), top = r.top + r.height / 2 - innerHeight * k;
        (pane && pane !== document.body ? pane : window).scrollBy({ top, behavior: "smooth" });
      }, where);
      await wait(800);
    },
    /** Shows a window while something happens elsewhere (fn may also change the page), and plays it for the time it takes to read. */
    async skip(c, fn, hold = 5) {
      c = { stages, stage, ...win(c) };
      if (REHEARSE) problems.push(...(await g.peek(c)));
      await dv("card", c);
      const from = clock();
      await fn();
      await dv("card", c, true);
      await wait(1000);
      await dv("tag", ""); // draws a frame, so the stretch has an end
      await wait(200);
      cards.push({ from, end: clock(), hold });
      steps.push({ n: 0, text: [c.title, ...(c.lines ?? [])].join(" "), at: from });
      await dv("card", null);
      await wait(250);
    },
    /** Rehearsal: a picture of a window. */
    async peek(c) {
      await dv("card", c);
      await wait(350);
      pics += 1;
      await page.screenshot({ path: join(dir, `step-${String(n).padStart(2, "0")}-window${pics}.png`) });
      return [];
    },
    /** Opens an address (or runs something that changes the page), then puts the pointer back where it was. */
    async open(go) {
      await (typeof go === "string" ? page.goto(go) : go());
      await page.waitForLoadState("networkidle");
      await dv("place", mouse.x, mouse.y);
      if (speed) await dv("tag", speed);
    },
    async move(target, ms = 750) {
      if (REHEARSE) ms = 80;
      const p = await center(target);
      await dv("move", p.x, p.y, ms);
      await page.mouse.move(p.x, p.y);
      mouse = { x: p.x, y: p.y };
    },
    async click(target, { ms, at } = {}) {
      if (!at) await g.reveal(target);
      await g.move(at ? { waitFor: async () => {}, boundingBox: async () => ({ ...at, width: 0, height: 0 }) } : target, ms);
      await dv("click");
      await wait(140);
      await page.mouse.click(mouse.x, mouse.y);
    },
    async type(target, text, delay = 65) {
      await g.click(target);
      await page.keyboard.press("ControlOrMeta+a");
      await page.keyboard.type(text, { delay });
    },
    async drag(from, to, ms = 900) {
      await g.move(from);
      await page.mouse.down();
      const end = "waitFor" in to ? await center(to) : to, start = { ...mouse }, count = Math.round(ms / 30);
      for (let i = 1; i <= count; i++) {
        const k = i / count, x = start.x + (end.x - start.x) * k, y = start.y + (end.y - start.y) * k;
        await page.mouse.move(x, y);
        await dv("place", x, y);
        await wait(12);
      }
      await page.mouse.up();
      mouse = { x: end.x, y: end.y };
    },
    /** One numbered callout, held long enough to read. */
    async say(text, target, { side, hold, plain, label, top } = {}) {
      const isBox = target && !target.boundingBox; // a plain { x, y, width, height } works too
      if (target && !isBox) await g.reveal(target);
      let box = isBox ? target : target ? await target.boundingBox() : null;
      if (box) { // keep the highlight inside the screen when the target is larger than it
        const y = Math.max(box.y, top ?? (box.height > 200 ? 60 : 12)), x = Math.max(box.x, 12);
        box = { x, y, width: Math.min(box.x + box.width, VIEW.width - 12) - x, height: Math.min(box.y + box.height, VIEW.height - 16) - y };
      }
      if (!plain) { n += 1; steps.push({ n, text, at: clock() }); }
      const r = await dv("say", text, plain ? "" : (label ?? stages?.[stage] ?? `Step ${n}`), box, side);
      if (REHEARSE) { await wait(350); await page.screenshot({ path: join(dir, `step-${String(n).padStart(2, "0")}.png`) }); }
      if (!r.inside) problems.push(`callout ${n} does not fit on the screen`);
      await wait(hold ?? Math.max(2600, 1100 + text.length * 48));
      await dv("hush");
    },
    /** Plays a stretch faster, and says so on screen. */
    async sped(factor, fn) {
      const from = clock();
      speed = `Sped up ${factor}x`;
      await dv("tag", speed);
      await fn();
      speed = "";
      await dv("tag", "");
      fast.push({ from, to: clock(), factor });
    },
    async card(c, hold = 3200) {
      if (REHEARSE) await g.peek({ stages, stage, ...win(c) });
      await dv("card", { stages, stage, ...win(c) });
      await wait(hold);
    },
    uncard: () => dv("card", null),
    /** Changes the page out of sight: the video holds its last picture until fn is done and the pictures in view are drawn. */
    async cut(fn) {
      hidden = true;
      try {
        await fn();
        await page.evaluate(async () => {
          const near = [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; });
          await Promise.race([Promise.all(near.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 3000))]);
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        });
        await new Promise((r) => setTimeout(r, 60)); // frames arrive slightly after they are drawn
      } finally { hidden = false; }
      await dv("tag", ""); // draws a frame
    },
    /** Waits until the recording has run this many seconds, to meet a moment in the music. Only for scenes with nothing sped up. */
    async until(seconds) {
      if (REHEARSE) return wait(300);
      const left = seconds * 1000 - (Date.now() - began);
      if (left < 0) problems.push(`${(-left / 1000).toFixed(1)} s late for the moment at ${seconds} s`);
      else await wait(left);
    },
  };

  let t0, seen, tail; // a still ending sends no new frames, so its length is timed here
  const start = async () => {
    await page.screencast.start({
      size: { width: 1920, height: 1080 }, quality: 92, fps: 30,
      onFrame: ({ data, timestamp }) => {
        if (hidden) return; // the last picture stays up
        t0 ??= timestamp;
        began ??= Date.now();
        const file = join(frames, `${String(shots.length).padStart(5, "0")}.jpg`);
        writeFileSync(file, data);
        shots.push({ file, at: timestamp - t0 });
        seen = Date.now();
      },
    });
  };
  try {
    await scene({ ...g, start });
    await wait(300);
    tail = Math.max(1.2, (Date.now() - seen) / 1000);
    await page.screencast.stop();
  } catch (e) {
    await page.screenshot({ path: join(dir, "failed.png") }).catch(() => {});
    throw e;
  } finally {
    await browser.close();
  }

  // Turn recording times into playing times, shortening the stretches marked as sped up.
  if (REHEARSE) return { name, seconds: 0, frames: shots.length, steps, problems, video: "rehearsal only" };
  const unit = shots.at(-1).at > 10_000 ? 1000 : 1;
  for (const c of cards) { // a card is a still picture: play it for its reading time, however long the work behind it took
    const to = shots.find((s) => s.at > c.from + 1.2 * unit && s.at >= c.end)?.at ?? c.end;
    fast.push({ from: c.from, to, factor: Math.max(0.05, (to - c.from) / unit / c.hold) });
  }
  const play = (t) => fast.reduce((s, f) => s - Math.max(0, Math.min(t, f.to) - f.from) * (1 - 1 / f.factor), t) / unit;
  const list = shots.map((s, i) => {
    const next = shots[i + 1];
    return `file 'frames/${s.file.split(/[\\/]/).at(-1)}'\nduration ${(next ? play(next.at) - play(s.at) : tail).toFixed(4)}`;
  });
  writeFileSync(join(dir, "frames.txt"), `${list.join("\n")}\nfile 'frames/${shots.at(-1).file.split(/[\\/]/).at(-1)}'\n`);
  const seconds = play(shots.at(-1).at) + tail;
  const result = { name, seconds: Math.round(seconds), frames: shots.length, steps: steps.map((s) => ({ ...s, at: +play(s.at).toFixed(1) })), problems };
  writeFileSync(join(dir, "steps.json"), `${JSON.stringify(result, null, 1)}\n`);
  const video = join(dir, `${name}.mp4`);
  ffmpeg(["-f", "concat", "-safe", "0", "-i", join(dir, "frames.txt"), "-vf", "scale=1920:1080:flags=lanczos,fps=30", "-c:v", "libx264", "-preset", process.env.DRAFT ? "veryfast" : "slow", "-threads", "4", "-crf", "32",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", "-t", seconds.toFixed(2), video]);
  return { ...result, video };
}

export function ffmpeg(args) {
  const r = spawnSync(process.env.FFMPEG ?? "ffmpeg", ["-y", "-v", "error", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.error?.message ?? r.stderr}`);
}
