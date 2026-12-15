import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "Contact",
  description: `Send ${profile.name} a message about a role, a project or any of the apps on this site.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-6 py-12 sm:py-16 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-signal-ink">Contact</p>
        <h1 className="display mt-3 text-5xl sm:text-6xl">Let&apos;s talk</h1>
        <p className="mt-6 text-lg leading-relaxed">
          Hiring for a software, AI or platform role, or curious how one of these apps works? Send a message and I&apos;ll reply by
          email.
        </p>
        <dl className="mt-8 space-y-4 border-t-[3px] border-ink pt-6 text-sm">
          {profile.linkedin && (
            <div>
              <dt className="font-semibold uppercase tracking-wide">LinkedIn</dt>
              <dd><a href={profile.linkedin} target="_blank" rel="me noopener noreferrer" className="text-linkedin underline-offset-4 hover:underline">{profile.linkedin.replace(/^https:\/\/(www\.)?/, "")}</a></dd>
            </div>
          )}
          {profile.email && (
            <div>
              <dt className="font-semibold uppercase tracking-wide">Email</dt>
              <dd><a href={`mailto:${profile.email}`} className="text-cobalt underline-offset-4 hover:underline">{profile.email}</a></dd>
            </div>
          )}
        </dl>
        <p className="mt-8 text-xs text-graphite">
          Your message is stored only so I can reply to it, and is never shared or used for marketing.
        </p>
      </div>
      <div className="border-t-[3px] border-ink pt-8 lg:border-l-[3px] lg:border-t-0 lg:pl-12 lg:pt-0">
        <ContactForm />
      </div>
    </div>
  );
}
