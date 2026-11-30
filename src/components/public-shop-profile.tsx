import Link from "next/link";
import { PublicListingGrid } from "@/components/public-listing-grid";
import type { PublicListingPage, PublicShopProfile as PublicShopProfileData } from "@/lib/server/services/public-catalogue";

export function PublicShopProfile({
  profile,
  listings,
  listingsUnavailable,
  slug,
}: {
  profile: PublicShopProfileData;
  listings: PublicListingPage | null;
  listingsUnavailable: boolean;
  slug: string;
}) {
  const nextPageHref = listings?.nextCursor
    ? "/shops/" + encodeURIComponent(slug) + "?after=" + encodeURIComponent(listings.nextCursor)
    : null;

  return (
    <main className="section container">
      <nav className="mb-6 flex flex-wrap items-center gap-1 text-sm text-[#6c756b]" aria-label="Breadcrumb">
        <Link className="inline-flex min-h-11 items-center" href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link className="inline-flex min-h-11 items-center" href="/products">Catalogue</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="font-medium text-[#26342a]">{profile.shop.name}</span>
      </nav>
      <header className="mb-8 rounded-xl border border-[#e5e8e1] bg-white p-5 sm:p-7">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="section-kicker">PUBLIC SHOP</span>
          <span className="text-xs text-[#73796f]">Persisted shop profile</span>
        </div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="shop-avatar shop-avatar-2 !h-14 !w-14 !basis-14 text-xl" aria-hidden="true">{profile.shop.name.slice(-2)}</div>
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-[#20251f] sm:text-4xl">{profile.shop.name}</h1>
            <p className="mt-2 text-sm text-[#5f685d]">Seller: <span className="font-semibold">{profile.seller.displayName}</span></p>
            {profile.shop.description && <p className="mt-4 max-w-3xl text-sm leading-6 text-[#5f685d]">{profile.shop.description}</p>}
          </div>
        </div>
      </header>
      {listingsUnavailable && (
        <aside className="mb-8 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
          This public shop profile loaded, but its eligible listings could not be retrieved. No synthetic listings are mixed into this persisted shop page.
        </aside>
      )}
      <section aria-labelledby="persisted-shop-listings-heading">
        <div className="mb-5">
          <span className="section-kicker">SHOP CATALOGUE</span>
          <h2 id="persisted-shop-listings-heading" className="mt-1 font-serif text-2xl font-normal text-[#20251f]">Public listings from {profile.shop.name}</h2>
        </div>
        {listings && !listingsUnavailable ? (
          <PublicListingGrid
            items={listings.items}
            nextCursor={listings.nextCursor}
            hasMoreCandidates={listings.hasMoreCandidates}
            nextPageHref={nextPageHref}
            emptyHref={"/shops/" + encodeURIComponent(slug)}
          />
        ) : (
          <div className="rounded-lg border border-dashed border-[#d8ddd4] p-8 text-center" role="status">
            <h3 className="font-semibold text-[#26342a]">Listings temporarily unavailable</h3>
            <p className="mt-2 text-sm text-[#6c756b]">Please revisit this shop catalogue later.</p>
          </div>
        )}
      </section>
    </main>
  );
}
