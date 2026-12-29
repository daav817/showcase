// npm run record -- sign      (add --headed to watch it)
import { record } from "./recorder.mjs";

const [name, ...flags] = process.argv.slice(2);
if (!name) throw new Error("Name a scene, for example: npm run record -- sign");
const { default: scene, width, dark } = await import(`./scenes/${name}.mjs`);
const r = await record(name, scene, { headed: flags.includes("--headed"), width, dark });
console.log(`${r.video}: ${r.seconds} seconds, ${r.frames} frames`);
for (const s of r.steps) console.log(`  ${String(s.at).padStart(5)}s  ${s.n}. ${s.text}`);
if (r.problems.length) console.log("Problems:\n  " + r.problems.join("\n  "));
