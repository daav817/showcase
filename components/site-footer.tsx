import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    <footer className="bg-ink py-10 text-sm text-paper-2">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name} · Apps built at{" "}
          <a href={profile.company.url} className="text-gold-light underline-offset-4 hover:underline">{profile.company.name}</a>
        </p>
        <p>Screens of apps that hold business or financial data come from synthetic demo data only.</p>
      </div>
    </footer>
  );
}
