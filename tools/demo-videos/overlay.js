// Runs inside the recorded page: the pointer, highlight, callout bubble and title card. It never touches the app itself.
(() => {
  if (window.top !== window || window.__dv) return;
  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; font-family: "Segoe UI", Arial, sans-serif; }
    .ptr { position: fixed; left: 0; top: 0; width: 34px; height: 34px; z-index: 2; filter: drop-shadow(0 2px 3px rgba(0,0,0,.45)); transform-origin: 5px 3px; will-change: translate; }
    .ring { position: fixed; border: 4px solid #d63a00; border-radius: 8px; box-shadow: 0 0 0 9999px rgba(17,17,17,.34); opacity: 0; transition: opacity .25s; z-index: 1; }
    .ring.on { opacity: 1; }
    .bub { position: fixed; z-index: 3; width: max-content; max-width: 430px; background: #111; color: #fbfaf7; border: 3px solid #fbfaf7; border-radius: 10px; padding: 14px 20px 16px;
      font-size: 24px; line-height: 1.32; font-weight: 600; box-shadow: 0 10px 30px rgba(0,0,0,.4); opacity: 0; transform: translateY(8px); transition: opacity .25s, transform .25s; }
    .bub.on { opacity: 1; transform: none; }
    .bub i { position: absolute; width: 20px; height: 20px; background: #111; border: 3px solid #fbfaf7; border-width: 3px 0 0 3px; }
    .bub b { display: block; color: #f0b429; font-size: 17px; font-weight: 700; margin-bottom: 3px; }
    .dot { position: fixed; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; border: 5px solid #d63a00; z-index: 4; }
    .tag { position: fixed; right: 18px; bottom: 16px; z-index: 4; background: #f0b429; color: #111; font-size: 20px; font-weight: 700; padding: 6px 14px; border-radius: 6px; display: none; }
    .tag.on { display: block; }
    .card { position: fixed; inset: 0; z-index: 6; display: grid; place-items: center; background: rgba(24,30,44,.26); backdrop-filter: blur(7px); opacity: 0; transition: opacity .35s; }
    .card.on { opacity: 1; }
    .card.now { transition: none; }
    .win { width: 760px; max-width: 86vw; background: #111; color: #fbfaf7; border: 3px solid #fbfaf7; border-radius: 14px; padding: 26px 34px 28px; box-shadow: 0 18px 50px rgba(0,0,0,.35); }
    .win b { display: block; color: #f0b429; font-size: 18px; font-weight: 700; margin-bottom: 4px; }
    .win h1 { font-size: 38px; line-height: 1.15; margin: 0 0 12px; font-weight: 700; }
    .win p { font-size: 23px; line-height: 1.4; margin: 0 0 8px; color: #e9e6de; font-weight: 500; }
    .win p.small { font-size: 18px; color: #c4c0b6; margin-top: 12px; }
    .flow { display: flex; align-items: center; gap: 14px; margin: 18px 0 6px; font-size: 20px; font-weight: 700; }
    .flow span { flex: none; font-size: 30px; color: #f0b429; }
    .flow div { flex: 1; border: 3px solid #a9a59b; border-radius: 8px; padding: 14px 16px; text-align: center; white-space: pre-line; line-height: 1.35; }
    .flow div.main { border-color: #f0b429; background: #f0b429; color: #111; }
    .win ol { list-style: none; display: flex; gap: 8px; margin: 18px 0 0; padding: 0; }
    .win li { flex: 1; font-size: 15px; font-weight: 600; color: #a9a59b; border-top: 5px solid #4a4a48; padding-top: 7px; }
    .win li.done { color: #fbfaf7; border-color: #f0b429; }
    .win li.now { color: #fbfaf7; border-color: #d63a00; }
    :host(.dark) .ring { box-shadow: 0 0 0 9999px rgba(17,17,17,.1); border-color: #ff5a1f; }
    :host(.dark) .card { background: rgba(150,162,188,.42); }
    [hidden] { display: none !important; }`;
  const host = document.createElement("div");
  host.setAttribute("popover", "manual"); // the top layer keeps it above the app's own windows
  Object.assign(host.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", border: "0", padding: "0", margin: "0", background: "none", pointerEvents: "none", overflow: "visible" });
  host.classList.toggle("dark", !!window.__dvDark); // dark apps: lift the page behind a window instead of dimming it more
  const root = host.attachShadow({ mode: "open" });
  const sheet = new CSSStyleSheet();
  const K = innerWidth / 1152; // wider scenes are shrunk more, so everything here is drawn larger to match
  sheet.replaceSync(CSS.replace(/([\d.]+)px/g, (_, n) => `${n * K}px`));
  root.adoptedStyleSheets = [sheet];
  const el = (cls, tag = "div") => root.appendChild(Object.assign(document.createElement(tag), { className: cls }));
  const ring = el("ring"), bub = el("bub"), tag = el("tag"), card = el("card");
  const NS = "http://www.w3.org/2000/svg";
  const ptr = document.createElementNS(NS, "svg");
  ptr.setAttribute("viewBox", "0 0 24 24");
  ptr.setAttribute("class", "ptr");
  const path = document.createElementNS(NS, "path");
  for (const [k, v] of Object.entries({ d: "M4 2v17l4.6-4.2 2.9 6.7 3-1.3-2.9-6.6H18z", fill: "#fff", stroke: "#111", "stroke-width": "1.6", "stroke-linejoin": "round" })) path.setAttribute(k, v);
  ptr.append(path);
  ptr.setAttribute("hidden", "");
  root.append(ptr);

  const KEY = "demo-video-window";
  let at = { x: 640, y: 380 };
  const show = () => {
    if (!host.isConnected) document.documentElement.append(host);
    try { host.hidePopover(); } catch {}
    try { host.showPopover(); } catch {}
  };
  // Position goes in `translate`, not `transform`: the click's scale would multiply that and throw the pointer across the screen.
  const put = (x, y) => { at = { x, y }; ptr.style.translate = `${x - 5 * K}px ${y - 3 * K}px`; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  window.__dv = {
    ready() { show(); },
    /** For a scene that shows both light and dark apps. */
    dark(on) { host.classList.toggle("dark", on); },
    place(x, y) { show(); put(x, y); ptr.removeAttribute("hidden"); },
    async move(x, y, ms) {
      show();
      ptr.removeAttribute("hidden");
      const from = { ...at }, t0 = performance.now(), bend = Math.min(40, Math.hypot(x - from.x, y - from.y) / 10);
      await new Promise((done) => {
        const step = (now) => {
          const k = Math.min(1, Math.max(0, (now - t0) / ms)), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
          put(from.x + (x - from.x) * e, from.y + (y - from.y) * e - Math.sin(Math.PI * e) * bend);
          if (k < 1) requestAnimationFrame(step); else done();
        };
        requestAnimationFrame(step);
      });
    },
    click() {
      const d = el("dot");
      d.style.left = `${at.x}px`; d.style.top = `${at.y}px`;
      d.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(1.5)", opacity: 0 }], { duration: 480, easing: "ease-out" }).onfinish = () => d.remove();
      ptr.animate([{ scale: 1 }, { scale: 0.82 }, { scale: 1 }], { duration: 240 });
    },
    /** A bubble beside a box ({x, y, width, height}), or in the lower middle when there is none. */
    async say(text, label, box, side) {
      show();
      const W = innerWidth, H = innerHeight, gap = 26 * K, tip = `${-13 * K}px`;
      bub.replaceChildren();
      if (label) bub.append(Object.assign(document.createElement("b"), { textContent: label }));
      bub.append(document.createTextNode(text));
      bub.style.left = bub.style.top = "0px";
      const { offsetWidth: w, offsetHeight: h } = bub, clamp = (v, max) => Math.max(14, Math.min(v, max - 14));
      if (!box) {
        ring.classList.remove("on");
        bub.style.left = `${(W - w) / 2}px`; bub.style.top = `${H - h - 40}px`;
      } else {
        const p = 8, b = { l: box.x - p, t: box.y - p, r: box.x + box.width + p, b: box.y + box.height + p };
        Object.assign(ring.style, { left: `${b.l}px`, top: `${b.t}px`, width: `${b.r - b.l}px`, height: `${b.b - b.t}px` });
        ring.classList.add("on");
        const fits = { right: W - b.r - gap - 14 >= w, left: b.l - gap - 14 >= w, bottom: H - b.b - gap - 14 >= h, top: b.t - gap - 14 >= h };
        const pick = [side, "right", "left", "bottom", "top"].find((s) => s && fits[s]);
        const cx = (b.l + b.r) / 2, cy = (b.t + b.b) / 2, arrow = document.createElement("i");
        let x, y;
        if (pick === "right" || pick === "left") {
          x = pick === "right" ? b.r + gap : b.l - gap - w; y = clamp(cy - h / 2, H - h);
          Object.assign(arrow.style, { top: `${Math.max(12, Math.min(cy - y - 13 * K, h - 36 * K))}px`, [pick === "right" ? "left" : "right"]: tip, transform: `rotate(${pick === "right" ? -45 : 135}deg)` });
        } else if (pick) {
          y = pick === "bottom" ? b.b + gap : b.t - gap - h; x = clamp(cx - w / 2, W - w);
          Object.assign(arrow.style, { left: `${Math.max(12, Math.min(cx - x - 13 * K, w - 36 * K))}px`, [pick === "bottom" ? "top" : "bottom"]: tip, transform: `rotate(${pick === "bottom" ? 45 : 225}deg)` });
        } else { x = clamp(W - w, W - w); y = clamp(H - h, H - h); arrow.hidden = true; }
        bub.append(arrow);
        bub.style.left = `${x}px`; bub.style.top = `${y}px`;
      }
      bub.classList.add("on");
      const r = bub.getBoundingClientRect();
      return { inside: r.left >= 0 && r.top >= 0 && r.right <= W && r.bottom <= H };
    },
    async hush() { bub.classList.remove("on"); ring.classList.remove("on"); await wait(260); },
    tag(text) { show(); tag.textContent = text || ""; tag.classList.toggle("on", !!text); },
    /** A window over the blurred page: { label, title, lines, flow, small, stages, stage }. Nothing closes it. It stays up when the page changes. */
    async card(c, now) {
      show();
      card.classList.toggle("now", !!now);
      if (!c) { sessionStorage.removeItem(KEY); card.classList.remove("on"); return wait(380); }
      sessionStorage.setItem(KEY, JSON.stringify(c));
      const make = (t, textContent, className = "") => Object.assign(document.createElement(t), { textContent, className });
      const win = make("div", "", "win");
      if (c.color) win.style.borderTop = `${12 * K}px solid ${c.color}`;
      if (c.label) win.append(make("b", c.label));
      win.append(make("h1", c.title), ...(c.lines ?? []).map((t) => make("p", t)));
      if (c.flow) { // boxes joined by arrows; the middle one is what the story is about
        const row = make("div", "", "flow");
        c.flow.forEach((s, i) => row.append(...(i ? [make("span", "→")] : []), make("div", s, i === 1 ? "main" : "")));
        win.append(row);
      }
      if (c.small) win.append(make("p", c.small, "small"));
      if (c.stages) {
        const list = make("ol", "");
        list.append(...c.stages.map((s, i) => make("li", s, i < c.stage ? "done" : i === c.stage ? "now" : "")));
        win.append(list);
      }
      card.replaceChildren(win);
      card.classList.add("on");
      return wait(380);
    },
  };
  const open = () => { const c = sessionStorage.getItem(KEY); if (c) window.__dv.card(JSON.parse(c), true); };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", open); else open();
})();
