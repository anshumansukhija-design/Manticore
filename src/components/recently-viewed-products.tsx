"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type DemoProductArt = "ceramic" | "textile" | "desk" | "care";

export type RecentlyViewedDemoProduct = {
  id: string;
  slug: string;
  name: string;
  shop: string;
  price: number;
  art: DemoProductArt;
  symbol: string;
};

type StoredRecentlyViewedProduct = RecentlyViewedDemoProduct & {
  viewedAt: number;
};

const STORAGE_KEY = "manticore:recently-viewed-demo:v1";
const MAX_ITEMS = 8;
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const VALID_ART: DemoProductArt[] = ["ceramic", "textile", "desk", "care"];

function isRecentlyViewedProduct(value: unknown): value is StoredRecentlyViewedProduct {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<StoredRecentlyViewedProduct>;
  return typeof item.id === "string" &&
    item.id.length > 0 &&
    item.id.length <= 160 &&
    typeof item.slug === "string" &&
    item.slug.length <= 180 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) &&
    typeof item.name === "string" &&
    item.name.length > 0 &&
    item.name.length <= 160 &&
    typeof item.shop === "string" &&
    item.shop.length > 0 &&
    item.shop.length <= 160 &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    typeof item.art === "string" &&
    VALID_ART.includes(item.art as DemoProductArt) &&
    typeof item.symbol === "string" &&
    item.symbol.length <= 8 &&
    typeof item.viewedAt === "number" &&
    Number.isFinite(item.viewedAt);
}

function readRecentlyViewed(now: number): StoredRecentlyViewedProduct[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    if (raw.length > 32_000) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const valid = parsed.slice(0, 64).filter(isRecentlyViewedProduct).filter((item) => {
      const age = now - item.viewedAt;
      return age >= 0 && age <= RETENTION_MS;
    });
    const unique = new Map<string, StoredRecentlyViewedProduct>();
    for (const item of valid) {
      if (!unique.has(item.slug)) unique.set(item.slug, item);
    }
    return [...unique.values()].sort((a, b) => b.viewedAt - a.viewedAt).slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

function writeRecentlyViewed(items: StoredRecentlyViewedProduct[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch {
    // Browsing history is optional; private browsing/storage restrictions should not break the page.
  }
}

export function RecentlyViewedTracker({ product }: { product: RecentlyViewedDemoProduct }) {
  const { id, slug, name, shop, price, art, symbol } = product;

  useEffect(() => {
    const now = Date.now();
    const current: StoredRecentlyViewedProduct = { id, slug, name, shop, price, art, symbol, viewedAt: now };
    const existing = readRecentlyViewed(now).filter((item) => item.slug !== slug);
    writeRecentlyViewed([current, ...existing].slice(0, MAX_ITEMS));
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

  if (!loaded || items.length === 0) return null;

  const clearHistory = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // The visible list still clears for this page if storage is unavailable.
    }
    setItems([]);
  };

  return (
    <section className="home-products-section container" aria-labelledby="recently-viewed-title">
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
