import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { PublicListingGrid } from "@/components/public-listing-grid";
import type { PublicBrandOption, PublicListingPage, PublicShopOption } from "@/lib/server/services/public-catalogue";
import {
  demoBrands,
  demoCategories,
  demoListingStats,
  demoShops,
  publishedDemoListings,
  filterDemoListings,
  type DemoListingFilters,
} from "@/lib/sample-products";

type SearchParams = Record<string, string | string[] | undefined>;

function valueOf(params: SearchParams, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value : Array.isArray(value) ? value[0] ?? "" : "";
}

function boundedPrice(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return Math.min(Math.floor(parsed), 10_000_000);
}

const sortOptions = ["featured", "price-low", "price-high", "name", "newest"] as const;
const databaseSortOptions = ["newest", "price-low", "price-high"] as const;
const databaseConditionOptions = ["new", "refurbished", "used"] as const;
type DatabaseCatalogueSort = (typeof databaseSortOptions)[number];
const stockOptions = ["in-stock", "out-of-stock", "low-stock"] as const;
const conditionOptions = ["new", "refurbished"] as const;

function buildPageHref(filters: DemoListingFilters, page: number): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.shop) params.set("shop", filters.shop);
  if (filters.brand) params.set("brand", filters.brand);
  if (filters.stock) params.set("stock", filters.stock);
  if (filters.condition) params.set("condition", filters.condition);
  if (typeof filters.minPrice === "number") params.set("minPrice", String(filters.minPrice));
  if (typeof filters.maxPrice === "number") params.set("maxPrice", String(filters.maxPrice));
  if (filters.sort && filters.sort !== "featured") params.set("sort", filters.sort);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? "/products?" + query : "/products";
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const params = (await searchParams) ?? {};
  const cursor = valueOf(params, "after");
  const categorySlug = valueOf(params, "category").trim().toLowerCase();
  const searchQuery = valueOf(params, "q").trim().slice(0, 100);
  const minPrice = valueOf(params, "minPrice").trim().slice(0, 20);
  const maxPrice = valueOf(params, "maxPrice").trim().slice(0, 20);
  const hasPriceFilter = Boolean(minPrice || maxPrice);
  const brandSlug = valueOf(params, "brand").trim().toLowerCase().slice(0, 160);
  const hasBrandFilter = Boolean(brandSlug);
  const shopSlug = valueOf(params, "shop").trim().toLowerCase().slice(0, 160);
  const hasShopFilter = Boolean(shopSlug);
  const databaseCondition = valueOf(params, "condition").trim().toLowerCase();
  const hasConditionFilter = Boolean(databaseCondition);
  const rawDatabaseSort = valueOf(params, "sort");
  const databaseSort: DatabaseCatalogueSort = databaseSortOptions.includes(rawDatabaseSort as DatabaseCatalogueSort)
    ? rawDatabaseSort as DatabaseCatalogueSort
    : "newest";
  const hasSortFilter = databaseSort !== "newest";
  let databaseBrands: PublicBrandOption[] = [];
  let databaseShops: PublicShopOption[] = [];
  let databaseCatalogueUnavailable = false;
  let databaseCatalogueEmpty = false;

  if (process.env.MONGODB_URI) {
    if (cursor && (cursor.length > 512 || !/^[A-Za-z0-9_-]+$/.test(cursor))) {
      return (
        <main className="section container">
          <nav aria-label="Breadcrumb" className="section-description">
            <Link href="/">Home</Link> <span aria-hidden="true">/</span> Catalogue
          </nav>
          <section className="mt-8 rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950" role="status">
            <h1 className="font-serif text-2xl">Invalid catalogue page link</h1>
            <p className="mt-2">The database catalogue cursor is not valid. Start again from the first page.</p>
            <Link href="/products" className="mt-4 inline-flex font-medium underline underline-offset-4">Open catalogue</Link>
          </section>
        </main>
      );
    }

    let databasePage: PublicListingPage | null = null;
    try {
      const { listPublicBrandOptions, listPublicShopOptions, listPublicListings } = await import("@/lib/server/services/public-catalogue");
      databaseBrands = await listPublicBrandOptions({ limit: 100 });
      databaseShops = await listPublicShopOptions({ limit: 100 });
      databasePage = await listPublicListings({
        limit: 24,
        after: cursor || null,
        categorySlug: categorySlug || undefined,
        query: searchQuery || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        brandSlug: brandSlug || undefined,
        shopSlug: shopSlug || undefined,
        condition: databaseCondition || undefined,
        sort: databaseSort,
      });
    } catch {
      databaseCatalogueUnavailable = true;
    }

    if (databasePage && (databasePage.items.length > 0 || cursor || categorySlug || searchQuery || hasPriceFilter || hasBrandFilter || hasShopFilter || hasConditionFilter || hasSortFilter)) {
      const databaseFilterParams = new URLSearchParams();
      if (categorySlug) databaseFilterParams.set("category", categorySlug);
      if (searchQuery) databaseFilterParams.set("q", searchQuery);
      if (minPrice) databaseFilterParams.set("minPrice", minPrice);
      if (maxPrice) databaseFilterParams.set("maxPrice", maxPrice);
      if (brandSlug) databaseFilterParams.set("brand", brandSlug);
      if (shopSlug) databaseFilterParams.set("shop", shopSlug);
      if (databaseCondition) databaseFilterParams.set("condition", databaseCondition);
      if (databaseSort !== "newest") databaseFilterParams.set("sort", databaseSort);
      const firstPageHref = databaseFilterParams.toString() ? "/products?" + databaseFilterParams.toString() : "/products";
      const nextPageParams = new URLSearchParams(databaseFilterParams);
      if (databasePage.nextCursor) nextPageParams.set("after", databasePage.nextCursor);
      const nextPageHref = databasePage.nextCursor ? "/products?" + nextPageParams.toString() : null;
      return (
        <main className="section container">
          <nav aria-label="Breadcrumb" className="section-description">
            <Link href="/">Home</Link> <span aria-hidden="true">/</span> Catalogue
          </nav>
          <header className="section-heading mt-5">
            <div>
              <span className="section-kicker">PUBLIC MARKETPLACE CATALOGUE</span>
              <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight sm:text-5xl">Explore public listings</h1>
              <p className="section-description max-w-3xl">
                Public listings loaded from the Manticore database. Only listings that pass the public eligibility checks are shown.
              </p>
            </div>
          </header>
          <form action="/products" method="GET" className="mb-6 flex flex-wrap items-end gap-3 rounded-lg border border-gray-200 p-4">
            {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
            {searchQuery && <input type="hidden" name="q" value={searchQuery} />}
            <label className="flex flex-col gap-1 text-sm">
              <span>Condition</span>
              <select className="min-w-40 rounded-md border border-gray-300 px-3 py-2" name="condition" defaultValue={databaseCondition}>
                <option value="">All conditions</option>
                {databaseCondition && !databaseConditionOptions.includes(databaseCondition as (typeof databaseConditionOptions)[number]) && (
                  <option value={databaseCondition}>Unavailable condition</option>
                )}
                <option value="new">New</option>
                <option value="refurbished">Refurbished</option>
                <option value="used">Used</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span>Sort by</span>
              <select className="min-w-48 rounded-md border border-gray-300 px-3 py-2" name="sort" defaultValue={databaseSort}>
                <option value="newest">Newest</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span>Shop</span>
              <select className="min-w-48 rounded-md border border-gray-300 px-3 py-2" name="shop" defaultValue={shopSlug}>
                <option value="">All shops</option>
                {shopSlug && !databaseShops.some((shop) => shop.slug === shopSlug) && (
                  <option value={shopSlug}>Unavailable shop</option>
                )}
                {databaseShops.map((shop) => (
                  <option key={shop.slug} value={shop.slug}>{shop.name} — {shop.sellerDisplayName}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span>Brand</span>
              <select className="min-w-48 rounded-md border border-gray-300 px-3 py-2" name="brand" defaultValue={brandSlug}>
                <option value="">All brands</option>
                {brandSlug && !databaseBrands.some((brand) => brand.slug === brandSlug) && (
                  <option value={brandSlug}>Unavailable brand</option>
                )}
                {databaseBrands.map((brand) => (
                  <option key={brand.slug} value={brand.slug}>{brand.name}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span>Minimum price (₹)</span>
              <input className="w-36 rounded-md border border-gray-300 px-3 py-2" name="minPrice" type="number" min="0" step="0.01" defaultValue={minPrice} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span>Maximum price (₹)</span>
              <input className="w-36 rounded-md border border-gray-300 px-3 py-2" name="maxPrice" type="number" min="0" step="0.01" defaultValue={maxPrice} />
            </label>
            <button className="rounded-md bg-[#315b45] px-4 py-2 text-sm font-medium text-white" type="submit">Apply filters</button>
            {(hasPriceFilter || hasBrandFilter || hasShopFilter || hasConditionFilter || hasSortFilter) && <Link className="px-2 py-2 text-sm underline underline-offset-4" href="/products">Clear filters</Link>}
          </form>
          <aside className="mb-8 rounded-lg border border-gray-200 p-4 text-sm leading-6 text-gray-700" role="note">
            Database catalogue mode: synthetic products are not mixed into these results. {searchQuery ? "Search: " + searchQuery + ". Basic text search matches approved product names and descriptions; AI search is not enabled. " : ""}{categorySlug ? "Category filter: " + categorySlug + " (including active subcategories). " : ""}{hasPriceFilter ? "Price range (₹): " + (minPrice || "0") + "–" + (maxPrice || "Any") + ". " : ""}{hasBrandFilter ? "Brand filter: " + brandSlug + ". " : ""}{hasShopFilter ? "Shop filter: " + shopSlug + ". " : ""}{hasConditionFilter ? "Condition: " + databaseCondition + ". " : ""}{hasSortFilter ? "Sort: " + databaseSort + ". " : ""}Brand selector shows up to 100 approved brands, not a complete directory. Shop selector shows up to 100 approved shops, not a complete directory. Stock indicators and total listing counts are not yet available for database listings.
          </aside>
          <PublicListingGrid
            items={databasePage.items}
            nextCursor={databasePage.nextCursor}
            hasMoreCandidates={databasePage.hasMoreCandidates}
            nextPageHref={nextPageHref}
            emptyHref={cursor ? firstPageHref : "/products"}
          />
        </main>
      );
    }

    if (databasePage) databaseCatalogueEmpty = databasePage.items.length === 0;
  }
  if (databaseCatalogueUnavailable && (categorySlug || searchQuery || hasPriceFilter || hasBrandFilter || hasShopFilter || hasConditionFilter || hasSortFilter)) {
    return (
      <main className="section container">
        <nav aria-label="Breadcrumb" className="section-description">
          <Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href="/products">Catalogue</Link>
        </nav>
        <section className="mt-8 rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950" role="status">
          <h1 className="font-serif text-2xl">Public catalogue results unavailable</h1>
          <p className="mt-2">Manticore could not load the database-backed results for this filtered request. Synthetic listings are not shown.</p>
          <Link href="/categories" className="mt-4 inline-flex font-medium underline underline-offset-4">Browse categories</Link>
        </section>
      </main>
    );
  }

  if (!process.env.MONGODB_URI && databaseCondition && !["new", "refurbished"].includes(databaseCondition)) {
    return (
      <main className="section container">
        <nav aria-label="Breadcrumb" className="section-description">
          <Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href="/products">Catalogue</Link>
        </nav>
        <section className="mt-8 rounded-lg border border-gray-200 p-5 text-sm leading-6" role="status">
          <h1 className="font-serif text-2xl">Condition unavailable in demo catalogue</h1>
          <p className="mt-2">The synthetic demo catalogue contains only new and refurbished listings. No unrelated demo listings are shown for this condition.</p>
          <Link href="/products" className="mt-4 inline-flex font-medium underline underline-offset-4">Clear condition filter</Link>
        </section>
      </main>
    );
  }

  const rawCategory = valueOf(params, "category");
  const rawShop = valueOf(params, "shop");
  const rawBrand = valueOf(params, "brand");
  const rawStock = valueOf(params, "stock");
  const rawCondition = valueOf(params, "condition");
  const rawSort = valueOf(params, "sort");

  const category = demoCategories.some((item) => item.slug === rawCategory) ? rawCategory : undefined;
  const shop = demoShops.some((item) => item.slug === rawShop) ? rawShop : undefined;
  const query = valueOf(params, "q").trim().slice(0, 100) || undefined;
  const brandScopeListings = category || query
    ? filterDemoListings({ category, q: query })
    : publishedDemoListings;
  const availableBrandSlugs = new Set(brandScopeListings.map((listing) => listing.brandSlug));
  const availableBrands = demoBrands.filter((item) => availableBrandSlugs.has(item.slug));
  const brand = availableBrandSlugs.has(rawBrand) ? rawBrand : undefined;
  const stock = stockOptions.includes(rawStock as (typeof stockOptions)[number])
    ? rawStock as DemoListingFilters["stock"]
    : undefined;
  const condition = conditionOptions.includes(rawCondition as (typeof conditionOptions)[number])
    ? rawCondition as DemoListingFilters["condition"]
    : undefined;
  const sort = sortOptions.includes(rawSort as (typeof sortOptions)[number])
    ? rawSort as DemoListingFilters["sort"]
    : "featured";

  const filters: DemoListingFilters = {
    q: query,
    category,
    shop,
    brand,
    stock,
    condition,
    minPrice: boundedPrice(valueOf(params, "minPrice")),
    maxPrice: boundedPrice(valueOf(params, "maxPrice")),
    sort,
  };

  const results = filterDemoListings(filters);
  const pageSize = 24;
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const requestedPage = Number.parseInt(valueOf(params, "page"), 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, pageCount)
    : 1;
  const pageResults = results.slice((page - 1) * pageSize, page * pageSize);
  const firstResult = results.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastResult = Math.min(page * pageSize, results.length);
  const pageNumbers = Array.from({ length: pageCount }, (_, index) => index + 1)
    .filter((number) => number === 1 || number === pageCount || Math.abs(number - page) <= 1);

  return (
    <main className="section container">
      <nav aria-label="Breadcrumb" className="section-description">
        <Link href="/">Home</Link> <span aria-hidden="true">/</span> Catalogue
      </nav>

      <header className="section-heading mt-5">
        <div>
          <span className="section-kicker">FUNCTIONAL DEMO CATALOGUE</span>
          <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight sm:text-5xl">Test the marketplace catalogue</h1>
          <p className="section-description max-w-3xl">
            This is a synthetic test environment, not a live store. It contains {demoListingStats.published.toLocaleString("en-IN")} published demo listings across {demoListingStats.categories} categories, {demoListingStats.shops} fictional shops and {demoListingStats.brands} fictional brands.
          </p>
        </div>
      </header>

      {databaseCatalogueUnavailable && (
        <aside className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
          The database catalogue could not be loaded. This page is showing a separate synthetic demo catalogue; these are not real offers.
        </aside>
      )}
      {databaseCatalogueEmpty && (
        <aside className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
          No eligible database listings were found yet. This page is showing the separate synthetic demo catalogue for exploration; it is not live inventory.
        </aside>
      )}
      <aside className="mb-8 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="note" aria-label="Synthetic catalogue notice">
        <strong>Test data only.</strong> Every product, seller, shop, brand, price, SKU and stock value here is generated. Nothing is for sale, and no real ratings or reviews are supplied. The fixture also contains {demoListingStats.draft} draft and {demoListingStats.suspended} suspended listings; these are deliberately excluded from this public catalogue.
      </aside>

      <div className="catalogue-search-toolbar" aria-label="Catalogue search and filters">
        <form action="/products" method="get" className="catalogue-search-form" aria-label="Search catalogue listings">
          <input
            name="q"
            type="search"
            maxLength={100}
            defaultValue={filters.q}
            placeholder="Search listings…"
            aria-label="Search listings"
            className="min-w-0"
          />
          {filters.category && <input type="hidden" name="category" value={filters.category} />}
          {filters.shop && <input type="hidden" name="shop" value={filters.shop} />}
          {filters.brand && <input type="hidden" name="brand" value={filters.brand} />}
          {filters.stock && <input type="hidden" name="stock" value={filters.stock} />}
          {filters.condition && <input type="hidden" name="condition" value={filters.condition} />}
          {typeof filters.minPrice === "number" && <input type="hidden" name="minPrice" value={filters.minPrice} />}
          {typeof filters.maxPrice === "number" && <input type="hidden" name="maxPrice" value={filters.maxPrice} />}
          {filters.sort && filters.sort !== "featured" && <input type="hidden" name="sort" value={filters.sort} />}
          <button type="submit" className="catalogue-search-submit" aria-label="Search listings" title="Search listings">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="10.8" cy="10.8" r="6.6" />
              <path d="m16 16 4.2 4.2" />
            </svg>
          </button>
        </form>

        <details className="catalogue-filter-panel">
          <summary aria-label="Show catalogue filters" title="Filters">
            <span className="sr-only">Show catalogue filters</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M3.5 5h17l-6.7 7.5v5l-3.6 1.8v-6.8z" />
            </svg>
          </summary>
          <form action="/products" method="get" className="catalogue-filter-form" aria-label="Filter catalogue listings">
            {filters.q && <input type="hidden" name="q" value={filters.q} />}
            <label className="flex flex-col gap-1 text-sm font-medium">
              Category filter
              <select name="category" defaultValue={filters.category ?? ""} className="rounded-md border border-gray-300 px-3 py-2 font-normal">
                <option value="">All categories</option>
                {demoCategories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
              <small className="catalogue-field-help">Use this to narrow catalogue results.</small>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Shop
              <select name="shop" defaultValue={filters.shop ?? ""} className="rounded-md border border-gray-300 px-3 py-2 font-normal">
                <option value="">All demo shops</option>
                {demoShops.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Brand
              <select name="brand" defaultValue={filters.brand ?? ""} className="rounded-md border border-gray-300 px-3 py-2 font-normal">
                <option value="">All {category ? "brands in this category" : "demo brands"}</option>
                {availableBrands.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
              {category && <small className="catalogue-field-help">Brand choices are limited to published listings in {demoCategories.find((item) => item.slug === category)?.name}.</small>}
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Availability
              <select name="stock" defaultValue={filters.stock ?? ""} className="rounded-md border border-gray-300 px-3 py-2 font-normal">
                <option value="">Any stock status</option>
                <option value="in-stock">In stock</option>
                <option value="out-of-stock">Out of stock</option>
                <option value="low-stock">Low stock (1–5)</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Condition
              <select name="condition" defaultValue={filters.condition ?? ""} className="rounded-md border border-gray-300 px-3 py-2 font-normal">
                <option value="">Any condition</option>
                <option value="new">New</option>
                <option value="refurbished">Refurbished (demo)</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Minimum price (₹)
              <input name="minPrice" type="number" min="0" max="10000000" step="1" defaultValue={filters.minPrice} className="rounded-md border border-gray-300 px-3 py-2 font-normal" />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Maximum price (₹)
              <input name="maxPrice" type="number" min="0" max="10000000" step="1" defaultValue={filters.maxPrice} className="rounded-md border border-gray-300 px-3 py-2 font-normal" />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
              Sort results
              <select name="sort" defaultValue={filters.sort ?? "featured"} className="rounded-md border border-gray-300 px-3 py-2 font-normal">
                <option value="featured">Default demo order</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name">Name: A to Z</option>
                <option value="newest">Newest demo records</option>
              </select>
            </label>
            <div className="catalogue-filter-actions sm:col-span-2 lg:col-span-2">
              <button type="submit" className="button bg-[#315b45] text-white">Apply filters</button>
              <Link href="/products" className="text-sm font-medium underline underline-offset-4">Clear filters</Link>
            </div>
          </form>
        </details>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600" aria-live="polite">
        <p>Showing {firstResult.toLocaleString("en-IN")}–{lastResult.toLocaleString("en-IN")} of {results.length.toLocaleString("en-IN")} published demo listings</p>
        <p>Page {page} of {pageCount} · {pageSize} per page</p>
      </div>

      {pageResults.length > 0 ? (
        <div className="product-grid">
          {pageResults.map((product) => <ProductCard product={product} key={product.id} />)}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-gray-300 p-10 text-center" role="status">
          <h2 className="font-serif text-2xl">No demo listings match those filters</h2>
          <p className="mt-3 text-sm text-gray-600">Try a broader search, a different price range, or clear the filters.</p>
          <Link href="/products" className="mt-5 inline-flex underline underline-offset-4">Show all demo listings</Link>
        </div>
      )}

      {pageCount > 1 && (
        <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Catalogue pagination">
          {page > 1 && <Link className="rounded-md border px-3 py-2 text-sm" href={buildPageHref(filters, page - 1)}>Previous</Link>}
          {pageNumbers.map((number, index) => (
            <span key={number} className="contents">
              {index > 0 && pageNumbers[index - 1] !== number - 1 && <span aria-hidden="true" className="px-1 text-gray-500">…</span>}
              <Link
                className={number === page ? "rounded-md border border-[#315b45] bg-[#315b45] px-3 py-2 text-sm text-white" : "rounded-md border px-3 py-2 text-sm"}
                href={buildPageHref(filters, number)}
                aria-current={number === page ? "page" : undefined}
              >
                {number}
              </Link>
            </span>
          ))}
          {page < pageCount && <Link className="rounded-md border px-3 py-2 text-sm" href={buildPageHref(filters, page + 1)}>Next</Link>}
        </nav>
      )}
    </main>
  );
}
