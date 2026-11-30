import Link from "next/link";
import { DemoWishlistCardToggle } from "@/components/demo-wishlist";
import type { PublicListingDetail } from "@/lib/server/services/public-catalogue";

function formatPublicPrice(priceMinor: number, currency: string): string {
  const amount = priceMinor / 100;
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return amount.toLocaleString("en-IN", { maximumFractionDigits: 2 }) + " " + currency;
  }
}

function attributeText(attribute: PublicListingDetail["product"]["attributes"][number]): string | null {
  if (attribute.textValue !== undefined) return attribute.textValue;
  if (attribute.enumValue !== undefined) return attribute.enumValue;
  if (attribute.numberValue !== undefined) return String(attribute.numberValue);
  if (attribute.booleanValue !== undefined) return attribute.booleanValue ? "Yes" : "No";
  return null;
}

export function PublicListingGrid({
  items,
  nextCursor,
  hasMoreCandidates,
  nextPageHref,
  emptyHref,
}: {
  items: PublicListingDetail[];
  nextCursor: string | null;
  hasMoreCandidates: boolean;
  nextPageHref?: string | null;
  emptyHref?: string;
}) {
  if (items.length === 0) {
    return (
      <section className="rounded-lg border border-dashed border-gray-300 p-10 text-center" role="status">
        <h2 className="font-serif text-2xl">No eligible listings on this page</h2>
        <p className="mt-3 text-sm leading-6 text-gray-600">
          There may be no more public listings after this cursor. Synthetic items are not shown in database mode.
        </p>
        <Link href={emptyHref ?? "/products"} className="mt-5 inline-flex font-medium underline underline-offset-4">Return to first page</Link>
      </section>
    );
  }

  return (
    <>
      <p className="mb-6 text-sm text-gray-600" aria-live="polite">
        Showing {items.length} eligible public listing{items.length === 1 ? "" : "s"} on this page. Total count is not available.
      </p>
      <div className="product-grid">
        {items.map((item) => {
          const href = "/products/" + encodeURIComponent(item.product.slug);
          const attributes = item.product.attributes
            .map((attribute) => ({ key: attribute.key, value: attributeText(attribute) }))
            .filter((attribute): attribute is { key: string; value: string } => attribute.value !== null)
            .slice(0, 3);

          return (
            <article className="product-card" key={item.listing.id}>
              <div className="product-card-media">
                <Link className="product-image product-ceramic" href={href} aria-label={"View " + item.product.name}>
                  <span className="product-art-symbol" aria-hidden="true">◇</span>
                  <span className="product-image-label">Public listing</span>
                </Link>
                <DemoWishlistCardToggle product={{
                  slug: item.product.slug,
                  name: item.product.name,
                  shop: item.shop.name,
                  art: "ceramic",
                  symbol: "◇",
                  source: "public",
                }} />
              </div>
              <div className="product-info">
                <Link className="product-title" href={href}>{item.product.name}</Link>
                <p className="product-shop"><Link className="underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" href={"/shops/" + encodeURIComponent(item.shop.slug)}>{item.shop.name}</Link></p>
                <p className="mt-1 text-xs text-gray-500">{item.category.name}</p>
                {item.brand && <p className="mt-1 text-xs text-gray-500">Brand: {item.brand.name}</p>}
                {item.variant && <p className="mt-1 text-xs text-gray-500">Variant: {item.variant.label}</p>}
                {attributes.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs text-gray-600">
                    {attributes.map((attribute) => <li key={attribute.key}>{attribute.key}: {attribute.value}</li>)}
                  </ul>
                )}
                <div className="product-price-row mt-3">
                  <strong>{formatPublicPrice(item.listing.priceMinor, item.listing.currency)}</strong>
                </div>
                <p className="mt-1 text-xs text-gray-500">Condition: {item.listing.condition}</p>
              </div>
            </article>
          );
        })}
      </div>
      {hasMoreCandidates && nextCursor && (
        <nav className="mt-10 flex justify-center" aria-label="Public catalogue pagination">
          <Link className="button button-light" href={nextPageHref ?? ("/products?after=" + encodeURIComponent(nextCursor))}>
            Load more listings <span aria-hidden="true">→</span>
          </Link>
        </nav>
      )}
      {hasMoreCandidates && !nextCursor && (
        <p className="mt-8 text-center text-sm text-gray-600" role="status">
          More listing candidates may exist, but this bounded scan did not return a continuation cursor.
        </p>
      )}
      <p className="mt-8 text-center text-xs leading-5 text-gray-500">
        Database listings are read-only here. Stock, reviews, wishlist sync and checkout are not represented.
      </p>
    </>
  );
}
