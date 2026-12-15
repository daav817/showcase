import Link from "next/link";
import { profile } from "@/content/profile";

export function ContactLinks() {
  if (!profile.linkedin && !profile.email) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {profile.linkedin && (
        <a href={profile.linkedin} target="_blank" rel="me noopener noreferrer" className="w-full bg-linkedin px-5 py-3 text-center font-semibold text-white transition hover:bg-linkedin-deep sm:w-auto">
          LinkedIn ↗
        </a>
      )}
      <Link href="/contact" className="w-full bg-ink px-5 py-3 text-center font-semibold text-paper transition hover:bg-signal sm:w-auto">
        Send a message
      </Link>
      {profile.email && (
        <a href={`mailto:${profile.email}`} className="w-full border-2 border-ink px-5 py-2.5 text-center sm:w-auto font-semibold transition hover:bg-ink hover:text-paper">
          {profile.email}
        </a>
      )}
    </div>
  );
}
