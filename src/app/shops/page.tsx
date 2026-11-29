import Link from "next/link";
import { demoShops, getDemoShopCategoryFocus, publishedDemoListings } from "@/lib/sample-products";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(params: SearchParams, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value : Array.isArray(value) ? value[0] ?? "" : "";
}

function pageHref(query: string, page: number): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const value = params.toString();
  return value ? "/shops?" + value : "/shops";
}

export default async function ShopsPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const params = (await searchParams) ?? {};
  const query = firstValue(params, "q").trim().slice(0, 100);
  const parsedPage = Number(firstValue(params, "page"));
  const requestedPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const normalizedQuery = query.toLowerCase();
  const filteredShops = demoShops.filter((shop) => {
    const searchable = (shop.name + " " + shop.sellerName + " " + shop.slug + " " + shop.demoAddress + " " + shop.demoLocation + " " + shop.demoDescription).toLowerCase();
    return !normalizedQuery || searchable.includes(normalizedQuery);
  });
  const pageSize = 15;
  const pageCount = Math.max(1, Math.ceil(filteredShops.length / pageSize));
  const currentPage = Math.min(requestedPage, pageCount);
  const visibleShops = filteredShops.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <section className="section container shop-directory-page">
      <div className="section-heading">
        <div>
          <span className="section-kicker">SHOP DIRECTORY</span>
          <h1>Explore all demo shops</h1>
          <p className="section-description">Search shop names, sellers and demo locations. Every shop, address and description on this page is fictional test data—not a real business or usable delivery address.</p>
        </div>
        <span className="demo-status">{demoShops.length} FICTIONAL SHOPS</span>
      </div>

      <form className="mb-6 rounded-lg border border-[#e8e6df] bg-white p-4" action="/shops" role="search">
        <label className="mb-2 block text-sm font-semibold text-[#20251f]" htmlFor="shop-directory-query">Search shop, seller or location</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input className="min-w-0 flex-1 rounded border border-[#e8e6df] px-3 py-3 text-sm" id="shop-directory-query" name="q" defaultValue={query} placeholder="Try Test Shop 12 or Demo City" />
          <button className="rounded bg-[#315b45] px-5 py-3 text-sm font-semibold text-white" type="submit">Search shops</button>
        </div>
      </form>

      <p className="mb-5 text-xs text-[#72766e]" aria-live="polite">
        {filteredShops.length} shops found{query ? " for “" + query + "”" : ""} · Page {currentPage} of {pageCount}
      </p>

      {visibleShops.length > 0 ? (
        <div className="shop-grid shop-directory-grid">
          {visibleShops.map((shop, index) => {
            const shopListings = publishedDemoListings.filter((listing) => listing.shopSlug === shop.slug);
            const categoryFocus = getDemoShopCategoryFocus(shop.slug);
            return (
              <Link className="shop-tile shop-directory-card" href={"/products?shop=" + shop.slug} key={shop.id}>
                <span className={"shop-avatar shop-avatar-" + (index % 6)} aria-hidden="true">{shop.name.slice(-2)}</span>
                <span className="shop-tile-copy shop-directory-card-copy">
                  <strong>{shop.name}</strong>
                  <small>Seller: {shop.sellerName}</small>
                  <small className="shop-directory-location">⌖ {shop.demoLocation}</small>
                  <small className="shop-directory-address">{shop.demoAddress}</small>
                  <span className="shop-directory-description">{shop.demoDescription}</span>
                  <small className="shop-directory-focus">Category focus: {categoryFocus.length ? categoryFocus.join(" · ") : "No published demo categories"}</small>
                  <small>{shopListings.length} synthetic listings · Browse products</small>
                </span>
                <span className="shop-tile-arrow" aria-hidden="true">↗</span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No demo shops matched</h2>
          <p>Try a different shop or seller name.</p>
          <Link className="text-link" href="/shops">Clear search <span>→</span></Link>
        </div>
      )}

      {pageCount > 1 && (
        <nav className="mt-8 flex items-center justify-between gap-4 text-sm" aria-label="Shop directory pages">
          {currentPage > 1 && <Link href={pageHref(query, currentPage - 1)}>← Previous</Link>}
          <span className="text-[#72766e]">Page {currentPage} / {pageCount}</span>
          {currentPage < pageCount && <Link href={pageHref(query, currentPage + 1)}>Next →</Link>}
        </nav>
      )}

      <p className="catalogue-note">The displayed addresses and descriptions are fictional UI test values, not real addresses. Shop cards open filtered synthetic listings. Individual shop profile pages, seller verification and business profiles are not live yet.</p>
    </section>
  );
}
