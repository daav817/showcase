// Draws diagrams/<slug>.mmd (Mermaid) to public/diagrams/<slug>.svg. Run after changing a diagram:
//   npm run diagrams
// The site serves finished pictures, so visitors download no Mermaid code and the CSP stays strict.
// Mermaid is fetched by npx, or set MMDC to an installed mermaid-cli's src/cli.js.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// One colour per kind of part, the same on every diagram (legend: components/architecture-diagram.tsx).
const classes = `
  classDef person fill:#f7e08a,stroke:#6b4a06,stroke-width:2px,color:#111111
  classDef edge fill:#ffd2c2,stroke:#c23000,stroke-width:2px,color:#111111
  classDef app fill:#2340e0,stroke:#111111,stroke-width:2px,color:#ffffff
  classDef gate fill:#e63a00,stroke:#111111,stroke-width:2px,color:#111111
  classDef data fill:#bfe8cd,stroke:#0b7a3b,stroke-width:2px,color:#111111
  classDef ai fill:#e3d3fb,stroke:#5b2a9d,stroke-width:2px,color:#111111
  classDef ext fill:#ffffff,stroke:#55554f,stroke-width:2px,stroke-dasharray:5 4,color:#111111
`;
const tmp = mkdtempSync(join(tmpdir(), "diagrams-"));
for (const file of readdirSync("diagrams").filter((f) => f.endsWith(".mmd"))) {
  const slug = file.slice(0, -4);
  const source = readFileSync(join("diagrams", file), "utf8").replace(/\r\n/g, "\n");
  const input = join(tmp, file);
  const output = join("public", "diagrams", `${slug}.svg`);
  // "Title<br/>detail" in a box becomes a bold title over plain detail.
  const bold = source.replace(/(\[\(|\{\{|\[)"([^"<]+)(?:<br\/>([^"]+))?"/g, (m, open, title, detail) =>
    /subgraph/.test(m) ? m : `${open}"\`**${title}**${detail ? `\n${detail}` : ""}\`"`);
  writeFileSync(input, bold.replace(/(subgraph \w+\["?)`?"?`?\*\*([^*]+)\*\*`"/g, '$1$2"') + classes);
  const args = ["-i", input, "-o", output, "-c", "diagrams/theme.json", "-b", "transparent", "-I", `d-${slug}`];
  if (process.env.MMDC) execFileSync(process.execPath, [process.env.MMDC, ...args], { stdio: "inherit" });
  else execFileSync("npx", ["-y", "@mermaid-js/mermaid-cli@12", ...args], { stdio: "inherit", shell: process.platform === "win32" });
  // The content check compares this stamp with the source, so a stale picture fails the build.
  const stamp = createHash("sha256").update(source).digest("hex").slice(0, 16);
  // Group names go to the top left corner, clear of the arrows that enter from above.
  const svg = readFileSync(output, "utf8").replace(
    /(<g class="cluster[^>]*><rect[^>]*? x=")([\d.-]+)(" y=")([\d.-]+)("[^>]*>(?:<\/rect>)?<g class="cluster-label" transform="translate\()[\d.-]+, [\d.-]+/g,
    (_, a, x, b, y, c) => `${a}${x}${b}${y}${c}${+x + 10}, ${+y + 4}`);
  writeFileSync(output, svg.trimEnd() + `\n<!-- source ${stamp} -->\n`);
}
