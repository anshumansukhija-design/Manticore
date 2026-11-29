"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DEMO_WISHLIST_CHANGE_EVENT,
  DEMO_WISHLIST_STORAGE_KEY,
  parseDemoWishlist,
  toggleDemoWishlistItem,
  type DemoWishlistItem,
} from "@/lib/demo-wishlist";

function readWishlist(): DemoWishlistItem[] {
  try {
    return parseDemoWishlist(window.localStorage.getItem(DEMO_WISHLIST_STORAGE_KEY));
  } catch {
    return [];
  }
}

function notifyWishlistChange(items: DemoWishlistItem[]) {
  window.dispatchEvent(new CustomEvent(DEMO_WISHLIST_CHANGE_EVENT, { detail: { items } }));
}

function writeWishlist(items: DemoWishlistItem[]): boolean {
  try {
    window.localStorage.setItem(DEMO_WISHLIST_STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    // Wishlist persistence is optional; storage restrictions should not break the page.
    return false;
  }
}

export function DemoWishlistToggle({ product }: { product: DemoWishlistItem }) {
  const [items, setItems] = useState<DemoWishlistItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [storageNotice, setStorageNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setItems(readWishlist());
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [product.slug]);

  const saved = items.some((item) => item.slug === product.slug);

  const toggle = () => {
    const next = toggleDemoWishlistItem(product, items);
    setItems(next);
    const persisted = writeWishlist(next);
    notifyWishlistChange(next);
    setStorageNotice(persisted
      ? (next.some((item) => item.slug === product.slug) ? "Saved in this browser." : "Removed from this browser wishlist.")
      : "Browser storage is blocked; this selection may not persist after navigation or refresh.");
  };

  return (
    <div className="mt-4">
      <button
        type="button"
        disabled={!loaded}
        aria-pressed={saved}
        onClick={toggle}
        className="min-h-11 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:border-[#315b45] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60"
      >
        {saved ? "♥ Remove from demo wishlist" : "♡ Save to demo wishlist"}
      </button>
      <p className="mt-2 text-xs text-gray-500" aria-live="polite">
        {loaded ? (storageNotice || (saved ? "Saved in this browser." : "Wishlist is stored only in this browser.")) : "Checking browser wishlist…"}
      </p>
    </div>
  );
}

export function DemoWishlistProducts() {
  const [items, setItems] = useState<DemoWishlistItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [storageNotice, setStorageNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setItems(readWishlist());
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loaded || items.length === 0 || window.location.hash !== "#demo-wishlist") return;
    const timer = window.setTimeout(() => {
      document.getElementById("demo-wishlist")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loaded, items.length]);

  if (!loaded) return null;
  if (items.length === 0) {
    return storageNotice ? <p className="container py-4 text-sm text-gray-600" role="status">{storageNotice}</p> : null;
  }

  const clearWishlist = () => {
    let cleared = false;
    try {
      window.localStorage.removeItem(DEMO_WISHLIST_STORAGE_KEY);
      cleared = true;
    } catch {
      // The visible list still clears for this page if storage is unavailable.
    }
    setItems([]);
    notifyWishlistChange([]);
    setStorageNotice(cleared
      ? "Wishlist cleared from this browser."
      : "Could not clear browser storage; saved items may reappear after refresh.");
  };

  return (
    <section id="demo-wishlist" className="home-products-section container scroll-mt-24" aria-labelledby="demo-wishlist-title">
      <div className="home-section-heading">
        <div>
          <span className="home-section-kicker">SAVED IN THIS BROWSER</span>
          <h2 id="demo-wishlist-title">Your demo wishlist</h2>
          <p>Keep synthetic test listings handy while exploring.</p>
        </div>
        <button className="min-h-11 text-sm font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" type="button" onClick={clearWishlist}>
          Clear wishlist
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
              <p className="mt-2 text-xs text-gray-500">Synthetic saved item · not a live offer</p>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-3 text-xs text-gray-500" aria-live="polite">
        {storageNotice || "Stored locally in this browser only. Saved details are demo snapshots; they do not confirm current price, stock or availability and are not synced to an account."}
      </p>
    </section>
  );
}
