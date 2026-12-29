"use client";

import { useId, useRef } from "react";

/** `version` is the start of the file's SHA-256. It is part of the address, so a new video is never confused with a stored copy of the old one. */
export type DemoVideoInfo = { seconds: number; version: string; steps: { at: number; text: string }[] };

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** A small cover picture that opens a video in a large window. Nothing is downloaded until it is opened. `slug` is its folder in public/media. */
export function DemoVideo({ slug, title, label = "Watch the demo video", video, barClass }: { slug: string; title: string; label?: string; video: DemoVideoInfo; barClass: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const titleId = useId();
  const cover = `/media/${slug}/demo-cover.webp`;

  const open = () => {
    dialog.current?.showModal();
    player.current?.play().catch(() => {}); // if the browser says no, the play button is there
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="group mt-4 flex w-full items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
      >
        <span className="relative block w-32 shrink-0 border-2 border-ink">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt="" width={480} height={270} className="block h-auto w-full" />
          <span className="absolute inset-0 grid place-items-center" aria-hidden>
            <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-ink/85 text-white transition group-hover:bg-signal-ink">
              <svg viewBox="0 0 16 16" className="ml-0.5 h-4 w-4" fill="currentColor"><path d="M4 2.5v11l9-5.5z" /></svg>
            </span>
          </span>
        </span>
        <span className="text-sm">
          <span className="block font-semibold underline underline-offset-4 group-hover:text-signal-ink">{label}</span>
          <span className="mt-1 block text-xs text-graphite">{clock(video.seconds)}, with music</span>
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => player.current?.pause()}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto max-h-[98dvh] w-[min(97vw,calc((100dvh-8.5rem)*16/9))] min-w-[min(97vw,20rem)] max-w-none overflow-y-auto border-2 border-ink bg-card p-0 text-ink backdrop:bg-ink/70"
      >
        <div className={`h-2 ${barClass}`} aria-hidden />
        <div className="flex items-center justify-between gap-4 px-4 py-2">
          <h2 id={titleId} className="display text-lg">{title}</h2>
          <button type="button" onClick={() => dialog.current?.close()} className="bg-ink px-4 py-1.5 text-sm font-semibold text-paper hover:bg-signal-ink">Close</button>
        </div>
        <video ref={player} src={`/media/${slug}/demo.mp4?v=${video.version}`} controls playsInline preload="none" className="block aspect-video w-full bg-ink" aria-label={`${title}. The steps are written below it.`} />
        <details className="px-4 py-2.5 text-sm">
          <summary className="cursor-pointer font-semibold">Read the steps instead</summary>
          <ol className="mt-3 space-y-2 pb-2 leading-relaxed">
            {video.steps.map((s) => (
              <li key={s.at} className="flex gap-3"><span className="w-9 shrink-0 text-right tabular-nums text-graphite">{clock(s.at)}</span><span>{s.text}</span></li>
            ))}
          </ol>
        </details>
      </dialog>
    </>
  );
}
