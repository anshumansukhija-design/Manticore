"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { getNavigationItems } from "@/lib/navigation/registry";

export function SiteHeader({
  categoryRoots,
}: {
  categoryRoots: Array<{ name: string; slug: string }>;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setMenuOpen(false);
  const focusSearch = () => {
    closeMenu();
    searchInputRef.current?.focus();
  };
  const headerItems = getNavigationItems("header-top");
  const homeItem = headerItems.find((item) => item.id === "EXP-HDR-001");
  const desktopItems = headerItems.filter(
    (item) => item.type === "internal" && item.id !== "EXP-HDR-001",
  );
  const drawerItems = getNavigationItems("mobile-drawer");
  const bottomItems = getNavigationItems("mobile-bottom");
  const brandContent = (
    <>
      <span className="brand-mark" aria-hidden="true">m</span>
      <span className="brand-word">manticore<span>.</span></span>
    </>
  );

  return (
    <header className="site-header">
      <div className="container header-inner">
        {homeItem ? (
          <Link className="brand" href={homeItem.destination} aria-label={homeItem.accessibleName ?? homeItem.label} onClick={closeMenu}>
            {brandContent}
          </Link>
        ) : (
          <span className="brand" aria-label="Manticore home">{brandContent}</span>
        )}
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
          onKeyDown={(event) => {
            if (event.key === "Escape" && menuOpen) {
              closeMenu();
              menuToggleRef.current?.focus();
            }
          }}
        >
          {desktopItems.map((item) => (
            <Link className="nav-desktop-item" href={item.destination} key={item.id} onClick={closeMenu}>
              {item.label}
            </Link>
          ))}
          {drawerItems.map((item) => (
            <Link className="nav-drawer-item" href={item.destination} key={item.id} onClick={closeMenu}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="menu-toggle"
            type="button"
            ref={menuToggleRef}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-controls="marketplace-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <nav className="category-family-row" aria-label="Browse category families">
        <div className="container category-family-scroll">
          {getNavigationItems("header-category-row").map((item) => (
            <Link className="category-family-all" href={item.destination} key={item.id}>
              {item.label}
            </Link>
          ))}
          {categoryRoots.map((category) => (
            <Link
              className="category-family-chip"
              href={"/categories?category=" + encodeURIComponent(category.slug)}
              key={category.slug}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </nav>

      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        {bottomItems.map((item) => {
          if (item.type === "action" && item.destination === "focusSearch") {
            return (
              <button type="button" onClick={focusSearch} key={item.id} aria-label={item.accessibleName}>
                <span aria-hidden="true">⌕</span><span>{item.label}</span>
              </button>
            );
          }
          const symbol = item.id === "EXP-MOB-001" ? "⌂" : "▦";
          return (
            <Link href={item.destination} onClick={closeMenu} key={item.id}>
              <span aria-hidden="true">{symbol}</span><span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
