export function Flow({ steps }: { steps: string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className="border-2 border-ink bg-card px-3 py-1.5">
            <span className="mr-1.5 font-bold tabular-nums text-signal-ink">{String(i + 1).padStart(2, "0")}</span>
            {s}
          </span>
          {i < steps.length - 1 && <span className="font-bold text-cobalt" aria-hidden>→</span>}
        </li>
      ))}
    </ol>
  );
}
