import Link from "next/link";
import { DemoWishlistCardToggle } from "@/components/demo-wishlist";
import type { SampleProduct } from "@/lib/sample-products";

export function ProductCard({ product }: { product: SampleProduct }) {
  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link className={"product-image product-" + product.art} href={"/products/" + product.slug} aria-label={"View " + product.name}>
          <span className="product-art-symbol" aria-hidden="true">{product.symbol}</span>
          <span className="product-image-label">Demo product</span>
        </Link>
        <DemoWishlistCardToggle product={{ slug: product.slug, name: product.name, shop: product.shop, art: product.art, symbol: product.symbol }} />
      </div>
      <div className="product-info">
        <Link className="product-title" href={"/products/" + product.slug}>{product.name}</Link>
        <p className="product-shop">{product.shop}</p>
        <div className="product-price-row"><strong>₹{product.price.toLocaleString("en-IN")}</strong></div>
        <DemoWishlistCardToggle product={{ slug: product.slug, name: product.name, shop: product.shop, art: product.art, symbol: product.symbol }} />
      </div>
    </article>
  );
}
