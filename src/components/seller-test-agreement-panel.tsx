"use client";

import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import { saveTestAgreement } from "@/app/seller/apply/agreement-actions";
import type {
  PreparedTestAgreement, readTestAgreementManagement, readTestAgreementStatus,
} from "@/lib/server/services/seller-test-agreement-workspace";

type AgreementStatus = NonNullable<Awaited<ReturnType<typeof readTestAgreementStatus>>>;
type Management = NonNullable<Awaited<ReturnType<typeof readTestAgreementManagement>>>;
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
const button = "min-h-11 rounded bg-[#315b45] px-4 py-2 font-semibold text-white disabled:opacity-50";

function AgreementForm({ children }: { children: React.ReactNode }) {
  const [state, action, pending] = useActionState(saveTestAgreement, { message: "" });
  const hydrated = useSyncExternalStore(subscribe, clientReady, serverReady);
  return <>
    <form action={action} className="space-y-2">
      <fieldset disabled={!hydrated || pending} className="flex flex-wrap items-center gap-3">{children}</fieldset>
    </form>
    <p role="status">{pending ? "Saving test agreement…" : state.message}</p>
    {state.message.includes("Reload") && <button type="button" className="underline" onClick={() => window.location.reload()}>Reload agreement</button>}
    {state.prepared && <PresentedDocuments key={state.prepared.presentationRecordId} prepared={state.prepared} />}
  </>;
}

async function documentDigest(text: string) {
  const bytes = new TextEncoder().encode(text);
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, "0")).join("");
}

function PresentedDocuments({ prepared }: { prepared: PreparedTestAgreement }) {
  const [integrity, setIntegrity] = useState<"checking" | "verified" | "failed">("checking");

  useEffect(() => {
    let active = true;
    Promise.all([documentDigest(prepared.agreementText), documentDigest(prepared.feeTermsText)])
      .then(([agreement, feeTerms]) => {
        if (active) setIntegrity(agreement === prepared.agreementDigest && feeTerms === prepared.feeTermsDigest ? "verified" : "failed");
      }, () => { if (active) setIntegrity("failed"); });
    return () => { active = false; };
  }, [prepared]);

  return <div className="space-y-3 rounded-lg border border-neutral-300 p-4">
    <h3 className="font-semibold">Test agreement version {prepared.agreementVersion}</h3>
    <p>Effective <time dateTime={prepared.effectiveFrom}>{prepared.effectiveFrom}</time></p>
    <section aria-label="Synthetic agreement document" className="break-words rounded bg-neutral-50 p-3">
      <h4 className="font-semibold">Agreement document</h4>
      <p>{prepared.agreementText}</p>
    </section>
    <section aria-label="Synthetic fee document" className="break-words rounded bg-neutral-50 p-3">
      <h4 className="font-semibold">Fee document</h4>
      <p>{prepared.feeTermsText}</p>
    </section>
    <p role="status">{integrity === "checking" ? "Checking document fingerprints…" :
      integrity === "verified" ? "Document fingerprints verified." : "Document fingerprints could not be verified."}</p>
    {integrity === "verified" && <AgreementForm>
      <input type="hidden" name="applicationId" value={prepared.applicationId} />
      <input type="hidden" name="presentationId" value={prepared.presentationRecordId} />
      <input type="hidden" name="action" value="accept" />
      <label className="min-h-11 py-2"><input type="checkbox" name="confirm" value="yes" required /> I accept this version for this synthetic test</label>
      <button className={button}>Record test acceptance</button>
    </AgreementForm>}
  </div>;
}

