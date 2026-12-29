import replay from "@/content/gateway-replay.json";
import { gatewayCase as c } from "@/content/gateway-case";
import { ToTop } from "@/components/to-top";

const link = "font-semibold text-cobalt underline underline-offset-4";

const where: Record<string, string> = { Outside: "From outside", Inside: "From inside", Either: "From either side" };

export function GatewayCase() {
  const thefts = replay.agents.filter((a) => a.group === "theft");
  const leaked = (setup: "none" | "full") => thefts.filter((a) => a.setups[setup].bad).length;
  const attempts = replay.tampering.length + replay.bypass.length;
  const caught = replay.tampering.filter((t) => t.sealed).length + replay.bypass.filter((t) => t.compared).length;
  const facts = [
    { n: `${leaked("full")} of ${thefts.length}`, t: `thefts got customer data out. With no gateway, ${leaked("none")} did` },
    { n: `${caught} of ${attempts}`, t: "ways to falsify or bypass the records were caught" },
    ...c.facts,
  ];
  return (
    <section id="why" className="mt-12 scroll-mt-36">
      <h2 className="display text-3xl">Why it&apos;s needed</h2>
      <div className="mt-4 max-w-3xl space-y-4 leading-relaxed">
        <p>{c.problem}</p>
        <ul className="space-y-3">
          {c.incidents.map((i) => (
            <li key={i.href} className="border-l-4 border-signal pl-4"><strong>{i.kind}</strong> {i.text} <a href={i.href} target="_blank" rel="noopener noreferrer" className={link}>{i.source} ↗</a></li>
          ))}
        </ul>
        <p>{c.answer}</p>
      </div>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map((f) => (
          <div key={f.t} className="flex flex-col-reverse justify-end border-2 border-ink bg-card p-5">
            <dt className="mt-2 text-sm leading-relaxed text-graphite">{f.t}</dt>
            <dd className="display text-3xl">{f.n}</dd>
          </div>
        ))}
      </dl>
      <ToTop />

      <h3 className="mt-6 text-xl font-bold">Attackers inside and outside</h3>
      <div className="mt-4 overflow-x-auto border-2 border-ink bg-card px-4 py-2 sm:px-6" tabIndex={0} role="group" aria-label="Threats and results, scrolls sideways on small screens">
        <table className="w-full sm:min-w-[40rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-3 pr-4">Threat</th>
              <th scope="col" className="py-3 pr-4">Test result</th>
              <th scope="col" className="py-3">What answers it</th>
            </tr>
          </thead>
          <tbody>
            {c.threats.map((t) => (
              <tr key={t.threat} className="border-b border-ink/20 align-top last:border-0">
                <th scope="row" className="py-3 pr-4 font-semibold">{t.threat}<span className="mt-0.5 block font-normal text-graphite">{where[t.from]}</span></th>
                <td className={`py-3 pr-4 font-semibold ${t.held ? "text-[#064d24]" : "text-[#7a1f00]"}`}>{t.result}</td>
                <td className="py-3">{t.answer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ToTop />

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="text-xl font-bold">Questions an engineer would ask</h3>
          <dl className="mt-3 space-y-4 text-sm leading-relaxed">
            {c.questions.map((q) => (
              <div key={q.q}>
                <dt className="font-semibold">{q.q}</dt>
                <dd className="mt-1">{q.a}{q.links?.map((l) => <span key={l.href}> <a href={l.href} target="_blank" rel="noopener noreferrer" className={link}>{l.label} ↗</a></span>)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h3 className="text-xl font-bold">What isn&apos;t proved yet</h3>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed">
            {c.open.map((o) => <li key={o} className="flex gap-2"><span className="text-signal-ink">■</span>{o}</li>)}
          </ul>
        </div>
      </div>
      <ToTop />
    </section>
  );
}
