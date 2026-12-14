import type { ShowcaseApp } from "@/content/apps";

const demoLabel = { live: "Live", sandbox: "Sandbox", walkthrough: "Walkthrough" } as const;

export function DemoBadge({ app }: { app: ShowcaseApp }) {
  const k = app.demo.kind;
  const cls =
    k === "live"
      ? "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30"
      : k === "sandbox"
        ? "bg-sky-500/15 text-sky-300 ring-sky-400/30"
        : "bg-white/5 text-slate-300 ring-white/10";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs ring-1 ${cls}`}>{demoLabel[k]}</span>;
}

export function DataBadge({ app }: { app: ShowcaseApp }) {
  return app.sensitivity === "sensitive" ? (
    <span className="rounded-full bg-ember-500/15 px-2.5 py-0.5 text-xs text-ember-400 ring-1 ring-ember-500/30" title="Shown with synthetic data only">
      Synthetic data
    </span>
  ) : null;
}

export function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((i) => (
        <li key={i} className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-slate-300">{i}</li>
      ))}
    </ul>
  );
}
