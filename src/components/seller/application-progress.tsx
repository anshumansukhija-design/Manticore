import type { readSellerOnboardingProgress } from "@/lib/server/services/seller-application-service";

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

export function ApplicationProgress({ progress }: { progress: Progress }) {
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
            <dd><time dateTime={application.submittedAt}>{new Intl.DateTimeFormat("en", {
              dateStyle: "medium", timeStyle: "short", timeZone: "UTC",
            }).format(new Date(application.submittedAt))} UTC</time></dd>
          </>}
        </dl>
      )}
    </section>
  );
}
