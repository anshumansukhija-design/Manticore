import Link from "next/link";
import { demoCategories } from "@/lib/sample-products";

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
  const params = (await searchParams) ?? {};
  const requestedSlug = firstValue(params, "category");
  const selectedCategory = demoCategories.find((category) => category.slug === requestedSlug)
    ?? demoCategories[0];

  return (
    <main className="category-browser-page">
      <div className="category-browser-shell">
        <aside className="category-browser-sidebar" aria-label="Browse marketplace categories">
          <div className="category-browser-sidebar-heading">
            <span className="section-kicker">SHOP BY DEPARTMENT</span>
            <h2>Categories</h2>
          </div>
          <nav className="category-browser-list" aria-label="All categories">
            {demoCategories.map((category, index) => {
              const active = category.slug === selectedCategory.slug;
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
          <p className="category-browser-sidebar-note">Demo taxonomy · {demoCategories.length} categories</p>
        </aside>

        <section className="category-browser-content" aria-labelledby="selected-category-title">
          <div className="category-browser-breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span>Categories</span>
          </div>
          <header className="category-browser-heading">
            <div>
              <span className="section-kicker">EXPLORE THE MARKETPLACE</span>
              <h1 id="selected-category-title">{selectedCategory.name}</h1>
              <p>Browse product types in this category and open matching catalogue results.</p>
            </div>
            <span className="category-browser-demo-tag">SYNTHETIC DEMO</span>
          </header>

          <div className="category-browser-grid-heading">
            <h2>Browse by product type</h2>
            <span>{selectedCategory.items.length} demo types</span>
          </div>
          <div className="category-browser-product-grid">
            {selectedCategory.items.map((item, index) => (
              <Link
                className="category-browser-product-tile"
                href={"/products?category=" + selectedCategory.slug + "&q=" + encodeURIComponent(item)}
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

          <div className="category-browser-footer-note">
            <strong>Demo catalogue.</strong> Category names and product types come from Manticore’s synthetic test dataset. Product tiles open filtered demo listings; they are not live offers.
          </div>
        </section>
      </div>
    </main>
  );
}
