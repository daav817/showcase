import type { ShowcaseApp } from "@/content/apps";

const demoLabel = { live: "Live", sandbox: "Try it", replay: "Interactive replay", walkthrough: "Walkthrough" } as const;

export function DemoBadge({ app }: { app: ShowcaseApp }) {
  const k = app.demo.kind;
  const cls =
    k === "live" ? "bg-green-ink text-white" : k === "sandbox" || k === "replay" ? "bg-cobalt text-white" : "border border-ink text-ink";
  return <span className={`px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${cls}`}>{demoLabel[k]}</span>;
}

export function DataBadge({ app }: { app: ShowcaseApp }) {
  return app.sensitivity === "sensitive" ? (
    <span className="bg-gold-light px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-gold-dark" title="Shown with synthetic data only">
      Synthetic data
    </span>
  ) : null;
}

export function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((i) => (
        <li key={i} className="border border-ink/25 bg-card px-2 py-0.5 text-xs">{i}</li>
      ))}
    </ul>
  );
}
