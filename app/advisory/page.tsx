import type { Metadata } from "next";
import Link from "next/link";
import { advisory } from "@/content/advisory";
import { ToTop } from "@/components/to-top";
import { accent } from "@/lib/accents";

export const metadata: Metadata = {
  title: "Advisory",
  description: "Help for companies and family offices that want to use AI for real work and keep control of their data.",
};

export default function AdvisoryPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-signal-ink">Advisory</p>
      <h1 className="display mt-3 max-w-4xl text-4xl sm:text-6xl">Using AI in your company</h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed">{advisory.intro}</p>
      <p className="mt-3 max-w-3xl leading-relaxed text-graphite">{advisory.basis}</p>

      <section className="mt-12">
        <h2 className="display text-3xl">What I can do</h2>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {advisory.services.map((s, i) => (
            <div key={s.name} className="flex flex-col border-2 border-ink bg-card">
              <div className={`h-2 ${accent(i).bar}`} aria-hidden />
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold">{s.name}</h3>
                <p className="mt-2 leading-relaxed text-graphite">{s.when}</p>
                <p className="mt-4 leading-relaxed">{s.body}</p>
                <h4 className="mt-4 text-sm font-bold">What you get</h4>
                <ul className="mt-2 flex-1 space-y-2 text-sm leading-relaxed">
                  {s.get.map((g) => <li key={g} className="flex gap-2"><span className={accent(i).text} aria-hidden>■</span>{g}</li>)}
                </ul>
                <p className="mt-5 border-t border-ink/20 pt-3 text-sm">
                  Related work:{" "}
                  {s.related.map((r, j) => (
                    <span key={r.href}>{j > 0 && ", "}<Link href={r.href} className="font-semibold text-cobalt underline underline-offset-4">{r.label}</Link></span>
                  ))}
                </p>
              </div>
            </div>
          ))}
        </div>
        <ToTop />
      </section>

      <section className="mt-14">
        <h2 className="display text-3xl">How it works</h2>
        <ol className="mt-6 grid gap-x-8 gap-y-6 border-t-[3px] border-ink pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {advisory.steps.map((s, i) => (
            <li key={s.title}>
              <p className="font-bold"><span className="mr-2 tabular-nums text-signal-ink">{i + 1}</span>{s.title}</p>
              <p className="mt-1 leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>
        <ToTop />
      </section>

      <p className="mt-12">
        <Link href="/contact?topic=advisory" className="inline-block bg-ink px-6 py-3 font-semibold text-paper transition hover:bg-signal-ink">Send me a message</Link>
      </p>
    </div>
  );
}
