"use client";

import { useActionState, useSyncExternalStore } from "react";
import { saveSellerWorkspace } from "@/app/seller/shop/actions";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

const field =
  "min-h-11 w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2";

type Props = {
  action: "profile" | "create" | "edit";
  updatedAt: string;
  initialName?: string;
  initialDescription?: string;
  shopId?: string;
};

export function SellerDraftForm({
  action,
  updatedAt,
  initialName = "",
  initialDescription = "",
  shopId,
}: Props) {
  const hydrated = useSyncExternalStore(
    subscribe, clientSnapshot, serverSnapshot,
  );

  const [message, submit, pending] = useActionState(
    saveSellerWorkspace, "",
  );

  const prefix = `${action}-${shopId ?? "owner"}`;

  return (
    <form
      action={submit}
      className="space-y-4"
      aria-busy={pending}
    >
      <input type="hidden" name="action" value={action} />
      <input type="hidden" name="expectedUpdatedAt" value={updatedAt} />
      {shopId && (
        <input type="hidden" name="shopId" value={shopId} />
      )}

      <fieldset disabled={!hydrated || pending} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor={`${prefix}-name`} className="block font-medium">
            {action === "profile" ? "Seller display name" : "Shop name"}
          </label>

          <input
            id={`${prefix}-name`}
            name={action === "profile" ? "displayName" : "name"}
            className={field}
            defaultValue={initialName}
            required
            minLength={2}
            maxLength={160}
            autoComplete="off"
          />
        </div>

        {action !== "profile" && (
          <div className="space-y-2">
            <label
              htmlFor={`${prefix}-description`}
              className="block font-medium"
            >
              Shop description
            </label>

            <textarea
              id={`${prefix}-description`}
              name="description"
              defaultValue={initialDescription}
              maxLength={2000}
              rows={3}
              className={field}
            />
          </div>
        )}

        <button
          type="submit"
          className="min-h-11 rounded-md bg-[#315b45] px-4 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
        >
          {pending
            ? "Saving…"
            : action === "create" ? "Create draft shop" : "Save changes"}
        </button>
      </fieldset>

      <p role="status" aria-live="polite">
        {message}
      </p>

      {message && !pending && (
        <button
          type="button"
          className="min-h-11 text-[#315b45] underline"
          onClick={() => window.location.reload()}
        >
          Reload saved data
        </button>
      )}
    </form>
  );
}
