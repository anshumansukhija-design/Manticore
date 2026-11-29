"use client";

import Link from "next/link";
import { useRef, useState } from "react";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const closeMenu = () => setMenuOpen(false);
  const focusSearch = () => {
    closeMenu();
    searchInputRef.current?.focus();
  };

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
          <input ref={searchInputRef} id="header-search-input" name="q" placeholder="Search the marketplace" />
          <button type="submit" aria-label="Search">→</button>
        </form>
        <nav
          id="marketplace-navigation"
          className={"main-nav " + (menuOpen ? "nav-open" : "")}
          aria-label="Marketplace navigation"
        >
          <Link href="/categories" onClick={closeMenu}>All Categories</Link>
          <Link href="/shops" onClick={closeMenu}>All Shops</Link>
          <Link href="/#brands" onClick={closeMenu}>Brands</Link>
          <Link className="nav-catalogue-mobile" href="/products" onClick={closeMenu}>Browse catalogue</Link>
          <Link className="nav-sell-mobile" href="/#seller-interest" onClick={closeMenu}>Sell on Manticore</Link>
        </nav>
        <div className="header-actions">
          <Link className="header-sell" href="/#seller-interest" onClick={closeMenu}>Sell on Manticore</Link>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-controls="marketplace-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        <Link href="/" onClick={closeMenu}><span aria-hidden="true">⌂</span><span>Home</span></Link>
        <Link href="/categories" onClick={closeMenu}><span aria-hidden="true">▦</span><span>Categories</span></Link>
        <button type="button" onClick={focusSearch}><span aria-hidden="true">⌕</span><span>Search</span></button>
        <Link href="/shops" onClick={closeMenu}><span aria-hidden="true">▤</span><span>Shops</span></Link>
        <Link href="/#seller-interest" onClick={closeMenu}><span aria-hidden="true">＋</span><span>Sell</span></Link>
      </nav>
    </header>
  );
}
