import { apps } from "@/content/apps";
import { profile, stats, strengths, strengthsIntro } from "@/content/profile";
import { AppCard } from "@/components/app-card";
import { ContactLinks } from "@/components/contact-links";
import { accent } from "@/lib/accents";
import Link from "next/link";

const evidenceLink = (slug: string) =>
  slug === "platform"
    ? { href: "/platform", label: "Platform" }
    : { href: `/apps/${slug}`, label: apps.find((a) => a.slug === slug)?.name ?? slug };

const [first, ...rest] = profile.name.split(" ");

export default function Home() {
  return (
    <>
      <section className="mx-auto flex max-w-6xl flex-col-reverse gap-8 px-6 pb-12 pt-10 sm:gap-12 sm:pb-14 sm:pt-16 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h1 className="display gold-name text-5xl leading-[0.95] sm:text-6xl lg:text-[5.25rem]">
            <span className="gold-line">{first}</span>
            <span className="gold-line">{rest.join(" ")}</span>
          </h1>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-semibold uppercase tracking-[0.08em]">
            {profile.roles.map((r, i) => (
              <li key={r} className="flex items-center gap-2 whitespace-nowrap">
                <span className={`inline-block h-2 w-2 ${accent(i).bar}`} aria-hidden />
                <span className={i === profile.roles.length - 1 ? "text-signal-ink" : undefined}>{r}</span>
              </li>
            ))}
          </ul>
          <div className="mt-7 max-w-2xl text-lg leading-relaxed sm:text-xl">
            <p>{profile.intro}</p>
            <details className="group mt-3">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-base font-semibold text-cobalt underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">Read more</span>
                <span className="hidden group-open:inline">Show less</span>
                <span className="transition group-open:rotate-180" aria-hidden>↓</span>
              </summary>
              <div className="mt-3 space-y-3">
                {profile.introMore.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
                <p>
                  <Link href="/contact" className="font-semibold text-cobalt underline underline-offset-4">Send me a message →</Link>
                </p>
              </div>
            </details>
          </div>
          <div className="mt-8"><ContactLinks /></div>
        </div>
        <div className="backlight shrink-0 self-start md:mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile.photo}
            alt={`Portrait of ${profile.name}`}
            width={400}
            height={400}
            className="block h-36 w-36 border-[3px] border-ink object-cover sm:h-56 sm:w-56 md:h-80 md:w-80"
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6">
        <dl className="grid border-y-[3px] border-ink sm:grid-cols-3">
          {stats.map((s, i) => (
            <div key={s.label} className={`flex items-baseline gap-4 py-3 sm:block sm:py-5 ${i > 0 ? "border-t border-ink" : ""} ${i % 3 === 0 ? "sm:border-l-0 sm:pl-0" : "sm:border-l sm:pl-6"} ${i < 3 ? "sm:border-t-0" : "sm:border-t"}`}>
              <dt className="sr-only">{s.label}</dt>
              <dd className={`display w-36 shrink-0 text-3xl tabular-nums sm:w-auto sm:text-6xl ${accent(i).text}`}>{s.n}</dd>
              <dd className="text-xs font-semibold uppercase tracking-wide sm:mt-1 sm:text-sm">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="display text-4xl">Skills and experience</h2>
        <p className="mb-8 mt-3 max-w-3xl text-graphite">{strengthsIntro}</p>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {strengths.map((s, i) => (
            <div key={s.title} className="flex flex-col border-2 border-ink bg-card">
              <div className={`h-2 ${accent(i).bar}`} aria-hidden />
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-graphite">{s.body}</p>
                <p className="mt-4 text-xs">
                  <span className="font-semibold uppercase tracking-wide">See: </span>
                  {s.evidence.map(evidenceLink).map((e, j) => (
                    <span key={e.href}>
                      {j > 0 && ", "}
                      <Link href={e.href} className={`font-semibold underline-offset-2 hover:underline ${accent(i).text}`}>{e.label}</Link>
                    </span>
                  ))}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="apps" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-20">
        <h2 className="display mb-8 text-4xl">Work</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((a, i) => <AppCard key={a.slug} app={a} index={i} />)}
        </div>
        <p className="mt-8 text-sm text-graphite">
          Apps marked <span className="bg-gold-light px-1.5 font-semibold text-gold-dark">Synthetic data</span> handle real business or
          financial records. They are shown only through fictional, seeded data and never connect to production systems.
        </p>
      </section>

      <section className="border-t-[3px] border-ink bg-card">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-6 py-14 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="display text-3xl">Research: Agent accountability</h2>
            <p className="mt-2 max-w-2xl text-graphite">Isolated workspaces, testing, an openly built agent, and first results from a gateway that keeps data in when an AI agent goes wrong.</p>
          </div>
          <Link href="/research" className="shrink-0 bg-ink px-5 py-3 font-bold text-paper transition hover:bg-signal-ink">
            See the research →
          </Link>
        </div>
      </section>

      <section className="border-t-[3px] border-ink bg-mist">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-6 py-14 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="display text-3xl">Infrastructure</h2>
            <p className="mt-2 text-graphite">k3s, Argo CD, Cloudflare Tunnel, SSO, replicated storage and monitoring.</p>
          </div>
          <Link href="/platform" className="bg-ink px-5 py-3 font-bold text-paper transition hover:bg-signal">
            See the platform →
          </Link>
        </div>
      </section>
    </>
  );
}
