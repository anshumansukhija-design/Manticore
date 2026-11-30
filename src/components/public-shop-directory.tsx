import Link from "next/link";
import type { PublicShopProfile } from "@/lib/server/services/public-catalogue";

export function PublicShopDirectory({
  items,
  nextCursor,
  hasMoreCandidates,
  query = "",
}: {
  items: PublicShopProfile[];
  nextCursor: string | null;
  hasMoreCandidates: boolean;
  query?: string;
}) {
  if (items.length === 0) {
    return (
      <div className="empty-state" role="status">
        <h2>{query ? "No public shops matched" : "No public shops on this page"}</h2>
        <p>{query ? "No eligible persisted shop or seller matched “" + query + "”. Try a different name." : "There are no eligible persisted shops on this page."}</p>
        <Link className="text-link" href="/shops">Clear search <span aria-hidden="true">→</span></Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-5 text-sm text-[#72766e]" aria-live="polite">
        Showing {items.length} public shop{items.length === 1 ? "" : "s"} on this page. Total shop count is not available.
      </p>
      <div className="shop-grid shop-directory-grid">
        {items.map((profile, index) => (
          <Link
            className="shop-tile shop-directory-card"
            href={"/shops/" + encodeURIComponent(profile.shop.slug)}
            key={profile.shop.id}
          >
            <span className={"shop-avatar shop-avatar-" + (index % 6)} aria-hidden="true">{profile.shop.name.slice(-2)}</span>
            <span className="shop-tile-copy shop-directory-card-copy">
              <strong>{profile.shop.name}</strong>
              <small>Seller: {profile.seller.displayName}</small>
              {profile.shop.description && <small className="line-clamp-3">{profile.shop.description}</small>}
              <small className="shop-directory-listings">Public shop profile · View shop</small>
            </span>
            <span className="shop-tile-arrow" aria-hidden="true">↗</span>
          </Link>
        ))}
      </div>
      {hasMoreCandidates && nextCursor && (
        <nav className="mt-8 flex items-center justify-center" aria-label="Persisted shop directory pagination">
          <Link className="button button-light" href={"/shops" + (query ? "?q=" + encodeURIComponent(query) + "&" : "?") + "after=" + encodeURIComponent(nextCursor)}>
            Load more shops <span aria-hidden="true">→</span>
          </Link>
        </nav>
      )}
      {hasMoreCandidates && !nextCursor && (
        <p className="mt-8 text-center text-sm text-[#72766e]" role="status">
          More shop candidates may exist, but this bounded scan did not return a continuation cursor.
        </p>
      )}
    </>
  );
}
