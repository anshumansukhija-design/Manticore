"use client";

import Link from "next/link";
import { useState } from "react";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="Manticore home" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">m</span>
          <span className="brand-word">manticore<span>.</span></span>
        </Link>
        <form className="header-search" action="/products" role="search">
          <label className="sr-only" htmlFor="header-search-input">Search products, shops and brands</label>
          <span aria-hidden="true">⌕</span>
          <input id="header-search-input" name="q" placeholder="Search the marketplace" />
          <button type="submit" aria-label="Search">→</button>
        </form>
        <nav className={"main-nav " + (menuOpen ? "nav-open" : "")} aria-label="Marketplace navigation">
          <Link href="/#categories" onClick={closeMenu}>Categories</Link>
          <Link href="/#products" onClick={closeMenu}>Products</Link>
          <Link href="/#shops" onClick={closeMenu}>Shops</Link>
          <Link href="/#brands" onClick={closeMenu}>Brands</Link>
        </nav>
        <div className="header-actions">
          <Link className="header-sell" href="/#seller-interest" onClick={closeMenu}>Sell on Manticore</Link>
          <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
        </div>
      </div>
    </header>
  );
}
