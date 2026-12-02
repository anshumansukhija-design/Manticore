"use client";

import { useActionState } from "react";
import { saveSellerWorkspace } from "@/app/seller/shop/actions";

const inputClass = "mt-1 block w-full rounded-md border px-3 py-2";

export function SellerListingDraftForm({ shopId, productId, variants }: {
  shopId: string;
  productId: string;
  variants: { id: string; label: string; detail: string }[];
}) {
  const [message, submit, pending] = useActionState(saveSellerWorkspace, "");

  return (
    <form action={submit} className="space-y-4">
      <input type="hidden" name="action" value="createListing" />
      <input type="hidden" name="shopId" value={shopId} />
      <fieldset disabled={pending} className="grid gap-4 sm:grid-cols-2">
        <legend className="sr-only">Listing details</legend>
        <input type="hidden" name="productId" value={productId} />
        <label>Variant
          <select className={inputClass} name="variantId" defaultValue="">
            <option value="">Base product</option>
            {variants.map(variant => (
              <option key={variant.id} value={variant.id}>{variant.label} ({variant.detail})</option>
            ))}
          </select>
        </label>
        <label>Seller SKU
          <input className={inputClass} name="sellerSku" required maxLength={80} />
        </label>
        <label>Price in minor units
          <input className={inputClass} name="priceMinor" required
            inputMode="numeric" pattern="0|[1-9][0-9]*" aria-describedby="listing-price-help" />
          <span id="listing-price-help" className="text-sm">For ₹125.00, enter 12500.</span>
        </label>
        <label>Currency
          <input className={inputClass} name="currency" required
            defaultValue="INR" maxLength={3} pattern="[A-Za-z]{3}" />
        </label>
        <label>Condition
          <select className={inputClass} name="condition" defaultValue="new">
            <option value="new">New</option>
            <option value="refurbished">Refurbished</option>
            <option value="used">Used</option>
          </select>
        </label>
      </fieldset>
      <button disabled={pending} className="rounded-md bg-neutral-900 px-4 py-2 text-white">
        {pending ? "Saving…" : "Save listing draft"}
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
