import { Suspense } from "react";
import type { Metadata } from "next";
import { SellerManagementView } from "@/components/seller/seller-management-view";
import { readSellerManagementOverview } from "@/lib/server/services/seller-shop-management";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Seller management",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function Workspace({ searchParams }: Props) {
  const { after } = await searchParams;
  const overview = await readSellerManagementOverview({ after });
  return <SellerManagementView overview={overview} hasCursor={after !== undefined} />;
}

export default function SellerManagementPage(props: Props) {
  return (
    <main className="container mx-auto max-w-5xl space-y-6 px-4 py-10 text-[var(--ink)]">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--green)]">Seller workspace</p>
        <h1 className="font-serif text-4xl">Seller management</h1>
      </header>
      <Suspense fallback={<p role="status">Loading your seller workspace…</p>}>
        <Workspace {...props} />
      </Suspense>
    </main>
  );
}
