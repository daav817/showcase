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
  title: { default: `${profile.name} · ${profile.roles.join(", ")}`, template: `%s · ${profile.name}` },
  description: `${profile.name}: production software, AI agents and platform engineering, shown through apps built for an energy brokerage.`,
  metadataBase: new URL("https://showcase.energiapower.llc"),
  openGraph: { type: "profile", images: [{ url: profile.photo, width: 400, height: 400, alt: profile.name }] },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <VisitBeacon />
      </body>
    </html>
  );
}
