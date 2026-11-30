import Link from "next/link";
import { PublicListingGrid } from "@/components/public-listing-grid";
import { listPublicBrands, listPublicListings, type PublicBrandDirectoryPage, type PublicListingPage } from "@/lib/server/services/public-catalogue";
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

const databaseSortOptions = ["newest", "price-low", "price-high"] as const;

function publicCategoryListingHref(
  categorySlug: string,
  query: string,
  sort: (typeof databaseSortOptions)[number],
  cursor?: string | null,
  childPage = 1,
): string {
  const params = new URLSearchParams();
  if (categorySlug) params.set("category", categorySlug);
  if (query) params.set("q", query);
  if (sort !== "newest") params.set("sort", sort);
  if (cursor) params.set("after", cursor);
  if (childPage > 1) params.set("childPage", String(childPage));
  const suffix = params.toString();
  return "/categories" + (suffix ? "?" + suffix : "");
}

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

  if (pageData.source === "local-database") {
    const query = firstValue(params, "q").trim();
    const rawSort = firstValue(params, "sort");
    const sort = databaseSortOptions.includes(rawSort as (typeof databaseSortOptions)[number])
      ? rawSort as (typeof databaseSortOptions)[number]
      : "newest";
    const cursor = firstValue(params, "after").trim();
    const categoryExists = pageData.categories.some((category) => category.slug === requestedSlug);
    if ((requestedSlug && !categoryExists) || query.length > 100 || cursor.length > 512) {
      return (
        <main className="section container">
          <nav aria-label="Breadcrumb" className="section-description"><Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href="/categories">Categories</Link></nav>
          <section className="mt-8 rounded-lg border border-gray-200 p-5 text-sm leading-6" role="status">
            <h1 className="font-serif text-2xl">Invalid category filter</h1>
            <p className="mt-2">The category, search or page cursor is invalid or too long. Clear the filters and choose an active category.</p>
            <Link href="/categories" className="mt-4 inline-flex font-medium underline underline-offset-4">Browse categories</Link>
          </section>
        </main>
      );
    }
    if (rawChildPage && (!parsedChildPage.success || parsedChildPage.data !== currentChildPage)) {
      redirect(publicCategoryListingHref(selectedCategory?.slug ?? "", query, sort, null, currentChildPage));
    }
    if (!selectedCategory) {
      return <main className="section container"><h1 className="font-serif text-2xl">No active categories</h1><p className="mt-2">There are no active public categories in the database.</p></main>;
    }

    let publicPage: PublicListingPage | null = null;
    let publicBrandPage: PublicBrandDirectoryPage | null = null;
    let databaseError = false;
    let brandDatabaseError = false;
    const [listingResult, brandResult] = await Promise.allSettled([
      listPublicListings({
        limit: 24,
        after: cursor || null,
        categorySlug: selectedCategory.slug,
        query: query || undefined,
        sort,
      }),
      listPublicBrands({ limit: 8, categorySlug: selectedCategory.slug }),
    ]);
    if (listingResult.status === "fulfilled") {
      publicPage = listingResult.value;
    } else {
      databaseError = true;
    }
    if (brandResult.status === "fulfilled") {
      publicBrandPage = brandResult.value;
    } else {
      brandDatabaseError = true;
    }
    if (databaseError || !publicPage) {
      return (
        <main className="section container">
          <nav aria-label="Breadcrumb" className="section-description"><Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href="/categories">Categories</Link></nav>
          <section className="mt-8 rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950" role="status">
            <h1 className="font-serif text-2xl">Category catalogue unavailable</h1>
            <p className="mt-2">Manticore could not load eligible public listings for this category. Synthetic product-type tiles and demo listings are not shown in database mode.</p>
            <Link href={"/categories?category=" + encodeURIComponent(selectedCategory.slug)} className="mt-4 inline-flex font-medium underline underline-offset-4">Try again</Link>
          </section>
        </main>
      );
    }

    const firstPageHref = publicCategoryListingHref(selectedCategory.slug, query, sort, null, currentChildPage);
    const nextPageHref = publicPage.nextCursor
      ? publicCategoryListingHref(selectedCategory.slug, query, sort, publicPage.nextCursor, currentChildPage)
      : null;
    return (
      <main className="category-browser-page">
        <div className="category-browser-shell">
          <aside className="category-browser-sidebar" aria-label="Browse marketplace categories">
            <div className="category-browser-sidebar-heading"><span className="section-kicker">SHOP BY DEPARTMENT</span><h2>Categories</h2></div>
            <nav className="category-browser-list" aria-label="Root category families">
              {pageData.tree.map((category, index) => {
                const active = category.slug === selectedRootSlug;
                return <Link className={"category-browser-nav-item" + (active ? " is-active" : "")} href={publicCategoryListingHref(category.slug, query, sort)} key={category.slug} aria-current={active && selectedCategory.slug === category.slug ? "page" : undefined}>
                  <span className={"category-browser-nav-mark mark-tone-" + (index % 6)} aria-hidden="true">{categoryMarks[index % categoryMarks.length]}</span>
                  <span className="category-browser-nav-name">{category.name}</span>
                  {category.children.length > 0 && <span className="category-browser-nav-arrow" aria-hidden="true">›</span>}
                </Link>;
              })}
            </nav>
            <p className="category-browser-sidebar-note">Active public categories · {pageData.categories.length}</p>
          </aside>

          <section className="category-browser-content" aria-labelledby="selected-category-title">
            <nav className="category-browser-breadcrumb" aria-label="Category breadcrumb">
              {selectedPath.map((category, index) => {
                return (
                  <span className="category-breadcrumb-segment" key={category.slug}>
                    <span aria-hidden="true">/</span>
                    {index === selectedPath.length - 1 ? (
                      <span aria-current="page">{category.name}</span>
                    ) : (
                      <Link href={publicCategoryListingHref(category.slug, query, sort)}>{category.name}</Link>
                    )}
                  </span>
                );
              })}
            </nav>
            <header className="category-browser-heading">
              <div><span className="section-kicker">PUBLIC CATALOGUE</span><h1 id="selected-category-title">{selectedCategory.name}</h1><p>Browse eligible public listings in this active category and its active subcategories.</p></div>
              <span className="category-browser-demo-tag">DATABASE LISTINGS</span>
            </header>
            {parentCategory && <Link className="category-browser-back-link" href={publicCategoryListingHref(parentCategory.slug, query, sort)}>← Back to {parentCategory.name}</Link>}
            <section className="mt-7" aria-labelledby="category-public-brands-heading">
              <div className="category-browser-grid-heading">
                <h2 id="category-public-brands-heading">Brands in {selectedCategory.name}</h2>
                <Link className="text-sm font-medium underline underline-offset-4" href={"/brands?category=" + encodeURIComponent(selectedCategory.slug)}>Browse all brands</Link>
              </div>
              {brandDatabaseError || !publicBrandPage ? (
                <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
                  Approved brands for this category are unavailable. Synthetic brands are not shown in database mode.
                </p>
              ) : publicBrandPage.items.length === 0 ? (
                <p className="mt-3 text-sm text-gray-600" role="status">
                  No approved public brands are currently associated with this category.
                </p>
              ) : (
                <nav className="home-brand-category-links" aria-label={"Approved brands in " + selectedCategory.name}>
                  {publicBrandPage.items.map((brand) => (
                    <Link href={"/brands/" + encodeURIComponent(brand.slug)} key={brand.slug}>
                      <span>{brand.name}</span>
                      <small>Public brand</small>
                    </Link>
                  ))}
                </nav>
              )}
              <p className="mt-2 text-xs text-gray-500">Approved brand identities only; no product totals or authenticity claims.</p>
            </section>
            {childCategories.length > 0 && <>
              <div className="category-browser-grid-heading"><h2>Browse subcategories</h2><span>{childCategories.length} categories</span></div>
              <div className="category-browser-product-grid">
                {visibleChildCategories.map((category, index) => <Link className="category-browser-product-tile category-browser-subcategory-tile" href={publicCategoryListingHref(category.slug, query, sort)} key={category.slug}>
                  <span className={"category-browser-product-art art-tone-" + (index % 6)} aria-hidden="true"><span>{categoryMarks[index % categoryMarks.length]}</span></span>
                  <span className="category-browser-product-name">{category.name}</span>
                  <span className="category-browser-product-action">{category.children.length > 0 ? "Explore subcategories" : "Browse category"}<span aria-hidden="true">↗</span></span>
                </Link>)}
              </div>
              {childPageCount > 1 && <nav className="mt-3 flex items-center justify-between gap-3 text-sm" aria-label="Subcategory pages">
                {currentChildPage > 1 ? <Link className="inline-flex min-h-11 items-center" href={publicCategoryListingHref(selectedCategory.slug, query, sort, null, currentChildPage - 1)}>← Previous</Link> : <span />}
                <span>Page {currentChildPage} / {childPageCount}</span>
                {currentChildPage < childPageCount ? <Link className="inline-flex min-h-11 items-center" href={publicCategoryListingHref(selectedCategory.slug, query, sort, null, currentChildPage + 1)}>Next →</Link> : <span />}
              </nav>}
            </>}
            <form action="/categories" method="get" className="brand-catalogue-toolbar">
              <input type="hidden" name="category" value={selectedCategory.slug} />
              <label className="brand-catalogue-search"><span className="sr-only">Search public category listings</span><input type="search" name="q" maxLength={100} defaultValue={query} placeholder="Search listings" /></label>
              <label className="brand-catalogue-select"><span className="sr-only">Sort listings</span><select name="sort" defaultValue={sort}><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
              <button className="button button-light" type="submit">Apply filters</button>
            </form>
            <PublicListingGrid items={publicPage.items} nextCursor={publicPage.nextCursor} hasMoreCandidates={publicPage.hasMoreCandidates} nextPageHref={nextPageHref} emptyHref={firstPageHref} />
            <div className="category-browser-footer-note"><strong>Database catalogue.</strong> Only eligible public listings are shown. No synthetic product types, demo products, stock indicators or total product counts are mixed into this view.</div>
          </section>
        </div>
      </main>
    );
  }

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
            Demo taxonomy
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
                  : "Browse product types in this category and open matching synthetic catalogue results."}
              </p>
            </div>
            <span className="category-browser-demo-tag">
              SYNTHETIC DEMO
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
            <strong>Demo catalogue.</strong>
            {" Category names and product types come from Manticore’s synthetic test dataset. Product tiles open filtered demo listings; they are not live offers."}
          </div>
        </section>
      </div>
    </main>
  );
}
