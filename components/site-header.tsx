import Link from "next/link";
import { profile } from "@/content/profile";
import { HomeLink } from "@/components/home-link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b-[3px] border-ink bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-3 sm:py-4">
        <HomeLink className="display flex items-center gap-2 whitespace-nowrap text-base uppercase sm:text-lg">
          <span className="inline-block h-3 w-3 bg-signal" aria-hidden />
          {profile.name}
        </HomeLink>
        <nav className="flex gap-4 whitespace-nowrap text-sm font-medium sm:gap-7">
          <Link href="/#apps" className="hover:text-signal-ink">Work</Link>
          <Link href="/platform" className="hover:text-signal-ink">Platform</Link>
          <Link href="/research" className="hover:text-signal-ink">Research</Link>
          {profile.linkedin && <a href={profile.linkedin} target="_blank" className="hidden hover:text-linkedin sm:inline" rel="me noopener noreferrer">LinkedIn ↗</a>}
          <Link href="/contact" className="border-b-2 border-signal hover:text-signal-ink">Contact</Link>
        </nav>
      </div>
    </header>
  );
}
