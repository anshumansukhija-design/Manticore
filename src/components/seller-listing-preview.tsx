"use client";

import { useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

type PreviewProduct = {
  id: string;
  name: string;
  sku: string;
  shop: string;
  condition: string;
  variants: string[];
};

export function SellerListingPreview({ products }: { products: PreviewProduct[] }) {
  const interactive = useSyncExternalStore(subscribe, clientReady, serverReady);
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [variant, setVariant] = useState("");
  const product = products.find(item => item.id === productId);
  if (!product) return null;

  return (
    <section aria-labelledby="listing-preview-title"
      className="space-y-4 rounded-xl border bg-white p-4 sm:p-6">
      <div>
        <h2 id="listing-preview-title" className="font-serif text-2xl">Preview a sample listing</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Choose a fictional product to see its listing details.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="min-w-0 font-medium">Sample product
          <select disabled={!interactive} className="mt-1 block min-h-11 w-full rounded-md border px-3"
            value={product.id} onChange={event => {
              setProductId(event.target.value);
              setVariant("");
            }}>
            {products.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>

        <label className="min-w-0 font-medium">Sample variant
          <select disabled={!interactive} className="mt-1 block min-h-11 w-full rounded-md border px-3"
            value={variant} onChange={event => setVariant(event.target.value)}>
            <option value="">Base product</option>
            {product.variants.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </div>

      <div aria-live="polite" aria-atomic="true" className="rounded-lg bg-neutral-50 p-4">
        <h3 className="font-semibold">{product.name}</h3>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          {[
            ["Variant", variant || "Base product"],
            ["Listing SKU", product.sku],
            ["Shop", product.shop],
            ["Condition", product.condition],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-neutral-600">{label}</dt>
              <dd className="break-words font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
