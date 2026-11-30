import Link from "next/link";
import { getPublicCategoryTree } from "@/lib/server/services/category-service";
import type { CategoryTreeNode } from "@/lib/server/services/category-tree";
import { listPublicBrands, type PublicBrandDirectoryPage } from "@/lib/server/services/public-catalogue";
import { demoBrands, demoCategories, publishedDemoListings } from "@/lib/sample-products";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(params: SearchParams, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value : Array.isArray(value) ? value[0] ?? "" : "";
}

function brandHref(categorySlug: string, brandSlug: string): string {
  const params = new URLSearchParams();
  if (categorySlug) params.set("category", categorySlug);
  const suffix = params.toString();
  return "/brands/" + encodeURIComponent(brandSlug) + (suffix ? "?" + suffix : "");
}

function brandMark(name: string): string {
  return name.trim().split(/\\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}

function flattenPublicCategories(roots: CategoryTreeNode[]): CategoryTreeNode[] {
  const result: CategoryTreeNode[] = [];
  const pending = [...roots].reverse();
  const visited = new Set<string>();
  while (pending.length > 0) {
    const node = pending.pop();
    if (!node || visited.has(node.id)) continue;
    visited.add(node.id);
    result.push(node);
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      const child = node.children[index];
      if (child) pending.push(child);
    }
  }
  return result;
}

function publicBrandDirectoryHref(category: string, query: string, cursor?: string | null): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (query) params.set("q", query);
  if (cursor) params.set("after", cursor);
  const suffix = params.toString();
  return "/brands" + (suffix ? "?" + suffix : "");
}

function publicBrandProfileHref(brandSlug: string, category: string, query: string): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (query) params.set("q", query);
  const suffix = params.toString();
  return "/brands/" + encodeURIComponent(brandSlug) + (suffix ? "?" + suffix : "");
}

