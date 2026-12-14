import type { ShowcaseApp } from "@/content/apps";

export function MediaGallery({ app }: { app: ShowcaseApp }) {
  if (app.media.length === 0) {
    return (
      <div className="grid aspect-[16/9] place-items-center rounded-2xl border border-dashed border-white/10 bg-navy-900 text-center text-sm text-slate-400">
        <div>
          <p className="font-medium text-slate-300">Screens coming soon</p>
          <p className="mt-1">
            {app.sensitivity === "sensitive" ? "They will be captured from a synthetic demo environment." : "They will be captured from staged sample data."}
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      {app.media.map((m) => (
        <figure key={m.src} className="overflow-hidden rounded-2xl border border-white/5 bg-navy-900">
          {m.kind === "video" ? (
            <video src={m.src} controls preload="metadata" className="w-full" aria-label={m.alt} />
          ) : (
            <a href={m.src} target="_blank" rel="noopener" title="Open full size">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.src} alt={m.alt} loading="lazy" className="w-full transition hover:opacity-90" />
            </a>
          )}
          {m.caption && <figcaption className="px-4 py-3 text-sm text-slate-400">{m.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
