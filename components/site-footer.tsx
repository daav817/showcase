import Link from "next/link";
import { profile } from "@/content/profile";

const link = "text-gold-light underline-offset-4 hover:underline";

export function SiteFooter() {
  return (
    <footer className="bg-ink py-10 text-sm text-paper-2">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 sm:flex-row sm:justify-between">
        <div className="space-y-2">
          <p>
            © {new Date().getFullYear()} {profile.name}, founder of{" "}
            <a href={profile.company.url} className={link}>{profile.company.name}</a>
          </p>
          <p>Apps that hold business or financial data are shown with made-up data only.</p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          <li><a href={profile.linkedin} target="_blank" rel="me noopener noreferrer" className={link}>LinkedIn ↗</a></li>
          <li><Link href="/contact" className={link}>Contact</Link></li>
          <li><a href="#top" className={link}>Back to top ↑</a></li>
        </ul>
      </div>
    </footer>
  );
}
