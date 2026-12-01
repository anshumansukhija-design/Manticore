import React from "react";
import type { readSellerOnboardingProgress } from "@/lib/server/services/seller-application-service";

import type { readSellerVerificationProgress } from "@/lib/server/services/seller-verification-service";

type Verification = Awaited<ReturnType<typeof readSellerVerificationProgress>>;
type Progress = Awaited<ReturnType<typeof readSellerOnboardingProgress>>;
const statuses = {
  draft: "Draft",
  submitted: "Submitted",
  underReview: "Under review",
  needsInformation: "Needs information",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  approved: "Approved",
};
const guidance = {
  start_new_draft: "You can start a new draft when applications open.",
  resume_draft: "Your draft is saved.",
  await_review: "Your application is with the review team.",
  update_and_resubmit: "The review team has requested more information.",
  decision_available: "A decision has been recorded.",
};

const historyLabels = {
  draft_created: "Draft started",
  draft_edited: "Draft saved",
  submitted: "Application submitted",
  withdrawn: "Application withdrawn",
  review_started: "Review started",
  information_requested: "More information requested",
  rejected: "Application rejected",
};

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium", timeStyle: "short", timeZone: "UTC",
});

function ApplicationTime({ value }: { value: string }) {
  return <time dateTime={value}>{dateFormat.format(new Date(value))} UTC</time>;
}

const evidenceStates = {
  missing: "Missing",
  pending: "Awaiting review",
  verified: "Verified",
  needs_information: "More information requested",
  rejected: "Rejected",
  expired: "Expired",
};

function VerificationProgress({ verification }: { verification: Verification }) {
  return (
    <section aria-labelledby="seller-verification-status" className="space-y-3">
      <h3 id="seller-verification-status" className="font-semibold">Verification and agreements</h3>
      {!verification.ok ? (
        <p>{verification.code === "configuration"
          ? "Verification requirements are unavailable for this application."
          : "Verification progress could not be loaded."}</p>
      ) : (
        <>
          {verification.requirements.length > 0 && <ul aria-label="Evidence requirements" className="space-y-2">
            {verification.requirements.map(item => (
              <li key={item.key} className="flex flex-wrap gap-x-3">
                <span className="break-words">{item.label}</span>
                <span>{item.required ? "Required" : "Optional"} · {evidenceStates[item.state]}</span>
              </li>
            ))}
          </ul>}
          {verification.agreements.length > 0 && <ul aria-label="Agreements" className="space-y-2">
            {verification.agreements.map(item => (
              <li key={item.key} className="flex flex-wrap gap-x-3">
                <span className="break-words">{item.key} · Version {item.version}</span>
                <span>{item.accepted ? "Accepted" : item.required ? "Acceptance required" : "Optional"}</span>
              </li>
            ))}
          </ul>}
          {verification.requirements.length === 0 && verification.agreements.length === 0 &&
            <p>No verification requirements or agreements are listed.</p>}
        </>
      )}
    </section>
  );
}

export function ApplicationProgress({ progress, verification }: { progress: Progress; verification?: Verification }) {
  if (!progress.ok) {
    return <p role="alert">{progress.code === "unauthenticated" || progress.code === "forbidden"
      ? "An active applicant session is required. Sign-in is currently unavailable."
      : "Your application could not be loaded. Try again later."}</p>;
  }
  const { application, nextStep } = progress;
  return (
    <section aria-labelledby="application-status" className="space-y-4 rounded-md border border-[var(--line)] bg-white p-5">
      <h2 id="application-status" className="text-xl font-semibold">{application ? statuses[application.status] : "No application"}</h2>
      <p>{guidance[nextStep]}</p>
      {application && (
        <dl className="grid gap-2 sm:grid-cols-[auto_1fr]">
          <dt>Business name</dt><dd className="break-words">{application.businessName}</dd>
          <dt>Application version</dt><dd>{application.applicationVersion}</dd>
          {application.submittedAt && <>
            <dt>Last submitted</dt>
            <dd><ApplicationTime value={application.submittedAt} /></dd>
          </>}
        </dl>
      )}
      {application && verification && <VerificationProgress verification={verification} />}
      {progress.history.length > 0 && (
        <section aria-labelledby="application-history" className="space-y-2">
          <h3 id="application-history" className="font-semibold">Application history</h3>
          <ol className="space-y-2">
            {progress.history.map(({ kind, occurredAt }, index) => (
              <li key={`${occurredAt}:${kind}:${index}`} className="flex flex-wrap gap-x-3">
                <span>{historyLabels[kind]}</span><ApplicationTime value={occurredAt} />
              </li>
            ))}
          </ol>
          {progress.hasMoreHistory && <p>Showing the 20 most recent events for this version.</p>}
        </section>
      )}
    </section>
  );
}
