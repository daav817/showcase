// Build-time guardrail: fails the build if showcase content could expose sensitive systems or data.
// Run: node scripts/check-content.mts   (Node 22.18+ strips TypeScript types natively)
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { apps } from "../content/apps.ts";
import { profile, stats, strengths } from "../content/profile.ts";
import * as platform from "../content/platform.ts";
import { diagrams } from "../content/diagrams.ts";
import * as research from "../content/research.ts";
import { gatewayCase } from "../content/gateway-case.ts";
import replay from "../content/gateway-replay.json" with { type: "json" };
import factoryReplay from "../content/factory-replay.json" with { type: "json" };
import demoVideos from "../content/demo-videos.json" with { type: "json" };
import overviewVideo from "../content/overview-video.json" with { type: "json" };
import { stackNotes } from "../content/stack-notes.ts";
import { caseStudies, featured } from "../content/case-studies.ts";
import { advisory, principles } from "../content/advisory.ts";

// Production hosts of sensitive apps: never linked from the showcase.
const SENSITIVE_HOSTS = ["ebroker.energiapower.llc", "crm.energiapower.llc", "investco.energiapower.llc", "dagmail.energiapower.llc"];
// Things that must never appear in public copy.
const FORBIDDEN = [
  { re: /\b(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}(?:\.\d{1,3})?\b/, why: "a private IP address" },
  { re: /\bnip\.io\b/i, why: "an internal nip.io hostname" },
  { re: /[A-Z0-9._%+-]+@(?!example\.(?:test|com|org)\b)[A-Z0-9.-]+\.[A-Z]{2,}/i, why: "an email address (only profile.email may appear)" },
  { re: /\b(?:sk|pk|ghp|gho|github_pat)_[A-Za-z0-9_]{10,}/, why: "something that looks like a secret" },
];

const errors: string[] = [];
const slugs = new Set<string>();

for (const app of apps) {
  const where = `[${app.slug}]`;
  if (slugs.has(app.slug)) errors.push(`${where} duplicate slug`);
  slugs.add(app.slug);

  if (app.sensitivity === "sensitive") {
    if (app.demo.kind === "live") errors.push(`${where} sensitive app cannot use a live demo`);
    for (const m of app.media) {
      if (!m.synthetic) errors.push(`${where} media ${m.src} must be captured from synthetic data (synthetic: true)`);
    }
  }
  if (app.demo.kind === "live" && !app.demo.url) errors.push(`${where} live demo needs a url`);

  for (const m of app.media) {
    if (!m.src.startsWith(`/media/${app.slug}/`)) errors.push(`${where} media ${m.src} must live under /media/${app.slug}/`);
    else if (!existsSync(join("public", m.src))) errors.push(`${where} media file missing: public${m.src}`);
    if (!m.alt.trim()) errors.push(`${where} media ${m.src} needs alt text`);
  }

  let text = JSON.stringify(app);
  if (profile.email) text = text.split(profile.email).join("");
  for (const host of SENSITIVE_HOSTS) if (text.includes(host)) errors.push(`${where} references sensitive host ${host}`);
  for (const f of FORBIDDEN) if (f.re.test(text)) errors.push(`${where} contains ${f.why}`);
}

