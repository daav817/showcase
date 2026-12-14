import Link from "next/link";
import { profile } from "@/content/profile";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/5 bg-navy-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 whitespace-nowrap font-semibold tracking-tight text-white">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-ember-500" aria-hidden />
          {profile.name}
        </Link>
        <nav className="flex gap-4 whitespace-nowrap text-sm text-slate-300 sm:gap-6">
          <Link href="/#apps" className="hover:text-white">Work</Link>
          <Link href="/platform" className="hover:text-white">Platform</Link>
          {profile.linkedin && <a href={profile.linkedin} className="hidden hover:text-white sm:inline" rel="me noopener">LinkedIn ↗</a>}
          {profile.email && <a href={`mailto:${profile.email}`} className="hidden hover:text-white sm:inline">Contact</a>}
        </nav>
      </div>
    </header>
  );
}
