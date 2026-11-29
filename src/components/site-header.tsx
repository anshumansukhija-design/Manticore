"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { CategoryMegaMenu } from "@/components/category-mega-menu";
import type { CategoryNavigationNode } from "@/lib/server/services/category-page-data";
import type { SearchSuggestion } from "@/lib/server/services/search-suggestion-data";
import { getNavigationItems } from "@/lib/navigation/registry";

type SuggestionStatus = "idle" | "loading" | "ready" | "empty" | "error";

const suggestionTypeLabels: Record<SearchSuggestion["type"], string> = {
  category: "Category",
  product: "Product",
  shop: "Shop",
  brand: "Brand",
};

export function SiteHeader({
  categoryTree,
  categorySource,
  categoryProductTypes,
}: {
  categoryTree: CategoryNavigationNode[];
  categorySource: "local-database" | "synthetic";
  categoryProductTypes: { categorySlug: string; items: string[] }[];
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [suggestionStatus, setSuggestionStatus] = useState<SuggestionStatus>("idle");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const categoryTriggerRef = useRef<HTMLElement | null>(null);
  const dismissedQueryRef = useRef<string | null>(null);
  const suggestionListId = useId();

  const closeSuggestions = () => {
    dismissedQueryRef.current = searchQuery.trim();
    setSuggestionsOpen(false);
    setActiveSuggestion(-1);
  };

  const closeMenu = () => setMenuOpen(false);
  const openCategoryMenu = (event: ReactMouseEvent<HTMLElement>, surface: "desktop" | "drawer" | "bottom") => {
    categoryTriggerRef.current = surface === "drawer" ? menuToggleRef.current : event.currentTarget;
    setMenuOpen(false);
    setCategoryMenuOpen(true);
  };
  const closeCategoryMenu = (restoreFocus = true) => {
    setCategoryMenuOpen(false);
    if (restoreFocus) window.requestAnimationFrame(() => categoryTriggerRef.current?.focus());
  };
  const focusSearch = () => {
    closeMenu();
    dismissedQueryRef.current = null;
    searchInputRef.current?.focus();
    if (searchQuery.trim()) setSuggestionsOpen(true);
  };

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSuggestionStatus("loading");
      setActiveSuggestion(-1);

      try {
        const response = await fetch("/api/search/suggest?q=" + encodeURIComponent(query), {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Suggestion request failed");

        const payload = (await response.json()) as { suggestions?: SearchSuggestion[] };
        const result = Array.isArray(payload.suggestions) ? payload.suggestions : [];
        setSuggestions(result);
        setSuggestionStatus(result.length > 0 ? "ready" : "empty");
        if (dismissedQueryRef.current !== query) setSuggestionsOpen(true);
      } catch {
        if (controller.signal.aborted) return;
        setSuggestions([]);
        setSuggestionStatus("error");
        if (dismissedQueryRef.current !== query) setSuggestionsOpen(true);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const headerItems = getNavigationItems("header-top");
  const homeItem = headerItems.find((item) => item.id === "EXP-HDR-001");
  const desktopItems = headerItems.filter((item) => item.id !== "EXP-HDR-001");
  const drawerItems = getNavigationItems("mobile-drawer");
  const bottomItems = getNavigationItems("mobile-bottom");
  const listboxVisible = suggestionsOpen && suggestionStatus === "ready" && suggestions.length > 0;
  const brandContent = (
    <>
      <span className="brand-mark" aria-hidden="true">m</span>
      <span className="brand-word">manticore<span>.</span></span>
    </>
  );

  return (
    <>
    <header className="site-header">
      <div className="container header-inner">
        {homeItem ? (
          <Link className="brand" href={homeItem.destination} aria-label={homeItem.accessibleName ?? homeItem.label} onClick={closeMenu}>
            {brandContent}
          </Link>
        ) : (
          <span className="brand" aria-label="Manticore home">{brandContent}</span>
        )}
        <form
          className="header-search"
          action="/products"
          method="get"
          role="search"
          onSubmit={closeSuggestions}
          onBlur={(event) => {
            const nextTarget = event.relatedTarget;
            if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
              dismissedQueryRef.current = searchQuery.trim();
              closeSuggestions();
            }
          }}
        >
          <label className="sr-only" htmlFor="header-search-input">Search products, shops, brands and categories</label>
          <span aria-hidden="true">⌕</span>
          <input
            ref={searchInputRef}
            id="header-search-input"
            name="q"
            type="search"
            maxLength={100}
            autoComplete="off"
            placeholder="Search the marketplace"
            value={searchQuery}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={suggestionsOpen}
            aria-controls={listboxVisible ? suggestionListId : undefined}
            aria-activedescendant={listboxVisible && activeSuggestion >= 0 ? suggestionListId + "-option-" + activeSuggestion : undefined}
            onFocus={() => {
              dismissedQueryRef.current = null;
              if (searchQuery.trim()) setSuggestionsOpen(true);
            }}
            onChange={(event) => {
              dismissedQueryRef.current = null;
              setSearchQuery(event.target.value);
              setSuggestions([]);
              setSuggestionStatus(event.target.value.trim() ? "loading" : "idle");
              setActiveSuggestion(-1);
              setSuggestionsOpen(Boolean(event.target.value.trim()));
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && suggestions.length > 0) {
                event.preventDefault();
                setSuggestionsOpen(true);
                setActiveSuggestion((current) => current < 0 ? 0 : Math.min(current + 1, suggestions.length - 1));
              } else if (event.key === "ArrowUp" && suggestions.length > 0) {
                event.preventDefault();
                setSuggestionsOpen(true);
                setActiveSuggestion((current) => current < 0 ? suggestions.length - 1 : Math.max(current - 1, 0));
              } else if (event.key === "Escape" && suggestionsOpen) {
                event.preventDefault();
                event.stopPropagation();
                dismissedQueryRef.current = searchQuery.trim();
                closeSuggestions();
              } else if (event.key === "Enter" && listboxVisible && activeSuggestion >= 0) {
                const selected = suggestions[activeSuggestion];
                if (selected) {
                  event.preventDefault();
                  closeSuggestions();
                  router.push(selected.href);
                }
              }
            }}
          />
          <button type="submit" aria-label="Search">→</button>

          {suggestionsOpen && (
            <div className="search-suggestions">
              <div className="search-suggestions-heading">
                <span>Suggestions</span>
                {suggestions.some((item) => item.isSynthetic) && <span className="search-suggestions-demo">Demo data</span>}
              </div>
              {suggestionStatus === "loading" && (
                <>
                  <p className="search-suggestion-status" role="status" aria-live="polite">Finding matching suggestions…</p>
                  <div className="search-suggestion-skeleton" aria-hidden="true"><span /><span /><span /></div>
                </>
              )}
              {suggestionStatus === "empty" && (
                <p className="search-suggestion-status" role="status" aria-live="polite">No suggestions. Press Enter to search the catalogue.</p>
              )}
              {suggestionStatus === "error" && (
                <p className="search-suggestion-status" role="status" aria-live="polite">Suggestions are unavailable right now. Press Enter to search the catalogue.</p>
              )}
              {listboxVisible && (
                <>
                  <p className="sr-only" role="status" aria-live="polite">{suggestions.length} suggestions available</p>
                  <ul className="search-suggestions-list" id={suggestionListId} role="listbox" aria-label="Search suggestions">
                    {suggestions.map((item, index) => (
                      <li role="presentation" key={item.id}>
                        <Link
                          className="search-suggestion-option"
                          id={suggestionListId + "-option-" + index}
                          href={item.href}
                          role="option"
                          aria-selected={activeSuggestion === index}
                          onClick={closeSuggestions}
                        >
                          <span className="search-suggestion-copy">
                            <span className="search-suggestion-label">{item.label}</span>
                            <span className="search-suggestion-detail">{item.detail}</span>
                          </span>
                          <span className="search-suggestion-meta">
                            <span className="search-suggestion-kind">{suggestionTypeLabels[item.type]}</span>
                            {item.isSynthetic && <span className="search-suggestion-demo">Demo</span>}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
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
          {desktopItems.map((item) => {
            if (item.type === "action" && item.destination === "openCategoryMenu") {
              return (
                <button className="nav-desktop-item nav-category-trigger" type="button" key={item.id}
                  aria-haspopup="dialog" aria-expanded={categoryMenuOpen}
                  onClick={(event) => openCategoryMenu(event, "desktop")}>
                  {item.label}
                </button>
              );
            }
            if (item.type === "action" && item.destination === "focusSearch") {
              return <button className="nav-desktop-item nav-action-trigger" type="button" key={item.id} onClick={focusSearch}>{item.label}</button>;
            }
            if (item.type !== "internal") return null;
            return <Link className="nav-desktop-item" href={item.destination} key={item.id} onClick={closeMenu}>{item.label}</Link>;
          })}
          {drawerItems.map((item) => {
            if (item.type === "action" && item.destination === "openCategoryMenu") {
              return (
                <button className="nav-drawer-item nav-category-trigger" type="button" key={item.id}
                  aria-haspopup="dialog" aria-expanded={categoryMenuOpen}
                  onClick={(event) => openCategoryMenu(event, "drawer")}>
                  {item.label}
                </button>
              );
            }
            if (item.type !== "internal") return null;
            return <Link className="nav-drawer-item" href={item.destination} key={item.id} onClick={closeMenu}>{item.label}</Link>;
          })}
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

    </header>
      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        {bottomItems.map((item) => {
          if (item.type === "action" && item.destination === "focusSearch") {
            return (
              <button type="button" onClick={focusSearch} key={item.id} aria-label={item.accessibleName}>
                <span aria-hidden="true">⌕</span><span>{item.label}</span>
              </button>
            );
          }
          if (item.type === "action" && item.destination === "openCategoryMenu") {
            return (
              <button type="button" onClick={(event) => openCategoryMenu(event, "bottom")} key={item.id}
                aria-label={item.accessibleName} aria-haspopup="dialog" aria-expanded={categoryMenuOpen}>
                <span aria-hidden="true">▦</span><span>{item.label}</span>
              </button>
            );
          }
          if (item.type !== "internal") return null;
          const symbol = item.id === "EXP-MOB-001" ? "⌂" : "▦";
          return (
            <Link href={item.destination} onClick={closeMenu} key={item.id}>
              <span aria-hidden="true">{symbol}</span><span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      {categoryMenuOpen && (
        <CategoryMegaMenu tree={categoryTree} source={categorySource} productTypes={categoryProductTypes} onClose={closeCategoryMenu} />
      )}
    </>
  );
}
