import type { Metadata } from "next";
import { facts, hardware, pillars, pipeline, traffic } from "@/content/platform";
import { TechChips } from "@/components/tech-chips";
import { Flow } from "@/components/flow";
import { ToTop } from "@/components/to-top";
import { accent } from "@/lib/accents";

export const metadata: Metadata = {
  title: "Platform",
  description: "The self-hosted Kubernetes platform behind every app: GitOps delivery, zero open ports, default-deny networking, backups and monitoring.",
};

export default function PlatformPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-signal-ink">Infrastructure</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">The platform</h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed">
        I built and run a bare-metal Kubernetes cluster that hosts every app on this site, this site included. It is run like
        production: everything is declared in git, nothing is exposed to the internet directly, every image is scanned, data is
        backed up nightly and restores are tested. It runs on my own hardware, and the same tools work in a company's cloud account
        or data center.
      </p>

      <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6 border-y-[3px] border-ink py-5">
        {facts.map((f, i) => (
          <div key={f.label}>
            <dt className="sr-only">{f.label}</dt>
            <dd className={`display text-4xl tabular-nums ${accent(i).text}`}>{f.n}</dd>
            <dd className="text-sm font-semibold uppercase tracking-wide">{f.label}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-12 space-y-8">
        <div><h2 className="display mb-4 text-2xl">From commit to production</h2><Flow steps={pipeline} /></div>
        <div><h2 className="display mb-4 text-2xl">How a request reaches an app</h2><Flow steps={traffic} /></div>
        <ToTop />
      </section>

      <section className="mt-12">
        <h2 className="display mb-4 text-2xl">Hardware</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {hardware.map((h) => (
            <div key={h.role} className="border-2 border-ink bg-card px-4 py-3">
              <p className="text-sm font-bold">{h.role}</p>
              <p className="mt-1 text-sm text-graphite">{h.spec}</p>
            </div>
          ))}
        </div>
        <ToTop />
      </section>

      <p className="mt-12">
        This site runs on the same platform.{" "}
        <a href="https://github.com/daav817/showcase" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4 hover:text-signal-ink">
          View its code on GitHub ↗
        </a>
      </p>

      <section className="mt-6 grid gap-5 sm:grid-cols-2">
        {pillars.map((p, i) => (
          <div key={p.title} className="border-2 border-ink bg-card">
            <div className={`h-2 ${accent(i).bar}`} aria-hidden />
            <div className="p-6">
            <h3 className="text-lg font-bold">{p.title}</h3>
            <p className="mb-4 mt-2 text-sm leading-relaxed text-graphite">{p.body}</p>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-graphite">Click a tool to see its part</p>
            <TechChips pillar={p.title} items={p.items} barClass={accent(i).bar} />
            </div>
          </div>
        ))}
      </section>
      <ToTop />
    </div>
  );
}
