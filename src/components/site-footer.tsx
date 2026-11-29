import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-block">
          <Link className="brand brand-footer" href="/"><span className="brand-mark" aria-hidden="true">m</span><span className="brand-word">manticore<span>.</span></span></Link>
          <p>One Marketplace.<br />Endless Possibilities.</p>
        </div>
        <div className="footer-column"><h3>Discover</h3><Link href="/products">All products</Link><Link href="/shops">Shops</Link><Link href="/categories">Categories</Link></div>
        <div className="footer-column"><h3>Sell with us</h3><Link href="/seller">Open a shop</Link><Link href="/seller">Seller guide</Link><Link href="/seller">Seller support</Link></div>
        <div className="footer-column"><h3>Help</h3><Link href="/help">Help centre</Link><Link href="/contact">Contact us</Link><Link href="/shipping">Shipping & returns</Link></div>
        <div className="footer-note"><span className="footer-spark">✳</span><p>Good things happen<br />when we shop together.</p></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} Manticore. All rights reserved.</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><span>Made for discovery ♡</span></div></div>
    </footer>
  );
}
