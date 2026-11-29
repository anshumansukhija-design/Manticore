import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { featuredProducts } from "@/lib/sample-products";

export default function ProductsPage() {
  return (
    <main className="section container">
      <nav aria-label="Breadcrumb" className="section-description">
        <Link href="/">Home</Link> <span aria-hidden="true">/</span> Products
      </nav>

      <div className="section-heading">
        <div>
          <span className="section-kicker">EXPLORE MANTICORE</span>
          <h1>Products</h1>
          <p className="section-description">
            Browse the sample catalogue. These listings are demonstration content only;
            product names, shops and prices are not live marketplace offers.
          </p>
        </div>
      </div>

      {featuredProducts.length > 0 ? (
        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard product={product} key={product.id} />
          ))}
        </div>
      ) : (
        <p role="status">There are no demo products to display yet.</p>
      )}
    </main>
  );
}
