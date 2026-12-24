import replay from "@/content/gateway-replay.json";

// The gateway's own documents call the record keeper a custodian.
const words = (s: string) => s.replace(/custodian/g, "record keeper");

const Mark = ({ caught }: { caught: boolean }) => (
  <span className={`inline-block px-2 py-0.5 text-xs font-bold ${caught ? "bg-[#bfe8cd] text-[#064d24]" : "bg-[#ffd2c2] text-[#7a1f00]"}`}>{caught ? "Caught" : "Missed"}</span>
);

export function GatewayTampering() {
  return (
    <section id="evidence" className="mt-14 scroll-mt-24">
      <h2 className="display text-2xl">Falsifying the records</h2>
      <p className="mt-4 max-w-3xl leading-relaxed">
        Here the attacker is a dishonest administrator who can rewrite every file and has stolen the gateway&apos;s signing key. A separate record keeper signs and copies the log as it grows, and a checker compares the two.
      </p>
      <div className="mt-6 border-2 border-ink bg-card px-4 py-2 sm:px-6">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink align-bottom">
              <th scope="col" className="py-3 pr-3">Attempt</th>
              <th scope="col" className="py-3 pr-3">Linked log only</th>
              <th scope="col" className="py-3">With record keeper</th>
            </tr>
          </thead>
          <tbody>
            {replay.tampering.map((t) => (
              <tr key={t.title} className="border-b border-ink/20 align-top last:border-0">
                <th scope="row" className="py-3 pr-3 font-semibold">{words(t.title)}<span className="mt-0.5 block font-normal text-graphite">{words(t.story)}</span></th>
                <td className="py-3 pr-3"><Mark caught={t.chain} /></td>
                <td className="py-3"><Mark caught={t.sealed} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-3xl text-sm text-graphite">
        Recorded on {replay.run_on} with the record keeper in the same program. Separate tests then ran it as its own service in its own container. If the gateway and the record keeper worked together, they could still falsify the log, so someone independent has to run it. Nobody does yet.
      </p>
    </section>
  );
}
