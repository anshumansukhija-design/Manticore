import Link from "next/link";
import { getNavigationItems } from "@/lib/navigation/registry";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-block">
          <Link className="brand brand-footer" href="/" aria-label="Manticore home"><span className="brand-mark" aria-hidden="true">m</span><span className="brand-word">manticore<span>.</span></span></Link>
          <p>One Marketplace.<br />Endless Possibilities.</p>
          <p className="footer-demo-disclosure">Synthetic demo storefront. Purchases are disabled.</p>
        </div>
        <div className="footer-column">
          <h3>Discover</h3>
          {getNavigationItems("footer-discovery").map((item) => (
            <Link href={item.destination} key={item.id}>{item.label}</Link>
          ))}
        </div>
        <div className="footer-column">
          <h3>Seller portal</h3>
          <p className="footer-column-note">Seller onboarding is not live in this demo.</p>
        </div>
        <div className="footer-column">
          <h3>Help & policies</h3>
          <p className="footer-column-note">Support and policy pages are not available in this demo.</p>
        </div>
        <div className="footer-note"><span className="footer-spark">✳</span><p>Good things happen<br />when we shop together.</p></div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Manticore. Demo environment.</span>
        <div><span>Demo data only · No purchases</span><span>Made for discovery ♡</span></div>
      </div>
    </footer>
  );
}
