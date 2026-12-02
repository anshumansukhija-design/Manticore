"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { reviewSellerApplicationTest } from "@/app/admin/sellers/actions";

const control = "rounded border border-neutral-400 p-2 focus-visible:outline-2 focus-visible:outline-offset-2";
const button = "rounded bg-[#315b45] px-4 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50";

const subscribeToHydration = () => () => {};
const hydratedSnapshot = () => true;
const serverSnapshot = () => false;

export function SellerReviewForm({ id, updatedAt, status }: { id: string; updatedAt: string; status: string }) {
  const [decision, setDecision] = useState("needsInformation");
  const [message, action, pending] = useActionState(reviewSellerApplicationTest, "");
  const hydrated = useSyncExternalStore(subscribeToHydration, hydratedSnapshot, serverSnapshot);
  const disabled = pending || !hydrated;
  if (status !== "submitted" && status !== "underReview") return <p>No review action is available in this status.</p>;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="applicationId" value={id} />
      <input type="hidden" name="expectedUpdatedAt" value={updatedAt} />
      {status === "submitted" ? (
        <button className={button} disabled={disabled} name="action" value="start">Start review</button>
      ) : (
        <fieldset className="grid gap-4" disabled={disabled}>
          <legend className="font-semibold">Review decision</legend>
          <div className="grid gap-1">
            <label htmlFor="seller-review-decision">Decision</label>
            <select id="seller-review-decision" name="action" className={control} value={decision} onChange={event => setDecision(event.target.value)}>
              <option value="needsInformation">Request corrections</option>
              <option value="rejected">Reject application</option>
            </select>
          </div>
          {decision === "needsInformation" && <fieldset className="grid gap-2">
            <legend>Requested corrections (information requests only)</legend>
            <label><input type="checkbox" name="feedbackCodes" value="businessNameCorrection" /> Correct business name</label>
            <label><input type="checkbox" name="feedbackCodes" value="sellerTypeCorrection" /> Correct seller type</label>
          </fieldset>}
          <label className="grid gap-1">Internal reason (8–500 characters)
            <textarea name="decisionNote" minLength={8} maxLength={500} required className={control} />
          </label>
          <label><input type="checkbox" required name="confirm" value="yes" /> Confirm this test decision</label>
          <button className={button} type="submit">Save decision</button>
        </fieldset>
      )}
      <p role="status">{pending ? "Saving review…" : message}</p>
      {!pending && message.startsWith("This application changed") &&
        <button type="button" className="underline" onClick={() => window.location.reload()}>Reload application</button>}
    </form>
  );
}
