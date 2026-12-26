import Link from "next/link";
import type { ShowcaseApp } from "@/content/apps";
import { accent } from "@/lib/accents";
import { DataBadge, DemoBadge } from "./badges";

export function AppCard({ app, summary, index }: { app: ShowcaseApp; summary: string; index: number }) {
  const a = accent(index);
  return (
    <Link href={`/apps/${app.slug}`} className="group flex flex-col border-2 border-ink bg-card transition hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#111]">
      <div className={`h-2 ${a.bar}`} aria-hidden />
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-graphite">
          <span className={a.text}>{app.category}</span>
          <span>{app.status}</span>
        </div>
        <h3 className="display text-2xl group-hover:underline group-hover:decoration-4 group-hover:underline-offset-4">{app.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-graphite">{summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <DemoBadge app={app} />
          <DataBadge app={app} />
        </div>
      </div>
    </Link>
  );
}
