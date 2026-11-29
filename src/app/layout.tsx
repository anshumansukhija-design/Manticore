import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { demoCategories } from "@/lib/sample-products";
import { getCategoryPageData } from "@/lib/server/services/category-page-data";

export const metadata: Metadata = {
  title: {
    default: "Manticore — One Marketplace. Endless Possibilities.",
    template: "%s | Manticore",
  },
  description: "Discover products and independent shops in one marketplace.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categoryPageData = await getCategoryPageData();
  const categoryProductTypes = demoCategories.map((category) => ({ categorySlug: category.slug, items: category.items }));

  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <SiteHeader categoryTree={categoryPageData.tree} categorySource={categoryPageData.source} categoryProductTypes={categoryProductTypes} />
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
