import type { Metadata } from "next";
import { facts, hardware, pillars, pipeline, traffic } from "@/content/platform";
import { Chips } from "@/components/badges";
import { Flow } from "@/components/flow";

export const metadata: Metadata = {
  title: "Platform",
  description: "The self-hosted Kubernetes platform behind every app: GitOps delivery, zero open ports, default-deny networking, backups and monitoring.",
};

export default function PlatformPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="text-sm text-ember-400">Infrastructure</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-white">The platform</h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-300">
        I built and run a bare-metal Kubernetes cluster that hosts every app on this site, this site included. It is run like
        production: everything is declared in git, nothing is exposed to the internet directly, every image is scanned, data is
        backed up nightly and restores are tested.
      </p>

      <dl className="mt-10 flex flex-wrap gap-10">
        {facts.map((f) => (
          <div key={f.label}>
            <dt className="sr-only">{f.label}</dt>
            <dd className="text-3xl font-bold tabular-nums text-white">{f.n}</dd>
            <dd className="text-sm text-slate-400">{f.label}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-12 space-y-8">
        <div><h2 className="mb-3 text-lg font-semibold text-white">From commit to production</h2><Flow steps={pipeline} /></div>
        <div><h2 className="mb-3 text-lg font-semibold text-white">How a request reaches an app</h2><Flow steps={traffic} /></div>
      </section>

      <section className="mt-12">
        <h2 className="mb-3 text-lg font-semibold text-white">Hardware</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {hardware.map((h) => (
            <div key={h.role} className="rounded-xl border border-white/5 bg-navy-900 px-4 py-3">
              <p className="text-sm font-medium text-white">{h.role}</p>
              <p className="mt-1 text-sm text-slate-400">{h.spec}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-5 sm:grid-cols-2">
        {pillars.map((p) => (
          <div key={p.title} className="rounded-2xl border border-white/5 bg-navy-900 p-6">
            <h3 className="text-lg font-semibold text-white">{p.title}</h3>
            <p className="mb-4 mt-2 text-sm leading-relaxed text-slate-300">{p.body}</p>
            <Chips items={p.items} />
          </div>
        ))}
      </section>
    </div>
  );
}
