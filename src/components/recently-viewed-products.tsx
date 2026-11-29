"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  parseRecentlyViewed,
  recordRecentlyViewed,
  RECENTLY_VIEWED_MAX_ITEMS,
  RECENTLY_VIEWED_STORAGE_KEY,
  RECENTLY_VIEWED_CHANGE_EVENT,
  type RecentlyViewedDemoProduct,
  type StoredRecentlyViewedProduct,
} from "@/lib/recently-viewed-history";

export type { RecentlyViewedDemoProduct } from "@/lib/recently-viewed-history";

function readRecentlyViewed(now: number): StoredRecentlyViewedProduct[] {
  try {
    return parseRecentlyViewed(window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY), now);
  } catch {
    return [];
  }
}

function writeRecentlyViewed(items: StoredRecentlyViewedProduct[]): boolean {
  try {
    window.localStorage.setItem(
      RECENTLY_VIEWED_STORAGE_KEY,
      JSON.stringify(items.slice(0, RECENTLY_VIEWED_MAX_ITEMS)),
    );
    return true;
  } catch {
    // Browsing history is optional; storage restrictions should not break the page.
    return false;
  }
}

export function RecentlyViewedTracker({ product }: { product: RecentlyViewedDemoProduct }) {
  const { id, slug, name, shop, price, art, symbol } = product;

  useEffect(() => {
    const now = Date.now();
    const currentProduct = { id, slug, name, shop, price, art, symbol };
    const updated = recordRecentlyViewed(currentProduct, readRecentlyViewed(now), now);
    if (writeRecentlyViewed(updated)) {
      window.dispatchEvent(new CustomEvent(RECENTLY_VIEWED_CHANGE_EVENT, { detail: { items: updated } }));
    }
  }, [id, slug, name, shop, price, art, symbol]);

  return null;
}

export function RecentlyViewedProducts() {
  const [items, setItems] = useState<StoredRecentlyViewedProduct[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setItems(readRecentlyViewed(Date.now()));
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loaded || items.length === 0 || window.location.hash !== "#recently-viewed-demo") return;
    const timer = window.setTimeout(() => {
      document.getElementById("recently-viewed-demo")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loaded, items.length]);

  if (!loaded || items.length === 0) return null;

  const clearHistory = () => {
    try {
      window.localStorage.removeItem(RECENTLY_VIEWED_STORAGE_KEY);
    } catch {
      // The visible list still clears for this page if storage is unavailable.
    }
    setItems([]);
    window.dispatchEvent(new CustomEvent(RECENTLY_VIEWED_CHANGE_EVENT, { detail: { items: [] } }));
  };

  return (
    <section id="recently-viewed-demo" className="home-products-section container scroll-mt-24" aria-labelledby="recently-viewed-title">
      <div className="home-section-heading">
        <div>
          <span className="home-section-kicker">YOUR BROWSER HISTORY</span>
          <h2 id="recently-viewed-title">Recently viewed</h2>
          <p>Continue exploring demo products from this browser.</p>
        </div>
        <button className="text-sm font-medium underline underline-offset-4" type="button" onClick={clearHistory}>
          Clear history
        </button>
      </div>
      <div className="product-grid home-product-grid">
        {items.map((item) => (
          <article className="product-card" key={item.slug}>
            <Link className={`product-image product-${item.art}`} href={`/products/${item.slug}`} aria-label={`View ${item.name}`}>
              <span className="product-art-symbol" aria-hidden="true">{item.symbol}</span>
              <span className="product-image-label">Demo product</span>
            </Link>
            <div className="product-info">
              <Link className="product-title" href={`/products/${item.slug}`}>{item.name}</Link>
              <p className="product-shop">{item.shop}</p>
              <div className="product-price-row"><strong>₹{item.price.toLocaleString("en-IN")}</strong></div>
              <p className="text-xs text-gray-500">Synthetic demo price</p>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-3 text-xs text-gray-500">Stored only in this browser for up to 30 days. Not synced to an account or used for live recommendations.</p>
    </section>
  );
}
