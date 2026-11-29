import Link from "next/link";
import { demoCategories } from "@/lib/sample-products";
import { getCategoryPageData } from "@/lib/server/services/category-page-data";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(params: SearchParams, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value : Array.isArray(value) ? value[0] ?? "" : "";
}

const categoryMarks = ["⌂", "▦", "✳", "◈", "◇", "✧", "♡", "↗", "▤", "♧", "▣", "✿"];
const productMarks = ["✦", "◒", "▱", "◇", "✿", "⌁", "▤", "◈", "✧", "⊙", "▦", "✳"];

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const [params, pageData] = await Promise.all([
    searchParams ?? Promise.resolve({}),
    getCategoryPageData(),
  ]);
  const requestedSlug = firstValue(params, "category");
  const selectedCategory = pageData.categories.find((category) => category.slug === requestedSlug)
    ?? pageData.categories[0];
  const selectedDemoCategory = demoCategories.find(
    (category) => category.slug === selectedCategory?.slug,
  );
  const productTypes = selectedDemoCategory?.items ?? [];

  return (
    <main className="category-browser-page">
      <div className="category-browser-shell">
        <aside className="category-browser-sidebar" aria-label="Browse marketplace categories">
          <div className="category-browser-sidebar-heading">
            <span className="section-kicker">SHOP BY DEPARTMENT</span>
            <h2>Categories</h2>
          </div>
          <nav className="category-browser-list" aria-label="All categories">
            {pageData.categories.map((category, index) => {
              const active = category.slug === selectedCategory?.slug;
              return (
                <Link
                  className={"category-browser-nav-item" + (active ? " is-active" : "")}
                  href={"/categories?category=" + category.slug}
                  key={category.slug}
                  aria-current={active ? "page" : undefined}
                >
                  <span className={"category-browser-nav-mark mark-tone-" + (index % 6)} aria-hidden="true">
                    {categoryMarks[index % categoryMarks.length]}
                  </span>
                  <span className="category-browser-nav-name">{category.name}</span>
                  <span className="category-browser-nav-arrow" aria-hidden="true">›</span>
                </Link>
              );
            })}
          </nav>
          <p className="category-browser-sidebar-note">
            {pageData.source === "local-database" ? "Local database categories" : "Demo taxonomy"}
            {" · "}{pageData.categories.length} categories
          </p>
        </aside>

        <section className="category-browser-content" aria-labelledby="selected-category-title">
          <div className="category-browser-breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span>Categories</span>
          </div>
          <header className="category-browser-heading">
            <div>
              <span className="section-kicker">EXPLORE THE MARKETPLACE</span>
              <h1 id="selected-category-title">{selectedCategory?.name ?? "Categories"}</h1>
              <p>
                {pageData.source === "local-database"
                  ? "Category names are loaded from your local database. Product types and catalogue results remain synthetic."
                  : "Browse product types in this category and open matching synthetic catalogue results."}
              </p>
            </div>
            <span className="category-browser-demo-tag">
              {pageData.source === "local-database" ? "LOCAL DATABASE DEMO" : "SYNTHETIC DEMO"}
            </span>
          </header>

          <div className="category-browser-grid-heading">
            <h2>Browse by product type</h2>
            <span>{productTypes.length} demo types</span>
          </div>
          {productTypes.length > 0 ? (
            <div className="category-browser-product-grid">
              {productTypes.map((item, index) => (
                <Link
                  className="category-browser-product-tile"
                  href={"/products?category=" + selectedCategory?.slug + "&q=" + encodeURIComponent(item)}
                  key={item}
                >
                  <span className={"category-browser-product-art art-tone-" + (index % 6)} aria-hidden="true">
                    <span>{productMarks[index % productMarks.length]}</span>
                  </span>
                  <span className="category-browser-product-name">{item}</span>
                  <span className="category-browser-product-action">Explore results <span aria-hidden="true">↗</span></span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="category-browser-footer-note">
              This category has no synthetic product-type fixtures yet. Its catalogue is not live.
            </p>
          )}

          <div className="category-browser-footer-note">
            <strong>{pageData.source === "local-database" ? "Local database demo." : "Demo catalogue."}</strong>
            {pageData.source === "local-database"
              ? " Category names and order come from your local MongoDB database. Product-type tiles and product listings remain synthetic test data, not live offers."
              : " Category names and product types come from Manticore’s synthetic test dataset. Product tiles open filtered demo listings; they are not live offers."}
          </div>
        </section>
      </div>
    </main>
  );
}
