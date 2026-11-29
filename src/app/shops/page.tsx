import Link from "next/link";
import { demoShops, publishedDemoListings } from "@/lib/sample-products";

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
    const searchable = (shop.name + " " + shop.sellerName + " " + shop.slug).toLowerCase();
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
          <h2>Explore all demo shops</h2>
          <p className="section-description">Search every synthetic shop in the current test catalogue. These are fictional storefronts, not verified businesses.</p>
        </div>
        <span className="demo-status">{demoShops.length} FICTIONAL SHOPS</span>
      </div>

      <form className="mb-6 rounded-lg border border-[#e8e6df] bg-white p-4" action="/shops" role="search">
        <label className="mb-2 block text-sm font-semibold text-[#20251f]" htmlFor="shop-directory-query">Search shop or seller</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input className="min-w-0 flex-1 rounded border border-[#e8e6df] px-3 py-3 text-sm" id="shop-directory-query" name="q" defaultValue={query} placeholder="Try Test Shop 12 or Synthetic Seller 03" />
          <button className="rounded bg-[#315b45] px-5 py-3 text-sm font-semibold text-white" type="submit">Search shops</button>
        </div>
      </form>

      <p className="mb-5 text-xs text-[#72766e]" aria-live="polite">
        {filteredShops.length} shops found{query ? " for “" + query + "”" : ""} · Page {currentPage} of {pageCount}
      </p>

      {visibleShops.length > 0 ? (
        <div className="shop-grid shop-directory-grid">
          {visibleShops.map((shop, index) => {
            const listingCount = publishedDemoListings.filter((listing) => listing.shopSlug === shop.slug).length;
            return (
              <Link className="shop-tile" href={"/products?shop=" + shop.slug} key={shop.id}>
                <span className={"shop-avatar shop-avatar-" + (index % 6)} aria-hidden="true">{shop.name.slice(-2)}</span>
                <span className="shop-tile-copy">
                  <strong>{shop.name}</strong>
                  <small>{shop.sellerName}</small>
                  <small>{listingCount} synthetic listings · Browse products</small>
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

      <p className="catalogue-note">Shop cards currently open their synthetic product listings. Dedicated shop profile pages, seller verification and business profiles are not live yet.</p>
    </section>
  );
}
