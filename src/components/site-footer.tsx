import Link from "next/link";
import { NavigationMenu } from "@/components/navigation-menu";
import { getNavigationItems } from "@/lib/navigation/registry";

export function SiteFooter() {
  const homeItem = getNavigationItems("header-top").find((item) => item.id === "EXP-HDR-001");
  const brandContent = (
    <>
      <span className="brand-mark" aria-hidden="true">m</span>
      <span className="brand-word">manticore<span>.</span></span>
    </>
  );

  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-block">
          {homeItem ? (
            <Link className="brand brand-footer" href={homeItem.destination} aria-label={homeItem.accessibleName ?? homeItem.label}>{brandContent}</Link>
          ) : (
            <span className="brand brand-footer" aria-label="Manticore home">{brandContent}</span>
          )}
          <p>One Marketplace.<br />Endless Possibilities.</p>
          <p className="footer-demo-disclosure">Synthetic demo storefront. Purchases are disabled.</p>
        </div>
        <div className="footer-column">
          <NavigationMenu surface="footer-shop" title="Shop" />
        </div>
        <div className="footer-column">
          <NavigationMenu surface="footer-sell" title="Sell" />
        </div>
        <div className="footer-column">
          <NavigationMenu surface="footer-support" title="Support" />
        </div>
        <div className="footer-column">
          <NavigationMenu surface="footer-legal" title="Legal" />
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Manticore. Demo environment.</span>
        <div><span>Demo data only · No purchases</span><span>Made for discovery ♡</span></div>
      </div>
    </footer>
  );
}
