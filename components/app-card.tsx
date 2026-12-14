import Link from "next/link";
import type { ShowcaseApp } from "@/content/apps";
import { DataBadge, DemoBadge } from "./badges";

export function AppCard({ app }: { app: ShowcaseApp }) {
  return (
    <Link
      href={`/apps/${app.slug}`}
      className="group flex flex-col rounded-2xl border border-white/5 bg-navy-900 p-6 transition hover:border-ember-500/40 hover:bg-navy-800"
    >
      <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
        <span>{app.category}</span>
        <span>{app.status}</span>
      </div>
      <h3 className="text-xl font-semibold text-white group-hover:text-ember-400">{app.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300">{app.tagline}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <DemoBadge app={app} />
        <DataBadge app={app} />
      </div>
    </Link>
  );
}
