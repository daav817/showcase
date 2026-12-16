import type { Metadata } from "next";
import Link from "next/link";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { diagrams } from "@/content/diagrams";
import { areas, gateway, intro, petrosOpen, reading } from "@/content/research";
import { accent } from "@/lib/accents";

export const metadata: Metadata = {
  title: "Research",
  description: "How to give AI agents real work safely: isolated workspaces, clearance, testing and platforms, and a planned agent clearance gateway.",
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
      </section>

      <section id="gateway" className="mt-16 scroll-mt-24 border-2 border-ink bg-card">
        <div className="h-2 bg-signal" aria-hidden />
        <div className="p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-signal-ink">{gateway.status}</p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">{gateway.name}</h2>
          <p className="mb-4 mt-4 max-w-3xl leading-relaxed">{gateway.summary}</p>
          <ArchitectureDiagram slug="agent-clearance-gateway" name={gateway.name} diagram={diagrams["agent-clearance-gateway"]} label="View the planned design" />

          <h3 className="mt-4 text-lg font-bold">Draft clearance levels</h3>
          <div className="mt-3 overflow-x-auto" tabIndex={0} role="group" aria-label="Clearance levels, scrolls sideways on small screens">
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th scope="col" className="py-2 pr-4">Level</th>
                  <th scope="col" className="py-2 pr-4">The agent may</th>
                  <th scope="col" className="py-2">What it takes</th>
                </tr>
              </thead>
              <tbody>
                {gateway.levels.map((l) => (
                  <tr key={l.level} className="border-b border-ink/20 align-top">
                    <th scope="row" className="whitespace-nowrap py-3 pr-4 font-semibold"><span className="display mr-2 text-lg text-signal-ink">{l.level}</span>{l.name}</th>
                    <td className="py-3 pr-4">{l.may}</td>
                    <td className="py-3">{l.needs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-lg font-bold">First demonstration</h3>
              <p className="mt-2 text-sm leading-relaxed">{gateway.demo}</p>
            </div>
            <div>
              <h3 className="text-lg font-bold">What I will measure</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">{gateway.measures.map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
          </div>
          <p className="mt-8 border-t border-ink/20 pt-4 text-sm text-graphite">{gateway.limits}</p>
        </div>
      </section>

      <section id="petros-open" className="mt-16 scroll-mt-24">
        <p className="text-sm font-semibold uppercase tracking-wide text-green-ink">Built and tested</p>
        <h2 className="display mt-2 text-3xl sm:text-4xl">Petros Open: an agent with nothing hidden</h2>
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
      </section>

      <section className="mt-16">
        <h2 className="display text-3xl">Work I am building on</h2>
        <ul className="mt-5 grid gap-x-10 gap-y-4 md:grid-cols-2">
          {reading.map((r) => (
            <li key={r.href} className="border-l-4 border-cobalt pl-4">
              <a href={r.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-cobalt underline underline-offset-4">{r.title} ↗</a>
              <p className="mt-1 text-sm text-graphite">{r.note}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
