import "server-only";

import { z } from "zod";
import {
  demoShops,
  getDemoShopCategoryFocus,
  publishedDemoListings,
  type DemoListing,
  type DemoShop,
} from "@/lib/sample-products";

const shopSlugSchema = z.string().regex(/^test-shop-\\d{2}$/, "Invalid demo shop slug");

export type DemoShopProfile = {
  shop: DemoShop;
  listings: DemoListing[];
  categoryFocus: string[];
  brands: string[];
  isSynthetic: true;
};

export interface ShopProfileService {
  getPublicProfile(slug: string): DemoShopProfile | null;
}

/** Mock storefront profile backed only by deterministic synthetic fixtures. */
export const mockShopProfileService: ShopProfileService = {
  getPublicProfile(rawSlug) {
    const parsedSlug = shopSlugSchema.safeParse(rawSlug);
    if (!parsedSlug.success) return null;

    const shop = demoShops.find((candidate) => candidate.slug === parsedSlug.data);
    if (!shop) return null;

    const listings = publishedDemoListings.filter((listing) => listing.shopSlug === shop.slug);
    const brands = Array.from(new Set(listings.map((listing) => listing.brand))).sort();

    return {
      shop,
      listings,
      categoryFocus: getDemoShopCategoryFocus(shop.slug),
      brands,
      isSynthetic: true,
    };
  },
};

export const shopProfileService: ShopProfileService = mockShopProfileService;
