import Link from "next/link";
import type { ShowcaseApp } from "@/content/apps";
import type { CaseStudy } from "@/content/case-studies";
import { accent } from "@/lib/accents";
import { DataBadge, DemoBadge } from "./badges";

/** A project shown large on the home page: what it is, the problem, and what came of it. */
export function FeaturedCard({ app, study, index }: { app: ShowcaseApp; study: CaseStudy; index: number }) {
  const a = accent(index);
  return (
    <article className="border-2 border-ink bg-card">
      <div className={`h-2 ${a.bar}`} aria-hidden />
      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_1fr] lg:gap-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-graphite"><span className={a.text}>{app.category}</span> · {app.status}</p>
          <h3 className="display mt-2 text-3xl">
            <Link href={`/apps/${app.slug}`} className="hover:underline hover:decoration-4 hover:underline-offset-4">{app.name}</Link>
          </h3>
          <p className="mt-3 text-lg font-medium leading-snug">{study.headline}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2"><DemoBadge app={app} /><DataBadge app={app} /></div>
        </div>
        <div className="text-sm leading-relaxed sm:text-base">
          <p>{study.what}</p>
          {study.result && <p className="mt-3 border-l-4 border-gold pl-4"><strong className="font-semibold">{study.result.text}</strong> <span className="text-graphite">{study.result.basis}</span></p>}
          <p className="mt-4"><Link href={`/apps/${app.slug}`} className="font-semibold text-cobalt underline underline-offset-4">See how {app.name} works →</Link></p>
        </div>
      </div>
    </article>
  );
}
