import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apps, getApp } from "@/content/apps";
import { caseStudies } from "@/content/case-studies";
import demoVideos from "@/content/demo-videos.json";
import { DataBadge, DemoBadge } from "@/components/badges";
import { DemoVideo, type DemoVideoInfo } from "@/components/demo-video";
import { Flow } from "@/components/flow";
import { FactoryReplay } from "@/components/factory-replay";
import { GatewayReplay } from "@/components/gateway-replay";
import { GatewayCase } from "@/components/gateway-case";
import { GatewayTampering } from "@/components/gateway-tampering";
import { MarginArt } from "@/components/margin-art";
import { MediaGallery } from "@/components/media-gallery";
import { TechnicalDetails } from "@/components/technical-details";
import { TitleReminder } from "@/components/title-reminder";
import { ToTop } from "@/components/to-top";
import { TechChips } from "@/components/tech-chips";
import { diagrams } from "@/content/diagrams";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { stackNotes } from "@/content/stack-notes";
import { accents } from "@/lib/accents";
import { appAccent } from "@/lib/app-accent";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return apps.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const app = getApp((await params).slug);
  return app ? { title: app.name, description: caseStudies[app.slug].headline } : {};
}

export default async function AppPage({ params }: Props) {
  const app = getApp((await params).slug);
  if (!app) notFound();
  const study = caseStudies[app.slug];
  const color = appAccent(app.slug); // the same colour as its tile on the home page
  const video = (demoVideos as Record<string, DemoVideoInfo>)[app.slug];
  const isReplay = app.demo.kind === "replay";
  const isGateway = app.slug === "agent-clearance-gateway"; // has its own page layout
  const proof = study.proof.map((src) => app.media.find((m) => m.src === src)!);
  const moreMedia = app.media.filter((m) => !study.proof.includes(m.src));

  return (
    <article className="relative mx-auto max-w-6xl px-6 py-14">
      <MarginArt slug={app.slug} />
      <TitleReminder key={app.slug} name={app.name} titleId="project-title" barClass={color.bar} textClass={color.text} />
      <Link href="/#apps" className="text-sm font-semibold hover:text-signal-ink">← All work</Link>

      <div className={`mt-6 h-2 ${color.bar}`} aria-hidden />
      <header className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-graphite">{app.category} · {app.status}</p>
          <h1 id="project-title" className={`display mt-3 text-5xl sm:text-6xl ${color.text}`}>{app.name}</h1>
          <p className="mt-4 text-xl font-medium">{study.headline}</p>
          <p className="mt-4 text-sm text-graphite">{app.role.title} · {app.role.timeline}</p>
          <p className="mt-4 text-sm">
            For engineers: <a href="#technical" className="font-semibold text-cobalt underline underline-offset-4">go to the technical detail ↓</a>
          </p>
        </div>
        <aside className="h-fit border-2 border-ink bg-card p-5">
          <div className="flex gap-2"><DemoBadge app={app} /><DataBadge app={app} /></div>
          <p className="mt-3 text-sm leading-relaxed text-graphite">{app.demo.note}</p>
          {isReplay && (
            <a href={app.demo.url} data-demo={app.slug} className="mt-4 inline-block bg-cobalt px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-deep">Go to the demo ↓</a>
          )}
          {(app.demo.kind === "live" || app.demo.kind === "sandbox") && app.demo.url && (
            <a href={app.demo.url} target="_blank" rel="noopener noreferrer" data-demo={app.slug} className="mt-4 inline-block bg-cobalt px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-deep">
              {app.demo.kind === "live" ? "Open live app ↗" : "Try it ↗"}
            </a>
          )}
          {video && <DemoVideo slug={app.slug} title={`${app.name} demo video`} video={video} barClass={color.bar} />}
          <p className="mt-4 border-t border-ink/20 pt-3 text-sm">
            {app.source ? (
              <a href={app.source} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4 hover:text-signal-ink">
                View the code on GitHub ↗
              </a>
            ) : (
              <>Private code. <Link href="/contact" className="font-semibold underline underline-offset-4 hover:text-signal-ink">Ask for a code walkthrough</Link>.</>
            )}
          </p>
          {app.demo.planned && app.demo.planned !== app.demo.kind && (
            <p className="mt-3 text-xs text-graphite">Next: an interactive {app.demo.planned}.</p>
          )}
        </aside>
      </header>

      {isGateway ? (
        <>
          <GatewayCase />
          <section id="demo" className="mt-12 scroll-mt-36">
            <h2 className="display mb-4 text-2xl">See it work</h2>
            <GatewayReplay barClass={color.bar} />
            <ToTop />
          </section>
          <GatewayTampering />
          <section className="mt-12">
            <h2 className="display text-2xl">From the test report</h2>
            <p className="mb-4 mt-3 max-w-3xl leading-relaxed">
              The gateway has no screens of its own. These pictures show the report its test run writes. The lender and its customers are made up. The
              report calls the separate record keeper the custodian.
            </p>
            <MediaGallery app={app} media={proof} />
            <ToTop />
          </section>
        </>
      ) : (
        <>
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <section>
              <h2 className="display text-2xl">The problem</h2>
              <p className="mt-3 leading-relaxed">{app.problem}</p>
            </section>
            <section>
              <h2 className="display text-2xl">What it does</h2>
              <p className="mt-3 leading-relaxed">{study.what}</p>
              {study.result && (
                <p className="mt-4 border-l-4 border-gold bg-gold-light/40 p-4 leading-relaxed">
                  <strong className="font-semibold">{study.result.text}</strong> <span className="text-sm">{study.result.basis}</span>
                </p>
              )}
            </section>
          </div>
          <section className="mt-12">
            <h2 className="display text-2xl">How it&apos;s controlled</h2>
            <dl className="mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-2">
              {study.controls.map((c) => (
                <div key={c.title} className="border-l-4 border-cobalt pl-4">
                  <dt className="font-bold">{c.title}</dt>
                  <dd className="mt-1 leading-relaxed">{c.body}</dd>
                </div>
              ))}
            </dl>
            <ToTop />
          </section>
          <section className="mt-12">
            <h2 className="display text-2xl">How it&apos;s tested</h2>
            <p className="mt-3 max-w-3xl leading-relaxed">{study.testing}</p>
          </section>
          <section className="mt-12"><MediaGallery app={app} media={proof} /><ToTop /></section>
          {app.slug === "agent-factory" && (
            <section id="demo" className="mt-12 scroll-mt-36">
              <h2 className="display mb-4 text-2xl">See it work</h2>
              <FactoryReplay barClass={color.bar} />
              <ToTop />
            </section>
          )}
        </>
      )}

      {app.workflow && (
        <section className="mt-14">
          <h2 className="display mb-4 text-2xl">Workflow</h2>
          <Flow steps={app.workflow} />
          <ToTop />
        </section>
      )}

      <TechnicalDetails name={app.name}>
        <p className="max-w-3xl leading-relaxed">{app.summary}</p>
        <section className="mt-10">
          <h3 className="display text-2xl">What I did</h3>
          <ul className="mt-4 space-y-2">
            {app.role.did.map((d) => <li key={d} className="flex gap-2"><span className="text-gold-dark">■</span>{d}</li>)}
          </ul>
          <ToTop />
        </section>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <h3 className="display mb-4 text-2xl">Highlights</h3>
          <ul className="space-y-2">
            {app.highlights.map((h) => (
              <li key={h} className="flex gap-2"><span className="text-signal-ink">■</span>{h}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="display text-2xl">Stack</h3>
          <p className="mb-4 mt-1 text-xs font-semibold uppercase tracking-wide text-graphite">Click a technology to see how it is used here</p>
          <dl className="space-y-3">
            {app.stack.map((s) => (
              <div key={s.layer} className="grid grid-cols-[110px_1fr] items-start gap-3">
                <dt className="pt-0.5 text-sm font-semibold">{s.layer}</dt>
                <dd>
                  <TechChips
                    pillar={`${app.name} · ${s.layer}`}
                    items={s.items.map((name) => ({ name, role: stackNotes[app.slug]?.[name] ?? "" }))}
                    barClass={accents[2].bar}
                  />
                </dd>
              </div>
            ))}
          </dl>
          <h3 className="display mb-2 mt-10 text-2xl">Architecture</h3>
          <ArchitectureDiagram slug={app.slug} name={app.name} diagram={diagrams[app.slug]} />
          <ul className="space-y-2">
            {app.architecture.map((e) => (
              <li key={e} className="flex gap-2"><span className="font-bold text-cobalt">—</span>{e}</li>
            ))}
          </ul>
        </section>
      </div>
      <ToTop />

      <section className="mt-14 grid gap-5 lg:grid-cols-3">
        {[
          { title: "How it runs", tag: "Operations", items: app.operations, a: accents[0] },
          { title: "How it's tested", tag: "Quality", items: app.quality, a: accents[3] },
          { title: "How it's protected", tag: "Security", items: app.security, a: accents[1] },
        ].map((b) => (
          <div key={b.tag} className="border-2 border-ink bg-card">
            <div className={`h-2 ${b.a.bar}`} aria-hidden />
            <div className="p-6">
            <p className={`text-xs font-bold uppercase tracking-widest ${b.a.text}`}>{b.tag}</p>
            <h3 className="mt-1 text-lg font-bold">{b.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {b.items.map((i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed"><span className={b.a.text}>■</span>{i}</li>
              ))}
            </ul>
            </div>
          </div>
        ))}
      </section>
      <ToTop />
      {moreMedia.length > 0 && (
        <section className="mt-12">
          <h3 className="display mb-4 text-2xl">More screens</h3>
          <MediaGallery app={app} media={moreMedia} />
          <ToTop />
        </section>
      )}
      </TechnicalDetails>
    </article>
  );
}
