"use client";

import Link from "next/link";
import { useState } from "react";

const links = [
  { label: "Discover", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Shops", href: "/shops" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="Manticore home">
          <span className="brand-mark" aria-hidden="true">m</span>
          <span className="brand-word">manticore<span>.</span></span>
        </Link>
        <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
          {links.map((link) => <Link key={link.label} href={link.href} onClick={() => setMenuOpen(false)}>{link.label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link className="header-sell" href="/seller">Sell on Manticore</Link>
          <Link className="icon-button account-button" href="/login" aria-label="Account"><span>♙</span></Link>
          <Link className="icon-button cart-button" href="/cart" aria-label="Shopping cart"><span>♧</span><i>0</i></Link>
          <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
        </div>
      </div>
    </header>
  );
}
