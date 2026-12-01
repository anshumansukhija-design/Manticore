import { Suspense } from "react";
import type { Metadata } from "next";
import { SellerApplicationsView } from "@/components/admin/seller-applications-view";
import { listAdminSellerApplications, readAdminSellerApplication } from "@/lib/server/services/seller-application-service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Seller applications | Admin",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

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
  const result = application === undefined ? await listAdminSellerApplications(queueInput) : null;
  const detail = application === undefined ? null : await readAdminSellerApplication(application);

  return <SellerApplicationsView status={status} search={search} result={result} detail={detail} />;
}

export default function SellerApplicationsPage(props: Parameters<typeof SellerApplicationsContent>[0]) {
  return (
    <Suspense fallback={<main className="container mx-auto max-w-5xl px-4 py-10"><p role="status">Loading seller applications…</p></main>}>
      <SellerApplicationsContent {...props} />
    </Suspense>
  );
}
