import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { listAdminSellerApplications, readAdminSellerApplication } from "@/lib/server/services/seller-application-service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Seller applications | Admin",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const statusLabels = {
  submitted: "Submitted",
  underReview: "Under review",
  needsInformation: "Needs information",
  rejected: "Rejected",
  approved: "Approved",
  withdrawn: "Withdrawn",
};

const button = "inline-flex min-h-11 items-center rounded-md border border-[var(--line)] bg-white px-4 font-semibold text-[var(--green)] focus-visible:outline-2 focus-visible:outline-offset-2";
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

function Timestamp({ value }: { value: string }) {
  return <time dateTime={value}>{dateFormat.format(new Date(value))} UTC</time>;
}

function ErrorNotice({ code }: { code: string }) {
  const messages: Record<string, string> = {
    unauthenticated: "Sign in with a platform administrator account to view seller applications.",
    forbidden: "Your account lacks an active platform administrator grant.",
    invalid: "The application link or queue filters are invalid.",
    not_found: "This submitted application is unavailable.",
    unavailable: "Seller applications could not be loaded. Try again.",
  };
  return (
    <div role="alert" className="rounded-md border border-[var(--line)] bg-white p-4">
      <p>{messages[code] ?? messages.unavailable}</p>
      {code === "unauthenticated" && (
        <Link className={button + " mt-3"} href="/api/auth/signin?callbackUrl=%2Fadmin%2Fseller-applications">Sign in</Link>
      )}
      {(code === "invalid" || code === "not_found" || code === "unavailable") && (
        <Link className={button + " mt-3"} href="/admin/seller-applications">Open application queue</Link>
      )}
    </div>
  );
}

async function SellerApplicationsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { status, search, page, application } = await searchParams;
  const queueInput = {
    status: status === "" ? undefined : status,
    search: typeof search === "string" && search.trim() === "" ? undefined : search,
    page: typeof page === "string" && /^[1-9]\d?$|^100$/.test(page) ? Number(page) : page,
  };
  const queueHref = (pageNumber: number, applicationId?: string) => {
    const params = new URLSearchParams();
    if (typeof status === "string" && status) params.set("status", status);
    if (typeof search === "string" && search.trim()) params.set("search", search.trim());
    if (pageNumber > 1) params.set("page", String(pageNumber));
    if (applicationId) params.set("application", applicationId);
    return `/admin/seller-applications?${params}#${applicationId ? "application-detail" : "application-results"}`;
  };
  const result = application === undefined ? await listAdminSellerApplications(queueInput) : null;
  const detail = application === undefined ? null : await readAdminSellerApplication(application);

  return (
    <main className="container mx-auto max-w-5xl space-y-6 px-4 py-10 text-[var(--ink)]">
      <Link className="underline" href="/admin">Admin Control Center</Link>
      <h1 className="font-serif text-4xl">Seller applications</h1>
      {detail && (
        <section id="application-detail" aria-labelledby="detail-title" tabIndex={-1} className="space-y-4">
          <Link className={button} href={queueHref(typeof queueInput.page === "number" ? queueInput.page : 1)}>Back to application queue</Link>
          <h2 id="detail-title" className="text-xl font-semibold">Application details</h2>
          {detail.ok ? (
            <div className="space-y-5 rounded-md border border-[var(--line)] bg-white p-5">
              <h3 className="break-words text-lg font-semibold">{detail.application.businessName}</h3>
              <dl className="grid gap-2 sm:grid-cols-[auto_1fr]">
                <dt>Status</dt><dd>{statusLabels[detail.application.status]}</dd>
                <dt>Version</dt><dd>{detail.application.applicationVersion}</dd>
                <dt>Seller type</dt><dd className="capitalize">{detail.application.sellerType}</dd>
                <dt>Last submitted</dt><dd><Timestamp value={detail.application.submittedAt} /></dd>
                <dt>Last updated</dt><dd><Timestamp value={detail.application.updatedAt} /></dd>
              </dl>
              <h3 className="font-semibold">Prior submitted versions</h3>
              {detail.priorVersions.length === 0 ? <p>No prior submitted versions.</p> : (
                <ul className="list-inside list-disc space-y-2">
                  {detail.priorVersions.map(version => (
                    <li key={version.applicationId}>
                      <Link className="underline" href={queueHref(typeof queueInput.page === "number" ? queueInput.page : 1, version.applicationId)}>
                        Version {version.applicationVersion}
                      </Link>
                      {" · "}{statusLabels[version.status]}{" · "}<Timestamp value={version.submittedAt} />
                    </li>
                  ))}
                </ul>
              )}
              {detail.hasMoreHistory && <p>Showing the 20 most recent prior versions.</p>}
            </div>
          ) : <ErrorNotice code={detail.code} />}
        </section>
      )}
      {result && !result.ok && result.code !== "invalid" && <ErrorNotice code={result.code} />}
      {result && (result.ok || result.code === "invalid") && (
        <>
          <form action="/admin/seller-applications#application-results" className="flex flex-wrap items-end gap-4">
            <label className="grid w-full gap-1 sm:w-auto">
              Business name or application ID
              <input className="min-h-11 rounded-md border border-[var(--line)] bg-white px-3" name="search" type="search" minLength={2} maxLength={64} defaultValue={typeof search === "string" ? search.slice(0, 64) : ""} />
            </label>
            <label className="grid gap-1">
              Status
              <select className="min-h-11 rounded-md border border-[var(--line)] bg-white px-3" name="status" defaultValue={typeof status === "string" ? status : ""}>
                <option value="">All submitted statuses</option>
                {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <button className={button} type="submit">Filter applications</button>
          </form>
          <section id="application-results" aria-labelledby="results-title" tabIndex={-1} className="space-y-4">
            <h2 id="results-title" className="text-xl font-semibold">Application queue</h2>
            {!result.ok ? <ErrorNotice code={result.code} /> : (
              <>
                {result.applications.length === 0 ? <p>No applications match these filters.</p> : (
                  <ul className="divide-y divide-[var(--line)] rounded-md border border-[var(--line)] bg-white">
                    {result.applications.map(row => (
                      <li key={row.applicationId} className="grid gap-2 p-4 sm:grid-cols-[minmax(0,1fr)_10rem_16rem]">
                        <Link className="min-h-11 break-words font-semibold underline" href={queueHref(result.page, row.applicationId)}>{row.businessName}</Link>
                        <span>{statusLabels[row.status]}</span>
                        <Timestamp value={row.submittedAt} />
                      </li>
                    ))}
                  </ul>
                )}
                <nav aria-label="Application pages" className="flex flex-wrap items-center gap-3">
                  {result.page > 1 && <Link className={button} href={queueHref(result.page - 1)}>Previous</Link>}
                  <span>Page {result.page}</span>
                  {result.hasNext && <Link className={button} href={queueHref(result.page + 1)}>Next</Link>}
                </nav>
              </>
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default function SellerApplicationsPage(props: Parameters<typeof SellerApplicationsContent>[0]) {
  return (
    <Suspense fallback={<main className="container mx-auto max-w-5xl px-4 py-10"><p role="status">Loading seller applications…</p></main>}>
      <SellerApplicationsContent {...props} />
    </Suspense>
  );
}
