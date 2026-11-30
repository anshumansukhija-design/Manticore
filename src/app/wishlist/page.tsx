import type { Metadata } from "next";
import Link from "next/link";
import { DemoWishlistProducts } from "@/components/demo-wishlist";

export const metadata: Metadata = {
  title: "Wishlist | Manticore",
  description: "View public and synthetic product snapshots saved in this browser.",
};

export default function WishlistPage() {
  return (
    <main className="section container">
      <nav aria-label="Breadcrumb" className="section-description">
        <Link href="/">Home</Link> <span aria-hidden="true">/</span> <span aria-current="page">Wishlist</span>
      </nav>
      <header className="mb-4">
        <p className="section-kicker">BROWSER-LOCAL DEMO</p>
        <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight">Wishlist</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
          Your saved items are stored only in this browser. Public catalogue entries and synthetic demo items are saved as snapshots; saving does not reserve stock, refresh current price or availability, or add anything to a cart.
        </p>
      </header>
      <DemoWishlistProducts standalone />
    </main>
  );
}
