import Link from "next/link";
import { apps } from "@/content/apps";
import { principles } from "@/content/advisory";
import { caseStudies, featured, statusMeaning } from "@/content/case-studies";
import { profile, stats, strengths } from "@/content/profile";
import overviewVideo from "@/content/overview-video.json";
import { DemoVideo } from "@/components/demo-video";
import { ToTop } from "@/components/to-top";
import { AppCard } from "@/components/app-card";
import { FeaturedCard } from "@/components/featured-card";
import { accent } from "@/lib/accents";

const evidenceLink = (slug: string) =>
  slug === "platform"
    ? { href: "/platform", label: "Platform" }
    : { href: `/apps/${slug}`, label: apps.find((a) => a.slug === slug)?.name ?? slug };

const featuredApps = featured.map((slug) => apps.find((a) => a.slug === slug)!);
const otherApps = apps.filter((a) => !featured.includes(a.slug));

export default function Home() {
  return (
    <>
      <section className="mx-auto flex max-w-6xl flex-col-reverse gap-8 px-6 pb-10 pt-10 sm:gap-12 sm:pt-14 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <p className="display gold-name gold-small text-[2.1rem] leading-none sm:text-5xl"><span className="gold-line">{profile.title}</span></p>
          <h1 className="display mt-8 max-w-3xl text-3xl leading-[1.08] sm:text-4xl lg:text-5xl">{profile.headline}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl">{profile.intro}</p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-semibold">
            {profile.roles.map((r, i) => (
              <li key={r} className="flex items-center gap-2 whitespace-nowrap">
                <span className={`inline-block h-2 w-2 ${accent(i).bar}`} aria-hidden />{r}
              </li>
            ))}
          </ul>
        </div>
        <div className="shrink-0 md:mt-2 md:w-64">
          <div className="backlight w-fit">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={profile.photo}
              alt={`Portrait of ${profile.name}`}
              width={400}
              height={400}
              className="block h-32 w-32 border-[3px] border-ink object-cover sm:h-48 sm:w-48 md:h-64 md:w-64"
            />
          </div>
          <div className="relative mt-8">
            <DemoVideo slug="overview" title="Project overview" label="Watch the project overview" video={overviewVideo} barClass={accent(0).bar} />
          </div>
        </div>
      </section>

      <nav aria-label="Where to start" className="mx-auto grid max-w-6xl gap-5 px-6 pb-12 sm:grid-cols-2">
        {profile.paths.map((p, i) => (
          <Link key={p.href} href={p.href} className="group flex flex-col border-2 border-ink bg-card p-5 transition hover:shadow-[6px_6px_0_0_#111]">
            <span className="text-lg font-bold">{p.title}</span>
            <span className="mt-1 flex-1 leading-relaxed text-graphite">{p.body}</span>
            <span className={`mt-3 font-semibold underline underline-offset-4 ${accent(i).text}`}>{p.label} →</span>
          </Link>
        ))}
      </nav>

      <section aria-label="In numbers" className="mx-auto max-w-6xl px-6">
        <dl className="grid border-y-[3px] border-ink sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label} className={`flex flex-col-reverse justify-end py-4 sm:py-5 ${i > 0 ? "border-t border-ink" : ""} ${i === 1 ? "sm:border-t-0" : ""} ${i % 2 ? "sm:border-l sm:pl-6" : "sm:pr-6"} lg:border-t-0 ${i === 2 ? "lg:border-l lg:pl-6" : ""}`}>
              <dt className="mt-1 text-sm font-medium leading-snug lg:pr-4">
                {s.label}
                {s.app && (
                  <Link href={evidenceLink(s.app).href} className={`mt-2 block w-fit font-semibold underline underline-offset-4 ${accent(i).text}`}>{evidenceLink(s.app).label} →</Link>
                )}
              </dt>
              <dd className={`display text-4xl tabular-nums ${accent(i).text}`}>{s.n}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="apps" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-16 pt-16">
        <h2 className="display text-4xl">Work</h2>
        <p className="mb-8 mt-3 max-w-3xl leading-relaxed text-graphite">
          I designed, built and run these projects myself. They are my own and Energia Power&apos;s, not client work. Start with these four.
        </p>
        <div className="space-y-6">
          {featuredApps.map((a) => <FeaturedCard key={a.slug} app={a} study={caseStudies[a.slug]} />)}
        </div>
        <ToTop />
        <h3 className="mb-5 mt-8 text-2xl font-bold">Other projects</h3>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {otherApps.map((a) => <AppCard key={a.slug} app={a} summary={caseStudies[a.slug].headline} />)}
        </div>
        <ul className="mt-8 space-y-1 text-sm text-graphite">
          {Object.entries(statusMeaning).map(([k, v]) => <li key={k}><strong className="font-semibold text-ink">{k}:</strong> {v}</li>)}
          <li><strong className="font-semibold text-ink">Synthetic data:</strong> shown with made-up records, because the real app holds business or financial data</li>
        </ul>
        <ToTop />
      </section>

      <section id="accountability" className="scroll-mt-20 border-t-[3px] border-ink bg-card">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="display text-4xl">How I keep AI accountable</h2>
          <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {principles.map((p, i) => (
              <div key={p.title} className="flex gap-4">
                <span className={`mt-1 w-1.5 shrink-0 ${accent(i).bar}`} aria-hidden />
                <div>
                  <h3 className="text-lg font-bold">{p.title}</h3>
                  <p className="mt-1 leading-relaxed">{p.body}</p>
                  <p className="mt-2 text-sm text-graphite">
                    {p.proof}: <Link href={p.href} className="font-semibold text-cobalt underline underline-offset-4">{p.label}</Link>
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 border-t border-ink/20 pt-8">
            <p className="text-sm">
              More detail: <Link href="/research" className="font-semibold text-cobalt underline underline-offset-4">research on AI agent safety</Link> and{" "}
              <Link href="/platform" className="font-semibold text-cobalt underline underline-offset-4">the platform these apps run on</Link>.
            </p>
          </div>
          <ToTop />
        </div>
      </section>

      <section id="skills" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16">
        <h2 className="display text-4xl">What I can do</h2>
        <div className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2">
          {strengths.map((s, i) => (
            <div key={s.title}>
              <h3 className="text-lg font-bold">{s.title}</h3>
              <p className="mt-1 leading-relaxed text-graphite">{s.body}</p>
              <p className="mt-2 text-sm">
                <span className="font-semibold">See: </span>
                {s.evidence.map(evidenceLink).map((e, j) => (
                  <span key={e.href}>
                    {j > 0 && ", "}
                    <Link href={e.href} className={`font-semibold underline underline-offset-2 ${accent(i).text}`}>{e.label}</Link>
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
        <ToTop className="mt-8" />
      </section>

      <section className="border-t-[3px] border-ink bg-mist">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="display text-3xl">Talk to me</h2>
            <p className="mt-2 max-w-2xl">
              Write to me about a job or a project. If your company wants help using AI safely,{" "}
              <Link href="/advisory" className="font-semibold text-cobalt-deep underline underline-offset-4">see how we could work together</Link>.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/contact" className="bg-ink px-5 py-3 font-semibold text-paper transition hover:bg-signal-ink">Send a message</Link>
            <a href={profile.linkedin} target="_blank" rel="me noopener noreferrer" className="border-2 border-ink px-5 py-2.5 font-semibold transition hover:bg-ink hover:text-paper">LinkedIn ↗</a>
          </div>
        </div>
      </section>
    </>
  );
}
