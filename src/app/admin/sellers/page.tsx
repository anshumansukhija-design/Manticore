import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SellerApprovalReadinessPanel } from "@/components/seller-approval-readiness-panel";
import { SellerTestAgreementManagement, SellerTestAgreementPanel } from "@/components/seller-test-agreement-panel";
import { SellerTestVerificationPanel } from "@/components/seller-test-verification-panel";
import { SellerReviewForm } from "@/components/admin/seller-review-form";
import { isSellerApplicationTestEnabled } from "@/lib/server/auth/seller-application-test-gate";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sellers & Verification", robots: { index: false, follow: false }, referrer: "no-referrer" };
const statusLabels = {
  draft: "Draft", submitted: "Submitted", underReview: "Under review", needsInformation: "Needs information",
  approved: "Approved", rejected: "Rejected", withdrawn: "Withdrawn",
};
type Query = Promise<Record<string, string | string[] | undefined>>;
const back = "/admin/sellers";
function errorMessage(code: string) {
  if (code === "forbidden" || code === "unauthenticated") return "An active platform administrator account is required.";
  if (code === "invalid") return "The application link or queue filters are invalid.";
  if (code === "not_found") return "This application is unavailable.";
  return "Seller applications could not be loaded.";
}
function Time({ value }: { value: string }) {
  return <time dateTime={value}>{value.slice(0, 10)} {value.slice(11, 16)} UTC</time>;
}
async function loadWorkspace({ searchParams }: { searchParams: Query }) {
  if (!isSellerApplicationTestEnabled(process.env)) return <p role="status">Seller review is available only in explicitly enabled isolated development test mode.</p>;
  const { env } = await import("@/lib/server/env");
  if (env.MONGODB_URI !== process.env.MONGODB_URI) return <p role="alert">The isolated test database is unavailable.</p>;
  const { application, status, before, agreementType, agreementBefore } = await searchParams;
  const service = await import("@/lib/server/services/seller-application-service");
  if (application !== undefined) {
    const detail = await service.readSellerApplicationForAdmin({ applicationId: application });
    if (!detail.ok) return <p role="alert">{errorMessage(detail.code)} <Link href={back} className="underline">Open queue</Link></p>;
    const row = detail.application;
    const { readSellerApprovalWorkspace } = await import("@/lib/server/services/seller-approval-readiness");
    const current = await readSellerApprovalWorkspace(row.applicationId, "admin");
    const workspace = current?.readiness.updatedAt === row.updatedAt ? current : null;
    return <section className="space-y-4 rounded-xl border border-neutral-300 p-5">
      <Link href={back} className="underline">Back to application queue</Link>
      <h2 className="break-words text-xl font-semibold">{row.businessName}</h2>
      <dl className="grid gap-2 sm:grid-cols-[auto_1fr]">
        <dt>Status</dt><dd role="status">{statusLabels[row.status]}</dd>
        <dt>Seller type</dt><dd className="capitalize">{row.sellerType}</dd>
        <dt>Version</dt><dd>{row.applicationVersion}</dd>
        {row.submittedAt && <><dt>Submitted</dt><dd><Time value={row.submittedAt} /></dd></>}
        <dt>Last updated</dt><dd><Time value={row.updatedAt} /></dd>
      </dl>
      <SellerApprovalReadinessPanel readiness={workspace?.readiness ?? null} administrator />
      {workspace?.verification
        ? <SellerTestVerificationPanel view={workspace.verification} />
        : <p role="status">Test verification is unavailable.</p>}
      <SellerTestAgreementPanel applicationId={row.applicationId} status={workspace?.agreement ?? null} />
      <SellerReviewForm key={row.updatedAt} id={row.applicationId} updatedAt={row.updatedAt} status={row.status} />
    </section>;
  }
  const queue = await service.listSellerApplicationsForAdmin({ status: status === "" ? undefined : status, before, limit: 20 });
  if (!queue.ok) return <p role="alert">{errorMessage(queue.code)} <Link href={back} className="underline">Reset queue</Link></p>;
  const validType = agreementType === "business" || agreementType === "individual";
  const parsedBefore = typeof agreementBefore === "string" && /^[1-9][0-9]{0,15}$/.test(agreementBefore)
    ? Number(agreementBefore) : undefined;
  const validCursor = agreementBefore === undefined || Number.isSafeInteger(parsedBefore);
  const management = validType && validCursor ? await loadAgreementManagement(agreementType, parsedBefore) : null;
  const next = new URLSearchParams();
  if (typeof status === "string" && status) next.set("status", status);
  if (queue.nextCursor) next.set("before", queue.nextCursor);
  return <section className="space-y-4">
    <nav aria-label="Synthetic agreement management" className="flex flex-wrap gap-4">
      <a href={`${back}?agreementType=business`} className="underline">Business test agreements</a>
      <a href={`${back}?agreementType=individual`} className="underline">Individual test agreements</a>
    </nav>
    {management && <SellerTestAgreementManagement view={management} firstPage={parsedBefore === undefined} />}
    {agreementType !== undefined && !management && <p role="status">Test agreement history is unavailable.</p>}
    <form action={back} className="flex flex-wrap items-end gap-3">
      <label className="grid gap-1">Application status
        <select name="status" defaultValue={typeof status === "string" ? status : ""} className="rounded border border-neutral-400 p-2">
          <option value="">Submitted and under review</option>
          {Object.entries(statusLabels).filter(([key]) => key !== "draft").map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <button type="submit" className="rounded bg-[#315b45] px-4 py-2 font-semibold text-white">Filter applications</button>
    </form>
    {queue.applications.length ? <ul className="divide-y rounded-xl border border-neutral-300">
      {queue.applications.map(row => <li key={row.applicationId} className="grid gap-2 p-4 sm:grid-cols-[minmax(0,1fr)_10rem_12rem]">
        <a className="break-words font-semibold underline" href={`${back}?application=${row.applicationId}`}>{row.businessName}</a>
        <span>{statusLabels[row.status]}</span>
        {row.submittedAt && <Time value={row.submittedAt} />}
      </li>)}
    </ul> : <p>No applications match this filter.</p>}
    <nav aria-label="Application pages" className="flex flex-wrap gap-5">
      {before && <Link href={typeof status === "string" && status ? `${back}?status=${encodeURIComponent(status)}` : back} className="underline">First page</Link>}
      {queue.nextCursor && <Link href={`${back}?${next}`} className="underline">Next page</Link>}
    </nav>
  </section>;
}
async function Workspace(props: { searchParams: Query }) {
  try {
    return await loadWorkspace(props);
  } catch {
    return <p role="alert">Seller applications could not be loaded.</p>;
  }
}
export default function SellersPage({ searchParams }: { searchParams: Query }) {
  return <main className="container mx-auto max-w-5xl space-y-6 px-4 pt-10 pb-28">
    <Link href="/admin" className="underline">Admin Control Center</Link>
    <h1 className="text-4xl font-semibold">Sellers &amp; Verification</h1>
    <Suspense fallback={<p role="status">Loading seller applications…</p>}><Workspace searchParams={searchParams} /></Suspense>
  </main>;
}


async function loadAgreementManagement(sellerType: "business" | "individual", beforeVersion?: number) {
  const { readTestAgreementManagement } = await import("@/lib/server/services/seller-test-agreement-workspace");
  return readTestAgreementManagement(sellerType, undefined, beforeVersion);
}
