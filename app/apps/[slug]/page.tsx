import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apps, getApp } from "@/content/apps";
import { Chips, DataBadge, DemoBadge } from "@/components/badges";
import { Flow } from "@/components/flow";
import { MediaGallery } from "@/components/media-gallery";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return apps.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getApp((await params).slug);
  return app ? { title: app.name, description: app.tagline } : {};
}

export default async function AppPage({ params }: Props) {
  const app = getApp((await params).slug);
  if (!app) notFound();

  return (
    <article className="mx-auto max-w-6xl px-6 py-14">
      <Link href="/#apps" className="text-sm text-slate-400 hover:text-white">← All work</Link>

      <header className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <p className="text-sm text-ember-400">{app.category} · {app.status}</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-white">{app.name}</h1>
          <p className="mt-3 text-xl text-slate-300">{app.tagline}</p>
          <p className="mt-6 leading-relaxed text-slate-300">{app.summary}</p>
        </div>
        <aside className="h-fit rounded-2xl border border-white/5 bg-navy-900 p-5">
          <div className="flex gap-2"><DemoBadge app={app} /><DataBadge app={app} /></div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{app.demo.note}</p>
          {app.demo.kind !== "walkthrough" && app.demo.url && (
            <a href={app.demo.url} className="mt-4 inline-block rounded-lg bg-ember-500 px-4 py-2 text-sm font-medium text-white hover:bg-ember-400">
              {app.demo.kind === "live" ? "Open live app ↗" : "Try the sandbox ↗"}
            </a>
          )}
          {app.demo.planned && app.demo.planned !== app.demo.kind && (
            <p className="mt-3 text-xs text-slate-500">Next: an interactive {app.demo.planned}.</p>
          )}
        </aside>
      </header>

      <section className="mt-12 rounded-2xl border border-ember-500/20 bg-ember-500/5 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold text-white">What I did</h2>
          <p className="text-sm text-slate-400">{app.role.timeline}</p>
        </div>
        <p className="mt-1 text-sm text-ember-400">{app.role.title}</p>
        <ul className="mt-4 space-y-2">
          {app.role.did.map((d) => (
            <li key={d} className="flex gap-2 text-slate-300"><span className="text-ember-400">▸</span>{d}</li>
          ))}
        </ul>
      </section>

      <section className="mt-12"><MediaGallery app={app} /></section>

      {app.workflow && (
        <section className="mt-14">
          <h2 className="mb-4 text-xl font-semibold text-white">How it flows</h2>
          <Flow steps={app.workflow} />
        </section>
      )}

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl font-semibold text-white">The problem</h2>
          <p className="leading-relaxed text-slate-300">{app.problem}</p>
          <h2 className="mb-3 mt-10 text-xl font-semibold text-white">Highlights</h2>
          <ul className="space-y-2">
            {app.highlights.map((h) => (
              <li key={h} className="flex gap-2 text-slate-300"><span className="text-ember-400">▸</span>{h}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-semibold text-white">Stack</h2>
          <dl className="space-y-3">
            {app.stack.map((s) => (
              <div key={s.layer} className="grid grid-cols-[110px_1fr] items-start gap-3">
                <dt className="pt-0.5 text-sm text-slate-400">{s.layer}</dt>
                <dd><Chips items={s.items} /></dd>
              </div>
            ))}
          </dl>
          <h2 className="mb-3 mt-10 text-xl font-semibold text-white">Architecture</h2>
          <ul className="space-y-2">
            {app.architecture.map((e) => (
              <li key={e} className="flex gap-2 text-slate-300"><span className="text-slate-500">—</span>{e}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-14 grid gap-5 lg:grid-cols-3">
        {[
          { title: "How it runs", tag: "Operations", items: app.operations },
          { title: "How it's tested", tag: "Quality", items: app.quality },
          { title: "How it's protected", tag: "Security", items: app.security },
        ].map((b) => (
          <div key={b.tag} className="rounded-2xl border border-white/5 bg-navy-900 p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-ember-400">{b.tag}</p>
            <h2 className="mt-1 text-lg font-semibold text-white">{b.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {b.items.map((i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-300"><span className="text-ember-400">▸</span>{i}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </article>
  );
}
