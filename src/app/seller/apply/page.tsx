import type { Metadata } from "next";
import Link from "next/link";
import { SellerTestAgreementPanel } from "@/components/seller-test-agreement-panel";
import { SellerTestVerificationPanel } from "@/components/seller-test-verification-panel";

import {
  SellerApplicationForm,
} from "@/components/seller-application-form";

import {
  isSellerApplicationTestEnabled,
} from "@/lib/server/auth/seller-application-test-gate";

export const metadata: Metadata = {
  title: "Sell on Manticore",
  description:
    "Explore the Manticore seller application journey.",
};

export const dynamic = "force-dynamic";

export default async function SellerApplyPage() {
  const testMode =
    isSellerApplicationTestEnabled(process.env);

  const initial =
    testMode
      ? await loadTestApplication()
      : null;

  const feedback = initial?.ok && initial.application?.status === "needsInformation"
    ? await loadFeedback(initial.application.applicationId, initial.application.updatedAt)
    : [];

  const testApplication = initial?.ok ? initial.application : null;
  const [verification, agreement] = testApplication
    ? await Promise.all([
        loadVerification(testApplication.applicationId, testApplication.updatedAt),
        loadAgreement(testApplication.applicationId),
      ])
    : [null, null];

  return (
    <main className="container py-8 pb-28 md:py-12">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 text-sm text-[#315b45]"
      >
        <Link href="/" className="underline">
          Home
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">
          Sell on Manticore
        </span>
      </nav>

      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#315b45]">
          Seller onboarding
        </p>

        <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
          Sell on Manticore
        </h1>

        <p className="mt-3 text-base leading-7 text-neutral-700">
          Start with your business details, review your
          application progress and prepare for verification.
        </p>
      </header>

      <SellerApplicationForm
        mode={testMode ? "test" : "demo"}
        initial={initial}
        feedback={feedback}
      />
      {testApplication && <div className="mt-6 space-y-4">
        {verification ? <SellerTestVerificationPanel view={verification} /> : <p role="status">Test verification is unavailable.</p>}
        <SellerTestAgreementPanel applicationId={testApplication.applicationId} status={agreement} />
      </div>}
    </main>
  );
}

async function loadTestApplication() {
  try {
    const { env } = await import("@/lib/server/env");

    if (env.MONGODB_URI !== process.env.MONGODB_URI) {
      return { ok: false as const, code: "forbidden" as const };
    }

    const { readLatestSellerApplication } =
      await import(
        "@/lib/server/services/seller-application-service"
      );

    return await readLatestSellerApplication();
  } catch {
    return {
      ok: false as const,
      code: "unavailable" as const,
    };
  }
}

async function loadFeedback(applicationId: string, updatedAt: string) {
  const { readSellerApplicationFeedback } = await import("@/lib/server/services/seller-application-service");
  const result = await readSellerApplicationFeedback({ applicationId });
  return result.ok && result.updatedAt === updatedAt ? result.feedbackCodes : [];
}


async function loadVerification(applicationId: string, expectedUpdatedAt: string) {
  const { readTestVerificationWorkspace } = await import("@/lib/server/services/seller-test-verification-workspace");
  const view = await readTestVerificationWorkspace(applicationId, "applicant");
  return view?.updatedAt === expectedUpdatedAt ? view : null;
}


async function loadAgreement(applicationId: string) {
  const { readTestAgreementStatus } = await import("@/lib/server/services/seller-test-agreement-workspace");
  return readTestAgreementStatus(applicationId, "applicant");
}
