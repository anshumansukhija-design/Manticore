import type { readSellerApprovalReadiness } from "@/lib/server/services/seller-approval-readiness";

type Readiness = NonNullable<Awaited<ReturnType<typeof readSellerApprovalReadiness>>>;
const agreementLabels: Record<Readiness["agreement"], string> = {
  current: "Current test acceptance verified",
  unavailable: "Effective test agreement unavailable",
  withdrawn: "Test agreement withdrawn",
  outdated: "Accept the current test version",
  unaccepted: "Current test acceptance required",
  invalid: "Test acceptance could not be verified",
};
const subjectLabels: Record<Readiness["subject"], string> = {
  current: "Current",
  stale: "Outdated — re-establish the verification subject while editing is open",
  missing: "Establish the verification subject",
};
const evidenceNames: Record<string, string> = {
  "synthetic-identity": "Sample identity evidence",
  "synthetic-business": "Sample business evidence",
};
const evidenceLabels = {
  missing: "Submit an approved synthetic sample",
  pending: "Pending review",
  rejected: "Replace the rejected sample when corrections are open",
  revoked: "Replace the revoked sample when corrections are open",
  expired: "Replace the expired sample when corrections are open",
  stale: "Reverification required",
  accepted: "Current accepted test evidence",
};
const authorizationNames: Partial<Record<Readiness["blockers"][number], string>> = {
  approval_step_up_unavailable: "Approval-specific step-up authentication",
  signer_authority_unavailable: "Genuine signer authority",
  notice_authority_unavailable: "Applicable material-change notices",
  protected_storage_unavailable: "Protected document storage and retention",
  governance_unavailable: "Verified market and approval governance",
  revocation_ordering_incomplete: "Complete authorization revocation ordering",
  profile_already_exists: "An owner-linked seller profile already exists",
};

export function SellerApprovalReadinessPanel({ readiness, administrator = false }: {
  readiness: Readiness | null;
  administrator?: boolean;
}) {
  return <section aria-labelledby="seller-approval-readiness" className="space-y-4 rounded-xl border border-neutral-300 p-5">
    <h2 id="seller-approval-readiness" className="text-xl font-semibold">Seller approval readiness</h2>
    <p role="status" className="font-semibold">Seller approval is blocked.</p>
    {!readiness ? <p>Readiness could not be verified. Reload the application to try again.</p> : <>
      <dl className="grid gap-2 sm:grid-cols-[auto_minmax(0,1fr)]">
        {administrator && <><dt>Applicant account</dt><dd>{readiness.applicantActive ? "Active" : "Inactive"}</dd></>}
        <dt>Application review</dt><dd>{readiness.underReview ? "Under review" : "An application under review is required"}</dd>
        <dt>Verification subject</dt><dd>{subjectLabels[readiness.subject]}</dd>
        <dt>Verification policy</dt><dd>{readiness.policy ? "Published test policy verified" : "Published test policy unavailable"}</dd>
        {readiness.evidence.map(item => <div className="contents" key={item.requirementId}>
          <dt>{evidenceNames[item.requirementId]}</dt><dd>{evidenceLabels[item.status]}</dd>
        </div>)}
        <dt>Seller agreement</dt><dd>{agreementLabels[readiness.agreement]}</dd>
        {administrator && <><dt>Independent administrator</dt>
          <dd>{readiness.independentAdmin ? "Authorized for this readiness read" : "A different platform administrator is required"}</dd></>}
      </dl>
      {administrator && <div>
        <h3 className="font-semibold">Outstanding approval requirements</h3>
        <ul className="list-disc space-y-1 pl-5">
          {readiness.blockers.map(code => authorizationNames[code] && <li key={code}>{authorizationNames[code]}</li>)}
        </ul>
      </div>}
    </>}
  </section>;
}