export function SellerTestAgreementPanel({ applicationId, status }: { applicationId: string; status: AgreementStatus | null }) {
  return <section aria-labelledby="test-agreement-heading" className="space-y-4 rounded-xl border border-neutral-300 p-5">
    <h2 id="test-agreement-heading" className="text-xl font-semibold">Test seller agreements</h2>
    <p>Synthetic documents are non-binding. Seller approval is blocked.</p>
    <p role="status">{status?.version == null ? "Agreement unavailable." :
      status.required ? `Version ${status.version} requires test acceptance.` : `Version ${status.version} accepted in this test.`}</p>
    {status?.canPrepare && <AgreementForm key={status.version}>
      <input type="hidden" name="applicationId" value={applicationId} />
      <input type="hidden" name="action" value="prepare" />
      <button className={button}>Open current test agreement</button>
    </AgreementForm>}
    {!!status?.history.length && <div>
      <h3 className="font-semibold">Acceptance history</h3>
      <ul className="space-y-2">
        {status.history.map(entry => <li key={entry.receipt} className="break-words">
          Version {entry.version} · {entry.current ? "Current acceptance" : "Historical acceptance"} ·{" "}
          <time dateTime={entry.acceptedAt}>{entry.acceptedAt}</time><br />Receipt {entry.receipt}
        </li>)}
      </ul>
    </div>}
  </section>;
}

function MarketFields({ sellerType, sequence }: { sellerType: string; sequence: number }) {
  return <>
    <input type="hidden" name="sellerType" value={sellerType} />
    <input type="hidden" name="sequence" value={sequence} />
    <label className="min-h-11 py-2"><input type="checkbox" name="confirm" value="yes" required /> Confirm test operation</label>
  </>;
}

export function SellerTestAgreementManagement({ view, firstPage }: { view: Management; firstPage: boolean }) {
  const latest = view.latestPublication;
  return <section aria-labelledby="test-agreement-management-heading" className="space-y-4 rounded-xl border border-neutral-300 p-5">
    <h2 id="test-agreement-management-heading" className="text-xl font-semibold">Manage synthetic agreements</h2>
    <p>Non-binding {view.sellerType} fixtures in the Manticore synthetic market. A different administrator must publish a revision.</p>
    {firstPage && <AgreementForm key={`create-${view.revisions[0]?.agreementVersion ?? 0}`}>
      <MarketFields sellerType={view.sellerType} sequence={view.revisions[0]?.agreementVersion ?? 0} />
      <button className={button} name="action" value="create">Create synthetic candidate</button>
    </AgreementForm>}
    {latest && <p role="status">Version {latest.agreementVersion} {latest.action === "publish" ? "published" : "withdrawn"}.</p>}
    {firstPage && latest?.action === "publish" && <AgreementForm key={`withdraw-${view.sequence}`}>
      <MarketFields sellerType={view.sellerType} sequence={view.sequence} />
      <button className={button} name="action" value="withdraw">Withdraw published test version</button>
    </AgreementForm>}
    {view.revisions.length === 0 ? <p>No synthetic revisions yet.</p> :
      <ul className="divide-y">
        {view.revisions.map(row => <li key={row.agreementRevisionId} className="space-y-2 py-3">
          <h3 className="font-semibold">Version {row.agreementVersion}</h3>
          <p>Effective <time dateTime={row.effectiveFrom}>{row.effectiveFrom}</time></p>
          <details className="break-all">
            <summary>Document fingerprints</summary>
            <p>Agreement {row.agreementDigest}</p>
            <p>Fees {row.feeTermsDigest}</p>
          </details>
          {firstPage && row.agreementVersion > (latest?.agreementVersion ?? 0) &&
            <AgreementForm key={`publish-${view.sequence}`}>
              <MarketFields sellerType={view.sellerType} sequence={view.sequence} />
              <input type="hidden" name="revisionId" value={row.agreementRevisionId} />
              <button className={button} name="action" value="publish">Publish version {row.agreementVersion}</button>
            </AgreementForm>}
        </li>)}
      </ul>}
    <div className="flex flex-wrap gap-4">
      {!firstPage && <a className="underline" href={`/admin/sellers?agreementType=${view.sellerType}`}>Latest revisions</a>}
      {view.nextBeforeVersion !== null && <a className="underline"
        href={`/admin/sellers?agreementType=${view.sellerType}&agreementBefore=${view.nextBeforeVersion}`}>Older revisions</a>}
    </div>
  </section>;
}
