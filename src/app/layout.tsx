import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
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
  const categoryData = await getCategoryPageData();
  const categoryRoots = categoryData.tree.map(({ name, slug }) => ({ name, slug }));

  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <SiteHeader categoryRoots={categoryRoots} />
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
