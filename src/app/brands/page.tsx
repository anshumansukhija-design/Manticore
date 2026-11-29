import Link from "next/link";
import { demoBrands, demoCategories, publishedDemoListings } from "@/lib/sample-products";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(params: SearchParams, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value : Array.isArray(value) ? value[0] ?? "" : "";
}

function brandHref(categorySlug: string, brandSlug: string): string {
  const params = new URLSearchParams({ category: categorySlug, brand: brandSlug });
  return "/products?" + params.toString();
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
    <main className="container mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#77816f]">Brand directory</p>
        <h1 className="mt-2 font-serif text-3xl text-[#202820] sm:text-4xl">Find brands by category</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#687266]">
          Choose a product category first. Manticore will show only the brands linked to published listings in that category.
        </p>
      </header>

      <section className="rounded-xl border border-[#e4e2d9] bg-white p-4 sm:p-5" aria-labelledby="brand-category-heading">
        <h2 id="brand-category-heading" className="text-lg font-semibold text-[#26352b]">Select a category</h2>
        <form action="/brands" method="get" className="mt-3 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="brand-category-select">Product category</label>
          <select
            id="brand-category-select"
            name="category"
            defaultValue={category?.slug ?? ""}
            required
            className="min-h-11 flex-1 rounded-lg border border-[#d8ddd5] bg-white px-3 text-sm"
          >
            <option value="" disabled>Choose a category</option>
            {demoCategories.map((item) => (
              <option value={item.slug} key={item.slug}>{item.name}</option>
            ))}
          </select>
          <button type="submit" className="min-h-11 rounded-lg bg-[#315b45] px-5 text-sm font-semibold text-white">
            Show brands
          </button>
        </form>
        {!category && (
          <nav className="mt-5 flex flex-wrap gap-2" aria-label="Browse brands by category">
            {demoCategories.map((item) => (
              <Link
                className="inline-flex min-h-10 items-center rounded-full border border-[#e1e5dd] px-3 text-sm text-[#315b45] hover:bg-[#f1f5ef]"
                href={"/brands?category=" + encodeURIComponent(item.slug)}
                key={item.slug}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        )}
      </section>

      {category && (
        <section className="mt-7" aria-labelledby="category-brand-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#77816f]">{category.name}</p>
              <h2 id="category-brand-heading" className="mt-1 text-2xl font-semibold text-[#202820]">Brands in {category.name}</h2>
              <p className="mt-1 text-sm text-[#687266]">{brands.length} matching demo brands</p>
            </div>
            <form action="/brands" method="get" className="flex min-w-[min(100%,20rem)] flex-1 gap-2 sm:max-w-md">
              <input type="hidden" name="category" value={category.slug} />
              <label className="sr-only" htmlFor="brand-search">Search brands in {category.name}</label>
              <input
                id="brand-search"
                name="q"
                type="search"
                defaultValue={firstValue(params, "q")}
                placeholder={"Search brands in " + category.name}
                className="min-h-11 min-w-0 flex-1 rounded-lg border border-[#d8ddd5] bg-white px-3 text-sm"
              />
              <button className="min-h-11 rounded-lg border border-[#315b45] px-4 text-sm font-semibold text-[#315b45]" type="submit">Search</button>
            </form>
          </div>

          {brands.length > 0 ? (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {brands.map((brand) => (
                <li key={brand.slug}>
                  <Link
                    href={brandHref(category.slug, brand.slug)}
                    className="flex min-h-[5.5rem] items-center justify-between gap-4 rounded-xl border border-[#e4e2d9] bg-white px-4 py-4 transition-colors hover:border-[#b8c8b7] hover:bg-[#f8faf7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315b45]"
                  >
                    <span>
                      <span className="block font-semibold text-[#202820]">{brand.name}</span>
                      <span className="mt-1 block text-sm text-[#687266]">
                        {categoryBrandCounts.get(brand.slug)} published demo listings
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-lg text-[#315b45]">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-lg border border-dashed border-[#d8ddd5] p-6 text-sm text-[#687266]" role="status">
              {query
                ? "No demo brands match that search in " + category.name + ". Try another brand name or clear the search."
                : "No published demo listings currently have a brand assigned in this category."}
            </p>
          )}
          <p className="mt-6 text-xs leading-5 text-[#777f74]">
            Demo catalogue only. These brand names and category associations are synthetic fixtures, not verified real brands or live offers.
          </p>
        </section>
      )}
    </main>
  );
}