export default async function BrandsPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const params = await (searchParams ?? Promise.resolve({}));
  const rawCategory = firstValue(params, "category").trim().toLowerCase().slice(0, 180);
  const rawQuery = firstValue(params, "q").trim();
  const query = rawQuery.slice(0, 80);
  const cursor = firstValue(params, "after").trim();

  if (process.env.MONGODB_URI) {
    if ((cursor && !/^[a-fA-F0-9]{24}$/.test(cursor)) || cursor.length > 512) {
      return (
        <main className="section container brand-directory-page">
          <section className="mt-8 rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950" role="status">
            <h1 className="font-serif text-2xl">Invalid brand directory link</h1>
            <p className="mt-2">This database directory cursor is invalid. Start again from the first page.</p>
            <Link href="/brands" className="mt-4 inline-flex font-medium underline underline-offset-4">Browse brands</Link>
          </section>
        </main>
      );
    }

    let directoryPage: {
      items: Array<{ name: string; slug: string; description: string }>;
      nextCursor: string | null;
      hasMoreCandidates: boolean;
    } | null = null;
    let categories: Array<{ id: string; name: string; slug: string }> = [];
    let databaseUnavailable = false;

    try {
      const [{ listPublicBrands }, { getPublicCategoryTree }] = await Promise.all([
        import("@/lib/server/services/public-catalogue"),
        import("@/lib/server/services/category-service"),
      ]);
      const tree = await getPublicCategoryTree({ maxNodes: 1000 });
      const flatCategories: Array<{ id: string; name: string; slug: string }> = [];
      const pending = [...tree].reverse();
      const visited = new Set<string>();
      while (pending.length > 0) {
        const node = pending.pop();
        if (!node || visited.has(node.id)) continue;
        visited.add(node.id);
        flatCategories.push({ id: node.id, name: node.name, slug: node.slug });
        for (let index = node.children.length - 1; index >= 0; index -= 1) {
          const child = node.children[index];
          if (child) pending.push(child);
        }
      }
      categories = flatCategories;
      directoryPage = await listPublicBrands({
        limit: 24,
        after: cursor || null,
        query: query || undefined,
        categorySlug: rawCategory || undefined,
      });
    } catch {
      databaseUnavailable = true;
    }

    const selectedCategory = categories.find((category) => category.slug === rawCategory);
    const invalidCategory = Boolean(rawCategory) && !selectedCategory;
    const nextCursor = directoryPage?.nextCursor ?? null;
    let nextHref: string | null = null;
    if (nextCursor) {
      const next = new URLSearchParams();
      if (query) next.set("q", query);
      if (rawCategory) next.set("category", rawCategory);
      next.set("after", nextCursor);
      nextHref = "/brands?" + next.toString();
    }

    return (
      <main className="category-browser-page brand-catalogue-page brand-directory-page">
        <div className="category-browser-shell">
          <aside className="category-browser-sidebar" aria-label="Browse brand categories">
            <div className="category-browser-sidebar-heading">
              <span className="section-kicker">EXPLORE BRANDS BY</span>
              <h2>Category</h2>
            </div>
            <nav className="category-browser-list" aria-label="Public brand categories">
              <Link className={"category-browser-nav-item" + (!rawCategory ? " is-active" : "")} href={query ? "/brands?q=" + encodeURIComponent(query) : "/brands"} aria-current={!rawCategory ? "page" : undefined}>
                <span className="category-browser-nav-mark mark-tone-0" aria-hidden="true">A</span>
                <span className="category-browser-nav-name">All categories</span>
              </Link>
              {categories.map((category, index) => {
                const active = category.slug === rawCategory;
                const hrefParams = new URLSearchParams();
                if (query) hrefParams.set("q", query);
                hrefParams.set("category", category.slug);
                const href = "/brands?" + hrefParams.toString();
                return (
                  <Link className={"category-browser-nav-item" + (active ? " is-active" : "")} href={href} key={category.slug} aria-current={active ? "page" : undefined}>
                    <span className={"category-browser-nav-mark mark-tone-" + ((index + 1) % 6)} aria-hidden="true">{category.name.slice(0, 1).toUpperCase()}</span>
                    <span className="category-browser-nav-name">{category.name}</span>
                  </Link>
                );
              })}
            </nav>
            <p className="category-browser-sidebar-note">Active public categories</p>
          </aside>

          <section className="category-browser-content" aria-labelledby="brand-directory-title">
            <nav className="category-browser-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Brands</span>
            </nav>
            <header className="category-browser-heading">
              <div>
                <span className="section-kicker">PUBLIC BRAND DIRECTORY</span>
                <h1 id="brand-directory-title">{selectedCategory?.name ?? "Browse brands"}</h1>
                <p>Discover approved brand profiles and browse their eligible public product listings.</p>
              </div>
              <span className="category-browser-demo-tag">PUBLIC DIRECTORY</span>
            </header>

            <div className="category-browser-grid-heading brand-catalogue-grid-heading">
              <div>
                <h2>{selectedCategory ? "Brands in " + selectedCategory.name : "All approved brands"}</h2>
                <p>Directory results are paginated. Brand approval does not mean authenticity or official-brand verification.</p>
              </div>
              <form action="/brands" method="get" className="brand-catalogue-search">
                <input type="hidden" name="category" value={rawCategory} />
                <label className="sr-only" htmlFor="brand-directory-search">Search public brands</label>
                <input id="brand-directory-search" name="q" type="search" maxLength={80} defaultValue={query} placeholder="Search brands" />
                <button type="submit" aria-label="Search brands" title="Search brands">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 4.2 4.2" /></svg>
                </button>
              </form>
            </div>

            {databaseUnavailable ? (
              <aside className="category-browser-footer-note" role="status">The persisted brand directory or category list could not be loaded. Synthetic brands are not shown in database mode.</aside>
            ) : invalidCategory ? (
              <aside className="category-browser-footer-note" role="status">This category is invalid or unavailable in the active public taxonomy. Choose an active category or view all brands.</aside>
            ) : directoryPage && directoryPage.items.length > 0 ? (
              <>
                <div className="category-browser-product-grid brand-catalogue-grid">
                  {directoryPage.items.map((brand, index) => (
                    <Link className="category-browser-product-tile brand-catalogue-tile" href={brandHref(rawCategory, brand.slug)} key={brand.slug}>
                      <span className={"category-browser-product-art art-tone-" + (index % 6)} aria-hidden="true">
                        <span className="brand-catalogue-mark">{brandMark(brand.name)}</span>
                      </span>
                      <span className="category-browser-product-name">{brand.name}</span>
                      {brand.description && <span className="category-browser-product-action">{brand.description}</span>}
                      <span className="category-browser-product-action">View brand catalogue <span aria-hidden="true">→</span></span>
                    </Link>
                  ))}
                </div>
                <nav className="mt-8 flex items-center justify-between gap-4 text-sm" aria-label="Brand directory pagination">
                  <Link href={(() => {
                    const first = new URLSearchParams();
                    if (query) first.set("q", query);
                    if (rawCategory) first.set("category", rawCategory);
                    const suffix = first.toString();
                    return "/brands" + (suffix ? "?" + suffix : "");
                  })()} className="font-medium underline underline-offset-4">First page</Link>
                  {nextHref ? <Link href={nextHref} className="font-medium underline underline-offset-4">Next page →</Link> : <span className="text-[#72766e]">End of results</span>}
                </nav>
              </>
            ) : (
              <p className="category-browser-footer-note" role="status">
                {query ? "No approved brands matched this search." : "No approved brands are available in this directory filter yet."}
              </p>
            )}
            <aside className="category-browser-footer-note" role="note">Only approved public brand identity fields are shown. No product counts, ratings, authenticity badges or synthetic listings are added to this database directory.</aside>
          </section>
        </div>
      </main>
    );
  }

  if (process.env.MONGODB_URI) {
    const requestedCategory = firstValue(params, "category").trim().toLowerCase();
    const query = firstValue(params, "q").trim();
    const cursor = firstValue(params, "after").trim();
    if (query.length > 80 || cursor.length > 512) {
      return (
        <main className="section container">
          <nav aria-label="Breadcrumb" className="section-description"><Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href="/brands">Brands</Link></nav>
          <section className="mt-8 rounded-lg border border-gray-200 p-5 text-sm leading-6" role="status">
            <h1 className="font-serif text-2xl">Invalid brand directory filter</h1>
            <p className="mt-2">The search or page cursor is too long. Clear the filter and try again.</p>
            <Link href="/brands" className="mt-4 inline-flex font-medium underline underline-offset-4">Clear filters</Link>
          </section>
        </main>
      );
    }

    let brandPage: PublicBrandDirectoryPage | null = null;
    let categories: CategoryTreeNode[] = [];
    let databaseError = false;
    try {
      categories = flattenPublicCategories(await getPublicCategoryTree({ maxNodes: 1000 }));
      brandPage = await listPublicBrands({
        limit: 24,
        after: cursor || null,
        query: query || undefined,
        categorySlug: requestedCategory || undefined,
      });
    } catch {
      databaseError = true;
    }

    if (databaseError || !brandPage) {
      return (
        <main className="section container">
          <nav aria-label="Breadcrumb" className="section-description"><Link href="/">Home</Link> <span aria-hidden="true">/</span> <Link href="/brands">Brands</Link></nav>
          <section className="mt-8 rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm leading-6 text-amber-950" role="status">
            <h1 className="font-serif text-2xl">Brand directory unavailable</h1>
            <p className="mt-2">Manticore could not load approved brand identities. Synthetic brand records are not shown in database mode.</p>
            <Link href="/brands" className="mt-4 inline-flex font-medium underline underline-offset-4">Try again</Link>
          </section>
        </main>
      );
    }

    const category = categories.find((item) => item.slug === requestedCategory);
    const firstPageHref = publicBrandDirectoryHref(requestedCategory, query);
    const nextPageHref = brandPage.nextCursor
      ? publicBrandDirectoryHref(requestedCategory, query, brandPage.nextCursor)
      : null;

    return (
      <main className="category-browser-page brand-catalogue-page">
        <div className="category-browser-shell">
          <aside className="category-browser-sidebar" aria-label="Browse brand categories">
            <div className="category-browser-sidebar-heading">
              <span className="section-kicker">SHOP BRANDS BY</span>
              <h2>Category</h2>
            </div>
            <nav className="category-browser-list" aria-label="Brand categories">
              <Link className={"category-browser-nav-item" + (!requestedCategory ? " is-active" : "")} href={publicBrandDirectoryHref("", query)} aria-current={!requestedCategory ? "page" : undefined}>
                <span className="category-browser-nav-mark mark-tone-0" aria-hidden="true">▦</span>
                <span className="category-browser-nav-name">All categories</span>
              </Link>
              {categories.map((item, index) => {
                const active = item.slug === requestedCategory;
                return (
                  <Link className={"category-browser-nav-item" + (active ? " is-active" : "")} href={publicBrandDirectoryHref(item.slug, query)} key={item.slug} aria-current={active ? "page" : undefined}>
                    <span className={"category-browser-nav-mark mark-tone-" + (index % 6)} aria-hidden="true">{item.name.slice(0, 1).toUpperCase()}</span>
                    <span className="category-browser-nav-name">{item.name}</span>
                  </Link>
                );
              })}
            </nav>
            <p className="category-browser-sidebar-note">Active public categories</p>
          </aside>

          <section className="category-browser-content" aria-labelledby="brand-directory-title">
            <nav className="category-browser-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Brands</span>{category && <><span aria-hidden="true">/</span><span aria-current="page">{category.name}</span></>}
            </nav>
            <header className="category-browser-heading">
              <div>
                <span className="section-kicker">BRAND DISCOVERY</span>
                <h1 id="brand-directory-title">{category ? category.name + " brands" : "Browse approved brands"}</h1>
                <p>Explore approved brand identities and open their public catalogue. Approval is not authenticity or official-brand verification.</p>
              </div>
              <span className="category-browser-demo-tag">PUBLIC DIRECTORY</span>
            </header>
            <div className="category-browser-grid-heading brand-catalogue-grid-heading">
              <div>
                <h2>{category ? "Brands in " + category.name : "All approved brands"}</h2>
                <p>Browse public brand profiles. Product totals are not available in this directory.</p>
              </div>
              <form action="/brands" method="get" className="brand-catalogue-search">
                <label className="sr-only" htmlFor="public-brand-search">Search approved brands</label>
                <input id="public-brand-search" name="q" type="search" maxLength={80} defaultValue={query} placeholder="Search brands" />
                <select name="category" aria-label="Filter brands by category" defaultValue={requestedCategory}>
                  <option value="">All categories</option>
                  {requestedCategory && !category && <option value={requestedCategory}>Unavailable category</option>}
                  {categories.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}
                </select>
                <button type="submit" aria-label="Search brands" title="Search brands">Apply</button>
              </form>
            </div>
            {brandPage.items.length > 0 ? (
              <div className="category-browser-product-grid brand-catalogue-grid">
                {brandPage.items.map((brand, index) => (
                  <Link className="category-browser-product-tile brand-catalogue-tile" href={publicBrandProfileHref(brand.slug, requestedCategory, query)} key={brand.slug}>
                    <span className={"category-browser-product-art art-tone-" + (index % 6)} aria-hidden="true"><span className="brand-catalogue-mark">{brandMark(brand.name)}</span></span>
                    <span className="category-browser-product-name">{brand.name}</span>
                    {brand.description && <span className="category-browser-product-action">{brand.description}</span>}
                    <span className="category-browser-product-action">View brand catalogue <span aria-hidden="true">→</span></span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="category-browser-footer-note" role="status">No approved brands match this search or category. Synthetic brand records are not shown in database mode.</p>
            )}
            {brandPage.hasMoreCandidates && nextPageHref && <nav className="brand-products-pagination" aria-label="Brand directory pagination"><Link href={nextPageHref}>Load more brands <span aria-hidden="true">→</span></Link></nav>}
            <div className="category-browser-footer-note"><strong>Public directory.</strong> Brand approval is a publication status, not an authenticity claim. Product counts and availability are not represented here.</div>
          </section>
        </div>
      </main>
    );
  }

  const requestedCategory = firstValue(params, "category");
  const category = demoCategories.find((item) => item.slug === requestedCategory) ?? demoCategories[0];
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
    .filter((brand) => !query || brand.name.toLowerCase().includes(query.toLowerCase()))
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
            <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/brands">Brands</Link><span aria-hidden="true">/</span><span aria-current="page">{category?.name ?? "Brands"}</span>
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
              <input id="brand-catalogue-search" name="q" type="search" defaultValue={rawQuery} placeholder="Search brands" />
              <button type="submit" aria-label="Search brands" title="Search brands">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 4.2 4.2" /></svg>
              </button>
            </form>
          </div>
          {brands.length > 0 ? (
            <div className="category-browser-product-grid brand-catalogue-grid">
              {brands.map((brand, index) => (
                <Link className="category-browser-product-tile brand-catalogue-tile" href={brandHref(category?.slug ?? "", brand.slug)} key={brand.slug}>
                  <span className={"category-browser-product-art art-tone-" + (index % 6)} aria-hidden="true"><span className="brand-catalogue-mark">{brandMark(brand.name)}</span></span>
                  <span className="category-browser-product-name">{brand.name}</span>
                  <span className="category-browser-product-action">{brandCounts.get(brand.slug)} demo listings <span aria-hidden="true">→</span></span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="category-browser-footer-note" role="status">
              {query ? "No brands match this search in " + (category?.name ?? "this category") + ". Try another name." : "No demo listings in this category currently have a brand assigned."}
            </p>
          )}
          <div className="category-browser-footer-note"><strong>Demo catalogue.</strong> Brand names and category associations are synthetic test data, not verified real brands or live offers.</div>
        </section>
      </div>
    </main>
  );
}
