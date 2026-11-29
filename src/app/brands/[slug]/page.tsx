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

function pageHref(
  brandSlug: string,
  query: string,
  category: string | undefined,
  sort: (typeof sortOptions)[number],
  page: number,
): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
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
  const brandCategories = demoCategories.filter((category) =>
    brandListings.some((listing) => listing.categorySlug === category.slug),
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
    <main className="section container brand-product-page">
      <nav aria-label="Breadcrumb" className="section-description brand-product-breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        <Link href={category ? "/brands?category=" + encodeURIComponent(category.slug) : "/brands"}>Brands</Link>
        <span aria-hidden="true">/</span><span>{brand.name}</span>
      </nav>

      <header className="section-heading brand-product-heading">
        <div>
          <span className="section-kicker">BRAND PRODUCT CATALOGUE</span>
          <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight sm:text-5xl">{brand.name}</h1>
          <p className="section-description max-w-3xl">
            Browse published demo products from this brand. Choose a product category, search within the brand, or sort the results.
          </p>
        </div>
        <Link href={category ? "/brands?category=" + encodeURIComponent(category.slug) : "/brands"} className="brand-back-link">
          <span aria-hidden="true">←</span> Back to brands
        </Link>
      </header>

      <aside className="brand-product-demo-note" role="note">
        <strong>Demo catalogue only.</strong> Brand and product records, prices and stock are synthetic test data, not live offers.
      </aside>

      <form action={"/brands/" + encodeURIComponent(brand.slug)} method="get" className="brand-products-toolbar">
        <label className="brand-products-search">
          <span className="sr-only">Search products from {brand.name}</span>
          <input type="search" name="q" defaultValue={query} placeholder={"Search " + brand.name + " products"} />
          <button type="submit" aria-label="Search brand products" title="Search brand products">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.6" />
              <path d="m16 16 4.2 4.2" />
            </svg>
          </button>
        </label>
        <label className="brand-products-field">
          <span className="sr-only">Product category</span>
          <select name="category" defaultValue={category?.slug ?? ""}>
            <option value="">All brand categories</option>
            {brandCategories.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}
          </select>
        </label>
        <label className="brand-products-field">
          <span className="sr-only">Sort brand products</span>
          <select name="sort" defaultValue={sort}>
            <option value="featured">Default demo order</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name: A to Z</option>
            <option value="newest">Newest demo records</option>
          </select>
        </label>
      </form>

      <div className="brand-products-result-count" aria-live="polite">
        Showing {firstResult.toLocaleString("en-IN")}–{lastResult.toLocaleString("en-IN")} of {results.length.toLocaleString("en-IN")} matching demo products
      </div>

      {pageResults.length ? (
        <div className="product-grid brand-products-grid">
          {pageResults.map((product) => <ProductCard product={product} key={product.id} />)}
        </div>
      ) : (
        <p className="brand-directory-empty" role="status">
          No products match the selected search and category for this brand. Try another term or choose all brand categories.
        </p>
      )}

      {pageCount > 1 && (
        <nav className="brand-products-pagination" aria-label="Brand product pages">
          {page > 1 && <Link href={pageHref(brand.slug, query, category?.slug, sort, page - 1)}>Previous</Link>}
          <span>Page {page} of {pageCount}</span>
          {page < pageCount && <Link href={pageHref(brand.slug, query, category?.slug, sort, page + 1)}>Next</Link>}
        </nav>
      )}
    </main>
  );
}
