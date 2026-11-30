import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { shopProfileService } from "@/lib/server/services/shop-profile-data";
import { PublicShopProfile } from "@/components/public-shop-profile";
import type { PublicListingPage, PublicShopProfile as PublicShopProfileData } from "@/lib/server/services/public-catalogue";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(params: SearchParams, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value : Array.isArray(value) ? value[0] ?? "" : "";
}

function pageHref(shopSlug: string, page: number): string {
  return page > 1 ? `/shops/${shopSlug}?page=${page}` : `/shops/${shopSlug}`;
}

export default async function ShopProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const { slug } = await params;
  const query = (await searchParams) ?? {};
  const cursor = firstValue(query, "after");
  let databaseShopFallbackNotice: string | null = null;

  if (process.env.MONGODB_URI) {
    if (cursor && !/^[a-fA-F0-9]{24}$/.test(cursor)) {
      return (
        <main className="section container">
          <nav aria-label="Breadcrumb" className="section-description">
            <Link href="/">Home</Link> <span aria-hidden="true">/</span> Shops
          </nav>
          <section className="mt-8 rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950" role="status">
            <h1 className="font-serif text-2xl">Invalid shop catalogue link</h1>
            <p className="mt-2">The database shop listing cursor is invalid. Start again from the first page of this shop.</p>
            <Link href={"/shops/" + encodeURIComponent(slug)} className="mt-4 inline-flex font-medium underline underline-offset-4">Open shop</Link>
          </section>
        </main>
      );
    }

    let databaseShop: PublicShopProfileData | null = null;
    let databaseListings: PublicListingPage | null = null;
    let databaseListingsUnavailable = false;
    try {
      const { getPublicShopBySlug, listPublicListings } = await import("@/lib/server/services/public-catalogue");
      databaseShop = await getPublicShopBySlug(slug);
      if (databaseShop) {
        databaseListings = await listPublicListings({
          shopId: databaseShop.shop.id,
          limit: 12,
          after: cursor || null,
        });
      }
    } catch {
      if (databaseShop) {
        databaseListingsUnavailable = true;
      } else {
        databaseShopFallbackNotice = "The database shop profile could not be loaded. The profile below is a separate synthetic demo shop, not a persisted shop.";
      }
    }

    if (databaseShop) {
      return (
        <PublicShopProfile
          profile={databaseShop}
          listings={databaseListings}
          listingsUnavailable={databaseListingsUnavailable}
          slug={slug}
        />
      );
    }

    if (!databaseShopFallbackNotice) {
      databaseShopFallbackNotice = "No active database shop with an approved seller was found for this slug. If shown below, this is a separate synthetic demo shop.";
    }
  }

  const profile = shopProfileService.getPublicProfile(slug);
  if (!profile) notFound();
  const parsedPage = z.coerce.number().int().min(1).safeParse(firstValue(query, "page"));
  const requestedPage = parsedPage.success ? parsedPage.data : 1;
  const pageSize = 12;
  const pageCount = Math.max(1, Math.ceil(profile.listings.length / pageSize));
  const page = Math.min(requestedPage, pageCount);
  const listings = profile.listings.slice((page - 1) * pageSize, page * pageSize);
  const categories = Array.from(
    new Map(profile.listings.map((listing) => [listing.categorySlug, { name: listing.category, slug: listing.categorySlug }])).values(),
  ).sort((left, right) => left.name.localeCompare(right.name));

  return (
    <main className="section container">
      <nav className="mb-6 flex flex-wrap items-center gap-1 text-sm text-[#6c756b]" aria-label="Breadcrumb">
        <Link className="inline-flex min-h-11 items-center" href="/">Home</Link> <span aria-hidden="true">/</span>{" "}
        <Link className="inline-flex min-h-11 items-center" href="/shops">Shops</Link> <span aria-hidden="true">/</span>{" "}
        <span aria-current="page" className="font-medium text-[#26342a]">{profile.shop.name}</span>
      </nav>

      <header className="mb-8 rounded-xl border border-[#e5e8e1] bg-white p-5 sm:p-7">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="demo-status">DEMO DATA</span>
          <span className="text-xs text-[#73796f]">Synthetic shop profile</span>
        </div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="shop-avatar shop-avatar-2 !h-14 !w-14 !basis-14 text-xl" aria-hidden="true">
            {profile.shop.name.slice(-2)}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-[#20251f] sm:text-4xl">{profile.shop.name}</h1>
            <p className="mt-2 text-sm text-[#5f685d]">Seller: <span className="font-semibold">{profile.shop.sellerName}</span></p>
            <p className="mt-3 text-sm font-semibold text-[#315b45]">⌖ {profile.shop.demoLocation}</p>
            <address className="mt-1 not-italic text-sm leading-6 text-[#5f685d]">{profile.shop.demoAddress}</address>
            <p className="mt-4 max-w-3xl text-sm leading-6 text-[#5f685d]">{profile.shop.demoDescription}</p>
          </div>
        </div>
      </header>

      {databaseShopFallbackNotice && (
        <aside className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
          {databaseShopFallbackNotice}
        </aside>
      )}
      <aside className="mb-8 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="note" aria-label="Synthetic shop profile notice">
        <strong>Demo data only.</strong> This shop, seller, address, catalogue and brand associations are fictional test records. The address is not a real business or delivery address. Phone, opening hours, policies, verification and offers are not provided by this mock profile and are intentionally not displayed.
      </aside>

      <section className="mb-9" aria-labelledby="shop-profile-categories">
        <h2 id="shop-profile-categories" className="mb-3 text-lg font-semibold text-[#20251f]">Shop categories</h2>
        {categories.length ? (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const query = new URLSearchParams({ shop: profile.shop.slug, category: category.slug });
              return <Link className="inline-flex min-h-11 items-center rounded-full border border-[#dfe6da] bg-[#f5f8f2] px-3 text-sm text-[#315b45] hover:bg-[#e9f0e4]" href={"/products?" + query.toString()} key={category.slug}>{category.name}</Link>;
            })}
          </div>
        ) : (
          <p className="text-sm text-[#6c756b]">No published demo listings have category information.</p>
        )}
      </section>

      <section className="mb-9" aria-labelledby="shop-profile-brands">
        <h2 id="shop-profile-brands" className="mb-3 text-lg font-semibold text-[#20251f]">Brands in this demo catalogue</h2>
        {profile.brands.length ? (
          <div className="flex flex-wrap gap-2">
            {profile.brands.map((brand) => {
              const query = new URLSearchParams({ shop: profile.shop.slug, brand: brand.slug });
              return <Link className="inline-flex min-h-11 items-center rounded-full border border-[#e5e3da] px-3 text-sm text-[#4e594d] hover:border-[#315b45]" href={"/products?" + query.toString()} key={brand.slug}>{brand.name}</Link>;
            })}
          </div>
        ) : (
          <p className="text-sm text-[#6c756b]">No brand associations are present in this demo catalogue.</p>
        )}
      </section>

      <section aria-labelledby="shop-profile-catalogue">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="section-kicker">SHOP CATALOGUE</span>
            <h2 id="shop-profile-catalogue" className="mt-1 font-serif text-2xl font-normal text-[#20251f]">Published demo listings</h2>
          </div>
          <Link className="inline-flex min-h-11 items-center text-sm font-semibold text-[#315b45] underline underline-offset-4" href={"/products?shop=" + encodeURIComponent(profile.shop.slug)}>View all products</Link>
        </div>

        <p className="mb-4 text-sm text-[#6c756b]" role="status" aria-live="polite">
          {profile.listings.length} published demo listings · Page {page} of {pageCount}
        </p>

        {listings.length ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <article className="min-w-0 rounded-lg border border-[#e5e8e1] bg-white p-4" key={listing.id}>
                <Link className="inline-flex min-h-11 w-full items-center font-semibold leading-5 text-[#26342a] underline-offset-4 hover:underline" href={"/products/" + listing.slug}>{listing.name}</Link>
                <p className="mt-2 text-sm text-[#6c756b]">{listing.category}</p>
                <p className="mt-1 text-xs text-[#6c756b]">{listing.brand}</p>
                <p className="mt-3 text-xs font-medium text-[#315b45]">Demo listing · View details →</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-[#d8ddd4] p-8 text-center">
            <h3 className="font-semibold text-[#26342a]">No published listings yet</h3>
            <p className="mt-2 text-sm text-[#6c756b]">This demo shop has no public catalogue items.</p>
          </div>
        )}

        {pageCount > 1 && (
          <nav className="mt-8 flex items-center justify-between gap-4 text-sm" aria-label="Shop catalogue pages">
            {page > 1 ? <Link className="inline-flex min-h-11 items-center" href={pageHref(profile.shop.slug, page - 1)}>← Previous</Link> : <span />}
            <span className="text-[#6c756b]">Page {page} / {pageCount}</span>
            {page < pageCount ? <Link className="inline-flex min-h-11 items-center" href={pageHref(profile.shop.slug, page + 1)}>Next →</Link> : <span />}
          </nav>
        )}
      </section>
    </main>
  );
}
