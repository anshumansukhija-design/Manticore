import { Suspense } from "react";
import type { Metadata } from "next";
import { ApplicationProgress } from "@/components/seller/application-progress";
import { readSellerVerificationProgress } from "@/lib/server/services/seller-verification-service";
import { readSellerOnboardingProgress } from "@/lib/server/services/seller-application-service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Seller application | Manticore",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

async function ApplicantProgress() {
  const progress = await readSellerOnboardingProgress();
  const verification = progress.ok && progress.application
    ? await readSellerVerificationProgress(progress.application.applicationId)
    : undefined;
  return <ApplicationProgress progress={progress} verification={verification} />;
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
