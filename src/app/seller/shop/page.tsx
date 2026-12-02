import type { Metadata } from "next";
import Link from "next/link";
import { SellerDraftForm } from "@/components/seller-draft-workspace";
import { SellerWorkspaceNavigation } from "@/components/seller-workspace-navigation";
import { readSellerDraftWorkspace } from "@/lib/server/services/seller-draft-workspace";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Manage shops",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function SellerShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { before, q } = await searchParams;

  const result = await readSellerDraftWorkspace({
    ...(before !== undefined ? { before } : {}),
    ...(q !== undefined ? { q } : {}),
  });

  const query = typeof q === "string" ? q : "";

  return (
    <main className="container mx-auto max-w-6xl space-y-6 px-4 pt-10 pb-28">
      <Link href="/seller/dashboard" className="inline-block py-2 underline">
        Seller dashboard
      </Link>

      <h1 className="font-serif text-4xl">Manage shops</h1>

      {!result.ok ? (
        <section className="space-y-3 rounded-xl border p-5">
          <p role="alert">
            {result.code === "invalid"
              ? "The shop filter or page cursor is invalid."
              : "Private seller workspace unavailable or access denied."}
          </p>
          <Link href="/seller/shop" className="underline">
            Reset shop view
          </Link>
        </section>
      ) : (
        <>
          <SellerWorkspaceNavigation current="shops" />

          <p className="rounded-xl border border-[#a9baad] bg-[#e8eee5] p-4">
            Fictional draft shops only. Shops cannot be published
            or used for actual sales.
          </p>

          <section className="space-y-4 rounded-xl border bg-white p-5">
            <h2 className="text-xl font-semibold">Create a shop</h2>

            <SellerDraftForm
              key={result.profile.updatedAt}
              action="create"
              updatedAt={result.profile.updatedAt}
            />
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">
              Your shops ({result.shopCount})
            </h2>

            <form action="/seller/shop" className="flex flex-wrap items-end gap-3">
              <label className="grid flex-1 gap-2 font-medium">
                Search owned shops
                <input
                  name="q"
                  defaultValue={query}
                  maxLength={80}
                  className="min-h-11 rounded-md border px-3"
                />
              </label>

              <button
                type="submit"
                className="min-h-11 rounded-md border px-4"
              >
                Search
              </button>
            </form>

            {result.shops.length === 0 && (
              <p role="status">No matching draft shops.</p>
            )}

            {result.shops.map(shop => (
              <article
                key={shop.id}
                className="min-w-0 space-y-4 rounded-xl border bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className="min-w-0 break-words text-lg font-semibold">
                    {shop.name}
                  </h3>
                  <span className="rounded-full bg-[#e8eee5] px-3 py-1">
                    Draft
                  </span>
                </div>

                <p className="text-sm text-neutral-600">
                  {shop.description
                    ? "Basic description recorded. Publication unavailable."
                    : "Add a description to complete basic shop details."}
                </p>

                <Link
                  href={`/seller/shop/${shop.id}`}
                  className="inline-flex min-h-11 items-center rounded-md border px-4 py-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  Manage shop
                  <span className="sr-only">: {shop.name}</span>
                </Link>
              </article>
            ))}

            <nav aria-label="Shop pages" className="flex flex-wrap gap-5">
              {before && (
                <Link
                  href={`/seller/shop?${new URLSearchParams({ q: query })}`}
                  className="underline"
                >
                  First page
                </Link>
              )}

              {result.nextBefore && (
                <Link
                  href={`/seller/shop?${new URLSearchParams({
                    q: query,
                    before: result.nextBefore,
                  })}`}
                  className="underline"
                >
                  Next page
                </Link>
              )}
            </nav>
          </section>
        </>
      )}
    </main>
  );
}
