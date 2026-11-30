import Link from "next/link";
import { RecentlyViewedTracker } from "@/components/recently-viewed-products";
import { ProductCard } from "@/components/product-card";
import { DemoVariantSelector } from "@/components/demo-variant-selector";
import { DemoWishlistToggle } from "@/components/demo-wishlist";
import { notFound } from "next/navigation";
import { getPublishedDemoListingBySlug } from "@/lib/sample-products";
import { getRelatedDemoListings } from "@/lib/related-demo-listings";
import { shopProfileService } from "@/lib/server/services/shop-profile-data";
import { PublicProductOffers } from "@/components/public-product-offers";
import type { PublicProductOffers as PublicProductOffersData } from "@/lib/server/services/public-catalogue";

export const dynamic = "force-dynamic";

export default async function DemoProductDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let databaseOffers: PublicProductOffersData | null = null;
  let databaseCatalogueUnavailable = false;

  if (process.env.MONGODB_URI) {
    try {
      const { getPublicOffersByProductSlug } = await import("@/lib/server/services/public-catalogue");
      databaseOffers = await getPublicOffersByProductSlug(slug);
    } catch {
      databaseCatalogueUnavailable = true;
    }
  }

  if (databaseOffers?.product && databaseOffers.offers.length > 0) {
    return (
      <PublicProductOffers
        product={databaseOffers.product}
        offers={databaseOffers.offers}
        hasMoreCandidates={databaseOffers.hasMoreCandidates}
      />
    );
  }

  const listing = getPublishedDemoListingBySlug(slug);
  if (!listing) notFound();

  const noEligibleDatabaseOffers =
    databaseOffers?.product !== null &&
    databaseOffers?.product !== undefined &&
    databaseOffers.offers.length === 0;
  const shopProfile = shopProfileService.getPublicProfile(listing.shopSlug);
  const relatedListings = getRelatedDemoListings(listing);

  const stockLabel = listing.stock === 0
    ? "Out of stock (synthetic)"
    : listing.stock <= 5
      ? "Low stock (synthetic)"
      : "In stock (synthetic)";

  return (
    <main className="section container">
      <RecentlyViewedTracker product={{ id: listing.id, slug: listing.slug, name: listing.name, shop: listing.shop, price: listing.price, art: listing.art, symbol: listing.symbol }} />
      <nav aria-label="Breadcrumb" className="section-description">
        <Link href="/">Home</Link> <span aria-hidden="true">/</span>{" "}
        <Link href="/products">Catalogue</Link> <span aria-hidden="true">/</span> {listing.name}
      </nav>

      {databaseCatalogueUnavailable && (
        <aside className="my-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
          The database-backed catalogue could not be reached. This page is showing a separate synthetic demo listing, not a live offer.
        </aside>
      )}
      {noEligibleDatabaseOffers && (
        <aside className="my-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="note">
          No eligible database-backed offers were found for this product slug. The demo item below is synthetic and is not the database product or a real offer.
        </aside>
      )}
      <aside className="my-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="note">
        <strong>Synthetic test listing.</strong> This generated product, shop, brand, price, SKU, attributes and stock count exist only to test the Manticore demo catalogue. This is not a real offer and cannot be purchased.
      </aside>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <div className={"product-image product-" + listing.art + " min-h-[320px] lg:min-h-[480px]"} role="img" aria-label="Synthetic product illustration">
          <span className="product-art-symbol" aria-hidden="true">{listing.symbol}</span>
          <span className="product-image-label">SYNTHETIC TEST ITEM</span>
        </div>

        <section className="min-w-0">
          <p className="section-kicker">DEMO PRODUCT DETAIL</p>
          <h1 className="mt-3 font-serif text-4xl font-normal tracking-tight sm:text-5xl">{listing.name}</h1>
          <div className="product-purchase-summary">
            <div className="product-price-wishlist-row">
              <p className="product-detail-price">₹{listing.price.toLocaleString("en-IN")}</p>
              <DemoWishlistToggle key={listing.slug} product={{ slug: listing.slug, name: listing.name, shop: listing.shop, art: listing.art, symbol: listing.symbol }} />
            </div>
            <button type="button" className="product-add-to-cart" disabled aria-disabled="true">
              Add to cart <span>Coming soon</span>
            </button>
          </div>
          <p className="mt-4 text-sm text-gray-600">
            Category: <Link className="underline underline-offset-4" href={"/products?category=" + listing.categorySlug}>{listing.category}</Link>
          </p>
          <p className="mt-2 text-sm text-gray-600">
            Brand: <Link className="underline underline-offset-4" href={"/products?brand=" + listing.brandSlug}>{listing.brand}</Link>
          </p>
          <p className="mt-2 text-sm text-gray-600">
            Demo shop: <Link className="underline underline-offset-4" href={"/shops/" + listing.shopSlug}>{listing.shop}</Link>
          </p>
          {shopProfile && (
            <div className="mt-3 rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-600">
              <p className="font-medium">Demo shop location</p>
              <p className="mt-1">{shopProfile.shop.demoLocation}</p>
              <address className="mt-1 not-italic leading-5">{shopProfile.shop.demoAddress}</address>
              <Link className="mt-2 inline-flex font-medium text-[#315b45] underline underline-offset-4" href={"/shops/" + shopProfile.shop.slug}>View shop profile →</Link>
            </div>
          )}
          <p className="mt-4 text-sm text-gray-700">{stockLabel} · {listing.stock} demo units</p>
          <p className="mt-2 text-sm text-gray-700">Condition: {listing.condition === "new" ? "New (demo)" : "Refurbished (demo)"}</p>
          <p className="mt-2 text-sm text-gray-700">SKU: <span className="font-mono">{listing.sku}</span></p>

          <div className="mt-6 rounded-lg border border-gray-200 p-4">
            <h2 className="font-medium">Synthetic description</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">{listing.description}</p>
          </div>

          <div className="mt-6">
            <h2 className="font-medium">Demo variants</h2>
            <DemoVariantSelector key={listing.slug} options={listing.variantOptions} />
          </div>


          <div className="mt-6">
            <h2 className="font-medium">Generated category attributes</h2>
            <dl className="mt-3 divide-y divide-gray-200 rounded-lg border border-gray-200">
              {Object.entries(listing.attributes).map(([key, value]) => (
                <div key={key} className="grid grid-cols-2 gap-4 px-3 py-3 text-sm">
                  <dt className="text-gray-600">{key}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <Link href={"/products?category=" + listing.categorySlug} className="mt-8 inline-flex text-sm font-medium underline underline-offset-4">
            Browse more synthetic listings in {listing.category}
          </Link>
        </section>
      </div>

      {relatedListings.length > 0 && (
        <section className="mt-12 border-t border-gray-200 pt-8" aria-labelledby="related-demo-listings-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="section-kicker">DEMO CATALOGUE</p>
              <h2 id="related-demo-listings-heading" className="mt-2 font-serif text-3xl font-normal">
                Explore more in {listing.category}
              </h2>
              <p className="section-description">
                Other synthetic test listings in this category—not personalized recommendations or live offers.
              </p>
            </div>
            <Link className="button button-light" href={"/products?category=" + encodeURIComponent(listing.categorySlug)}>
              View category <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="product-grid mt-6">
            {relatedListings.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>
      )}
    </main>
  );
}
