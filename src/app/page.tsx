import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { PublicListingGrid } from "@/components/public-listing-grid";
import type { PublicBrandDirectoryPage, PublicListingPage, PublicShopDirectoryPage } from "@/lib/server/services/public-catalogue";
import { RecentlyViewedProducts } from "@/components/recently-viewed-products";
import { DemoWishlistProducts } from "@/components/demo-wishlist";
import { demoCategories, demoShops, publishedDemoListings } from "@/lib/sample-products";
import { getCategoryPageData } from "@/lib/server/services/category-page-data";

export default async function HomePage() {
  const categoryData = await getCategoryPageData();
  let publicHomePage: PublicListingPage | null = null;
  let databaseCatalogueUnavailable = false;
  let publicHomeShops: PublicShopDirectoryPage | null = null;
  let databaseShopsUnavailable = false;
  let publicHomeBrands: PublicBrandDirectoryPage | null = null;
  let databaseBrandsUnavailable = false;
  if (process.env.MONGODB_URI) {
    let publicCatalogueService: typeof import("@/lib/server/services/public-catalogue") | null = null;
    try {
      publicCatalogueService = await import("@/lib/server/services/public-catalogue");
    } catch {
      databaseCatalogueUnavailable = true;
      databaseShopsUnavailable = true;
      databaseBrandsUnavailable = true;
    }
    if (publicCatalogueService) {
      try {
        publicHomePage = await publicCatalogueService.listPublicListings({ limit: 12, sort: "newest" });
      } catch {
        databaseCatalogueUnavailable = true;
      }
      try {
        publicHomeShops = await publicCatalogueService.listPublicShops({ limit: 4 });
      } catch {
        databaseShopsUnavailable = true;
      }
      try {
        publicHomeBrands = await publicCatalogueService.listPublicBrands({ limit: 8 });
      } catch {
        databaseBrandsUnavailable = true;
      }
    }
  }
  const visibleCategories = categoryData.tree.slice(0, 10);
  const brandCountsByCategory = new Map<string, Set<string>>();
  for (const listing of publishedDemoListings) {
    const brands = brandCountsByCategory.get(listing.categorySlug) ?? new Set<string>();
    brands.add(listing.brandSlug);
    brandCountsByCategory.set(listing.categorySlug, brands);
  }
  const visibleBrandCategories = categoryData.source === "local-database"
    ? visibleCategories.slice(0, 8)
    : demoCategories
        .filter((category) => (brandCountsByCategory.get(category.slug)?.size ?? 0) > 0)
        .slice(0, 8);
  const visibleProducts = demoCategories
    .map((category) => publishedDemoListings.find((listing) => listing.categorySlug === category.slug && listing.stock > 0))
    .filter((listing): listing is (typeof publishedDemoListings)[number] => Boolean(listing))
    .slice(0, 12);
  const visibleShops = demoShops.slice(0, 4);

  return (
    <main className="marketplace-home">
      <section className="home-intro container">
        <div className="home-intro-copy">
          <span className="home-kicker">MANTICORE MARKETPLACE</span>
          <h1>Find products.<br />Discover shops.</h1>
          <p>Explore products and shop pages across one connected marketplace.</p>
        </div>
        <aside className="home-demo-note" role="note" aria-label="Demo storefront notice">
          <strong>Demo storefront</strong>
          <span>{process.env.MONGODB_URI ? "Public product and shop discovery use eligible database records; synthetic sections remain separate. Stock and checkout are not confirmed." : "Products, shops, brands and prices are synthetic test data—not live offers."}</span>
        </aside>
      </section>

      <section className="home-products-section container" id="products" aria-labelledby="home-products-title">
        <div className="home-section-heading">
          <div>
            <span className="home-section-kicker">PRODUCT DISCOVERY</span>
            <h2 id="home-products-title">Products to explore</h2>
            <p>{process.env.MONGODB_URI ? "Eligible public listings from the persisted catalogue." : "Sample listings from the demo catalogue."}</p>
          </div>
          <Link href="/products">Browse catalogue <span aria-hidden="true">→</span></Link>
        </div>
        {process.env.MONGODB_URI ? (
          databaseCatalogueUnavailable || !publicHomePage ? (
            <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
              The public catalogue is unavailable right now. Synthetic products are not shown in database mode.
            </p>
          ) : (
            <PublicListingGrid
              items={publicHomePage.items}
              nextCursor={publicHomePage.nextCursor}
              hasMoreCandidates={publicHomePage.hasMoreCandidates}
              nextPageHref={publicHomePage.nextCursor ? "/products?sort=newest&after=" + encodeURIComponent(publicHomePage.nextCursor) : null}
              emptyHref="/products"
            />
          )
        ) : (
          <div className="product-grid home-product-grid">
            {visibleProducts.map((product) => <ProductCard product={product} key={product.id} />)}
          </div>
        )}
      </section>

      <RecentlyViewedProducts />

      <DemoWishlistProducts />

      <section className="home-category-section container" aria-labelledby="home-category-title">
        <div className="home-section-heading">
          <h2 id="home-category-title">Browse categories</h2>
          <Link href="/categories">All categories <span aria-hidden="true">→</span></Link>
        </div>
        <nav className="home-category-links" aria-label="Category shortcuts">
          {visibleCategories.map((category) => (
            <Link href={"/categories?category=" + encodeURIComponent(category.slug)} key={category.slug}>
              {category.name}
            </Link>
          ))}
          <Link className="home-category-all" href="/categories">Browse all <span aria-hidden="true">→</span></Link>
        </nav>
      </section>

      <section className="home-shops-section container" id="shops" aria-labelledby="home-shops-title">
        <div className="home-section-heading">
          <div>
            <span className="home-section-kicker">SHOP DISCOVERY</span>
            <h2 id="home-shops-title">Explore shops</h2>
            <p>{process.env.MONGODB_URI ? "Active public shops linked to approved seller profiles." : "Open a demo storefront and view its catalogue."}</p>
          </div>
          <Link href="/shops">All shops <span aria-hidden="true">→</span></Link>
        </div>
        {process.env.MONGODB_URI ? (
          databaseShopsUnavailable || !publicHomeShops ? (
            <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
              The public shop directory is unavailable right now. Synthetic shop highlights are not shown in database mode.
            </p>
          ) : publicHomeShops.items.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-300 p-6 text-sm text-gray-600" role="status">
              No eligible public shops are currently listed. Synthetic shop highlights are not shown in database mode.
            </p>
          ) : (
            <div className="home-shop-grid">
              {publicHomeShops.items.map(({ shop, seller }) => (
                <Link className="home-shop-card" href={"/shops/" + encodeURIComponent(shop.slug)} key={shop.slug}>
                  <span className="home-shop-mark" aria-hidden="true">{shop.name.slice(-2)}</span>
                  <span className="home-shop-card-copy">
                    <strong>{shop.name}</strong>
                    <small>Seller: {seller.displayName}</small>
                  </span>
                  <span className="home-shop-arrow" aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          )
        ) : (
          <div className="home-shop-grid">
            {visibleShops.map((shop) => (
              <Link className="home-shop-card" href={"/shops/" + shop.slug} key={shop.id}>
                <span className="home-shop-mark" aria-hidden="true">{shop.name.slice(-2)}</span>
                <span className="home-shop-card-copy">
                  <strong>{shop.name}</strong>
                  <small>Demo storefront</small>
                </span>
                <span className="home-shop-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="home-brands-section container" aria-labelledby="home-brands-title">
        <div className="home-section-heading">
          <div>
            <span className="home-section-kicker">BRAND DISCOVERY</span>
            <h2 id="home-brands-title">Browse by brands</h2>
            <p>Category → brand catalogue → products from that brand.</p>
          </div>
          <Link href="/brands">Browse all brands <span aria-hidden="true">→</span></Link>
        </div>
        <nav className="home-brand-category-links" aria-label="Browse brands by product category">
          {visibleBrandCategories.map((category) => (
            <Link href={"/brands?category=" + encodeURIComponent(category.slug)} key={category.slug}>
              <span>{category.name}</span>
              {categoryData.source === "local-database" ? <small>Browse approved brands</small> : <small>{brandCountsByCategory.get(category.slug)?.size ?? 0} demo brands</small>}
            </Link>
          ))}
        </nav>
        <p className="home-data-note">
          {categoryData.source === "local-database"
            ? "Choose an active category to browse approved brand identities. Product totals are not available in this directory."
            : process.env.MONGODB_URI
              ? "Category shortcuts and demo brand counts above are synthetic. Approved public brand identities are listed separately below; product totals are not shown."
              : "Choose a category to open its brand catalogue. Select a brand to open its own product catalogue. All brand and product records shown here are synthetic demo data."}
        </p>
        {process.env.MONGODB_URI && (
          <section className="mt-7" aria-labelledby="home-approved-brands-title">
            <div className="home-section-heading">
              <h3 id="home-approved-brands-title" className="text-lg font-medium">Approved public brands</h3>
              <Link href="/brands">All brands <span aria-hidden="true">→</span></Link>
            </div>
            {databaseBrandsUnavailable || !publicHomeBrands ? (
              <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
                Approved brand identities are unavailable right now. Synthetic brand cards are not shown in database mode.
              </p>
            ) : publicHomeBrands.items.length === 0 ? (
              <p className="rounded-lg border border-dashed border-gray-300 p-6 text-sm text-gray-600" role="status">
                No approved public brand identities are currently listed.
              </p>
            ) : (
              <nav className="home-brand-category-links" aria-label="Approved public brand shortcuts">
                {publicHomeBrands.items.map((brand) => (
                  <Link href={"/brands/" + encodeURIComponent(brand.slug)} key={brand.slug}>
                    <span>{brand.name}</span>
                    <small>Public brand</small>
                  </Link>
                ))}
              </nav>
            )}
            <p className="home-data-note">These are approved brand identities, not authenticity badges or product totals.</p>
          </section>
        )}
      </section>
    </main>
  );
}
