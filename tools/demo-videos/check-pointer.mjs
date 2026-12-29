// The pointer's tip must stay still through a click. Run: node check-pointer.mjs
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1152, height: 648 } });
const overlay = readFileSync(new URL(process.argv[2] ?? "./overlay.js", import.meta.url), "utf8");
await page.route("**/*", (r) => r.fulfill({ contentType: "text/html", body: "<h1>test</h1>" }));
await page.goto("http://pointer.test/");
await page.evaluate(overlay);
const drift = await page.evaluate(async () => {
  const tip = () => { const r = document.querySelector("div[popover]").shadowRoot.querySelector(".ptr").getBoundingClientRect(), k = r.width / 34; return [r.left + 5 * k, r.top + 3 * k, k]; };
  await window.__dv.move(900, 500, 200);
  const rest = tip();
  window.__dv.click();
  let far = 0, small = 1;
  for (const t0 = performance.now(); performance.now() - t0 < 500;) {
    await new Promise(requestAnimationFrame);
    const [x, y, k] = tip();
    far = Math.max(far, Math.hypot(x - rest[0], y - rest[1]));
    small = Math.min(small, k);
  }
  return { rest, far, small };
});
await browser.close();
console.log(drift);
if (drift.far > 0.5 || Math.abs(drift.rest[0] - 900) > 0.5 || drift.small > 0.95) { console.log("FAILED"); process.exit(1); }
console.log("the tip stays still");
