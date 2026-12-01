import { Suspense } from "react";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { ApplicationProgress } from "@/components/seller/application-progress";
import { hasSessionAuthority } from "@/lib/server/auth/session-authority";
import { readSellerOnboardingProgress } from "@/lib/server/services/seller-application-service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Seller application | Manticore",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

async function ApplicantProgress() {
  let progress: Awaited<ReturnType<typeof readSellerOnboardingProgress>>;
  try {
    const session = await auth();
    const userId = session?.user?.id;
    const binding = (session as { manticoreSessionId?: unknown } | null)?.manticoreSessionId;
    progress = await hasSessionAuthority(userId, binding)
      ? await readSellerOnboardingProgress({ resolveUserId: async () => userId })
      : { ok: false, code: "unauthenticated" };
  } catch {
    progress = { ok: false, code: "unavailable" };
  }
  return <ApplicationProgress progress={progress} />;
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
