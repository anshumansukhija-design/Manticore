import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import {
  demoBrands,
  demoCategories,
  filterDemoListings,
  publishedDemoListings,
} from "@/lib/sample-products";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(params: SearchParams, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value : Array.isArray(value) ? value[0] ?? "" : "";
}

const sortOptions = ["featured", "price-low", "price-high", "name", "newest"] as const;

function brandPageHref(
  brandSlug: string,
  category: string | undefined,
  query: string,
  sort: (typeof sortOptions)[number],
  page = 1,
): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (query) params.set("q", query);
  if (sort !== "featured") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  const suffix = params.toString();
  return "/brands/" + encodeURIComponent(brandSlug) + (suffix ? "?" + suffix : "");
}

export default async function BrandProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<SearchParams>;
}) {
  const [{ slug }, queryParams] = await Promise.all([
    params,
    searchParams ?? Promise.resolve({}),
  ]);
  const brand = demoBrands.find((item) => item.slug === slug);
  if (!brand) notFound();

  const brandListings = publishedDemoListings.filter((listing) => listing.brandSlug === brand.slug);
  const brandCategories = demoCategories.filter((item) =>
    brandListings.some((listing) => listing.categorySlug === item.slug),
  );
  const rawCategory = firstValue(queryParams, "category");
  const category = brandCategories.find((item) => item.slug === rawCategory);
  const query = firstValue(queryParams, "q").trim().slice(0, 100);
  const rawSort = firstValue(queryParams, "sort");
  const sort = sortOptions.includes(rawSort as (typeof sortOptions)[number])
    ? rawSort as (typeof sortOptions)[number]
    : "featured";
  const results = filterDemoListings({
    brand: brand.slug,
    category: category?.slug,
    q: query || undefined,
    sort,
  });

  const pageSize = 24;
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const rawPage = Number.parseInt(firstValue(queryParams, "page"), 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.min(rawPage, pageCount) : 1;
  const pageResults = results.slice((page - 1) * pageSize, page * pageSize);
  const firstResult = results.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastResult = Math.min(page * pageSize, results.length);

  return (
    <main className="category-browser-page brand-product-catalogue-page">
      <div className="category-browser-shell">
        <aside className="category-browser-sidebar" aria-label={"Browse " + brand.name + " product categories"}>
          <div className="category-browser-sidebar-heading">
            <span className="section-kicker">BRAND CATALOGUE</span>
            <h2>{brand.name}</h2>
          </div>
          <nav className="category-browser-list" aria-label="Brand product categories">
            <Link
              className={"category-browser-nav-item" + (!category ? " is-active" : "")}
              href={brandPageHref(brand.slug, undefined, "", "featured")}
              aria-current={!category ? "page" : undefined}
            >
              <span className="category-browser-nav-mark mark-tone-0" aria-hidden="true">▦</span>
              <span className="category-browser-nav-name">All products</span>
            </Link>
            {brandCategories.map((item, index) => {
              const active = item.slug === category?.slug;
              return (
                <Link
                  className={"category-browser-nav-item" + (active ? " is-active" : "")}
                  href={brandPageHref(brand.slug, item.slug, "", "featured")}
                  key={item.slug}
                  aria-current={active ? "page" : undefined}
                >
                  <span className={"category-browser-nav-mark mark-tone-" + ((index + 1) % 6)} aria-hidden="true">
                    {item.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="category-browser-nav-name">{item.name}</span>
                </Link>
              );
            })}
          </nav>
          <p className="category-browser-sidebar-note">{brandCategories.length} categories · demo listings</p>
        </aside>

        <section className="category-browser-content" aria-labelledby="brand-products-title">
          <nav className="category-browser-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            <Link href="/brands">Brands</Link>
            {category && <><span aria-hidden="true">/</span><Link href={"/brands?category=" + encodeURIComponent(category.slug)}>{category.name}</Link></>}
            <span aria-hidden="true">/</span><span aria-current="page">{brand.name}</span>
          </nav>

          <header className="category-browser-heading">
            <div>
              <span className="section-kicker">BRAND PRODUCT CATALOGUE</span>
              <h1 id="brand-products-title">{brand.name}</h1>
              <p>{category ? "Browse " + category.name + " products from this brand." : "Browse products from this brand. Use the category list to narrow your results."}</p>
            </div>
            <span className="category-browser-demo-tag">SYNTHETIC DEMO</span>
          </header>

          <div className="category-browser-grid-heading brand-product-results-heading">
            <div>
              <h2>{category?.name ?? "All brand products"}</h2>
              <p>Showing {firstResult.toLocaleString("en-IN")}–{lastResult.toLocaleString("en-IN")} of {results.length.toLocaleString("en-IN")} matching demo products</p>
            </div>
          </div>

          <form action={"/brands/" + encodeURIComponent(brand.slug)} method="get" className="brand-catalogue-toolbar">
            <label className="brand-catalogue-search">
              <span className="sr-only">Search products from {brand.name}</span>
              <input type="search" name="q" defaultValue={query} placeholder={"Search " + brand.name + " products"} />
              <button type="submit" aria-label="Search products" title="Search products">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 4.2 4.2" /></svg>
              </button>
            </label>
            <label className="brand-catalogue-select">
              <span className="sr-only">Product category</span>
              <select name="category" defaultValue={category?.slug ?? ""}>
                <option value="">All brand categories</option>
                {brandCategories.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}
              </select>
            </label>
            <label className="brand-catalogue-select">
              <span className="sr-only">Sort products</span>
              <select name="sort" defaultValue={sort}>
                <option value="featured">Default demo order</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name">Name: A to Z</option>
                <option value="newest">Newest demo records</option>
              </select>
            </label>
          </form>

          {pageResults.length ? (
            <div className="product-grid brand-products-grid">
              {pageResults.map((product) => <ProductCard product={product} key={product.id} />)}
            </div>
          ) : (
            <p className="category-browser-footer-note" role="status">
              No products match this brand and filter. Try another search or choose all brand categories.
            </p>
          )}

          {pageCount > 1 && (
            <nav className="brand-products-pagination" aria-label="Brand product pages">
              {page > 1 && <Link href={brandPageHref(brand.slug, category?.slug, query, sort, page - 1)}>Previous</Link>}
              <span>Page {page} of {pageCount}</span>
              {page < pageCount && <Link href={brandPageHref(brand.slug, category?.slug, query, sort, page + 1)}>Next</Link>}
            </nav>
          )}

          <div className="category-browser-footer-note">
            <strong>Demo catalogue.</strong> Brand, product, price and stock records are synthetic test data, not live offers.
          </div>
        </section>
      </div>
    </main>
  );
}