// Profile and platform copy get the same scan. The one allowed address is profile.email.
const scan = (where: string, value: unknown) => {
  let text = JSON.stringify(value);
  if (profile.email) text = text.split(profile.email).join("");
  for (const host of SENSITIVE_HOSTS) if (text.includes(host)) errors.push(`${where} references sensitive host ${host}`);
  for (const f of FORBIDDEN) if (f.re.test(text)) errors.push(`${where} contains ${f.why}`);
};
scan("[profile]", { ...profile, email: "" });
scan("[strengths]", strengths);
scan("[stats]", { stats });
scan("[case studies]", caseStudies);
scan("[advisory]", { advisory, principles });
scan("[platform]", platform);
scan("[stack-notes]", stackNotes);
scan("[diagrams]", diagrams);
scan("[research]", research);
scan("[gateway case]", gatewayCase);
// The replay is made-up data. Its addresses end in .example, which is reserved and can never be real.
scan("[gateway replay]", JSON.parse(JSON.stringify(replay).replace(/[\w.+-]+@[\w.-]+\.example\b/gi, "made-up address")));
scan("[factory replay]", JSON.parse(JSON.stringify(factoryReplay).replace(/[\w.+-]+@[\w.-]+\.example\b/gi, "made-up address")));
// Demo videos: made-up data only, and each has its file, its cover and its written steps.
const videos = { ...demoVideos, overview: overviewVideo }; // the overview is on the home page
scan("[demo videos]", videos);
for (const [slug, video] of Object.entries(videos)) {
  if (slug !== "overview" && !slugs.has(slug)) errors.push(`[demo videos] ${slug} is not a project`);
  for (const f of ["demo.mp4", "demo-cover.webp"]) if (!existsSync(join("public/media", slug, f))) errors.push(`[demo videos] public/media/${slug}/${f} is missing`);
  const file = join("public/media", slug, "demo.mp4");
  if (existsSync(file)) {
    const version = createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 8);
    if (video.version !== version) errors.push(`[demo videos] ${slug} has a new video: set its version to "${version}", or viewers may get the old one`);
  }
  if (video.steps.length === 0) errors.push(`[demo videos] ${slug} needs written steps`);
}
// Every app has a plain-language summary, and its chosen screenshots exist.
for (const app of apps) {
  const study = caseStudies[app.slug];
  if (!study) { errors.push(`[${app.slug}] needs a summary in content/case-studies.ts`); continue; }
  for (const src of study.proof) if (!app.media.some((m) => m.src === src)) errors.push(`[${app.slug}] summary shows ${src}, which is not one of its media items`);
}
for (const slug of [...Object.keys(caseStudies), ...featured]) if (!slugs.has(slug)) errors.push(`[case studies] unknown app ${slug}`);
// Every app has a diagram, and its picture was drawn from the current Mermaid source.
for (const slug of slugs) {
  const source = join("diagrams", `${slug}.mmd`), picture = join("public", "diagrams", `${slug}.svg`);
  if (!diagrams[slug]?.steps.length) errors.push(`[${slug}] diagram needs a caption and steps in content/diagrams.ts`);
  if (!existsSync(source) || !existsSync(picture)) { errors.push(`[${slug}] needs ${source} and ${picture}`); continue; }
  const text = readFileSync(source, "utf8").replace(/\r\n/g, "\n");
  scan(`[diagram ${slug}]`, text);
  const stamp = createHash("sha256").update(text).digest("hex").slice(0, 16);
  if (!readFileSync(picture, "utf8").includes(`<!-- source ${stamp} -->`)) errors.push(`[${slug}] diagram picture is out of date: run npm run diagrams`);
}
if (profile.email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(profile.email)) errors.push("[profile] email is not a valid address");
if (profile.linkedin && !/^https:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/.test(profile.linkedin)) errors.push("[profile] linkedin must be https://www.linkedin.com/in/<handle>");
for (const s of strengths) for (const e of s.evidence) {
  if (e !== "platform" && !slugs.has(e)) errors.push(`[strengths] "${s.title}" points to unknown app ${e}`);
}
for (const app of apps) {
  if (!app.role?.did?.length) errors.push(`[${app.slug}] needs a "What I did" role section`);
  for (const k of ["architecture", "operations", "quality", "security"] as const)
    if (!app[k]?.length) errors.push(`[${app.slug}] needs at least one ${k} item`);
  for (const layer of app.stack) for (const item of layer.items)
    if (!stackNotes[app.slug]?.[item]) errors.push(`[${app.slug}] stack item "${item}" has no note in content/stack-notes.ts`);
}

if (errors.length) {
  console.error(`\nShowcase content check FAILED (${errors.length}):\n - ` + errors.join("\n - ") + "\n");
  process.exit(1);
}
console.log(`Showcase content check passed: ${apps.length} apps.`);
