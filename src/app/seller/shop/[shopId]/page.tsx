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
}: {
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = await params;
  const result = await readSellerDraftShop({ shopId });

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
        <SellerListingDraftForm shopId={shop.id} />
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
