"use client";

import { useActionState, useSyncExternalStore } from "react";
import { saveTestVerification } from "@/app/seller/apply/verification-actions";
import type { readTestVerificationWorkspace } from "@/lib/server/services/seller-test-verification-workspace";

export type TestVerificationView = NonNullable<Awaited<ReturnType<typeof readTestVerificationWorkspace>>>;
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
const field = "min-h-11 rounded border border-neutral-400 px-3 py-2";
const button = "min-h-11 rounded bg-[#315b45] px-4 py-2 font-semibold text-white disabled:opacity-50";
const requirementName: Record<string, string> = {
  "synthetic-identity": "Sample identity evidence",
  "synthetic-business": "Sample business evidence",
};
const statusLabel = {
  missing: "Missing",
  pending: "Pending review",
  accepted: "Verified test evidence",
  rejected: "Rejected — select a replacement sample when corrections are open.",
  revoked: "Revoked — select a replacement sample when corrections are open.",
  expired: "Expired — a new sample is required.",
  stale: "Reverification required",
};

function VerificationForm({ view, children }: {
  view: TestVerificationView;
  children: React.ReactNode;
}) {
  const [message, action, pending] = useActionState(saveTestVerification, "");
  const hydrated = useSyncExternalStore(subscribe, clientReady, serverReady);

  return <form action={action} className="space-y-2">
    <input type="hidden" name="applicationId" value={view.applicationId} />
    <input type="hidden" name="expectedUpdatedAt" value={view.updatedAt} />
    <fieldset disabled={!hydrated || pending} className="flex flex-wrap items-end gap-3">
      {children}
    </fieldset>
    <p role="status">{pending ? "Saving test verification…" : message}</p>
    {message.includes("Reload") && <button type="button" className="underline" onClick={() => window.location.reload()}>Reload application</button>}
  </form>;
}

export function SellerTestVerificationPanel({ view }: { view: TestVerificationView }) {
  return <section aria-labelledby="test-verification-heading" className="space-y-4 rounded-xl border border-neutral-300 p-5">
    <h2 id="test-verification-heading" className="text-xl font-semibold">Test verification</h2>
    <p>Use the supplied fictional samples. This workspace accepts no documents or personal information.</p>
    <dl className="grid gap-2 sm:grid-cols-[auto_1fr]">
      <dt>Seller type</dt><dd className="capitalize">{view.sellerType}</dd>
      {view.subjectRevision !== null && <><dt>Market</dt><dd>Manticore synthetic market</dd>
        <dt>Subject revision</dt><dd>{view.subjectRevision}</dd></>}
      {view.policyAvailable && <><dt>Policy revision</dt><dd>{view.policyRevision}</dd>
        <dt>Publication sequence</dt><dd>{view.publicationSequence}</dd></>}
    </dl>
    {view.canEstablish && <VerificationForm view={view} key={view.updatedAt}>
      <input type="hidden" name="action" value="subject" />
      <label className="grid gap-1">Test market
        <select name="marketId" className={field}><option value={view.marketId}>Manticore synthetic market</option></select>
      </label>
      <button className={button}>Establish verification subject</button>
    </VerificationForm>}
    {!view.policyAvailable && <p role="status">{view.subjectRevision === null
      ? "A current test verification subject is required."
      : "The approved synthetic verification policy is unavailable."}</p>}
    {view.policyAvailable && <>
      <p role="status">{view.evidenceRequirementsMet ? "Test evidence requirements met." : "Test evidence requirements are incomplete."}</p>
      <ul className="divide-y">
        {view.requirements.map(item => <li className="space-y-2 py-3" key={item.requirementId}>
          <h3 className="font-semibold">{requirementName[item.requirementId]}</h3>
          <p role="status">{statusLabel[item.status]}</p>
          {item.evidenceRevision && <p>Evidence revision {item.evidenceRevision}</p>}
          {item.expiresAt && <p>Expires <time dateTime={item.expiresAt}>{item.expiresAt.slice(0, 10)} UTC</time></p>}
          {item.canSubmit && <VerificationForm view={view} key={view.updatedAt}>
            <input type="hidden" name="action" value="evidence" />
            <input type="hidden" name="requirementId" value={item.requirementId} />
            <label className="grid gap-1">Sample for {requirementName[item.requirementId].toLowerCase()}
              <select name="fixture" className={field}>
                {item.fixtures.map(choice => <option value={choice} key={choice}>{choice === "sample-a" ? "Sample A" : "Sample B"}</option>)}
              </select>
            </label>
            <button className={button}>{item.status === "missing" ? "Submit synthetic sample" : "Replace synthetic sample"}</button>
          </VerificationForm>}
          {(item.canDecide || item.canRevoke) && <VerificationForm view={view} key={view.updatedAt}>
            <input type="hidden" name="action" value="review" />
            <input type="hidden" name="requirementId" value={item.requirementId} />
            <div className="grid gap-1">
              <label htmlFor={`${item.requirementId}-decision`}>Decision</label>
              <select id={`${item.requirementId}-decision`} name="decision" className={field}>
                {item.canRevoke ? <option value="revoked">Revoke sample</option> : <>
                  <option value="accepted">Accept sample</option>
                  <option value="rejected">Reject sample</option>
                </>}
              </select>
            </div>
            <div className="grid gap-1">
              <label htmlFor={`${item.requirementId}-reason`}>Private review reason</label>
              <select id={`${item.requirementId}-reason`} name="reason" className={field} defaultValue="" required>
                <option value="" disabled>Select a reason</option>
                {item.canRevoke ? <option value="invalidate-fixture">Fixture is no longer valid</option> : <>
                  <option value="fixture-matches">Sample matches this test requirement</option>
                  <option value="replace-fixture">A replacement sample is required</option>
                </>}
              </select>
            </div>
            <label className="min-h-11 py-2"><input type="checkbox" name="confirm" value="yes" required /> Confirm this test evidence decision</label>
            <button className={button}>Save sample decision</button>
          </VerificationForm>}
        </li>)}
      </ul>
    </>}
    <p>Seller approval is blocked.</p>
  </section>;
}
