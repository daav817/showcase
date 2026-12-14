import type { Metadata } from "next";
import { pillars, pipeline, traffic } from "@/content/platform";
import { Chips } from "@/components/badges";
import { Flow } from "@/components/flow";

export const metadata: Metadata = { title: "Platform", description: "The self-hosted Kubernetes GitOps platform behind every app." };

export default function PlatformPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="text-sm text-ember-400">Infrastructure</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-white">The platform</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-300">
        Every app on this site, this site included, ships through the same pipeline onto a self-hosted Kubernetes cluster.
      </p>

      <section className="mt-12 space-y-8">
        <div><h2 className="mb-3 text-lg font-semibold text-white">Delivery</h2><Flow steps={pipeline} /></div>
        <div><h2 className="mb-3 text-lg font-semibold text-white">Traffic</h2><Flow steps={traffic} /></div>
      </section>

      <section className="mt-14 grid gap-5 sm:grid-cols-2">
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
