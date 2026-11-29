"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import type { CategoryNavigationNode } from "@/lib/server/services/category-page-data";

type CategoryMegaMenuProps = {
  tree: CategoryNavigationNode[];
  source: "local-database" | "synthetic";
  productTypes: { categorySlug: string; items: string[] }[];
  onClose: (restoreFocus?: boolean) => void;
};

function categoryHref(slug: string): string {
  return "/categories?category=" + encodeURIComponent(slug);
}

export function CategoryMegaMenu({ tree, source, productTypes, onClose }: CategoryMegaMenuProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const rootRailRef = useRef<HTMLDivElement>(null);
  const [selectedRootSlug, setSelectedRootSlug] = useState(tree[0]?.slug ?? "");
  const [selectedPath, setSelectedPath] = useState<CategoryNavigationNode[]>(tree[0] ? [tree[0]] : []);
  const selectedNode = selectedPath[selectedPath.length - 1];
  const childNodes = selectedNode?.children ?? [];
  const demoProductTypes = productTypes.find((category) => category.categorySlug === selectedNode?.slug)?.items ?? [];
  const showDemoProductTypes = childNodes.length === 0 && demoProductTypes.length > 0;
  const familyHref = selectedRootSlug ? categoryHref(selectedRootSlug) : "/categories";
  const selectedHref = selectedNode?.slug ? categoryHref(selectedNode.slug) : "/categories";

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLElement>("[data-menu-initial-focus]")?.focus();
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  const handleDialogKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose(true);
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]');
    if (!focusable?.length) {
      event.preventDefault();
      dialogRef.current?.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const selectRoot = (root: CategoryNavigationNode) => {
    setSelectedRootSlug(root.slug);
    setSelectedPath([root]);
  };
  const drillInto = (node: CategoryNavigationNode) => setSelectedPath((current) => [...current, node]);
  const selectBreadcrumb = (index: number) => setSelectedPath((current) => current.slice(0, index + 1));

  const handleRootRailKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const buttons = Array.from(rootRailRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    if (buttons.length === 0) return;
    const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    let nextIndex = currentIndex;
    if (event.key === "ArrowDown") nextIndex = (currentIndex + 1 + buttons.length) % buttons.length;
    if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = buttons.length - 1;
    buttons[nextIndex]?.focus();
  };

  return (
    <div className="category-menu-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose(true);
    }}>
      <div className="category-mega-menu" role="dialog" aria-modal="true" aria-labelledby="category-menu-title"
        ref={dialogRef} tabIndex={-1} onKeyDown={handleDialogKeyDown}>
        <div className="category-menu-header">
          <div>
            <p className="category-menu-kicker">MANTICORE CATEGORIES</p>
            <h2 id="category-menu-title">Browse by category</h2>
          </div>
          <div className="category-menu-header-actions">
            <span className="category-menu-source">{source === "local-database" ? "Local database demo" : "Synthetic demo"}</span>
            <button className="category-menu-close" type="button" onClick={() => onClose(true)} aria-label="Close category menu" data-menu-initial-focus>
              <span aria-hidden="true">×</span>
            </button>
          </div>
        </div>
        <div className="category-menu-body">
          <div className="category-menu-root-rail" role="group" aria-label="Category families" ref={rootRailRef} onKeyDown={handleRootRailKeyDown}>
            {tree.map((root) => (
              <button type="button" className={"category-menu-root" + (root.slug === selectedRootSlug ? " is-selected" : "")}
                key={root.slug} aria-pressed={root.slug === selectedRootSlug} onClick={() => selectRoot(root)}>
                <span>{root.name}</span>{root.children.length > 0 && <span aria-hidden="true">›</span>}
              </button>
            ))}
          </div>
          <section className="category-menu-content" aria-labelledby="category-menu-current">
            <div className="category-menu-content-heading">
              <div>
                <p className="category-menu-kicker">EXPLORE</p>
                <h3 id="category-menu-current">{selectedNode?.name ?? "Categories"}</h3>
              </div>
              <Link className="category-menu-view-all" href={familyHref} onClick={() => onClose(false)}>
                View all in family <span aria-hidden="true">→</span>
              </Link>
            </div>
            {selectedPath.length > 1 && (
              <nav className="category-menu-breadcrumb" aria-label="Selected category path">
                {selectedPath.map((node, index) => (
                  <span key={node.slug}>
                    {index > 0 && <span aria-hidden="true">/</span>}
                    <button type="button" onClick={() => selectBreadcrumb(index)} aria-current={index === selectedPath.length - 1 ? "page" : undefined}>{node.name}</button>
                  </span>
                ))}
              </nav>
            )}
            {childNodes.length > 0 ? (
              <div className="category-menu-tiles">
                {childNodes.map((node) => node.children.length > 0 ? (
                  <button className="category-menu-tile" type="button" key={node.slug} onClick={() => drillInto(node)}>
                    <span className="category-menu-tile-name">{node.name}</span>
                    <span className="category-menu-tile-action">Explore subcategories <span aria-hidden="true">→</span></span>
                  </button>
                ) : (
                  <Link className="category-menu-tile" href={categoryHref(node.slug)} key={node.slug} onClick={() => onClose(false)}>
                    <span className="category-menu-tile-name">{node.name}</span>
                    <span className="category-menu-tile-action">Browse category <span aria-hidden="true">→</span></span>
                  </Link>
                ))}
              </div>
            ) : showDemoProductTypes ? (
              <>
                <p className="category-menu-product-type-note">Synthetic product-type suggestions</p>
                <div className="category-menu-tiles">
                  {demoProductTypes.map((item) => (
                    <Link
                      className="category-menu-tile"
                      href={"/products?category=" + encodeURIComponent(selectedNode?.slug ?? "") + "&q=" + encodeURIComponent(item)}
                      key={item}
                      onClick={() => onClose(false)}
                    >
                      <span className="category-menu-tile-name">{item}</span>
                      <span className="category-menu-tile-action">Explore demo results <span aria-hidden="true">→</span></span>
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              <div className="category-menu-empty">
                <p>This category has no subcategories or demo product types yet.</p>
                <Link href={selectedHref} onClick={() => onClose(false)}>Browse this category</Link>
              </div>
            )}
            <div className="category-menu-footer">
              {selectedPath.length > 1 ? <button type="button" onClick={() => setSelectedPath((current) => current.slice(0, -1))}>← Back one level</button> : <span />}
              <Link href="/categories" onClick={() => onClose(false)}>Browse all categories <span aria-hidden="true">→</span></Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
