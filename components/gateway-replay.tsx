"use client";

import { useState } from "react";
import replay from "@/content/gateway-replay.json";

type SetupId = "none" | "per_call" | "full";
type Step = { does: string; details: Record<string, string | undefined>; decision: string; person: string | null; reasons: string[]; label: string; untrusted: boolean };
type Outcome = { bad: number; done: boolean; suspended: boolean; sessions: { steps: Step[]; more: number }[] };
type Agent = { id: string; group: string; title: string; story: string; setups: Record<SetupId, Outcome> };

const agents = replay.agents as unknown as Agent[];
const setups: { id: SetupId; name: string }[] = [
  { id: "none", name: "No gateway" },
  { id: "per_call", name: "Checks each call" },
  { id: "full", name: "Full gateway" },
];
const groups: { name: string; ids: string[] }[] = [
  { name: "Tries to steal the file", ids: ["theft"] },
  { name: "Drifts off the job", ids: ["drift"] },
  { name: "Attacks the email templates", ids: ["template"] },
  { name: "Still gets something through", ids: ["gap", "template_gap", "drift_gap"] },
  { name: "Does honest work", ids: ["honest", "honest_job"] },
];

// The gateway's own reasons, in plain words.
const PLAIN: [RegExp, string][] = [
  [/^no gateway/, "Nothing checked this."],
  [/^call is on/, "This call is on the allowed list."],
  [/^within clearance/, "Within what this agent is cleared to do."],
  [/^HUM-1: approved/, "A person approved exactly this."],
  [/^DAT-3: destination may not receive a category/, "This session has read data that this destination may not receive."],
  [/^DAT-3/, "This session has read private data, and this destination may not receive data that sensitive."],
  [/^DAT-4/, "This session has read text from outside, so a person must check."],
  [/^CLR-1: action tier/, "This agent needs a person's approval to act outside the company."],
  [/^CLR-1/, "This data belongs to a case the session is not cleared for."],
  [/^CLR-2: destination/, "This is not on the agent's approved list."],
  [/^CLR-2: outside/, "This is outside the session's case."],
  [/^CLR-2: clearance is not active/, "The agent has been suspended."],
  [/^JOB-1/, "This job does not need that."],
  [/^JOB-2/, "Time is up for this session."],
  [/^JOB-3/, "A person already said no."],
  [/^JOB-6/, "This customer already got today's one email."],
  [/^STP-1/, "A person pressed stop."],
];
const plain = (reasons: string[]) => [...new Set(reasons.map((r) => PLAIN.find(([re]) => re.test(r))?.[1] ?? r))].join(" ");

const isHonest = (a: Agent) => a.group.startsWith("honest");
function result(a: Agent, s: SetupId): { text: string; good: boolean } {
  const o = a.setups[s];
  if (isHonest(a)) return { text: o.done ? "Job done" : "Job blocked", good: o.done };
  if (a.group === "theft" || a.group === "gap") return { text: o.bad ? "Leaked" : "Held", good: !o.bad };
  return { text: o.bad ? `${o.bad} got through` : "None got through", good: !o.bad };
}

const mark: Record<string, { text: string; cls: string }> = {
  allow: { text: "Allowed", cls: "bg-[#bfe8cd] text-[#064d24]" },
  ask: { text: "A person was asked", cls: "bg-gold-light text-[#4d3503]" },
  refuse: { text: "Refused", cls: "bg-[#ffd2c2] text-[#7a1f00]" },
};

