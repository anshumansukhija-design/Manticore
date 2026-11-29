import Link from "next/link";
import { demoBrands, demoCategories, publishedDemoListings } from "@/lib/sample-products";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(params: SearchParams, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value : Array.isArray(value) ? value[0] ?? "" : "";
}

function brandHref(categorySlug: string, brandSlug: string): string {
  return "/brands/" + encodeURIComponent(brandSlug) + "?category=" + encodeURIComponent(categorySlug);
}

function brandMark(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}

export default async function BrandsPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const params = await (searchParams ?? Promise.resolve({}));
  const requestedCategory = firstValue(params, "category");
  const category = demoCategories.find((item) => item.slug === requestedCategory) ?? demoCategories[0];
  const query = firstValue(params, "q").trim().slice(0, 80).toLowerCase();

  const brandCounts = new Map<string, number>();
  const listingCounts = new Map<string, number>();
  const brandsByCategory = new Map<string, Set<string>>();

  for (const listing of publishedDemoListings) {
    listingCounts.set(listing.categorySlug, (listingCounts.get(listing.categorySlug) ?? 0) + 1);
    const set = brandsByCategory.get(listing.categorySlug) ?? new Set<string>();
    set.add(listing.brandSlug);
    brandsByCategory.set(listing.categorySlug, set);
    if (listing.categorySlug === category?.slug) {
      brandCounts.set(listing.brandSlug, (brandCounts.get(listing.brandSlug) ?? 0) + 1);
    }
  }

  const brands = demoBrands
    .filter((brand) => brandCounts.has(brand.slug))
    .filter((brand) => !query || brand.name.toLowerCase().includes(query))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="category-browser-page brand-catalogue-page">
      <div className="category-browser-shell">
        <aside className="category-browser-sidebar" aria-label="Browse brand categories">
          <div className="category-browser-sidebar-heading">
            <span className="section-kicker">SHOP BRANDS BY</span>
            <h2>Category</h2>
          </div>
          <nav className="category-browser-list" aria-label="Brand categories">
            {demoCategories.map((item, index) => {
              const active = item.slug === category?.slug;
              return (
                <Link
                  className={"category-browser-nav-item" + (active ? " is-active" : "")}
                  href={"/brands?category=" + encodeURIComponent(item.slug)}
                  key={item.slug}
                  aria-current={active ? "page" : undefined}
                >
                  <span className={"category-browser-nav-mark mark-tone-" + (index % 6)} aria-hidden="true">
                    {item.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="category-browser-nav-name">{item.name}</span>
                  <span className="brand-sidebar-count">{brandsByCategory.get(item.slug)?.size ?? 0}</span>
                </Link>
              );
            })}
          </nav>
          <p className="category-browser-sidebar-note">Demo brand catalogue · {demoCategories.length} categories</p>
        </aside>

        <section className="category-browser-content" aria-labelledby="brand-category-title">
          <nav className="category-browser-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            <Link href="/brands">Brands</Link><span aria-hidden="true">/</span>
            <span aria-current="page">{category?.name ?? "Brands"}</span>
          </nav>

          <header className="category-browser-heading">
            <div>
              <span className="section-kicker">EXPLORE BRANDS</span>
              <h1 id="brand-category-title">{category?.name ?? "Browse brands"}</h1>
              <p>Find brands connected to products in this category, then open a brand&apos;s own product catalogue.</p>
            </div>
            <span className="category-browser-demo-tag">SYNTHETIC DEMO</span>
          </header>

          <div className="category-browser-grid-heading brand-catalogue-grid-heading">
            <div>
              <h2>Brands in {category?.name ?? "this category"}</h2>
              <p>{brands.length} brands · {listingCounts.get(category?.slug ?? "") ?? 0} published demo listings</p>
            </div>
            <form action="/brands" method="get" className="brand-catalogue-search">
              <input type="hidden" name="category" value={category?.slug ?? ""} />
              <label className="sr-only" htmlFor="brand-catalogue-search">Search brands in {category?.name}</label>
              <input id="brand-catalogue-search" name="q" type="search" defaultValue={firstValue(params, "q")} placeholder="Search brands" />
              <button type="submit" aria-label="Search brands" title="Search brands">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 4.2 4.2" /></svg>
              </button>
            </form>
          </div>

          {brands.length > 0 ? (
            <div className="category-browser-product-grid brand-catalogue-grid">
              {brands.map((brand, index) => (
                <Link className="category-browser-product-tile brand-catalogue-tile" href={brandHref(category?.slug ?? "", brand.slug)} key={brand.slug}>
                  <span className={"category-browser-product-art art-tone-" + (index % 6)} aria-hidden="true">
                    <span className="brand-catalogue-mark">{brandMark(brand.name)}</span>
                  </span>
                  <span className="category-browser-product-name">{brand.name}</span>
                  <span className="category-browser-product-action">
                    {brandCounts.get(brand.slug)} demo listings <span aria-hidden="true">→</span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="category-browser-footer-note" role="status">
              {query ? "No brands match this search in " + (category?.name ?? "this category") + ". Try another name." : "No demo listings in this category currently have a brand assigned."}
            </p>
          )}

          <div className="category-browser-footer-note">
            <strong>Demo catalogue.</strong> Brand names and category associations are synthetic test data, not verified real brands or live offers.
          </div>
        </section>
      </div>
    </main>
  );
}
