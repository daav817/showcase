import { profile } from "@/content/profile";

export function ContactLinks() {
  if (!profile.linkedin && !profile.email) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {profile.linkedin && (
        <a href={profile.linkedin} rel="me noopener" className="bg-cobalt px-5 py-3 font-semibold text-white transition hover:bg-cobalt-deep">
          LinkedIn ↗
        </a>
      )}
      {profile.email && (
        <a href={`mailto:${profile.email}`} className="border-2 border-ink px-5 py-2.5 font-semibold transition hover:bg-ink hover:text-paper">
          {profile.email}
        </a>
      )}
    </div>
  );
}
