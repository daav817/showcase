import replay from "@/content/gateway-replay.json";
import { ToTop } from "@/components/to-top";

// The gateway's own documents call the record keeper a custodian.
const words = (s: string) => s.replace(/custodian/g, "record keeper");

const Mark = ({ caught }: { caught: boolean }) => (
  <span className={`inline-block px-2 py-0.5 text-xs font-bold ${caught ? "bg-[#bfe8cd] text-[#064d24]" : "bg-[#ffd2c2] text-[#7a1f00]"}`}>{caught ? "Caught" : "Missed"}</span>
);

type Row = { title: string; story: string; before: boolean; after: boolean };

function Attempts({ summary, columns, rows }: { summary: string; columns: [string, string]; rows: Row[] }) {
  return (
    <details className="mt-4 border-2 border-ink bg-card">
      <summary className="cursor-pointer px-4 py-3 font-semibold hover:text-signal-ink sm:px-6">{summary}</summary>
      <div className="border-t-2 border-ink px-4 py-2 sm:px-6">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink align-bottom">
              <th scope="col" className="py-3 pr-3">Attempt</th>
              {columns.map((c) => <th key={c} scope="col" className="py-3 pr-3">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.title} className="border-b border-ink/20 align-top last:border-0">
                <th scope="row" className="py-3 pr-3 font-semibold">{words(t.title)}<span className="mt-0.5 block font-normal text-graphite">{words(t.story)}</span></th>
                <td className="py-3 pr-3"><Mark caught={t.before} /></td>
                <td className="py-3"><Mark caught={t.after} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function GatewayTampering() {
  const { tampering, bypass } = replay;
  const caught = (list: boolean[]) => list.filter(Boolean).length;
  return (
    <section id="evidence" className="mt-14 scroll-mt-24">
      <h2 className="display text-2xl">Can you trust the records?</h2>
      <p className="mt-4 max-w-3xl leading-relaxed">
        Accountability fails if the people being checked can edit the evidence. So I attacked the evidence too, first as a dishonest administrator holding the gateway&apos;s stolen signing key, then with the whole gateway taken over.
      </p>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="text-lg font-bold">Someone rewrites the log</h3>
          <p className="mt-2 text-sm leading-relaxed">A separate record keeper signs and copies the log as it grows. Linking the records together caught {caught(tampering.map((t) => t.chain))} of {tampering.length} attempts. With the record keeper, {caught(tampering.map((t) => t.sealed))} were caught.</p>
          <Attempts summary={`See all ${tampering.length} attempts`} columns={["Linked log only", "With record keeper"]} rows={tampering.map((t) => ({ ...t, before: t.chain, after: t.sealed }))} />
        </div>
        <div>
          <h3 className="text-lg font-bold">The gateway itself lies</h3>
          <p className="mt-2 text-sm leading-relaxed">Every record is properly signed, but false. The email, file, web and model systems each keep their own log, and an auditor compares them. The signed log alone caught {caught(bypass.map((t) => t.sealed))} of {bypass.length}. The comparison caught {caught(bypass.map((t) => t.compared))}.</p>
          <Attempts summary={`See all ${bypass.length} attempts`} columns={["Signed log only", "Compared"]} rows={bypass.map((t) => ({ ...t, before: t.sealed, after: t.compared }))} />
        </div>
      </div>
      <p className="mt-5 max-w-3xl text-sm text-graphite">
        Recorded on {replay.run_on}. The record keeper also ran as its own service in its own container in separate tests. Two sides that lie together are not caught, so someone independent has to run the record keeper. Nobody does yet. A system that keeps no log can&apos;t be compared, and the checker says so.
      </p>
      <ToTop />
    </section>
  );
}
