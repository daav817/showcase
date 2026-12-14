import { apps } from "@/content/apps";
import { profile, strengths } from "@/content/profile";
import { AppCard } from "@/components/app-card";
import { ContactLinks } from "@/components/contact-links";
import Link from "next/link";

const evidenceLink = (slug: string) =>
  slug === "platform"
    ? { href: "/platform", label: "Platform" }
    : { href: `/apps/${slug}`, label: apps.find((a) => a.slug === slug)?.name ?? slug };

export default function Home() {
  const stats = [
    { n: apps.length, label: "apps designed and built solo" },
    { n: apps.filter((a) => a.status === "Production").length, label: "running in production" },
    { n: 1, label: "Kubernetes platform I run" },
  ];
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 right-0 h-[480px] w-[480px] rounded-full bg-ember-500/10 blur-3xl" aria-hidden />
        <div className="mx-auto flex max-w-6xl flex-col-reverse gap-10 px-6 pb-16 pt-20 md:flex-row md:items-center md:justify-between">
          <div>
          <p className="mb-4 text-sm font-medium uppercase tracking-widest text-ember-400">{profile.roles.join(" · ")}</p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">{profile.name}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">{profile.intro}</p>
          <div className="mt-8"><ContactLinks /></div>
          <dl className="mt-10 flex flex-wrap gap-10">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-3xl font-bold text-white tabular-nums">{s.n}</dd>
                <dd className="text-sm text-slate-400">{s.label}</dd>
              </div>
            ))}
          </dl>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile.photo}
            alt={`Portrait of ${profile.name}`}
            width={400}
            height={400}
            className="h-40 w-40 shrink-0 rounded-full object-cover ring-4 ring-ember-500/30 sm:h-48 sm:w-48 md:h-64 md:w-64"
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <h2 className="mb-6 text-2xl font-semibold text-white">What I bring</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {strengths.map((s) => (
            <div key={s.title} className="rounded-2xl border border-white/5 bg-navy-900 p-6">
              <h3 className="text-lg font-semibold text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{s.body}</p>
              <p className="mt-4 text-xs text-slate-400">
                See:{" "}
                {s.evidence.map(evidenceLink).map((e, i) => (
                  <span key={e.href}>
                    {i > 0 && ", "}
                    <Link href={e.href} className="text-ember-400 hover:text-ember-300">{e.label}</Link>
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="apps" className="mx-auto max-w-6xl px-6 pb-20">
        <h2 className="mb-6 text-2xl font-semibold text-white">Work</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((a) => <AppCard key={a.slug} app={a} />)}
        </div>
        <p className="mt-8 text-sm text-slate-400">
          Apps marked <span className="text-ember-400">Synthetic data</span> handle real business or financial records. They are
          shown only through fictional, seeded data and never connect to production systems.
        </p>
      </section>

      <section className="border-t border-white/5 bg-navy-900/60">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-6 py-14 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">The platform I run underneath</h2>
            <p className="mt-1 text-slate-300">k3s, Argo CD, Cloudflare Tunnel, SSO, replicated storage and monitoring.</p>
          </div>
          <Link href="/platform" className="rounded-lg bg-ember-500 px-4 py-2 font-medium text-white hover:bg-ember-400">
            See the platform →
          </Link>
        </div>
      </section>
    </>
  );
}
