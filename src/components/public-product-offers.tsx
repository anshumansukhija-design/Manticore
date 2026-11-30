import Link from "next/link";
import { DemoWishlistToggle } from "@/components/demo-wishlist";
import type {
  PublicListingDetail,
  PublicProductOffers as PublicProductOffersData,
} from "@/lib/server/services/public-catalogue";

type PublicProduct = NonNullable<PublicProductOffersData["product"]>;

function formatMinorPrice(priceMinor: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(priceMinor / 100);
  } catch {
    return currency + " " + (priceMinor / 100).toFixed(2);
  }
}

function attributeValue(attribute: PublicListingDetail["product"]["attributes"][number]): string {
  if (attribute.booleanValue !== undefined) return attribute.booleanValue ? "Yes" : "No";
  if (attribute.numberValue !== undefined) return attribute.numberValue.toLocaleString("en-IN");
  return attribute.enumValue ?? attribute.textValue ?? "—";
}

export function PublicProductOffers({
  product,
  offers,
  hasMoreCandidates,
}: {
  product: PublicProduct;
  offers: PublicListingDetail[];
  hasMoreCandidates: boolean;
}) {
  const representativeOffer = offers[0];
  const attributes = representativeOffer?.product.attributes ?? [];

  return (
    <main className="section container">
      <nav aria-label="Breadcrumb" className="section-description">
        <Link href="/">Home</Link> <span aria-hidden="true">/</span>{" "}
        <Link href="/products">Catalogue</Link> <span aria-hidden="true">/</span> {product.name}
      </nav>

      <aside className="my-6 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-950" role="note">
        <strong>Database-backed public offers.</strong> These offers passed the public listing eligibility checks implemented by Manticore. This page is read-only; inventory reservation, cart and checkout are not enabled.
      </aside>

      <section className="max-w-4xl">
        <p className="section-kicker">PUBLIC PRODUCT</p>
        <div className="mt-3 flex items-start justify-between gap-4">
          <h1 className="min-w-0 font-serif text-4xl font-normal tracking-tight sm:text-5xl">{product.name}</h1>
          <DemoWishlistToggle product={{
            slug: product.slug,
            name: product.name,
            shop: offers.length === 1 ? offers[0].shop.name : "Multiple sellers",
            art: "ceramic",
            symbol: "◇",
            source: "public",
          }} />
        </div>
        <p className="mt-5 max-w-3xl text-base leading-7 text-gray-700">
          {product.description || "No product description has been provided."}
        </p>
        {representativeOffer && (
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
            <span>Category: {representativeOffer.category.name}</span>
            {representativeOffer.brand && <span>Brand: {representativeOffer.brand.name}</span>}
          </div>
        )}
      </section>

      {attributes.length > 0 && (
        <section className="mt-8 max-w-3xl" aria-labelledby="public-product-attributes-heading">
          <h2 id="public-product-attributes-heading" className="font-medium">Product attributes</h2>
          <dl className="mt-3 divide-y divide-gray-200 rounded-lg border border-gray-200">
            {attributes.map((attribute) => (
              <div key={attribute.key} className="grid grid-cols-2 gap-4 px-3 py-3 text-sm">
                <dt className="text-gray-600">{attribute.key}</dt>
                <dd className="text-right font-medium">{attributeValue(attribute)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mt-12 border-t border-gray-200 pt-8" aria-labelledby="public-product-offers-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-kicker">ELIGIBLE OFFERS</p>
            <h2 id="public-product-offers-heading" className="mt-2 font-serif text-3xl font-normal">
              Seller offers
            </h2>
            <p className="section-description">
              Offers are ordered by price. Seller and shop names are public profile names.
            </p>
          </div>
          <p className="text-sm text-gray-600">{offers.length} offer{offers.length === 1 ? "" : "s"}</p>
        </div>

        <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {offers.map((offer) => (
            <li key={offer.listing.id} className="min-w-0 rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-medium"><Link className="underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" href={"/shops/" + encodeURIComponent(offer.shop.slug)}>{offer.shop.name}</Link></h3>
                  <p className="mt-1 text-sm text-gray-600">Seller: {offer.seller.displayName}</p>
                </div>
                <p className="text-xl font-semibold tabular-nums">
                  {formatMinorPrice(offer.listing.priceMinor, offer.listing.currency)}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
                <span>Condition: {offer.listing.condition === "new" ? "New" : "Refurbished"}</span>
                {offer.variant && <span>Variant: {offer.variant.label}</span>}
              </div>
              <p className="mt-4 text-xs text-gray-500">Read-only offer · no stock or checkout confirmation</p>
            </li>
          ))}
        </ul>

        {hasMoreCandidates && (
          <p className="mt-4 text-sm text-gray-600" role="status">
            Additional active listing candidates may exist beyond the bounded offer scan.
          </p>
        )}
      </section>
    </main>
  );
}
