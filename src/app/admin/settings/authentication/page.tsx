import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthMethodSettings } from "@/components/admin/auth-method-settings";
import { getCurrentPlatformAccount } from "@/lib/server/auth/current-account";

export const metadata: Metadata = {
  title: "Authentication settings",
  description: "Manage the sign-in methods offered by Manticore.",
};

export default async function AuthenticationSettingsPage() {
  const account = await getCurrentPlatformAccount("admin");
  if (!account) {
    redirect("/api/auth/signin?callbackUrl=%2Fadmin%2Fsettings%2Fauthentication");
  }

  return (
    <main className="container mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <div className="mb-8 border-b border-[var(--line)] pb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--green)]">
          Admin Control Center
        </p>
        <h1 className="font-serif text-3xl tracking-tight text-[var(--ink)] sm:text-4xl">
          Authentication settings
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
          Control which supported sign-in methods are offered. Availability is checked by the server;
          provider credentials and secret values are never displayed here.
        </p>
      </div>
      <AuthMethodSettings />
    </main>
  );
}
