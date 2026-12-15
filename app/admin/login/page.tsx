import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Admin sign-in", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-signal-ink">Admin</p>
      <h1 className="display mt-3 text-4xl">Sign in</h1>
      <div className="mt-8 border-2 border-ink bg-card">
        <div className="h-2 bg-gold" aria-hidden />
        <div className="p-6"><LoginForm /></div>
      </div>
    </div>
  );
}
