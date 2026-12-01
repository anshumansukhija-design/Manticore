import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentPlatformAccount } from "@/lib/server/auth/current-account";

export const metadata: Metadata = {
  title: "Admin Control Center",
  description: "Protected Manticore platform administration.",
};

const plannedModules = [
  {
    title: "Catalogue and taxonomy",
    description: "Categories, product moderation, listing eligibility and catalogue quality.",
  },
  {
    title: "Orders and fulfilment",
    description: "Order oversight, shipment exceptions, returns and customer support queues.",
  },
  {
    title: "Finance and reconciliation",
    description: "Commissions, immutable ledger views, payment reconciliation and payout controls.",
  },
  {
    title: "Promotions and advertising",
    description: "Promotion governance, sponsored placements, budgets and campaign reporting.",
  },
  {
    title: "Search and AI",
    description: "Search quality, synonyms, grounded AI intent parsing and usage controls.",
  },
  {
    title: "Integrations and markets",
    description: "Provider connections, market readiness, localization and operational health.",
  },
  {
    title: "Trust, safety and audit",
    description: "Reports, disputes, restricted goods, audit evidence and access reviews.",
  },
];

export default async function AdminPage() {
  const account = await getCurrentPlatformAccount("admin");
  if (!account) {
    redirect("/api/auth/signin?callbackUrl=%2Fadmin");
  }

  return (
    <main className="container mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="mb-10 flex flex-wrap items-start justify-between gap-6 border-b border-[var(--line)] pb-8">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--green)]">
            Manticore platform
          </p>
          <h1 className="font-serif text-4xl tracking-tight text-[var(--ink)] sm:text-5xl">
            Admin Control Center
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            A protected workspace for marketplace operations, governance and platform health.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-md border border-[var(--line)] bg-white px-4 text-sm font-medium text-[var(--green)] transition hover:border-[var(--green)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)]"
        >
          Back to marketplace
        </Link>
      </div>

      <section
        aria-labelledby="admin-access-title"
        className="mb-10 rounded-xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-6"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Access verified
        </p>
        <h2 id="admin-access-title" className="mt-2 text-lg font-semibold text-[var(--ink)]">
          Platform administrator
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Signed in as {account.email}. Access is checked against your active account and persisted platform grant.
        </p>
        <Link
          href="/admin/settings/authentication"
          className="mt-4 inline-flex min-h-10 items-center rounded-md border border-[var(--line)] px-4 text-sm font-semibold text-[var(--green)] transition hover:border-[var(--green)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)]"
        >
          Manage authentication methods
        </Link>
        <Link
          href="/admin/seller-applications"
          className="ml-0 mt-4 inline-flex min-h-11 items-center rounded-md border border-[var(--line)] px-4 text-sm font-semibold text-[var(--green)] focus-visible:outline-2 focus-visible:outline-offset-2 sm:ml-3"
        >
          View seller applications
        </Link>
      </section>

      <section aria-labelledby="admin-modules-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="admin-modules-title" className="text-xl font-semibold text-[var(--ink)]">
              Operations workspace
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              These areas are planned; their operational tools are not enabled yet.
            </p>
          </div>
          <span className="rounded-full bg-[var(--sage)] px-3 py-1.5 text-xs font-semibold text-[var(--green)]">
            Foundation stage
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {plannedModules.map((module) => (
            <article
              key={module.title}
              className="rounded-xl border border-[var(--line)] bg-white p-5"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="font-semibold text-[var(--ink)]">{module.title}</h3>
                <span className="shrink-0 rounded-full border border-[var(--line)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                  Planned
                </span>
              </div>
              <p className="text-sm leading-6 text-[var(--muted)]">{module.description}</p>
            </article>
          ))}
        </div>
      </section>

      <p className="mt-10 rounded-lg border border-dashed border-[var(--line)] bg-white/60 p-4 text-sm leading-6 text-[var(--muted)]">
        Administrative tools are added after their
        server-side permissions, audit requirements and acceptance tests are implemented.
      </p>
    </main>
  );
}
