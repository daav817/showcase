import Link from "next/link";
import { profile } from "@/content/profile";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b-[3px] border-ink bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="display flex items-center gap-2 whitespace-nowrap text-base uppercase sm:text-lg">
          <span className="inline-block h-3 w-3 bg-signal" aria-hidden />
          {profile.name}
        </Link>
        <nav className="flex gap-4 whitespace-nowrap text-sm font-medium sm:gap-7">
          <Link href="/#apps" className="hover:text-signal-ink">Work</Link>
          <Link href="/platform" className="hover:text-signal-ink">Platform</Link>
          {profile.linkedin && <a href={profile.linkedin} className="hidden hover:text-cobalt sm:inline" rel="me noopener">LinkedIn ↗</a>}
          {profile.email && <a href={`mailto:${profile.email}`} className="hidden border-b-2 border-signal hover:text-signal-ink sm:inline">Contact</a>}
        </nav>
      </div>
    </header>
  );
}
