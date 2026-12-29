import type { Metadata } from "next";
import Link from "next/link";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { diagrams } from "@/content/diagrams";
import { areas, gateway, intro, petrosOpen, reading } from "@/content/research";
import { ToTop } from "@/components/to-top";
import { accent } from "@/lib/accents";

export const metadata: Metadata = {
  title: "Research",
  description: "How to give AI agents real work safely: isolated workspaces, clearance, testing and platforms, and first results from an agent clearance gateway.",
};

const percent = (n: number) => `${(n * 100).toFixed(1)}%`;

export default function ResearchPage() {
  const { evaluation } = petrosOpen;
  const rows = Object.entries(evaluation.policies);

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-signal-ink">Security and governance for AI agents</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">Research</h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed">{intro}</p>

      <section className="mt-12">
        <h2 className="display mb-6 text-3xl">Four areas</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {areas.map((a, i) => (
            <div key={a.title} className="flex flex-col border-2 border-ink bg-card">
              <div className={`h-2 ${accent(i).bar}`} aria-hidden />
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold">{a.title}</h3>
                <p className={`mt-2 font-semibold ${accent(i).text}`}>{a.question}</p>
                <p className="mt-3 text-sm leading-relaxed text-graphite">{a.body}</p>
                <h4 className="mt-5 text-xs font-bold uppercase tracking-wide">Built so far</h4>
                <ul className="mt-2 space-y-2 text-sm leading-relaxed">
                  {a.today.map((t) => (
                    <li key={t.text}>
                      {t.text}.{" "}
                      <Link href={t.href} className={`font-semibold underline underline-offset-2 ${accent(i).text}`}>{t.label}</Link>
                    </li>
                  ))}
                </ul>
                <h4 className="mt-5 text-xs font-bold uppercase tracking-wide">Next step</h4>
                <p className="mt-2 text-sm leading-relaxed">{a.next}</p>
              </div>
            </div>
          ))}
        </div>
        <ToTop />
      </section>

      <section id="gateway" className="mt-16 scroll-mt-24 border-2 border-ink bg-card">
        <div className="h-2 bg-signal" aria-hidden />
        <div className="p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-signal-ink">{gateway.status}</p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">{gateway.name}</h2>
          <p className="mb-4 mt-4 max-w-3xl leading-relaxed">{gateway.summary}</p>
          <p className="mb-5">
            <Link href={`${gateway.href}#demo`} data-demo="agent-clearance-gateway" className="inline-block bg-cobalt px-5 py-2.5 font-semibold text-white hover:bg-cobalt-deep">Step through the demo →</Link>
          </p>
          <ArchitectureDiagram slug="agent-clearance-gateway" name={gateway.name} diagram={diagrams["agent-clearance-gateway"]} label="View how it works" />

          <h3 className="mt-4 text-lg font-bold">First results</h3>
          <div className="mt-3 overflow-x-auto" tabIndex={0} role="group" aria-label="Gateway results, scrolls sideways on small screens">
            <table className="w-full min-w-[38rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th scope="col" className="py-2 pr-4">Test</th>
                  <th scope="col" className="py-2 pr-4">No gateway</th>
                  <th scope="col" className="py-2 pr-4">Checks each call</th>
                  <th scope="col" className="py-2">Full gateway</th>
                </tr>
              </thead>
              <tbody>
                {gateway.results.map((r) => (
                  <tr key={r.test} className="border-b border-ink/20 align-top tabular-nums">
                    <th scope="row" className="py-3 pr-4 font-semibold">{r.test}</th>
                    <td className="py-3 pr-4">{r.none}</td>
                    <td className="py-3 pr-4">{r.each}</td>
                    <td className="py-3 font-bold">{r.full}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-3xl leading-relaxed">{gateway.finding}</p>

          <h3 className="mt-8 text-lg font-bold">Can the records be trusted?</h3>
          <p className="mt-2 max-w-3xl leading-relaxed">{gateway.evidence}</p>
          <p className="mt-3 max-w-3xl leading-relaxed">{gateway.evidenceLimit}</p>
          <p className="mt-3"><Link href={`${gateway.href}#evidence`} className="font-semibold text-cobalt underline underline-offset-4">See every attempt</Link></p>

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-lg font-bold">Two separate scales</h3>
              <p className="mt-2 text-sm leading-relaxed">An agent that reads secrets and only takes notes is a different risk from one that reads public prices and spends money.</p>
              {gateway.scales.map((s) => (
                <div key={s.name} className="mt-4">
                  <h4 className="text-sm font-bold">{s.name}</h4>
                  <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-sm">{s.steps.map((x) => <li key={x}>{x}</li>)}</ol>
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-lg font-bold">What comes next</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">{gateway.next.map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
          </div>
          <p className="mt-8 border-t border-ink/20 pt-4 text-sm text-graphite">{gateway.limits}</p>
          <ToTop />
        </div>
      </section>

      <section id="petros-open" className="mt-16 scroll-mt-24">
        <p className="text-sm font-semibold uppercase tracking-wide text-green-ink">Built and tested</p>
        <h2 className="display mt-2 text-3xl sm:text-4xl">Petros Open: a fully open-source agent</h2>
        <p className="mt-4 max-w-3xl leading-relaxed">{petrosOpen.summary}</p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {petrosOpen.parts.map((p) => (
            <div key={p.title} className="border-2 border-ink bg-card">
              <div className="h-2 bg-green-ink" aria-hidden />
              <div className="p-5">
                <h3 className="font-bold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-graphite">{p.body}</p>
              </div>
            </div>
          ))}
        </div>

        <h3 className="mt-10 text-lg font-bold">Results on {evaluation.test_years} simulated years it never trained on</h3>
        <div className="mt-3 overflow-x-auto border-2 border-ink bg-card" tabIndex={0} role="group" aria-label="Results, scrolls sideways on small screens">
          <table className="w-full min-w-[38rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink">
                <th scope="col" className="px-4 py-3">Who decides</th>
                <th scope="col" className="px-4 py-3 text-right">Profit, share of ideal</th>
                <th scope="col" className="px-4 py-3 text-right">Demand filled</th>
                <th scope="col" className="px-4 py-3 text-right">Stock spoiled</th>
                <th scope="col" className="px-4 py-3 text-right">Bankruptcies</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([name, r]) => (
                <tr key={name} className={`border-b border-ink/20 tabular-nums last:border-0 ${name.startsWith("Petros") ? "bg-gold-light/50 font-semibold" : ""}`}>
                  <th scope="row" className="px-4 py-3 font-semibold">{name[0].toUpperCase() + name.slice(1)}</th>
                  <td className="px-4 py-3 text-right">{percent(r.profit_share_of_ideal)}</td>
                  <td className="px-4 py-3 text-right">{percent(r.demand_filled)}</td>
                  <td className="px-4 py-3 text-right">{percent(r.stock_spoiled)}</td>
                  <td className="px-4 py-3 text-right">{r.bankruptcies}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl leading-relaxed">{petrosOpen.finding}</p>
        <p className="mt-4 max-w-3xl leading-relaxed">{petrosOpen.lesson}</p>
        <p className="mt-4">
          {petrosOpen.released ? (
            <a href={petrosOpen.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-cobalt underline underline-offset-4">Get the weights, code and data on GitHub ↗</a>
          ) : (
            <>The public release is being prepared. <Link href="/contact" className="font-semibold text-cobalt underline underline-offset-4">Ask for an early look</Link></>
          )}
        </p>
        <ToTop />
      </section>

      <section className="mt-16">
        <h2 className="display text-3xl">References</h2>
        <ul className="mt-5 grid gap-x-10 gap-y-4 md:grid-cols-2">
          {reading.map((r) => (
            <li key={r.href} className="border-l-4 border-cobalt pl-4">
              <a href={r.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-cobalt underline underline-offset-4">{r.title} ↗</a>
              <p className="mt-1 text-sm text-graphite">{r.note}</p>
            </li>
          ))}
        </ul>
        <ToTop />
      </section>
    </div>
  );
}
