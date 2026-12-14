export function Flow({ steps }: { steps: string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className="rounded-lg border border-white/10 bg-navy-800 px-3 py-1.5 text-slate-100">
            <span className="mr-1.5 text-ember-400 tabular-nums">{i + 1}</span>
            {s}
          </span>
          {i < steps.length - 1 && <span className="text-slate-500" aria-hidden>→</span>}
        </li>
      ))}
    </ol>
  );
}
