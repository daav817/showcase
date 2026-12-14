import { profile } from "@/content/profile";

export function ContactLinks() {
  if (!profile.linkedin && !profile.email) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {profile.linkedin && (
        <a href={profile.linkedin} rel="me noopener" className="rounded-lg bg-ember-500 px-4 py-2 font-medium text-white hover:bg-ember-400">
          LinkedIn ↗
        </a>
      )}
      {profile.email && (
        <a href={`mailto:${profile.email}`} className="rounded-lg border border-white/15 px-4 py-2 font-medium text-white hover:bg-white/5">
          {profile.email}
        </a>
      )}
    </div>
  );
}
