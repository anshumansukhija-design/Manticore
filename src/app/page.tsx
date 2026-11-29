import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { demoBrands, demoCategories, demoShops, demoListingStats, featuredProducts } from "@/lib/sample-products";

const categorySymbols = ["⌂", "▦", "✳", "◈", "◇", "✧", "♡", "↗", "▤", "♧", "▣", "✿"];
const categoryTones = ["sand", "blue", "rose", "lavender", "mint", "peach"];

export default function HomePage() {
  const visibleCategories = demoCategories;
  const visibleShops = demoShops.slice(0, 8);
  const visibleBrands = demoBrands.slice(0, 8);

  return (
    <main className="homepage-main">
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> One marketplace. Endless possibilities.</span>
            <h1>Find what you need.<br /><span>Discover more.</span></h1>
            <p>Explore a growing marketplace of products, categories and independent shops—all in one place.</p>
            <form className="hero-search" action="/products">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <label className="sr-only" htmlFor="marketplace-search">Search products, shops and brands</label>
              <input id="marketplace-search" name="q" placeholder="Search products, shops, brands…" />
              <button type="submit">Search <span aria-hidden="true">→</span></button>
            </form>
            <div className="hero-proof">
              <span><strong>{demoListingStats.published.toLocaleString("en-IN")} demo listings</strong><br />Explore the catalogue and test search.</span>
              <span className="demo-status">DEMO CONTENT</span>
            </div>
          </div>
          <div className="hero-art" aria-label="Abstract illustration of products from different marketplace categories">
            <div className="art-label art-label-top">A WORLD OF FINDS <span>✦</span></div>
            <div className="art-sun" />
            <div className="art-object art-vase"><span /></div>
            <div className="art-object art-bag"><span /></div>
            <div className="art-object art-lamp"><span /></div>
            <div className="art-plant"><i /><i /><i /><b /></div>
            <div className="art-label art-label-bottom"><span className="art-label-icon">✳</span> Many categories. One marketplace.</div>
          </div>
        </div>
        <div className="hero-bottom-line" />
      </section>

      <section className="section container category-section" id="categories">
        <div className="section-heading">
          <div><span className="section-kicker">BROWSE BY CATEGORY</span><h2>Explore every side of the marketplace</h2><p className="section-description">Start with a category and narrow down your search.</p></div>
          <Link className="text-link" href="/products">Browse catalogue <span>→</span></Link>
        </div>
        <div className="category-grid">
          {visibleCategories.map((category, index) => (
            <Link className="category-tile" href={"/products?category=" + category.slug} key={category.slug}>
              <span className={"category-symbol tone-" + categoryTones[index % categoryTones.length]}>{categorySymbols[index % categorySymbols.length]}</span>
              <span className="category-name">{category.name}</span>
              <span className="category-count">Browse category</span>
              <span className="category-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
        <p className="catalogue-note">All {demoListingStats.categories} demo categories are shown here. Choose any category to filter the catalogue.</p>
      </section>

      <section className="section featured-section" id="products">
        <div className="container">
          <div className="section-heading">
            <div><span className="section-kicker">PRODUCT DISCOVERY</span><h2>Start with a few finds</h2><p className="section-description">Sample products from the synthetic test catalogue. These are not live offers.</p></div>
            <Link className="text-link" href="/products">View all {demoListingStats.published} demo listings <span>→</span></Link>
          </div>
          <div className="product-grid">
            {featuredProducts.map((product) => <ProductCard product={product} key={product.id} />)}
          </div>
        </div>
      </section>

      <section className="section container discovery-section" id="shops">
        <div className="section-heading">
          <div><span className="section-kicker">SHOP DISCOVERY</span><h2>Meet the shops</h2><p className="section-description">Browse fictional storefronts with demo locations and explore their assigned catalogue listings.</p></div>
          <Link className="text-link" href="/shops">Browse all 45 shops <span>→</span></Link>
        </div>
        <div className="shop-grid">
          {visibleShops.map((shop, index) => (
            <Link className="shop-tile" href={"/products?shop=" + shop.slug} key={shop.id}>
              <span className={"shop-avatar shop-avatar-" + (index % 6)} aria-hidden="true">{shop.name.slice(-2)}</span>
              <span className="shop-tile-copy"><strong>{shop.name}</strong><small>{shop.demoLocation}</small><small>{shop.demoAddress}</small><small>Fictional demo shop · View listings</small></span>
              <span className="shop-tile-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
        <p className="catalogue-note">Shop names, addresses and descriptions are fictional test data—not real business or delivery addresses. The complete searchable demo directory is available; individual shop profiles and verified business records are not implemented.</p>
      </section>

      <section className="section featured-section brand-section" id="brands">
        <div className="container">
          <div className="section-heading">
            <div><span className="section-kicker">BRAND DISCOVERY</span><h2>Browse by brand</h2><p className="section-description">Explore sample brand filters across the demo catalogue.</p></div>
            <span className="demo-status">24 DEMO BRANDS</span>
          </div>
          <div className="brand-grid">
            {visibleBrands.map((brand) => (
              <Link className="brand-tile" href={"/products?brand=" + brand.slug} key={brand.slug}>
                <span aria-hidden="true">◇</span><strong>{brand.name}</strong><small>View demo listings</small>
              </Link>
            ))}
          </div>
          <p className="catalogue-note">All 24 synthetic brands are available through the catalogue brand filter.</p>
        </div>
      </section>

      <section className="shop-banner-section container" id="seller-interest">
        <div className="shop-banner">
          <div className="shop-banner-copy">
            <span className="section-kicker">FOR THE PEOPLE BEHIND THE PRODUCTS</span>
            <h2>Your shop deserves<br />a bigger stage.</h2>
            <p>Manticore is being built to help businesses reach customers through one connected marketplace.</p>
            <span className="seller-status">Seller onboarding is not live in this demo.</span>
          </div>
          <div className="banner-stamp" aria-hidden="true"><span>MADE BY<br />MANY, FOUND<br />IN ONE PLACE</span><b>✳</b></div>
        </div>
      </section>
    </main>
  );
}
