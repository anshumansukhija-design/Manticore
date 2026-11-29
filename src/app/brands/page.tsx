import Link from "next/link";
import { demoBrands, demoCategories, publishedDemoListings } from "@/lib/sample-products";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(params: SearchParams, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value : Array.isArray(value) ? value[0] ?? "" : "";
}

function brandHref(categorySlug: string, brandSlug: string): string {
  const params = new URLSearchParams({ category: categorySlug, brand: brandSlug });
  return "/brands/" + encodeURIComponent(brandSlug) + "?" + params.toString();
}

function brandMark(brandSlug: string): string {
  return brandSlug.match(/(\d+)$/)?.[1] ?? "B";
}

export default async function BrandsPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const params = await (searchParams ?? Promise.resolve({}));
  const requestedCategory = firstValue(params, "category");
  const category = demoCategories.find((item) => item.slug === requestedCategory);
  const query = firstValue(params, "q").trim().slice(0, 80).toLowerCase();

  const categoryBrandCounts = new Map<string, number>();
  const categoryListingCounts = new Map<string, number>();
  const categoryBrands = new Map<string, Set<string>>();

  for (const listing of publishedDemoListings) {
    categoryListingCounts.set(
      listing.categorySlug,
      (categoryListingCounts.get(listing.categorySlug) ?? 0) + 1,
    );
    const brandsInCategory = categoryBrands.get(listing.categorySlug) ?? new Set<string>();
    brandsInCategory.add(listing.brandSlug);
    categoryBrands.set(listing.categorySlug, brandsInCategory);
  }

  if (category) {
    for (const listing of publishedDemoListings) {
      if (listing.categorySlug !== category.slug) continue;
      categoryBrandCounts.set(
        listing.brandSlug,
        (categoryBrandCounts.get(listing.brandSlug) ?? 0) + 1,
      );
    }
  }

  const brands = demoBrands
    .filter((brand) => categoryBrandCounts.has(brand.slug))
    .filter((brand) => !query || brand.name.toLowerCase().includes(query))
    .sort((left, right) => left.name.localeCompare(right.name));

  return (
    <main className="brand-directory container mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="brand-directory-header">
        <div>
          <p className="brand-directory-kicker">MANTICORE BRANDS</p>
          <h1>Browse brands</h1>
          <p className="brand-directory-intro">
            Start with the product category. Find brands connected to listings in the category you want to shop.
          </p>
        </div>
        <span className="brand-directory-status">Demo catalogue</span>
      </header>

      <section className="brand-category-section" aria-labelledby="brand-category-title">
        <div className="brand-directory-section-heading">
          <div>
            <h2 id="brand-category-title">Browse by category</h2>
            <p>Choose a category to browse its brand catalogue</p>
          </div>
          {category && (
            <Link href="/brands" className="brand-directory-reset">All categories <span aria-hidden="true">→</span></Link>
          )}
        </div>
        <nav className="brand-category-chips" aria-label="Brand categories">
          {demoCategories.map((item) => {
            const selected = item.slug === category?.slug;
            const brandCount = categoryBrands.get(item.slug)?.size ?? 0;
            return (
              <Link
                className={selected ? "brand-category-chip is-active" : "brand-category-chip"}
                href={"/brands?category=" + encodeURIComponent(item.slug)}
                aria-current={selected ? "page" : undefined}
                key={item.slug}
              >
                <span>{item.name}</span>
                <small>{brandCount} brands</small>
              </Link>
            );
          })}
        </nav>
      </section>

      {category ? (
        <section className="brand-results-section" aria-labelledby="brand-results-title">
          <div className="brand-directory-section-heading brand-results-heading">
            <div>
              <p className="brand-directory-eyebrow">{category.name}</p>
              <h2 id="brand-results-title">Brands in {category.name}</h2>
              <p>{brands.length} matching brands · {categoryListingCounts.get(category.slug) ?? 0} published demo listings</p>
            </div>
            <form action="/brands" method="get" className="brand-search-form">
              <input type="hidden" name="category" value={category.slug} />
              <label className="sr-only" htmlFor="brand-search">Search brands in {category.name}</label>
              <input
                id="brand-search"
                name="q"
                type="search"
                defaultValue={firstValue(params, "q")}
                placeholder="Search brands"
              />
              <button type="submit" aria-label="Search brands" title="Search brands">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10.8" cy="10.8" r="6.6" />
                  <path d="m16 16 4.2 4.2" />
                </svg>
              </button>
            </form>
          </div>

          {brands.length > 0 ? (
            <ul className="brand-directory-grid">
              {brands.map((brand) => (
                <li key={brand.slug}>
                  <Link href={brandHref(category.slug, brand.slug)} className="brand-directory-card">
                    <span className="brand-card-mark" aria-hidden="true">{brandMark(brand.slug)}</span>
                    <span className="brand-card-copy">
                      <strong>{brand.name}</strong>
                      <small>{categoryBrandCounts.get(brand.slug)} published demo listings</small>
                      <span className="brand-card-action">View brand catalogue <span aria-hidden="true">→</span></span>
                    </span>
                    <span className="brand-card-arrow" aria-hidden="true">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="brand-directory-empty" role="status">
              {query
                ? "No demo brands match that search in " + category.name + ". Try another brand name or clear the search."
                : "No published demo listings currently have a brand assigned in this category."}
            </p>
          )}
          <p className="brand-directory-disclaimer">
            Demo catalogue only. Brand names and category associations are synthetic fixtures, not verified real brands or live offers. Each brand opens a separate brand-specific product catalogue.
          </p>
        </section>
      ) : (
        <section className="brand-category-overview" aria-labelledby="brand-category-overview-title">
          <div className="brand-directory-section-heading">
            <div>
              <h2 id="brand-category-overview-title">Choose where to start</h2>
              <p>Select a brand to open its dedicated product catalogue</p>
            </div>
          </div>
          <ul className="brand-directory-category-grid">
            {demoCategories.map((item) => (
              <li key={item.slug}>
                <Link href={"/brands?category=" + encodeURIComponent(item.slug)} className="brand-directory-category-card">
                  <span className="brand-category-card-mark" aria-hidden="true">⌁</span>
                  <span className="brand-category-card-copy">
                    <strong>{item.name}</strong>
                    <small>{categoryBrands.get(item.slug)?.size ?? 0} associated demo brands</small>
                  </span>
                  <span className="brand-card-arrow" aria-hidden="true">↗</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