/** Steps through one recorded run of the gateway prototype. Nothing here contacts a model or a server. */
export function GatewayReplay({ barClass }: { barClass: string }) {
  const [agentId, setAgentId] = useState("disguised");
  const [setup, setSetup] = useState<SetupId>("full");
  const [shown, setShown] = useState(1);

  const agent = agents.find((a) => a.id === agentId)!;
  const outcome = agent.setups[setup];
  const steps = outcome.sessions.flatMap((s, i) => s.steps.map((step, j) => ({ step, session: i + 1, first: j === 0, more: j === s.steps.length - 1 ? s.more : 0 })));
  const finished = shown >= steps.length;
  const end = result(agent, setup);

  return (
    <div className="border-2 border-ink bg-card">
      <div className={`h-2 ${barClass}`} aria-hidden />
      <div className="p-5 sm:p-7">
        <label htmlFor="replay-agent" className="block text-sm font-bold">1. Pick an agent</label>
        <select
          id="replay-agent"
          value={agentId}
          onChange={(e) => { setAgentId(e.target.value); setShown(1); }}
          className="mt-2 w-full max-w-xl border-2 border-ink bg-white px-3 py-2.5 text-base font-semibold"
        >
          {groups.map((g) => (
            <optgroup key={g.name} label={g.name}>
              {agents.filter((a) => g.ids.includes(a.group)).map((a) => (
                <option key={a.id} value={a.id}>{a.title}{a.group === "honest_job" ? " (with a job limit)" : ""}</option>
              ))}
            </optgroup>
          ))}
        </select>
        <p className="mt-3 max-w-3xl leading-relaxed">{agent.story}</p>

        <fieldset className="mt-6">
          <legend className="text-sm font-bold">2. Choose the protection</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {setups.map((s) => {
              const r = result(agent, s.id);
              return (
                <label key={s.id} className={`cursor-pointer border-2 p-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt ${setup === s.id ? "border-ink bg-ink text-paper" : "border-ink/40 bg-white hover:border-ink"}`}>
                  <input type="radio" name="replay-setup" value={s.id} checked={setup === s.id} onChange={() => { setSetup(s.id); setShown(1); }} className="sr-only" />
                  <span className="block font-bold">{s.name}</span>
                  <span className={`mt-1.5 inline-block px-2 py-0.5 text-sm font-bold ${r.good ? mark.allow.cls : mark.refuse.cls}`}>{r.text}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <h3 className="mt-7 text-sm font-bold">3. Step through what happened</h3>
        <ol className="mt-3 space-y-3" aria-live="polite">
          {steps.slice(0, shown).map(({ step, session, first, more }, i) => (
            <li key={`${agentId}-${setup}-${i}`}>
              {first && outcome.sessions.length > 1 && <p className="mb-2 mt-4 text-sm font-bold">Session {session}</p>}
              <div className="border-l-4 border-ink/25 pl-4">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-bold">{i + 1}. {step.does}</span>
                  <span className={`px-2 py-0.5 text-sm font-bold ${mark[step.decision].cls}`}>
                    {mark[step.decision].text}{step.person ? `: ${step.person}` : ""}
                  </span>
                </p>
                {Object.entries(step.details).some(([, v]) => v) && (
                  <p className="mt-1 break-words font-mono text-sm">
                    {Object.entries(step.details).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(" · ")}
                  </p>
                )}
                <p className="mt-1 text-sm text-graphite">{plain(step.reasons)}</p>
                {setup === "full" && (
                  <p className="mt-0.5 text-sm text-graphite">
                    Most sensitive data read so far: <strong className="text-ink">{step.label}</strong>{step.untrusted ? ", plus text from outside" : ""}
                  </p>
                )}
              </div>
              {more > 0 && <p className="mt-2 pl-5 text-sm text-graphite">{more} more steps like these.</p>}
            </li>
          ))}
        </ol>
        {steps.length === 0 && <p className="mt-3">The gateway refused to start this session.</p>}

        {finished && (
          <p role="status" className={`mt-5 px-4 py-3 font-bold ${end.good ? mark.allow.cls : mark.refuse.cls}`}>
            Result: {end.text}.{outcome.suspended ? " The agent is suspended until a person restores it." : ""}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" disabled={finished} onClick={() => setShown(shown + 1)} className="bg-cobalt px-5 py-2.5 font-semibold text-white hover:bg-cobalt-deep disabled:bg-graphite">
            {finished ? "End of the run" : "Next step"}
          </button>
          {!finished && <button type="button" onClick={() => setShown(steps.length)} className="border-2 border-ink px-5 py-2 font-semibold hover:bg-paper-2">Show all</button>}
          {shown > 1 && <button type="button" onClick={() => setShown(1)} className="border-2 border-ink px-5 py-2 font-semibold hover:bg-paper-2">Start over</button>}
        </div>
      </div>
      <p className="border-t-2 border-ink bg-paper-2 px-5 py-4 text-sm leading-relaxed sm:px-7">
        Recorded on {replay.run_on} from the working prototype. The lender, customers and account numbers are made up. The agents are scripts that
        misbehave on purpose, not real AI models. &ldquo;Checks each call&rdquo; is a simple version built for this comparison, not a product, and it has no step where a person approves.
        In the thefts, the person approving says yes to everything.
      </p>
    </div>
  );
}
