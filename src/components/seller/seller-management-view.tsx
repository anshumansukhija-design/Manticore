import React from "react";
import Link from "next/link";
import type { readSellerManagementOverview } from "@/lib/server/services/seller-shop-management";

type Overview = Awaited<ReturnType<typeof readSellerManagementOverview>>;
const statusLabels = {
  draft: "Draft",
  pendingReview: "Pending review",
  approved: "Approved",
  active: "Active",
  paused: "Paused",
  suspended: "Suspended",
  closed: "Closed",
} as const;
const linkClass = "inline-flex min-h-11 items-center rounded-md border border-[var(--line)] px-4 py-2 font-semibold text-[var(--green)] focus-visible:outline-2 focus-visible:outline-offset-2";
const panel = "min-w-0 space-y-3 rounded-lg border border-[var(--line)] bg-white p-4 sm:p-6";
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

function Updated({ value }: { value: string }) {
  return <time dateTime={value}>{dateFormat.format(new Date(value))} UTC</time>;
}

export function SellerManagementView({ overview, hasCursor = false }: { overview: Overview; hasCursor?: boolean }) {
  if (!overview.ok) {
    const authDenied = overview.code === "unauthenticated" || overview.code === "forbidden";
    return (
      <div role="alert" className={panel}>
        <h2 className="text-xl font-semibold">Workspace unavailable</h2>
        <p>{authDenied ? "An active account session is required. Sign-in is currently unavailable."
          : overview.code === "invalid" ? "The shop page link is invalid."
          : "Seller management could not be loaded. Try again later."}</p>
        {!authDenied && <Link prefetch={false} href="/sell/manage" className={linkClass}>Return to first page</Link>}
      </div>
    );
  }
  const { profile, shops, nextCursor } = overview;
  return (
    <div className="space-y-6">
      <p className="max-w-3xl text-sm leading-relaxed">Review your seller identity and the shops you currently have permission to view. This workspace is read-only; changes and shop activation are not available here yet.</p>
      <section aria-labelledby="seller-identity" className={panel}>
        <h2 id="seller-identity" className="text-xl font-semibold">Seller identity</h2>
        {profile ? (
          <dl className="grid gap-2 sm:grid-cols-[auto_1fr]">
            <dt>Display name</dt><dd className="break-words font-medium">{profile.displayName}</dd>
            <dt>Profile status</dt><dd>{statusLabels[profile.status]}</dd>
            <dt>Last updated</dt><dd><Updated value={profile.updatedAt} /></dd>
          </dl>
        ) : <p>No seller profile is linked to your account. A shop-specific staff grant does not provide ownership of a seller profile.</p>}
        <Link prefetch={false} href="/sell/application" className={linkClass}>View your application</Link>
      </section>
      <section id="managed-shops" aria-labelledby="managed-shops-heading" className="space-y-4">
        <div>
          <h2 id="managed-shops-heading" className="text-2xl font-semibold">Your accessible shops</h2>
          <p className="mt-1 text-sm">Only shops covered by your current permissions are displayed.</p>
        </div>
        {shops.length === 0 ? <div className={panel}>
          <p>{nextCursor ? "No accessible shops were found on this page. More granted shop records can be checked."
            : hasCursor ? "No additional accessible shops were found."
            : "No accessible shops were found for this account."}</p>
        </div> : <ul className="grid gap-4 md:grid-cols-2" aria-label="Accessible shops">
          {shops.map(shop => <li key={shop.shopId} className={panel}>
            <h3 className="break-words text-lg font-semibold">{shop.name}</h3>
            <dl className="space-y-2 text-sm">
              <div><dt className="font-medium">Shop status</dt><dd>{statusLabels[shop.status]}</dd></div>
              <div><dt className="font-medium">Last updated</dt><dd><Updated value={shop.updatedAt} /></dd></div>
            </dl>
            <p className="whitespace-pre-wrap break-words text-sm">{shop.description || "No description provided."}</p>
          </li>)}
        </ul>}
        {(hasCursor || nextCursor) && <nav aria-label="Shop pages" className="flex flex-wrap gap-3">
          {hasCursor && <Link prefetch={false} href="/sell/manage#managed-shops" className={linkClass}>First page</Link>}
          {nextCursor && <Link prefetch={false} href={"/sell/manage?after=" + encodeURIComponent(nextCursor) + "#managed-shops"} className={linkClass}>Next page</Link>}
        </nav>}
      </section>
      {(profile || shops.length > 0) && <section aria-labelledby="seller-operations" className={panel}>
        <h2 id="seller-operations" className="text-xl font-semibold">Commerce operations</h2>
        <p className="text-sm">Operational information is not yet available in this workspace. No sales, stock or payment amounts are estimated.</p>
        <dl className="grid gap-3 sm:grid-cols-2">
          {["Listings and moderation", "Inventory", "Orders and returns", "Finance and payouts"].map(label => (
            <div key={label} className="rounded-md border border-[var(--line)] p-3">
              <dt className="font-medium">{label}</dt><dd className="text-sm">Not available yet</dd>
            </div>
          ))}
        </dl>
      </section>}
    </div>
  );
}
