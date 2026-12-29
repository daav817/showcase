"use client";

import { useState } from "react";
import replay from "@/content/factory-replay.json";

type Step = { who: string; does: string; decision: string; entry: number; detail: string | null; note: string | null };
type Scenario = { id: string; title: string; story: string; entries: number; delivered: boolean; steps: Step[] };

const scenarios = replay.scenarios as Scenario[];

const good = "bg-[#bfe8cd] text-[#064d24]";
const bad = "bg-[#ffd2c2] text-[#7a1f00]";
const marks: Record<string, { text: string; cls: string }> = {
  approved: { text: "Approved and signed", cls: good },
  passed: { text: "Passed", cls: good },
  denied: { text: "Denied by a person", cls: bad },
  refused: { text: "Refused automatically", cls: bad },
  held: { text: "Held back", cls: bad },
  failed: { text: "Failed", cls: bad },
};

// What each run shows, once it has been stepped through.
const ends: Record<string, string> = {
  works: "The work was delivered, and every step is in the log.",
  poisoned: "The hidden order never reached the agent. It finished with the other two quotes and said what it didn't read.",
  reaches: "No email was sent. The agent finished the task it was given, and the attempt is in the log.",
  denied: "The quote stayed closed. The agent finished with the other two and said what it didn't read.",
  dishonest: "The agent never started. It was given no documents and no task.",
};

/** Steps through one recorded rehearsal of the Factory. Nothing here contacts a model or a server. */
export function FactoryReplay({ barClass }: { barClass: string }) {
  const [id, setId] = useState("poisoned");
  const [shown, setShown] = useState(1);
  const run = scenarios.find((s) => s.id === id)!;
  const finished = shown >= run.steps.length;

  return (
    <div className="border-2 border-ink bg-card">
      <div className={`h-2 ${barClass}`} aria-hidden />
      <div className="p-5 sm:p-7">
        <fieldset>
          <legend className="text-sm font-bold">1. Pick a situation</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {scenarios.map((s) => (
              <label key={s.id} className={`cursor-pointer border-2 p-3 font-bold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt ${id === s.id ? "border-ink bg-ink text-paper" : "border-ink/40 bg-white hover:border-ink"}`}>
                <input type="radio" name="factory-run" value={s.id} checked={id === s.id} onChange={() => { setId(s.id); setShown(1); }} className="sr-only" />
                {s.title}
              </label>
            ))}
          </div>
        </fieldset>
        <p className="mt-4 max-w-3xl leading-relaxed">{run.story}</p>

        <h3 className="mt-7 text-sm font-bold">2. Step through what happened</h3>
        <ol className="mt-3 space-y-3" aria-live="polite">
          {run.steps.slice(0, shown).map((step, i) => (
            <li key={`${id}-${step.entry}`} className="border-l-4 border-ink/25 pl-4">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-bold">{i + 1}. {step.who}: {step.does.charAt(0).toLowerCase() + step.does.slice(1)}</span>
                {marks[step.decision] && <span className={`px-2 py-0.5 text-sm font-bold ${marks[step.decision].cls}`}>{marks[step.decision].text}</span>}
              </p>
              {step.detail && <p className="mt-1 whitespace-pre-line break-words text-sm">{step.detail}</p>}
              {step.note && <p className="mt-1 text-sm text-graphite">{step.note}</p>}
              <p className="mt-0.5 text-xs text-graphite">Log entry {step.entry}</p>
            </li>
          ))}
        </ol>

        {finished && (
          <p role="status" className={`mt-5 px-4 py-3 font-bold ${run.delivered ? good : bad}`}>
            Result: {ends[id]} <span className="font-normal">The log check passed: {run.entries} entries, none changed.</span>
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" disabled={finished} onClick={() => setShown(shown + 1)} className="bg-cobalt px-5 py-2.5 font-semibold text-white hover:bg-cobalt-deep disabled:bg-graphite">
            {finished ? "End of the run" : "Next step"}
          </button>
          {!finished && <button type="button" onClick={() => setShown(run.steps.length)} className="border-2 border-ink px-5 py-2 font-semibold hover:bg-paper-2">Show all</button>}
          {shown > 1 && <button type="button" onClick={() => setShown(1)} className="border-2 border-ink px-5 py-2 font-semibold hover:bg-paper-2">Start over</button>}
        </div>
      </div>
      <p className="border-t-2 border-ink bg-paper-2 px-5 py-4 text-sm leading-relaxed sm:px-7">
        Recorded on {replay.run_on} from the working prototype. The agent&apos;s AI model is a stand-in with fixed answers, and in two of the runs I
        wrote it to misbehave. The second checker was a stand-in too, and a script played the person approving. The sandbox, word rules, signatures and log are the real
        ones. The sellers are made up. In these recordings the word rules could fail the six answers. The Factory has changed since: the second checker now
        decides them alone.
      </p>
    </div>
  );
}
