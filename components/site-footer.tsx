import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 py-10 text-sm text-slate-400">
      <div className="mx-auto max-w-6xl px-6 flex flex-col gap-2 sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name} · Apps built at{" "}
          <a href={profile.company.url} className="hover:text-white">{profile.company.name}</a>
        </p>
        <p>Screens of apps that hold business or financial data come from synthetic demo data only.</p>
      </div>
    </footer>
  );
}
