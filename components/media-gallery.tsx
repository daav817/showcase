import type { ShowcaseApp } from "@/content/apps";

export function MediaGallery({ app, media = app.media }: { app: ShowcaseApp; media?: ShowcaseApp["media"] }) {
  if (media.length === 0) {
    return (
      <div className="grid aspect-[16/9] place-items-center border-2 border-dashed border-ink/40 bg-card text-center text-sm text-graphite">
        <div>
          <p className="font-semibold text-ink">Screens coming soon</p>
          <p className="mt-1">
            {app.sensitivity === "sensitive" ? "They will be captured from a synthetic demo environment." : "They will be captured from staged sample data."}
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      {media.map((m) => (
        <figure key={m.src} className="border-2 border-ink bg-card">
          {m.kind === "video" ? (
            <video src={m.src} controls preload="metadata" className="w-full" aria-label={m.alt} />
          ) : (
            <a href={m.src} target="_blank" rel="noopener" title="Open full size">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.src} alt={m.alt} loading="lazy" className="w-full border-b-2 border-ink transition hover:opacity-90" />
            </a>
          )}
          {m.caption && <figcaption className="px-4 py-3 text-sm text-graphite">{m.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
