import type { Metadata } from "next";
import Link from "next/link";
import { SellerListingDraftForm } from "@/components/seller-listing-draft-form";
import { SellerDraftForm } from "@/components/seller-draft-workspace";
import { SellerWorkspaceNavigation } from "@/components/seller-workspace-navigation";
import { readSellerDraftShop } from "@/lib/server/services/seller-draft-workspace";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manage draft shop",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function SellerShopDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ shopId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { shopId } = await params;
  const search = await searchParams;
  const query = typeof search.q === "string" ? search.q.trim().slice(0, 80) : "";
  const product = typeof search.product === "string" && /^[a-f0-9]{24}$/.test(search.product)
    ? search.product : undefined;
  const after = typeof search.after === "string" && /^[a-f0-9]{24}$/.test(search.after)
    ? search.after : undefined;
  const result = await readSellerDraftShop({ shopId, query, product, after });

  if (!result.ok) {
    return (
      <main className="container mx-auto max-w-5xl space-y-5 px-4 pt-10 pb-28">
        <h1 className="font-serif text-3xl">Shop unavailable</h1>
        <p role="status">
          This draft shop is unavailable or you do not have access.
        </p>
        <Link href="/seller/shop" className="inline-block py-3 underline">
          Return to shop management
        </Link>
      </main>
    );
  }

  const shop = result.shop;
  const catalogue = result.catalogue;
  const shopPath = `/seller/shop/${shop.id}`;
  const nextPage = new URLSearchParams({ q: query });
  if (product) nextPage.set("product", product);
  if (catalogue.next) nextPage.set("after", catalogue.next);
  const basicComplete = shop.description.trim().length > 0;

  return (
    <main className="container mx-auto max-w-6xl space-y-6 px-4 pt-10 pb-28">
      <SellerWorkspaceNavigation current="detail" />

      <Link href="/seller/shop" className="inline-block py-2 underline">
        All my shops
      </Link>

      <header className="space-y-3">
        <p className="text-sm font-medium text-[#315b45]">
          Private synthetic shop
        </p>
        <h1 className="break-words font-serif text-4xl">
          {shop.name}
        </h1>
        <p className="text-sm text-neutral-600">
          Draft · Publication disabled
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="min-w-0 space-y-4 rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Basic shop information</h2>

          <p className="text-sm text-neutral-600">
            Use fictional information only in this isolated workspace.
          </p>

          <SellerDraftForm
            key={`${shop.id}-${shop.updatedAt}`}
            action="edit"
            shopId={shop.id}
            updatedAt={shop.updatedAt}
            initialName={shop.name}
            initialDescription={shop.description}
          />
        </section>

        <aside className="space-y-4 rounded-xl border bg-white p-5">
          <h2 className="text-xl font-semibold">Draft completion</h2>

          <p className="font-medium">
            {basicComplete ? "2 of 2" : "1 of 2"} basic fields recorded
          </p>

          <progress
            aria-label="Basic shop fields completed"
            max={2}
            value={basicComplete ? 2 : 1}
            className="h-3 w-full"
          />

          <dl className="space-y-3 text-sm">
            <div>
              <dt className="font-medium">Shop name</dt>
              <dd>Recorded</dd>
            </div>
            <div>
              <dt className="font-medium">Description</dt>
              <dd>{basicComplete ? "Recorded" : "Not yet provided"}</dd>
            </div>
            <div>
              <dt className="font-medium">Business verification</dt>
              <dd>Separate governed process</dd>
            </div>
            <div>
              <dt className="font-medium">Public visibility</dt>
              <dd>Disabled</dd>
            </div>
          </dl>

          <p className="text-sm text-neutral-600">
            Basic field completion does not mean the shop is verified,
            approved or eligible for publication.
          </p>
        </aside>
      </div>

      <section className="space-y-4 rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Create a listing draft</h2>
        <div id="catalogue" className="space-y-3">
          {catalogue.product && (
            <p>Selected product: <strong>{catalogue.product.name}</strong>{" · "}
              <Link className="underline" href={`${shopPath}#catalogue`}>Change product</Link>
            </p>
          )}
          <form method="get" action={`${shopPath}#catalogue`} className="space-y-2">
            {catalogue.product && <input type="hidden" name="product" value={catalogue.product.id} />}
            <label className="block">
              {catalogue.product ? "Find a variant by name" : "Find a product by name"}
              <input key={`${product ?? ""}-${query}`} name="q" defaultValue={query}
                maxLength={80} required={!catalogue.product}
                className="mt-1 block w-full rounded-md border px-3 py-2" />
            </label>
            <button className="rounded-md border px-4 py-2">Search</button>
          </form>
          {product && !catalogue.product && <p role="status">That product is unavailable. Search for another product.</p>}
          {!product && query && catalogue.options.length === 0 && <p role="status">No matching products.</p>}
          {!product && catalogue.options.length > 0 && (
            <ul className="space-y-2">
              {catalogue.options.map(item => (
                <li key={item.id}>
                  <Link className="inline-block py-2 underline" href={`${shopPath}?product=${item.id}#catalogue`}>
                    {item.label} ({item.detail})
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {catalogue.product && (
            <>
              {query && catalogue.options.length === 0 && <p role="status">No matching variants.</p>}
              <SellerListingDraftForm key={`${catalogue.product.id}-${query}-${after ?? ""}`}
                shopId={shop.id} productId={catalogue.product.id} variants={catalogue.options} />
            </>
          )}
          {catalogue.next && (
            <Link className="inline-block py-2 underline" href={`${shopPath}?${nextPage}#catalogue`}>
              {catalogue.product ? "More variants" : "More products"}
            </Link>
          )}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border bg-white p-5">
        <h2 className="text-xl font-semibold">Recent listing drafts</h2>
        {result.recentDraftSkus.length > 0 ? (
          <ul aria-label="Up to ten most recent draft SKUs" className="space-y-2">
            {result.recentDraftSkus.map(sku => <li key={sku}>{sku}</li>)}
          </ul>
        ) : <p>This shop has no listing drafts yet.</p>}
      </section>
    </main>
  );
}
