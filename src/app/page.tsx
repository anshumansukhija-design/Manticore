import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { demoBrands, demoCategories, demoShops, publishedDemoListings } from "@/lib/sample-products";
import { getCategoryPageData } from "@/lib/server/services/category-page-data";

export default async function HomePage() {
  const categoryData = await getCategoryPageData();
  const visibleCategories = categoryData.tree.slice(0, 10);
  const visibleProducts = demoCategories
    .map((category) => publishedDemoListings.find((listing) => listing.categorySlug === category.slug && listing.stock > 0))
    .filter((listing): listing is (typeof publishedDemoListings)[number] => Boolean(listing))
    .slice(0, 12);
  const visibleShops = demoShops.slice(0, 4);
  const visibleBrands = demoBrands.slice(0, 12);

  return (
    <main className="marketplace-home">
      <section className="home-intro container">
        <div className="home-intro-copy">
          <span className="home-kicker">MANTICORE MARKETPLACE</span>
          <h1>Find products.<br />Discover shops.</h1>
          <p>Explore products and shop pages across one connected marketplace.</p>
        </div>
        <aside className="home-demo-note" role="note" aria-label="Demo storefront notice">
          <strong>Demo storefront</strong>
          <span>Products, shops, brands and prices are synthetic test data—not live offers.</span>
        </aside>
      </section>

      <section className="home-products-section container" id="products" aria-labelledby="home-products-title">
        <div className="home-section-heading">
          <div>
            <span className="home-section-kicker">PRODUCT DISCOVERY</span>
            <h2 id="home-products-title">Products to explore</h2>
            <p>Sample listings from the demo catalogue.</p>
          </div>
          <Link href="/products">Browse catalogue <span aria-hidden="true">→</span></Link>
        </div>
        <div className="product-grid home-product-grid">
          {visibleProducts.map((product) => <ProductCard product={product} key={product.id} />)}
        </div>
      </section>

      <section className="home-category-section container" aria-labelledby="home-category-title">
        <div className="home-section-heading">
          <h2 id="home-category-title">Browse categories</h2>
          <Link href="/categories">All categories <span aria-hidden="true">→</span></Link>
        </div>
        <nav className="home-category-links" aria-label="Category shortcuts">
          {visibleCategories.map((category) => (
            <Link href={"/categories?category=" + encodeURIComponent(category.slug)} key={category.slug}>
              {category.name}
            </Link>
          ))}
          <Link className="home-category-all" href="/categories">Browse all <span aria-hidden="true">→</span></Link>
        </nav>
      </section>

      <section className="home-shops-section container" id="shops" aria-labelledby="home-shops-title">
        <div className="home-section-heading">
          <div>
            <span className="home-section-kicker">SHOP DISCOVERY</span>
            <h2 id="home-shops-title">Explore shops</h2>
            <p>Open a demo storefront and view its catalogue.</p>
          </div>
          <Link href="/shops">All shops <span aria-hidden="true">→</span></Link>
        </div>
        <div className="home-shop-grid">
          {visibleShops.map((shop) => (
            <Link className="home-shop-card" href={"/shops/" + shop.slug} key={shop.id}>
              <span className="home-shop-mark" aria-hidden="true">{shop.name.slice(-2)}</span>
              <span className="home-shop-card-copy">
                <strong>{shop.name}</strong>
                <small>Demo storefront</small>
              </span>
              <span className="home-shop-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-brands-section container" id="brands" aria-labelledby="home-brands-title">
        <div className="home-section-heading">
          <div>
            <span className="home-section-kicker">BRAND DISCOVERY</span>
            <h2 id="home-brands-title">Browse brands</h2>
          </div>
          <Link href="/products">Find brand listings <span aria-hidden="true">→</span></Link>
        </div>
        <div className="home-brand-links">
          {visibleBrands.map((brand) => (
            <Link href={"/products?brand=" + encodeURIComponent(brand.slug)} key={brand.slug}>
              {brand.name}
            </Link>
          ))}
        </div>
        <p className="home-data-note">All brand records shown here are synthetic demo entries.</p>
      </section>
    </main>
  );
}
