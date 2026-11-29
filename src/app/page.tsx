import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { featuredProducts } from "@/lib/sample-products";

const categories = [
  { name: "Home & Living", symbol: "⌂", tone: "sand", count: "2,400+ items" },
  { name: "Electronics", symbol: "⌁", tone: "blue", count: "1,800+ items" },
  { name: "Fashion", symbol: "✳", tone: "rose", count: "3,200+ items" },
  { name: "Beauty & Care", symbol: "✧", tone: "lavender", count: "950+ items" },
  { name: "Sports & Outdoor", symbol: "↗", tone: "mint", count: "1,100+ items" },
  { name: "Artisan Finds", symbol: "❋", tone: "peach", count: "700+ items" },
];

export default function HomePage() {
  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> A marketplace made for discovery</span>
            <h1>Find your next<br /><span>favourite thing.</span></h1>
            <p>Explore thoughtful products from independent shops and trusted sellers — all in one place.</p>
            <form className="hero-search" action="/search">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <label className="sr-only" htmlFor="marketplace-search">Search products and shops</label>
              <input id="marketplace-search" name="q" placeholder="What are you looking for today?" />
              <button type="submit">Search <span aria-hidden="true">→</span></button>
            </form>
            <div className="hero-proof">
              <div className="avatar-stack" aria-hidden="true"><span>J</span><span>A</span><span>M</span><span>+</span></div>
              <span><strong>Discover something different.</strong><br />Shop small. Find more.</span>
            </div>
          </div>
          <div className="hero-art" aria-label="Illustration of a curated marketplace collection">
            <div className="art-label art-label-top">CURATED FOR YOU <span>✦</span></div>
            <div className="art-sun" />
            <div className="art-object art-vase"><span /></div>
            <div className="art-object art-bag"><span /></div>
            <div className="art-object art-lamp"><span /></div>
            <div className="art-plant"><i /><i /><i /><b /></div>
            <div className="art-label art-label-bottom"><span className="art-label-icon">✳</span> Good things, from good shops.</div>
          </div>
        </div>
        <div className="hero-bottom-line" />
      </section>

      <section className="section container category-section">
        <div className="section-heading">
          <div><span className="section-kicker">EXPLORE THE MARKETPLACE</span><h2>What are you in the mood for?</h2></div>
          <Link className="text-link" href="/categories">View all categories <span>→</span></Link>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <Link className="category-tile" href="/products" key={category.name}>
              <span className={`category-symbol tone-${category.tone}`}>{category.symbol}</span>
              <span className="category-name">{category.name}</span>
              <span className="category-count">{category.count}</span>
              <span className="category-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section featured-section">
        <div className="container">
          <div className="section-heading">
            <div><span className="section-kicker">A LITTLE SOMETHING SPECIAL</span><h2>Picked for you</h2><p className="section-description">A few good finds to get you started.</p></div>
            <Link className="text-link" href="/products">Explore products <span>→</span></Link>
          </div>
          <div className="product-grid">
            {featuredProducts.map((product) => <ProductCard product={product} key={product.id} />)}
          </div>
        </div>
      </section>

      <section className="shop-banner-section container">
        <div className="shop-banner">
          <div className="shop-banner-copy">
            <span className="section-kicker">FOR THE PEOPLE BEHIND THE PRODUCTS</span>
            <h2>Your shop deserves<br />a bigger stage.</h2>
            <p>Bring your products to a marketplace built to help independent businesses get discovered.</p>
            <Link className="button button-light" href="/seller">Start selling <span>→</span></Link>
          </div>
          <div className="banner-stamp" aria-hidden="true"><span>MADE BY<br />MANY, FOUND<br />IN ONE PLACE</span><b>✳</b></div>
        </div>
      </section>
    </>
  );
}
