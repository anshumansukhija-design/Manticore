import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ApplicationProgress } from "@/components/seller/application-progress";
import { readSellerOnboardingOverview } from "@/lib/server/services/seller-verification-service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Seller application | Manticore",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

async function ApplicantProgress() {
  const progress = await readSellerOnboardingOverview();
  return (
    <div className="space-y-4">
      <ApplicationProgress progress={progress} verification={progress.ok ? progress.extension : undefined} />
      {progress.ok && <Link prefetch={false} href="/sell/manage" className="inline-flex min-h-11 items-center rounded-md border border-[var(--line)] px-4 font-semibold text-[var(--green)] focus-visible:outline-2 focus-visible:outline-offset-2">Open seller management</Link>}
    </div>
  );
}

export default function SellerApplicationPage() {
  return (
    <main className="container mx-auto max-w-3xl space-y-6 px-4 py-10 text-[var(--ink)]">
      <h1 className="font-serif text-4xl">Your seller application</h1>
      <Suspense fallback={<p role="status">Loading your application…</p>}>
        <ApplicantProgress />
      </Suspense>
    </main>
  );
}
