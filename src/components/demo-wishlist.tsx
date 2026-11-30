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
    // Browser storage is optional; a failed write must not break navigation.
    return false;
  }
}

function useBrowserWishlist(productSlug?: string) {
  const [items, setItems] = useState<DemoWishlistItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = () => {
      setItems(readWishlist());
      setLoaded(true);
    };
    const timer = window.setTimeout(load, 0);
    const handleStorage = (event: StorageEvent) => {
      if (event.key === DEMO_WISHLIST_STORAGE_KEY || event.key === null) load();
    };
    const handleChange = (event: Event) => {
      const detail = (event as CustomEvent<{ items?: unknown }>).detail;
      if (Array.isArray(detail?.items)) {
        try {
          setItems(parseDemoWishlist(JSON.stringify(detail.items)));
          setLoaded(true);
          return;
        } catch {
          // Fall through to browser storage.
        }
      }
      load();
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener(DEMO_WISHLIST_CHANGE_EVENT, handleChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(DEMO_WISHLIST_CHANGE_EVENT, handleChange);
    };
  }, [productSlug]);

  return { items, setItems, loaded };
}

export function DemoWishlistToggle({ product }: { product: DemoWishlistItem }) {
  const { items, setItems, loaded } = useBrowserWishlist(product.slug);
  const [storageNotice, setStorageNotice] = useState("");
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
    <div className="wishlist-detail-wrap">
      <button
        type="button"
        disabled={!loaded}
        aria-label={saved ? "Remove from browser wishlist" : "Save to browser wishlist"}
        aria-pressed={saved}
        title={saved ? "Remove from wishlist" : "Save to wishlist"}
        onClick={toggle}
        className="wishlist-detail-action"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
        </svg>
      </button>
      <span className="sr-only" aria-live="polite">
        {loaded ? (storageNotice || (saved ? "Saved in this browser." : "Wishlist is stored only in this browser.")) : "Checking your wishlist…"}
      </span>
    </div>
  );
}
export function DemoWishlistCardToggle({ product }: { product: DemoWishlistItem }) {
  const { items, setItems, loaded } = useBrowserWishlist(product.slug);
  const [notice, setNotice] = useState("");
  const saved = items.some((item) => item.slug === product.slug);

  const toggle = () => {
    const next = toggleDemoWishlistItem(product, items);
    setItems(next);
    const persisted = writeWishlist(next);
    notifyWishlistChange(next);
    setNotice(persisted
      ? (next.some((item) => item.slug === product.slug) ? "Saved to wishlist" : "Removed from wishlist")
      : "Storage unavailable; may not persist");
  };

  return (
    <button
      type="button"
      disabled={!loaded}
      aria-pressed={saved}
      aria-label={saved ? "Remove " + product.name + " from browser wishlist" : "Save " + product.name + " to browser wishlist"}
      onClick={toggle}
      title={saved ? "Remove from wishlist" : "Save to wishlist"}
      className="wishlist-card-toggle"
    >
      <svg className="wishlist-card-heart" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
      </svg>
      <span className="sr-only">{saved ? "Saved" : "Save"}</span>
      <span className="sr-only" aria-live="polite">{notice}</span>
    </button>
  );
}

export function DemoWishlistProducts({ standalone = false }: { standalone?: boolean }) {
  const { items, setItems, loaded } = useBrowserWishlist();
  const [storageNotice, setStorageNotice] = useState("");

  useEffect(() => {
    if (!loaded || items.length === 0 || window.location.hash !== "#demo-wishlist") return;
    const timer = window.setTimeout(() => {
      document.getElementById("demo-wishlist")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loaded, items.length]);

  const removeItem = (slug: string) => {
    const next = items.filter((item) => item.slug !== slug);
    setItems(next);
    const persisted = writeWishlist(next);
    notifyWishlistChange(next);
    setStorageNotice(persisted
      ? "Item removed from this browser wishlist."
      : "Could not update browser storage; the item may return after refresh.");
  };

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

  if (!loaded) {
    return standalone ? <p className="py-8 text-sm text-gray-600" role="status">Loading browser wishlist…</p> : null;
  }

  if (items.length === 0) {
    if (!standalone && !storageNotice) return null;
    return (
      <section id={standalone ? undefined : "demo-wishlist"} className={standalone ? "py-8" : "home-products-section container"} aria-labelledby="demo-wishlist-title">
        <div className="home-section-heading">
          <div>
            <span className="home-section-kicker">SAVED IN THIS BROWSER</span>
            <h2 id="demo-wishlist-title">{standalone ? "Your wishlist is empty" : "Your demo wishlist"}</h2>
            <p>{standalone ? "Save a listing using the heart button on a product card or product page." : "Keep saved product snapshots handy while exploring."}</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-gray-600" role="status">{storageNotice}</p>
        <Link className="mt-4 inline-flex min-h-11 items-center font-medium text-[#315b45] underline underline-offset-4" href="/products">
          Explore catalogue <span aria-hidden="true" className="ml-2">→</span>
        </Link>
      </section>
    );
  }

  return (
    <section id={standalone ? undefined : "demo-wishlist"} className={standalone ? "py-8" : "home-products-section container scroll-mt-24"} aria-labelledby="demo-wishlist-title">
      <div className="home-section-heading">
        <div>
          <span className="home-section-kicker">SAVED IN THIS BROWSER</span>
          <h2 id="demo-wishlist-title">{standalone ? "Your wishlist" : "Your demo wishlist"}</h2>
          <p>{standalone ? "Saved product snapshots from this browser." : "Keep saved product snapshots handy while exploring."}</p>
        </div>
        <button className="min-h-11 text-sm font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" type="button" onClick={clearWishlist}>
          Clear wishlist
        </button>
      </div>
      <div className="product-grid home-product-grid">
        {items.map((item) => (
          <article className="product-card" key={item.slug}>
            <Link className={"product-image product-" + item.art} href={"/products/" + item.slug} aria-label={"View " + item.name}>
              <span className="product-art-symbol" aria-hidden="true">{item.symbol}</span>
              <span className="product-image-label">{item.source === "public" ? "Public listing snapshot" : "Demo product"}</span>
            </Link>
            <div className="product-info">
              <Link className="product-title" href={"/products/" + item.slug}>{item.name}</Link>
              <p className="product-shop">{item.shop}</p>
              <p className="mt-2 text-xs text-gray-500">{item.source === "public" ? "Public listing snapshot · price and availability may change" : "Synthetic demo item · not a live offer"}</p>
              <button
                type="button"
                className="mt-3 min-h-11 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 hover:border-[#315b45] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                onClick={() => removeItem(item.slug)}
                aria-label={"Remove " + item.name + " from wishlist"}
              >
                Remove
              </button>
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
