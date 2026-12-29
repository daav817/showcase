import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VisitBeacon } from "@/components/visit-beacon";
import { profile } from "@/content/profile";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${profile.name} · Secure, accountable AI`, template: `%s · ${profile.name}` },
  description: `${profile.headline}. See the projects, how they are tested and how they keep data private.`,
  metadataBase: new URL("https://showcase.energiapower.llc"),
  openGraph: { type: "profile", images: [{ url: profile.photo, width: 400, height: 400, alt: profile.name }] },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${archivo.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <VisitBeacon />
      </body>
    </html>
  );
}
