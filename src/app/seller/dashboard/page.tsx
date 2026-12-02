import type { Metadata } from "next";
import Link from "next/link";
import { publishedDemoListings } from "@/lib/sample-products";
import { SellerListingPreview } from "@/components/seller-listing-preview";
import { SellerDraftForm } from "@/components/seller-draft-workspace";
import { SellerWorkspaceNavigation } from "@/components/seller-workspace-navigation";
import { readSellerDraftWorkspace } from "@/lib/server/services/seller-draft-workspace";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Seller dashboard",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function SellerDashboardPage() {
  const result = await readSellerDraftWorkspace({});

  return (
    <main className="container mx-auto max-w-6xl space-y-6 px-4 pt-10 pb-28">
      <p className="text-sm font-semibold uppercase tracking-wide text-[#315b45]">
        Manticore seller workspace
      </p>

      <h1 className="font-serif text-4xl">Seller dashboard</h1>

      {!result.ok ? (
        <section className="space-y-4 rounded-xl border p-5">
          <p role="status">
            Private seller management requires an authenticated,
            explicitly provisioned synthetic owner in isolated development
            test mode. Live seller management is not enabled.
          </p>
          <SellerListingPreview products={publishedDemoListings.slice(0, 8).map(item => ({
            id: item.id,
            name: item.name,
            sku: item.sku,
            shop: item.shop,
            condition: item.condition,
            variants: item.variantOptions,
          }))} />
          <Link href="/seller/apply" className="inline-block py-3 underline">
            Seller application
          </Link>
        </section>
      ) : (
        <>
          <SellerWorkspaceNavigation current="dashboard" />

          <p className="rounded-xl border border-[#a9baad] bg-[#e8eee5] p-4">
            Private synthetic workspace. No actual seller approval,
            public shop or commercial privileges.
          </p>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0 rounded-xl border bg-white p-5">
              <p className="text-sm text-neutral-600">Seller profile</p>
              <h2 className="break-words text-xl font-semibold">
                {result.profile.displayName}
              </h2>
              <p className="mt-2">Draft · Not publicly approved</p>
            </div>

            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-neutral-600">Owned draft shops</p>
              <p className="mt-1 text-3xl font-semibold">{result.shopCount}</p>
              <Link href="/seller/shop" className="inline-block py-3 underline">
                Manage shops
              </Link>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border bg-white p-5">
            <h2 className="text-xl font-semibold">Edit seller profile</h2>

            <SellerDraftForm
              key={result.profile.updatedAt}
              action="profile"
              updatedAt={result.profile.updatedAt}
              initialName={result.profile.displayName}
            />
          </section>

          <section className="space-y-3 rounded-xl border bg-white p-5">
            <h2 className="text-xl font-semibold">Next steps</h2>
            <p>Create your fictional draft shops and complete their details.</p>
            <p>
              Verification, approval, publication, staff access,
              listings and orders remain subject to their release gates.
            </p>
            <Link href="/seller/apply" className="inline-block py-3 underline">
              View seller application
            </Link>
          </section>
        </>
      )}
    </main>
  );
}
