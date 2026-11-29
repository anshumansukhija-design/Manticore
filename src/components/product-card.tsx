import Link from "next/link";
import type { SampleProduct } from "@/lib/sample-products";

export function ProductCard({ product }: { product: SampleProduct }) {
  return (
    <article className="product-card">
      <Link className={`product-image product-${product.art}`} href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
        <span className="product-art-symbol" aria-hidden="true">{product.symbol}</span>
        <span className="product-image-label">MANTICORE FIND <span>✦</span></span>
        <span className="product-favourite" aria-hidden="true">♡</span>
      </Link>
      <div className="product-info">
        <Link className="product-title" href={`/products/${product.slug}`}>{product.name}</Link>
        <p className="product-shop">{product.shop}</p>
        <div className="product-price-row"><strong>₹{product.price.toLocaleString("en-IN")}</strong><span className="product-rating">★ {product.rating}</span></div>
      </div>
    </article>
  );
}
