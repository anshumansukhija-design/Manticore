import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";
import { connectToDatabase } from "../db";
import { Brand } from "../models/brand";
import { Category } from "../models/category";
import { CategoryAttributeSet } from "../models/category-attributes";
import { Listing, Product, ProductVariant } from "../models/catalogue";
import { SellerProfile, Shop } from "../models/seller-shop";
import {
  getPublicListingById,
  getPublicBrandBySlug,
  getPublicShopBySlug,
  listPublicShops,
  getPublicOffersByProductSlug,
  listPublicListings,
  listPublicBrandOptions,
  listPublicBrands,
  listPublicShopOptions,
} from "./public-catalogue";

function assertSafeTestDatabase(uri: string): void {
  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("Integration test requires a valid MongoDB URI");
  }

  const loopbackHosts = ["localhost", "127.0.0.1", "[::1]"];
  if (
    parsed.protocol !== "mongodb:" ||
    !loopbackHosts.includes(parsed.hostname) ||
    parsed.pathname !== "/manticore_test"
  ) {
    throw new Error(
      "Integration test is restricted to a loopback MongoDB host and the manticore_test database",
    );
  }
}

test("returns only eligible public listing details and fails closed for invalid graphs", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "MONGODB_URI must be set for the integration test");
  assertSafeTestDatabase(uri);
  await connectToDatabase();

  const suffix = new Types.ObjectId().toHexString();
  const testSlug = (base: string) => base + "-" + suffix;

  const ids = {
    categories: [] as Types.ObjectId[],
    sellers: [] as Types.ObjectId[],
    shops: [] as Types.ObjectId[],
    brands: [] as Types.ObjectId[],
    attributeSets: [] as Types.ObjectId[],
    products: [] as Types.ObjectId[],
    variants: [] as Types.ObjectId[],
    listings: [] as Types.ObjectId[],
  };

  try {
    await Promise.all([
      Category.init(),
      SellerProfile.init(),
      Shop.init(),
      Brand.init(),
      CategoryAttributeSet.init(),
      Product.init(),
      ProductVariant.init(),
      Listing.init(),
    ]);

    const category = await Category.create({
      name: "Public detail test category",
      slug: testSlug("public-detail-test-category"),
      isActive: true,
    });
    ids.categories.push(category._id);
    const otherCategory = await Category.create({
      name: "Other public category",
      slug: testSlug("public-detail-other-category"),
      isActive: true,
    });
    ids.categories.push(otherCategory._id);

    const seller = await SellerProfile.create({
      displayName: "Public detail test seller",
      slug: testSlug("public-detail-test-seller"),
      status: "approved",
    });
    ids.sellers.push(seller._id);

    const shop = await Shop.create({
      sellerId: seller._id,
      name: "Public detail test shop",
      slug: testSlug("public-detail-test-shop"),
      description: "Public shop description",
      status: "active",
    });
    ids.shops.push(shop._id);

    const searchFixtureShops = await Shop.insertMany(
      Array.from({ length: 3 }, (_, index) => ({
        sellerId: seller._id,
        name: "Search Fixture Shop " + String(index + 1).padStart(2, "0"),
        slug: testSlug("search-fixture-shop-" + (index + 1)),
        description: "Search fixture description",
        status: "active" as const,
      })),
    );
    ids.shops.push(...searchFixtureShops.map((searchShop) => searchShop._id));

    const brand = await Brand.create({
      name: "Public detail test brand",
      slug: testSlug("public-detail-test-brand"),
      categoryIds: [category._id],
      status: "approved",
    });
    ids.brands.push(brand._id);
    const suspendedBrand = await Brand.create({
      name: "Suspended public test brand",
      slug: testSlug("suspended-public-test-brand"),
      categoryIds: [category._id],
      status: "suspended",
    });
    ids.brands.push(suspendedBrand._id);
    const draftBrand = await Brand.create({
      name: "Draft public test brand",
      slug: testSlug("draft-public-test-brand"),
      categoryIds: [category._id],
      status: "draft",
    });
    ids.brands.push(draftBrand._id);

    const directoryBrands = await Brand.insertMany(
      Array.from({ length: 25 }, (_, index) => ({
        name: "Public directory brand " + String(index + 1).padStart(2, "0"),
        slug: testSlug("public-directory-brand-" + (index + 1)),
        description: "Public directory description " + (index + 1),
        categoryIds: [category._id],
        status: "approved" as const,
      })),
    );
    ids.brands.push(...directoryBrands.map((directoryBrand) => directoryBrand._id));

    const attributeSet = await CategoryAttributeSet.create({
      categoryId: category._id,
      version: 1,
      attributes: [
        {
          key: "color",
          label: "Color",
          type: "enum",
          allowedValues: ["Blue"],
        },
      ],
      status: "approved",
    });
    ids.attributeSets.push(attributeSet._id);

    const product = await Product.create({
      name: "Public detail test product",
      slug: testSlug("public-detail-test-product"),
      description: "Public product description",
      categoryId: category._id,
      brandId: brand._id,
      attributeSetId: attributeSet._id,
      attributeSetVersion: 1,
      attributes: [{ key: "color", type: "enum", enumValue: "Blue" }],
      status: "approved",
    });
    ids.products.push(product._id);

    const variant = await ProductVariant.create({
      productId: product._id,
      label: "Blue",
      variantKey: "color-blue",
      attributes: [{ key: "color", value: "Blue" }],
      status: "approved",
    });
    ids.variants.push(variant._id);

    const listing = await Listing.create({
      productId: product._id,
      variantId: variant._id,
      sellerId: seller._id,
      shopId: shop._id,
      sellerSku: "PRIVATE-" + suffix.toUpperCase() + "-SKU-DO-NOT-RETURN",
      priceMinor: 49900,
      currency: "INR",
      status: "active",
    });
    ids.listings.push(listing._id);

    const offerSeller = await SellerProfile.create({
      displayName: "Second eligible offer seller",
      slug: testSlug("public-detail-offer-seller"),
      status: "approved",
    });
    ids.sellers.push(offerSeller._id);
    const offerShop = await Shop.create({
      sellerId: offerSeller._id,
      name: "Second eligible offer shop",
      slug: testSlug("public-detail-offer-shop"),
      status: "active",
    });
    ids.shops.push(offerShop._id);
    const secondOffer = await Listing.create({
      productId: product._id,
      sellerId: offerSeller._id,
      shopId: offerShop._id,
      sellerSku: "SECOND-OFFER-" + suffix.toUpperCase(),
      priceMinor: 39900,
      currency: "INR",
      status: "active",
    });
    ids.listings.push(secondOffer._id);
    const tieShop = await Shop.create({
      sellerId: offerSeller._id,
      name: "Same-price tie test shop",
      slug: testSlug("same-price-tie-test-shop"),
      status: "active",
    });
    ids.shops.push(tieShop._id);
    const samePriceOffer = await Listing.create({
      productId: product._id,
      sellerId: offerSeller._id,
      shopId: tieShop._id,
      sellerSku: "SAME-PRICE-" + suffix.toUpperCase(),
      priceMinor: 39900,
      currency: "INR",
      condition: "refurbished",
      status: "active",
    });
    ids.listings.push(samePriceOffer._id);
    const thirdOffer = await Listing.create({
      productId: product._id,
      sellerId: seller._id,
      shopId: shop._id,
      sellerSku: "THIRD-OFFER-" + suffix.toUpperCase(),
      priceMinor: 45900,
      currency: "INR",
      condition: "refurbished",
      status: "active",
    });
    ids.listings.push(thirdOffer._id);
    const otherCategoryProduct = await Product.create({
      name: "Distinctive taxonomy specimen",
      slug: testSlug("public-detail-other-category-product"),
      categoryId: otherCategory._id,
      status: "approved",
    });
    ids.products.push(otherCategoryProduct._id);
    const otherCategoryListing = await Listing.create({
      productId: otherCategoryProduct._id,
      sellerId: offerSeller._id,
      shopId: offerShop._id,
      sellerSku: "OTHER-CATEGORY-" + suffix.toUpperCase(),
      priceMinor: 25000,
      currency: "INR",
      status: "active",
    });
    ids.listings.push(otherCategoryListing._id);

    const childCategory = await Category.create({
      name: "Nested public child category",
      slug: testSlug("nested-public-child-category"),
      parentId: category._id,
      isActive: true,
    });
    ids.categories.push(childCategory._id);
    const childAssociatedBrand = await Brand.create({
      name: "Brand assigned to child category",
      slug: testSlug("brand-assigned-to-child-category"),
      categoryIds: [childCategory._id],
      status: "approved",
    });
    ids.brands.push(childAssociatedBrand._id);
    const childProduct = await Product.create({
      name: "Nested child category product",
      slug: testSlug("nested-child-category-product"),
      description: "Nested category-only product",
      categoryId: childCategory._id,
      status: "approved",
    });
    ids.products.push(childProduct._id);
    const childListing = await Listing.create({
      productId: childProduct._id,
      sellerId: offerSeller._id,
      shopId: tieShop._id,
      sellerSku: "CHILD-CATEGORY-" + suffix.toUpperCase(),
      priceMinor: 52000,
      currency: "INR",
      condition: "used",
      status: "active",
    });
    ids.listings.push(childListing._id);

    const inactiveChildCategory = await Category.create({
      name: "Inactive public child category",
      slug: testSlug("inactive-public-child-category"),
      parentId: category._id,
      isActive: false,
    });
    ids.categories.push(inactiveChildCategory._id);
    const childDirectoryBrand = await Brand.create({
      name: "Nested filter brand",
      slug: testSlug("nested-filter-brand"),
      description: "Brand linked to an active child category",
      categoryIds: [childCategory._id],
      status: "approved",
    });
    ids.brands.push(childDirectoryBrand._id);
    const inactiveCategoryBrand = await Brand.create({
      name: "Inactive category brand",
      slug: testSlug("inactive-category-brand"),
      categoryIds: [inactiveChildCategory._id],
      status: "approved",
    });
    ids.brands.push(inactiveCategoryBrand._id);
    const specialNameBrand = await Brand.create({
      name: "Literal + Brand [Special]",
      slug: testSlug("literal-special-brand"),
      categoryIds: [category._id],
      status: "approved",
    });
    ids.brands.push(specialNameBrand._id);

    const publicDetail = await getPublicListingById(listing._id.toString());
    assert.ok(publicDetail);
    assert.equal(publicDetail.listing.priceMinor, 49900);
    assert.equal(publicDetail.product.slug, testSlug("public-detail-test-product"));
    assert.equal(publicDetail.brand?.slug, testSlug("public-detail-test-brand"));
    assert.equal(publicDetail.variant?.variantKey, "color-blue");
    assert.equal(publicDetail.product.attributes[0]?.enumValue, "Blue");
    assert.equal("sellerSku" in publicDetail.listing, false);
    assert.equal("sellerId" in publicDetail.listing, false);
    assert.equal(await getPublicListingById("not-an-object-id"), null);

    const draftProduct = await Product.create({
      name: "Hidden product",
      slug: testSlug("public-detail-hidden-product"),
      categoryId: category._id,
      status: "draft",
    });
    ids.products.push(draftProduct._id);
    const hiddenListing = await Listing.create({
      productId: draftProduct._id,
      sellerId: seller._id,
      shopId: shop._id,
      sellerSku: "HIDDEN-" + suffix.toUpperCase() + "-SKU",
      priceMinor: 1000,
      currency: "INR",
      status: "active",
    });
    ids.listings.push(hiddenListing._id);
    assert.equal(await getPublicListingById(hiddenListing._id.toString()), null);

    const otherSeller = await SellerProfile.create({
      displayName: "Other seller",
      slug: testSlug("public-detail-other-seller"),
      status: "approved",
    });
    ids.sellers.push(otherSeller._id);
    const mismatchedShop = await Shop.create({
      sellerId: otherSeller._id,
      name: "Other seller shop",
      slug: testSlug("public-detail-other-shop"),
      status: "active",
    });
    ids.shops.push(mismatchedShop._id);
    const mismatchedListing = await Listing.create({
      productId: product._id,
      sellerId: seller._id,
      shopId: mismatchedShop._id,
      sellerSku: "MISMATCH-" + suffix.toUpperCase() + "-SKU",
      priceMinor: 2000,
      currency: "INR",
      status: "active",
    });
    ids.listings.push(mismatchedListing._id);
    assert.equal(await getPublicListingById(mismatchedListing._id.toString()), null);

    const missingBrandProduct = await Product.create({
      name: "Missing brand product",
      slug: testSlug("public-detail-missing-brand"),
      categoryId: category._id,
      brandId: new Types.ObjectId(),
      status: "approved",
    });
    ids.products.push(missingBrandProduct._id);
    const missingBrandListing = await Listing.create({
      productId: missingBrandProduct._id,
      sellerId: seller._id,
      shopId: shop._id,
      sellerSku: "MISSING-BRAND-" + suffix.toUpperCase() + "-SKU",
      priceMinor: 3000,
      currency: "INR",
      status: "active",
    });
    ids.listings.push(missingBrandListing._id);
    assert.equal(await getPublicListingById(missingBrandListing._id.toString()), null);

    const otherProduct = await Product.create({
      name: "Variant mismatch product",
      slug: testSlug("public-detail-variant-mismatch"),
      categoryId: category._id,
      status: "approved",
    });
    ids.products.push(otherProduct._id);
    const wrongVariant = await ProductVariant.create({
      productId: otherProduct._id,
      label: "Wrong product variant",
      variantKey: "wrong-product",
      attributes: [{ key: "size", value: "large" }],
      status: "approved",
    });
    ids.variants.push(wrongVariant._id);
    const variantMismatchListing = await Listing.create({
      productId: product._id,
      variantId: wrongVariant._id,
      sellerId: seller._id,
      shopId: shop._id,
      sellerSku: "VARIANT-MISMATCH-" + suffix.toUpperCase() + "-SKU",
      priceMinor: 4000,
      currency: "INR",
      status: "active",
    });
    ids.listings.push(variantMismatchListing._id);
    assert.equal(await getPublicListingById(variantMismatchListing._id.toString()), null);

    const offers = await getPublicOffersByProductSlug(product.slug, { limit: 10 });
    assert.equal(offers.product?.slug, product.slug);
    assert.deepEqual(
      offers.offers.map((offer) => offer.listing.priceMinor),
      [39900, 39900, 45900, 49900],
    );
    assert.equal(offers.hasMoreCandidates, false);
    assert.deepEqual(
      (await getPublicOffersByProductSlug("invalid product slug")).offers,
      [],
    );
    assert.deepEqual(
      (await getPublicOffersByProductSlug(draftProduct.slug)).offers,
      [],
    );

    const firstPage = await listPublicListings({
      limit: 1,
      shopId: shop._id.toString(),
    });
    assert.equal(firstPage.items.length, 1);
    assert.ok(firstPage.nextCursor);
    assert.equal(firstPage.hasMoreCandidates, true);

    const secondPage = await listPublicListings({
      limit: 1,
      shopId: shop._id.toString(),
      after: firstPage.nextCursor,
    });
    assert.equal(secondPage.items.length, 1);
    assert.equal(secondPage.nextCursor, null);
    assert.equal(secondPage.hasMoreCandidates, false);
    assert.notEqual(firstPage.items[0]?.listing.id, secondPage.items[0]?.listing.id);
    assert.deepEqual(
      new Set([firstPage.items[0]?.listing.id, secondPage.items[0]?.listing.id]),
      new Set([listing._id.toString(), thirdOffer._id.toString()]),
    );

    const categoryPageOne = await listPublicListings({ limit: 1, categorySlug: category.slug });
    assert.equal(categoryPageOne.items.length, 1);
    assert.ok(categoryPageOne.nextCursor);
    assert.ok([product.slug, childProduct.slug].includes(categoryPageOne.items[0]?.product.slug ?? ""));
    const categoryPageTwo = await listPublicListings({
      limit: 1, categorySlug: category.slug, after: categoryPageOne.nextCursor,
    });
    assert.equal(categoryPageTwo.items.length, 1);
    assert.ok(categoryPageTwo.nextCursor);
    assert.ok([product.slug, childProduct.slug].includes(categoryPageTwo.items[0]?.product.slug ?? ""));
    assert.notEqual(categoryPageOne.items[0]?.listing.id, categoryPageTwo.items[0]?.listing.id);
    const categoryPageThree = await listPublicListings({
      limit: 1, categorySlug: category.slug, after: categoryPageTwo.nextCursor,
    });
    assert.equal(categoryPageThree.items.length, 1);
    assert.ok(categoryPageThree.nextCursor);
    assert.ok([product.slug, childProduct.slug].includes(categoryPageThree.items[0]?.product.slug ?? ""));
    const categoryPageFour = await listPublicListings({
      limit: 1, categorySlug: category.slug, after: categoryPageThree.nextCursor,
    });
    assert.equal(categoryPageFour.items.length, 1);
    assert.ok(categoryPageFour.nextCursor);
    const categoryPageFive = await listPublicListings({
      limit: 1, categorySlug: category.slug, after: categoryPageFour.nextCursor,
    });
    assert.equal(categoryPageFive.items.length, 1);
    assert.equal(categoryPageFive.nextCursor, null);
    const categoryPageIds = [
      categoryPageOne.items[0]?.listing.id,
      categoryPageTwo.items[0]?.listing.id,
      categoryPageThree.items[0]?.listing.id,
      categoryPageFour.items[0]?.listing.id,
      categoryPageFive.items[0]?.listing.id,
    ];
    assert.equal(new Set(categoryPageIds).size, 5);
    assert.deepEqual(new Set(categoryPageIds), new Set([
      listing._id.toString(), secondOffer._id.toString(), samePriceOffer._id.toString(),
      thirdOffer._id.toString(), childListing._id.toString(),
    ]));
    const childCategoryPage = await listPublicListings({ categorySlug: childCategory.slug });
    assert.deepEqual(
      childCategoryPage.items.map((item) => item.listing.id),
      [childListing._id.toString()],
    );
    await Category.updateOne({ _id: childCategory._id }, { $set: { isActive: false } });
    const parentWithoutInactiveChild = await listPublicListings({ categorySlug: category.slug });
    assert.ok(!parentWithoutInactiveChild.items.some((item) => item.listing.id === childListing._id.toString()));
    assert.deepEqual((await listPublicListings({ categorySlug: childCategory.slug })).items, []);
    const parentBrandsWithoutInactiveChild = await listPublicBrands({ categorySlug: category.slug, query: "Brand assigned to child category" });
    assert.ok(!parentBrandsWithoutInactiveChild.items.some((item) => item.slug === childAssociatedBrand.slug));
    assert.deepEqual((await listPublicBrands({ categorySlug: childCategory.slug })).items, []);
    await Category.updateOne({ _id: childCategory._id }, { $set: { isActive: true } });
    assert.ok(!categoryPageIds.includes(otherCategoryListing._id.toString()));
    const unknownCategoryPage = await listPublicListings({
      categorySlug: testSlug("missing-public-category"),
    });
    assert.deepEqual(unknownCategoryPage.items, []);
    const malformedCategoryPage = await listPublicListings({ categorySlug: "bad category slug" });
    assert.deepEqual(malformedCategoryPage.items, []);
    await Category.updateOne({ _id: category._id }, { $set: { isActive: false } });
    const inactiveCategoryPage = await listPublicListings({ categorySlug: category.slug });
    assert.deepEqual(inactiveCategoryPage.items, []);
    await Category.updateOne({ _id: category._id }, { $set: { isActive: true } });

    const textSearchPage = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      query: "PUBLIC DETAIL",
    });
    assert.equal(textSearchPage.items.length, 1);
    assert.equal(textSearchPage.items[0]?.product.slug, product.slug);
    assert.ok(textSearchPage.nextCursor);
    const textSearchNextPage = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      query: "public detail",
      after: textSearchPage.nextCursor,
    });
    assert.equal(textSearchNextPage.items.length, 1);
    assert.equal(textSearchNextPage.items[0]?.product.slug, product.slug);
    assert.notEqual(
      textSearchPage.items[0]?.listing.id,
      textSearchNextPage.items[0]?.listing.id,
    );

    const descriptionSearch = await listPublicListings({ query: "public description" });
    assert.ok(descriptionSearch.items.some((item) => item.product.slug === product.slug));
    const otherCategorySearch = await listPublicListings({ query: "DISTINCTIVE" });
    assert.deepEqual(
      otherCategorySearch.items.map((item) => item.listing.id),
      [otherCategoryListing._id.toString()],
    );
    const hiddenProductSearch = await listPublicListings({ query: "hidden" });
    assert.deepEqual(hiddenProductSearch.items, []);
    const noTokenSearch = await listPublicListings({ query: "!!!" });
    assert.deepEqual(noTokenSearch.items, []);
    const overlongSearch = await listPublicListings({ query: "x".repeat(101) });
    assert.deepEqual(overlongSearch.items, []);

    const { publicSearchSuggestionService } = await import("./public-search-suggestions");
    const publicSuggestions = await publicSearchSuggestionService.suggest("public detail");
    const publicProductSuggestions = publicSuggestions.filter((item) => item.type === "product");
    assert.equal(
      publicProductSuggestions.filter((item) => item.id === "product-" + product.slug).length,
      1,
    );
    assert.ok(publicSuggestions.some(
      (item) => item.type === "category" && item.href === "/products?category=" + encodeURIComponent(category.slug),
    ));
    assert.ok(publicSuggestions.some(
      (item) => item.type === "shop" && item.href === "/shops/" + encodeURIComponent(shop.slug),
    ));
    assert.ok(publicSuggestions.every((item) => item.isSynthetic === false));
    const hiddenSuggestions = await publicSearchSuggestionService.suggest("hidden");
    assert.ok(!hiddenSuggestions.some((item) => item.type === "product" && item.label === "Hidden product"));

    const exactPricePage = await listPublicListings({
      minPrice: "399.00",
      maxPrice: "399.00",
    });
    assert.deepEqual(
      new Set(exactPricePage.items.map((item) => item.listing.id)),
      new Set([secondOffer._id.toString(), samePriceOffer._id.toString()]),
    );
    const categoryPricePageOne = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      minPrice: "450.00",
      maxPrice: "499.00",
    });
    assert.equal(categoryPricePageOne.items.length, 1);
    assert.ok(categoryPricePageOne.nextCursor);
    assert.ok(categoryPricePageOne.items[0]!.listing.priceMinor >= 45000);
    assert.ok(categoryPricePageOne.items[0]!.listing.priceMinor <= 49900);
    const categoryPricePageTwo = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      minPrice: "450.00",
      maxPrice: "499.00",
      after: categoryPricePageOne.nextCursor,
    });
    assert.equal(categoryPricePageTwo.items.length, 1);
    assert.equal(categoryPricePageTwo.nextCursor, null);
    assert.notEqual(
      categoryPricePageOne.items[0]?.listing.id,
      categoryPricePageTwo.items[0]?.listing.id,
    );
    const categoryPriceIds = new Set([
      categoryPricePageOne.items[0]?.listing.id,
      categoryPricePageTwo.items[0]?.listing.id,
    ]);
    assert.deepEqual(categoryPriceIds, new Set([listing._id.toString(), thirdOffer._id.toString()]));
    const queryPricePage = await listPublicListings({
      query: "public detail",
      minPrice: "450",
      maxPrice: "499",
    });
    assert.deepEqual(
      new Set(queryPricePage.items.map((item) => item.listing.id)),
      new Set([listing._id.toString(), thirdOffer._id.toString()]),
    );
    const malformedPricePage = await listPublicListings({ minPrice: "₹500" });
    assert.deepEqual(malformedPricePage.items, []);
    const overlargePricePage = await listPublicListings({ maxPrice: "1000000000" });
    assert.deepEqual(overlargePricePage.items, []);
    const invertedPricePage = await listPublicListings({ minPrice: "600", maxPrice: "500" });
    assert.deepEqual(invertedPricePage.items, []);

    const lowPriceFirst = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      sort: "price-low",
    });
    assert.equal(lowPriceFirst.items[0]?.listing.priceMinor, 39900);
    assert.ok(lowPriceFirst.nextCursor);
    assert.notEqual(lowPriceFirst.nextCursor, lowPriceFirst.items[0]?.listing.id);
    const lowPriceSecond = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      sort: "price-low",
      after: lowPriceFirst.nextCursor,
    });
    assert.equal(lowPriceSecond.items[0]?.listing.priceMinor, 39900);
    assert.deepEqual(
      [lowPriceFirst.items[0]!.listing.id, lowPriceSecond.items[0]!.listing.id],
      [secondOffer._id.toString(), samePriceOffer._id.toString()].sort(),
    );
    assert.notEqual(lowPriceFirst.items[0]?.listing.id, lowPriceSecond.items[0]?.listing.id);

    const highPriceFirst = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      sort: "price-high",
    });
    assert.equal(highPriceFirst.items[0]?.listing.id, childListing._id.toString());
    assert.ok(highPriceFirst.nextCursor);
    const highPriceSecond = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      sort: "price-high",
      after: highPriceFirst.nextCursor,
    });
    assert.equal(highPriceSecond.items[0]?.listing.id, listing._id.toString());

    const newestFirst = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      sort: "newest",
    });
    assert.equal(newestFirst.items.length, 1);
    assert.ok(newestFirst.nextCursor);
    const newestSecond = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      sort: "newest",
      after: newestFirst.nextCursor,
    });
    assert.equal(newestSecond.items.length, 1);
    assert.notEqual(newestFirst.items[0]?.listing.id, newestSecond.items[0]?.listing.id);
    const newestA = newestFirst.items[0]!.listing;
    const newestB = newestSecond.items[0]!.listing;
    assert.ok(
      newestA.createdAt > newestB.createdAt ||
      (newestA.createdAt.getTime() === newestB.createdAt.getTime() && newestA.id > newestB.id),
    );

    const mismatchedSortCursor = await listPublicListings({
      limit: 1,
      categorySlug: category.slug,
      sort: "price-high",
      after: lowPriceFirst.nextCursor,
    });
    assert.deepEqual(mismatchedSortCursor.items, []);
    const malformedSortCursor = await listPublicListings({
      sort: "price-low",
      after: "not-a-valid-cursor",
    });
    assert.deepEqual(malformedSortCursor.items, []);

    const publicBrandProfile = await getPublicBrandBySlug(brand.slug.toUpperCase());
    assert.ok(publicBrandProfile);
    assert.equal(publicBrandProfile.name, brand.name);
    assert.equal(publicBrandProfile.slug, brand.slug);
    assert.equal(publicBrandProfile.description, brand.description ?? "");
    assert.equal("id" in publicBrandProfile, false);
    assert.equal("status" in publicBrandProfile, false);
    assert.equal("categoryIds" in publicBrandProfile, false);
    assert.equal(await getPublicBrandBySlug(suspendedBrand.slug), null);
    assert.equal(await getPublicBrandBySlug(draftBrand.slug), null);
    assert.equal(await getPublicBrandBySlug(testSlug("missing-public-brand")), null);
    assert.equal(await getPublicBrandBySlug("bad brand slug"), null);

    const brandSuggestions = await publicSearchSuggestionService.suggest("test brand");
    const approvedBrandSuggestion = brandSuggestions.find((suggestion) => suggestion.href === "/products?brand=" + brand.slug);
    assert.ok(approvedBrandSuggestion);
    assert.equal(approvedBrandSuggestion.type, "brand");
    assert.equal(approvedBrandSuggestion.label, brand.name);
    assert.equal(approvedBrandSuggestion.isSynthetic, false);
    assert.equal(approvedBrandSuggestion.detail, "Public brand");
    assert.ok(!brandSuggestions.some((suggestion) => suggestion.href.includes(suspendedBrand.slug)));
    assert.ok(!brandSuggestions.some((suggestion) => suggestion.href.includes(draftBrand.slug)));

    const publicBrandOptions = await listPublicBrandOptions({ limit: 100 });
    assert.ok(publicBrandOptions.some((option) => option.slug === brand.slug && option.name === brand.name));
    assert.ok(!publicBrandOptions.some((option) => option.slug === suspendedBrand.slug));

    const directoryBrandSlugs = new Set(directoryBrands.map((directoryBrand) => directoryBrand.slug));
    const brandDirectoryFirst = await listPublicBrands({
      limit: 24,
      after: brand._id.toString(),
    });
    assert.equal(brandDirectoryFirst.items.length, 24);
    assert.ok(brandDirectoryFirst.nextCursor);
    assert.equal(brandDirectoryFirst.hasMoreCandidates, true);
    assert.ok(brandDirectoryFirst.items.every((item) => directoryBrandSlugs.has(item.slug)));
    assert.ok(brandDirectoryFirst.items.every((item) => !("id" in item) && !("status" in item)));
    assert.ok(!brandDirectoryFirst.items.some((item) => item.slug === suspendedBrand.slug));
    assert.ok(!brandDirectoryFirst.items.some((item) => item.slug === draftBrand.slug));

    const brandDirectorySecond = await listPublicBrands({
      limit: 24,
      after: brandDirectoryFirst.nextCursor,
    });
    assert.ok(brandDirectorySecond.items.length > 0);
    const firstPageSlugs = new Set(brandDirectoryFirst.items.map((item) => item.slug));
    assert.ok(brandDirectorySecond.items.every((item) => !firstPageSlugs.has(item.slug)));
    assert.ok(!brandDirectorySecond.items.some((item) => item.slug === suspendedBrand.slug));
    assert.ok(!brandDirectorySecond.items.some((item) => item.slug === draftBrand.slug));

    const invalidBrandDirectory = await listPublicBrands({ after: "invalid-cursor" });
    assert.deepEqual(invalidBrandDirectory.items, []);
    assert.equal(invalidBrandDirectory.nextCursor, null);

    const matchingBrandSearch = await listPublicBrands({ query: "PUBLIC DIRECTORY BRAND 01" });
    assert.deepEqual(
      matchingBrandSearch.items.map((item) => item.slug),
      [directoryBrands[0]!.slug],
    );
    assert.deepEqual((await listPublicBrands({ query: "[" })).items.map((item) => item.slug), [specialNameBrand.slug]);
    assert.deepEqual((await listPublicBrands({ query: "x".repeat(81) })).items, []);

    const parentCategoryBrands = await listPublicBrands({ categorySlug: category.slug, query: "Brand assigned to child category" });
    assert.ok(parentCategoryBrands.items.some((item) => item.slug === childAssociatedBrand.slug));
    const childCategoryBrands = await listPublicBrands({ categorySlug: childCategory.slug });
    assert.ok(childCategoryBrands.items.some((item) => item.slug === childAssociatedBrand.slug));
    const directoryFilteredBrandPageOne = await listPublicBrands({
      limit: 24,
      query: "public directory brand",
      categorySlug: category.slug,
    });
    assert.equal(directoryFilteredBrandPageOne.items.length, 24);
    assert.ok(directoryFilteredBrandPageOne.nextCursor);
    const directoryFilteredBrandPageTwo = await listPublicBrands({
      limit: 24,
      query: "public directory brand",
      categorySlug: category.slug,
      after: directoryFilteredBrandPageOne.nextCursor,
    });
    assert.equal(directoryFilteredBrandPageTwo.items.length, 1);
    assert.ok(!directoryFilteredBrandPageOne.items.some((item) => directoryFilteredBrandPageTwo.items.some((next) => next.slug === item.slug)));

    const caseInsensitiveBrandSearch = await listPublicBrands({ query: "PUBLIC DIRECTORY BRAND 01" });
    assert.deepEqual(
      caseInsensitiveBrandSearch.items.map((item) => item.slug),
      [directoryBrands[0]!.slug],
    );
    const literalRegexBrandSearch = await listPublicBrands({ query: "+ Brand [Special]" });
    assert.deepEqual(literalRegexBrandSearch.items.map((item) => item.slug), [specialNameBrand.slug]);
    assert.deepEqual((await listPublicBrands({ query: "x".repeat(81) })).items, []);
    assert.deepEqual((await listPublicBrands({ categorySlug: "bad category slug" })).items, []);
    assert.deepEqual((await listPublicBrands({ categorySlug: inactiveChildCategory.slug })).items, []);

    const parentCategoryBrandPage = await listPublicBrands({
      limit: 24,
      categorySlug: category.slug,
    });
    assert.ok(parentCategoryBrandPage.nextCursor);
    const parentCategoryBrandPageTwo = await listPublicBrands({
      limit: 24,
      categorySlug: category.slug,
      after: parentCategoryBrandPage.nextCursor,
    });
    const parentCategoryBrandSlugs = new Set([
      ...parentCategoryBrandPage.items.map((item) => item.slug),
      ...parentCategoryBrandPageTwo.items.map((item) => item.slug),
    ]);
    assert.ok(parentCategoryBrandSlugs.has(childDirectoryBrand.slug));
    assert.ok(!parentCategoryBrandSlugs.has(inactiveCategoryBrand.slug));

    const filteredBrandPageOne = await listPublicBrands({
      limit: 2,
      query: "public directory brand",
      categorySlug: category.slug,
    });
    assert.equal(filteredBrandPageOne.items.length, 2);
    assert.ok(filteredBrandPageOne.nextCursor);
    const filteredBrandPageTwo = await listPublicBrands({
      limit: 2,
      query: "public directory brand",
      categorySlug: category.slug,
      after: filteredBrandPageOne.nextCursor,
    });
    assert.equal(filteredBrandPageTwo.items.length, 2);
    const filteredFirstSlugs = new Set(filteredBrandPageOne.items.map((item) => item.slug));
    assert.ok(filteredBrandPageTwo.items.every((item) => !filteredFirstSlugs.has(item.slug)));

    const brandPageOne = await listPublicListings({ limit: 1, brandSlug: brand.slug });
    assert.equal(brandPageOne.items.length, 1);
    assert.ok(brandPageOne.nextCursor);
    assert.equal(brandPageOne.items[0]?.product.slug, product.slug);
    const brandPageTwo = await listPublicListings({
      limit: 1,
      brandSlug: brand.slug,
      after: brandPageOne.nextCursor,
    });
    assert.equal(brandPageTwo.items.length, 1);
    assert.notEqual(brandPageOne.items[0]?.listing.id, brandPageTwo.items[0]?.listing.id);
    const brandCategoryPage = await listPublicListings({
      categorySlug: category.slug,
      brandSlug: brand.slug,
    });
    assert.equal(brandCategoryPage.items.length, 4);
    assert.ok(brandCategoryPage.items.every((item) => item.product.brandId === brand._id.toString()));
    const queryBrandPage = await listPublicListings({
      query: "public detail",
      brandSlug: brand.slug,
      minPrice: "450",
      maxPrice: "499",
    });
    assert.deepEqual(
      new Set(queryBrandPage.items.map((item) => item.listing.id)),
      new Set([listing._id.toString(), thirdOffer._id.toString()]),
    );
    const suspendedBrandPage = await listPublicListings({ brandSlug: suspendedBrand.slug });
    assert.deepEqual(suspendedBrandPage.items, []);
    const unknownBrandPage = await listPublicListings({ brandSlug: testSlug("missing-brand") });
    assert.deepEqual(unknownBrandPage.items, []);
    const malformedBrandPage = await listPublicListings({ brandSlug: "bad brand slug" });
    assert.deepEqual(malformedBrandPage.items, []);

    const invalidCursorPage = await listPublicListings({ after: "not-an-object-id" });
    assert.deepEqual(invalidCursorPage.items, []);
    assert.equal(invalidCursorPage.nextCursor, null);
    const publicShop = await getPublicShopBySlug(shop.slug.toUpperCase());
    assert.equal(publicShop?.shop.id, shop._id.toString());
    assert.equal(publicShop?.shop.name, shop.name);
    assert.equal(publicShop?.seller.displayName, seller.displayName);
    assert.equal("sellerId" in (publicShop?.shop ?? {}), false);
    assert.equal(await getPublicShopBySlug("missing-" + suffix), null);

    const refurbishedPageOne = await listPublicListings({
      limit: 1,
      condition: "refurbished",
      sort: "price-low",
    });
    assert.equal(refurbishedPageOne.items[0]?.listing.id, samePriceOffer._id.toString());
    assert.ok(refurbishedPageOne.nextCursor);
    const refurbishedPageTwo = await listPublicListings({
      limit: 1,
      condition: "refurbished",
      sort: "price-low",
      after: refurbishedPageOne.nextCursor,
    });
    assert.equal(refurbishedPageTwo.items[0]?.listing.id, thirdOffer._id.toString());
    assert.equal(refurbishedPageTwo.nextCursor, null);
    assert.notEqual(refurbishedPageOne.items[0]?.listing.id, refurbishedPageTwo.items[0]?.listing.id);
    const refurbishedShopBrandPricePage = await listPublicListings({
      shopSlug: tieShop.slug,
      brandSlug: brand.slug,
      condition: "refurbished",
      minPrice: "399",
      maxPrice: "399",
    });
    assert.deepEqual(
      refurbishedShopBrandPricePage.items.map((item) => item.listing.id),
      [samePriceOffer._id.toString()],
    );
    const usedChildPage = await listPublicListings({
      categorySlug: category.slug,
      condition: "used",
    });
    assert.deepEqual(usedChildPage.items.map((item) => item.listing.id), [childListing._id.toString()]);
    const invalidConditionPage = await listPublicListings({ condition: "brand-new" });
    assert.deepEqual(invalidConditionPage.items, []);

    const publicShopOptions = await listPublicShopOptions({ limit: 100 });
    const publicShopOption = publicShopOptions.find((option) => option.slug === shop.slug);
    assert.ok(publicShopOption);
    assert.equal(publicShopOption.name, shop.name);
    assert.equal(publicShopOption.sellerDisplayName, seller.displayName);
    assert.equal("id" in publicShopOption, false);

    const shopSlugPage = await listPublicListings({ shopSlug: shop.slug });
    assert.equal(shopSlugPage.items.length, 2);
    assert.ok(shopSlugPage.items.every((item) => item.shop.slug === shop.slug));
    const shopSlugBrandPage = await listPublicListings({
      shopSlug: shop.slug,
      brandSlug: brand.slug,
    });
    assert.equal(shopSlugBrandPage.items.length, 2);
    const shopSlugQueryPricePage = await listPublicListings({
      shopSlug: shop.slug,
      query: "public detail",
      minPrice: "450",
      maxPrice: "499",
    });
    assert.deepEqual(
      new Set(shopSlugQueryPricePage.items.map((item) => item.listing.id)),
      new Set([listing._id.toString(), thirdOffer._id.toString()]),
    );
    const shopSlugPageOne = await listPublicListings({ limit: 1, shopSlug: shop.slug });
    assert.ok(shopSlugPageOne.nextCursor);
    const shopSlugPageTwo = await listPublicListings({
      limit: 1,
      shopSlug: shop.slug,
      after: shopSlugPageOne.nextCursor,
    });
    assert.equal(shopSlugPageTwo.items.length, 1);
    assert.notEqual(shopSlugPageOne.items[0]?.listing.id, shopSlugPageTwo.items[0]?.listing.id);
    assert.deepEqual(
      new Set([shopSlugPageOne.items[0]?.listing.id, shopSlugPageTwo.items[0]?.listing.id]),
      new Set([listing._id.toString(), thirdOffer._id.toString()]),
    );
    assert.deepEqual((await listPublicListings({ shopSlug: testSlug("missing-shop") })).items, []);
    assert.deepEqual((await listPublicListings({ shopSlug: "bad shop slug" })).items, []);

    const invalidShopPage = await listPublicListings({ shopId: "invalid-shop-id" });
    assert.deepEqual(invalidShopPage.items, []);

    await SellerProfile.updateOne({ _id: seller._id }, { $set: { status: "suspended" } });
    assert.equal(await getPublicShopBySlug(shop.slug), null);
    assert.deepEqual((await listPublicListings({ shopSlug: shop.slug })).items, []);
    assert.ok(!(await listPublicShopOptions({ limit: 100 })).some((option) => option.slug === shop.slug));
    await SellerProfile.updateOne({ _id: seller._id }, { $set: { status: "approved" } });

    const firstShopPage = await listPublicShops({ limit: 1 });
    assert.equal(firstShopPage.items.length, 1);
    assert.ok(firstShopPage.nextCursor);
    assert.equal(firstShopPage.hasMoreCandidates, true);
    assert.ok(firstShopPage.items[0]?.shop.id);
    assert.ok(firstShopPage.items[0]?.seller.displayName);
    assert.equal("sellerId" in firstShopPage.items[0]!.shop, false);

    const secondShopPage = await listPublicShops({
      limit: 1,
      after: firstShopPage.nextCursor,
    });
    assert.equal(secondShopPage.items.length, 1);
    assert.notEqual(firstShopPage.items[0]?.shop.id, secondShopPage.items[0]?.shop.id);

    const searchPageOne = await listPublicShops({ limit: 1, query: "Search Fixture Shop" });
    assert.equal(searchPageOne.items[0]?.shop.name, "Search Fixture Shop 01");
    assert.ok(searchPageOne.nextCursor);
    const searchPageTwo = await listPublicShops({
      limit: 1,
      after: searchPageOne.nextCursor,
      query: "Search Fixture Shop",
    });
    assert.equal(searchPageTwo.items[0]?.shop.name, "Search Fixture Shop 02");
    assert.notEqual(searchPageOne.items[0]?.shop.id, searchPageTwo.items[0]?.shop.id);

    const sellerSearch = await listPublicShops({ limit: 24, query: seller.displayName });
    assert.ok(sellerSearch.items.some((item) => item.shop.id === shop._id.toString()));
    assert.ok(searchFixtureShops.every((searchShop) =>
      sellerSearch.items.some((item) => item.shop.id === searchShop._id.toString()),
    ));
    assert.deepEqual((await listPublicShops({ query: "[" })).items, []);
    assert.deepEqual((await listPublicShops({ query: "x".repeat(81) })).items, []);

    const invalidShopDirectory = await listPublicShops({ after: "invalid-cursor" });
    assert.deepEqual(invalidShopDirectory.items, []);
    assert.equal(invalidShopDirectory.nextCursor, null);

    await SellerProfile.updateOne({ _id: seller._id }, { $set: { status: "suspended" } });
    const shopsWithoutSuspendedSeller = await listPublicShops({ limit: 24 });
    assert.ok(!shopsWithoutSuspendedSeller.items.some((item) => item.shop.id === shop._id.toString()));
    await SellerProfile.updateOne({ _id: seller._id }, { $set: { status: "approved" } });
  } finally {
    await Promise.all([
      Listing.deleteMany({ _id: { $in: ids.listings } }),
      ProductVariant.deleteMany({ _id: { $in: ids.variants } }),
      Product.deleteMany({ _id: { $in: ids.products } }),
      CategoryAttributeSet.deleteMany({ _id: { $in: ids.attributeSets } }),
      Brand.deleteMany({ _id: { $in: ids.brands } }),
      Shop.deleteMany({ _id: { $in: ids.shops } }),
      SellerProfile.deleteMany({ _id: { $in: ids.sellers } }),
      Category.deleteMany({ _id: { $in: ids.categories } }),
    ]);
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});
