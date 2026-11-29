import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { demoCategories } from "@/lib/sample-products";
import type { CategoryNavigationNode } from "@/lib/server/services/category-page-data";
import { getCategoryPageData } from "@/lib/server/services/category-page-data";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(params: SearchParams, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value : Array.isArray(value) ? value[0] ?? "" : "";
}

function childPageHref(categorySlug: string, page: number): string {
  const params = new URLSearchParams({ category: categorySlug });
  if (page > 1) params.set("childPage", String(page));
  return "/categories?" + params.toString();
}

function findCategoryPath(
  roots: CategoryNavigationNode[],
  slug: string,
): CategoryNavigationNode[] {
  if (!slug) return roots[0] ? [roots[0]] : [];

  const pending = roots.slice().reverse().map((node) => ({ node, path: [node] }));
  const visited = new Set<string>();

  while (pending.length > 0) {
    const current = pending.pop();
    if (!current || visited.has(current.node.slug)) continue;
    visited.add(current.node.slug);

    if (current.node.slug === slug) return current.path;

    for (let index = current.node.children.length - 1; index >= 0; index -= 1) {
      const child = current.node.children[index];
      if (child && !visited.has(child.slug)) {
        pending.push({ node: child, path: [...current.path, child] });
      }
    }
  }

  return roots[0] ? [roots[0]] : [];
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
  const selectedPath = findCategoryPath(pageData.tree, requestedSlug);
  const selectedCategory = selectedPath[selectedPath.length - 1];
  const selectedRootSlug = selectedPath[0]?.slug;
  const parentCategory = selectedPath.length > 1 ? selectedPath[selectedPath.length - 2] : undefined;
  const selectedDemoCategory = demoCategories.find(
    (category) => category.slug === selectedCategory?.slug,
  );
  const productTypes = selectedDemoCategory?.items ?? [];
  const childCategories = selectedCategory?.children ?? [];
  const rawChildPage = firstValue(params, "childPage");
  const parsedChildPage = z.coerce.number().int().min(1).safeParse(rawChildPage);
  const requestedChildPage = parsedChildPage.success ? parsedChildPage.data : 1;
  const childPageSize = 24;
  const childPageCount = Math.max(1, Math.ceil(childCategories.length / childPageSize));
  const currentChildPage = Math.min(requestedChildPage, childPageCount);
  const visibleChildCategories = childCategories.slice(
    (currentChildPage - 1) * childPageSize,
    currentChildPage * childPageSize,
  );

  if (rawChildPage && (!parsedChildPage.success || parsedChildPage.data !== currentChildPage)) {
    redirect(childPageHref(selectedCategory?.slug ?? "", currentChildPage));
  }

  return (
    <main className="category-browser-page">
      <div className="category-browser-shell">
        <aside className="category-browser-sidebar" aria-label="Browse marketplace categories">
          <div className="category-browser-sidebar-heading">
            <span className="section-kicker">SHOP BY DEPARTMENT</span>
            <h2>Categories</h2>
          </div>
          <nav className="category-browser-list" aria-label="Root category families">
            {pageData.tree.map((category, index) => {
              const active = category.slug === selectedRootSlug;
              return (
                <Link
                  className={"category-browser-nav-item" + (active ? " is-active" : "")}
                  href={"/categories?category=" + encodeURIComponent(category.slug)}
                  key={category.slug}
                  aria-current={active && selectedCategory?.slug === category.slug ? "page" : undefined}
                >
                  <span className={"category-browser-nav-mark mark-tone-" + (index % 6)} aria-hidden="true">
                    {categoryMarks[index % categoryMarks.length]}
                  </span>
                  <span className="category-browser-nav-name">{category.name}</span>
                  {category.children.length > 0 && <span className="category-browser-nav-arrow" aria-hidden="true">›</span>}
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
          <nav className="category-browser-breadcrumb" aria-label="Category breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            <Link href="/categories">Categories</Link>
            {selectedPath.map((category, index) => (
              <span className="category-breadcrumb-segment" key={category.slug}>
                <span aria-hidden="true">/</span>
                {index === selectedPath.length - 1 ? (
                  <span aria-current="page">{category.name}</span>
                ) : (
                  <Link href={"/categories?category=" + encodeURIComponent(category.slug)}>{category.name}</Link>
                )}
              </span>
            ))}
          </nav>

          <header className="category-browser-heading">
            <div>
              <span className="section-kicker">EXPLORE THE MARKETPLACE</span>
              <h1 id="selected-category-title">{selectedCategory?.name ?? "Categories"}</h1>
              <p>
                {childCategories.length > 0
                  ? "Choose a subcategory to continue browsing this category."
                  : pageData.source === "local-database"
                    ? "Category names are loaded from your local database. Product types and catalogue results remain synthetic."
                    : "Browse product types in this category and open matching synthetic catalogue results."}
              </p>
            </div>
            <span className="category-browser-demo-tag">
              {pageData.source === "local-database" ? "LOCAL DATABASE DEMO" : "SYNTHETIC DEMO"}
            </span>
          </header>

          {parentCategory && (
            <Link className="category-browser-back-link" href={"/categories?category=" + encodeURIComponent(parentCategory.slug)}>
              ← Back to {parentCategory.name}
            </Link>
          )}

          {childCategories.length > 0 ? (
            <>
              <div className="category-browser-grid-heading">
                <h2>Browse subcategories</h2>
                <span>{childCategories.length} categories</span>
              </div>
              <div className="category-browser-product-grid">
                {visibleChildCategories.map((category, index) => (
                  <Link
                    className="category-browser-product-tile category-browser-subcategory-tile"
                    href={"/categories?category=" + encodeURIComponent(category.slug)}
                    key={category.slug}
                  >
                    <span className={"category-browser-product-art art-tone-" + (index % 6)} aria-hidden="true">
                      <span>{categoryMarks[index % categoryMarks.length]}</span>
                    </span>
                    <span className="category-browser-product-name">{category.name}</span>
                    <span className="category-browser-product-action">
                      {category.children.length > 0 ? "Explore subcategories" : "Browse category"}
                      <span aria-hidden="true">↗</span>
                    </span>
                  </Link>
                ))}
              </div>
              {childPageCount > 1 && (
                <>
                  <p className="mt-4 text-sm text-[#6c756b]" role="status" aria-live="polite">
                    Showing {(currentChildPage - 1) * childPageSize + 1}–{Math.min(currentChildPage * childPageSize, childCategories.length)} of {childCategories.length} subcategories
                  </p>
                  <nav className="mt-3 flex items-center justify-between gap-3 text-sm" aria-label="Subcategory pages">
                    {currentChildPage > 1 ? (
                      <Link className="inline-flex min-h-11 items-center" href={childPageHref(selectedCategory?.slug ?? "", currentChildPage - 1)}>← Previous</Link>
                    ) : <span />}
                    <span>Page {currentChildPage} / {childPageCount}</span>
                    {currentChildPage < childPageCount ? (
                      <Link className="inline-flex min-h-11 items-center" href={childPageHref(selectedCategory?.slug ?? "", currentChildPage + 1)}>Next →</Link>
                    ) : <span />}
                  </nav>
                </>
              )}
            </>
          ) : (
            <>
              <div className="category-browser-grid-heading">
                <h2>Browse by product type</h2>
                <span>{productTypes.length} demo types</span>
              </div>
              {productTypes.length > 0 ? (
                <div className="category-browser-product-grid">
                  {productTypes.map((item, index) => (
                    <Link
                      className="category-browser-product-tile"
                      href={"/products?category=" + encodeURIComponent(selectedCategory?.slug ?? "") + "&q=" + encodeURIComponent(item)}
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
            </>
          )}

          {selectedCategory && (
            <Link className="category-browser-view-listings" href={"/products?category=" + encodeURIComponent(selectedCategory.slug)}>
              View listings assigned to {selectedCategory.name} <span aria-hidden="true">→</span>
            </Link>
          )}

          <div className="category-browser-footer-note">
            <strong>{pageData.source === "local-database" ? "Local database demo." : "Demo catalogue."}</strong>
            {pageData.source === "local-database"
              ? " Category hierarchy and names come from your local MongoDB database. Product-type tiles and product listings remain synthetic test data, not live offers."
              : " Category names and product types come from Manticore’s synthetic test dataset. Product tiles open filtered demo listings; they are not live offers."}
          </div>
        </section>
      </div>
    </main>
  );
}
