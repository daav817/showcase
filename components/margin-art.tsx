import Image from "next/image";
import sizes from "@/content/margin-art.json";

type Size = [number, number];
const art = sizes as unknown as Record<string, { left: Size; right: Size }>;

/** Faint line drawings in the empty margins beside a project's title. Only shown where the window is wide enough to have margins. */
export function MarginArt({ slug }: { slug: string }) {
  const drawings = art[slug];
  if (!drawings) return null;
  return (["left", "right"] as const).map((side) => (
    <div key={side} aria-hidden className={`margin-art ${side === "left" ? "right-full" : "left-full"}`}>
      <Image src={`/images/art/${slug}-${side}.webp`} alt="" width={drawings[side][0]} height={drawings[side][1]} unoptimized className="h-auto w-full" />
    </div>
  ));
}
