import assert from "node:assert/strict";
import test from "node:test";
import {
  getNavigationGroups,
  getNavigationItems,
  getNavigationMenu,
  getRegisteredNavigationGroups,
  getRegisteredNavigationItems,
  isNavigationItemVisible,
  navigationGroups,
  storefrontNavigation,
} from "./registry";

test("all navigation item and group IDs are globally unique", () => {
  const ids = [
    ...storefrontNavigation.map((item) => item.id),
    ...navigationGroups.map((group) => group.id),
  ];
  assert.equal(new Set(ids).size, ids.length);
});

test("admin registry contains the 31 core modules plus gated wallet administration", () => {
  const items = getRegisteredNavigationItems("admin-control-center");
  assert.equal(items.filter((item) => item.id !== "ADM-017").length, 31);
  assert.equal(items.find((item) => item.id === "ADM-017")?.visibility.conditions?.[0], "wallet.enabled");
  assert.equal(getRegisteredNavigationGroups("admin-control-center").length, 6);
});

test("planned account, seller and admin destinations stay hidden", () => {
  assert.equal(getNavigationItems("customer-account", { auth: "authenticated" }).length, 0);
  assert.equal(getNavigationItems("seller-portal", { auth: "authenticated", roles: ["seller"] }).length, 0);
  assert.deepEqual(getNavigationItems("admin-control-center", { auth: "authenticated", roles: ["admin"] }).map(item => item.id), ["ADM-008"]);
  assert.deepEqual(getNavigationGroups("admin-control-center", { auth: "authenticated", roles: ["admin"] }).map(group => group.id), ["ADM-GRP-02"]);
});

test("footer utility destinations stay hidden until their pages are implemented", () => {
  assert.deepEqual(
    getNavigationItems("footer-sell").map(item => item.destination),
    ["/seller/apply"],
  );
  assert.equal(getNavigationItems("footer-support").length, 0);
  assert.equal(getNavigationItems("footer-legal").length, 0);
});

test("role and condition checks remain enforced by the visibility predicate", () => {
  const sellerItem = getRegisteredNavigationItems("seller-portal")[0];
  assert.ok(sellerItem);
  const implementedSellerItem = { ...sellerItem, implemented: true };
  assert.equal(isNavigationItemVisible(implementedSellerItem, { auth: "authenticated", roles: ["seller"] }), true);
  assert.equal(isNavigationItemVisible(implementedSellerItem, { auth: "authenticated", roles: ["admin"] }), false);

  const walletItem = getRegisteredNavigationItems("customer-account").find((item) => item.id === "ACC-007");
  assert.ok(walletItem);
  const implementedWalletItem = { ...walletItem, implemented: true };
  assert.equal(isNavigationItemVisible(implementedWalletItem, { auth: "authenticated" }), false);
  assert.equal(isNavigationItemVisible(implementedWalletItem, { auth: "authenticated", conditions: { "wallet.enabled": true } }), true);
});

test("current storefront navigation remains visible and duplicate desktop search stays hidden", () => {
  const header = getNavigationItems("header-top");
  assert.ok(header.some((item) => item.id === "EXP-HDR-004"));
  assert.ok(header.some((item) => item.id === "EXP-HDR-006"));
  assert.ok(!header.some((item) => item.id === "EXP-HDR-003"));
  assert.equal(
    header.find(item => item.id === "EXP-HDR-007")?.destination,
    "/seller/apply",
  );

  const mobile = getNavigationItems("mobile-bottom");
  assert.deepEqual(mobile.map((item) => item.label), ["Home", "Categories", "Search"]);
});

test("footer shop registry exposes working discovery links and only conditionally exposes offers", () => {
  const links = getNavigationItems("footer-shop");
  assert.deepEqual(links.map((item) => item.label), ["All Categories", "All Shops", "Brands"]);
  const withOffers = getNavigationItems("footer-shop", { conditions: { "offers.active": true } });
  assert.deepEqual(withOffers.map((item) => item.label), ["All Categories", "All Shops", "Brands"]);
  assert.equal(getRegisteredNavigationItems("footer-shop").find((item) => item.id === "FTR-SHOP-004")?.implemented, false);
});

test("menu display API exposes planned items as Coming soon without making them functional", async () => {
  const { getNavigationMenu } = await import("./registry");
  const accountMenu = getNavigationMenu("customer-account", { auth: "authenticated" });
  const accountItems = accountMenu.flatMap((group) => group.items);
  assert.equal(accountItems.length, 10);
  assert.ok(accountItems.every((item) => !item.implemented));
  assert.ok(accountItems.some((item) => item.label === "Security & Sessions"));

  const sellerMenu = getNavigationMenu("seller-portal", { auth: "authenticated", roles: ["seller"] });
  assert.equal(sellerMenu.flatMap((group) => group.items).length, 12);
  assert.equal(getNavigationMenu("seller-portal", { auth: "authenticated", roles: ["customer"] }).length, 0);

  const adminMenu = getNavigationMenu("admin-control-center", { auth: "authenticated", roles: ["admin"] });
  assert.equal(adminMenu.flatMap((group) => group.items).length, 31);
  assert.equal(adminMenu.filter((group) => group.group).length, 6);
  const adminWithWallet = getNavigationMenu("admin-control-center", {
    auth: "authenticated",
    roles: ["admin"],
    conditions: { "wallet.enabled": true },
  });
  assert.equal(adminWithWallet.flatMap((group) => group.items).length, 32);
  assert.equal(getNavigationMenu("admin-control-center", { auth: "authenticated", roles: ["seller"] }).length, 0);
  assert.equal(getNavigationMenu("admin-control-center").length, 0);
});

test("footer utility menu can display registered entries without exposing dead links", async () => {
  const { getNavigationMenu } = await import("./registry");
  const legal = getNavigationMenu("footer-legal");
  const items = legal.flatMap((group) => group.items);
  assert.equal(items.length, 5);
  assert.ok(items.every((item) => !item.implemented));
});

test("mobile menus expose the complete five-item bottom bar and planned drawer items", async () => {
  const { getNavigationMenu } = await import("./registry");
  const bottom = getNavigationMenu("mobile-bottom").flatMap((group) => group.items);
  assert.deepEqual(bottom.map((item) => item.label), ["Home", "Categories", "Search", "Cart", "Account"]);
  assert.equal(bottom.filter((item) => !item.implemented).length, 2);

  const drawer = getNavigationMenu("mobile-drawer").flatMap((group) => group.items);
  assert.ok(drawer.some((item) => item.label === "Account" && !item.implemented));
  assert.ok(drawer.some((item) => item.label === "Orders" && !item.implemented));
  assert.ok(drawer.some((item) => item.label === "Market / delivery location" && !item.implemented));
  assert.ok(!drawer.some((item) => item.label === "Offers"), "offers stay hidden until active");
});


test("seller application links resolve consistently across storefront menus", () => {
  for (const [surface, id] of [
    ["header-top", "EXP-HDR-007"],
    ["mobile-drawer", "EXP-DRAW-006"],
    ["footer-sell", "FTR-SELL-001"],
  ] as const) {
    const item = getNavigationItems(surface)
      .find(entry => entry.id === id);

    assert.ok(item?.implemented);
    assert.equal(item.destination, "/seller/apply");
  }

  assert.equal(
    getNavigationItems("seller-portal", {
      auth: "authenticated",
      roles: ["seller"],
    }).length,
    0,
  );
});

test("implemented seller review belongs to the implemented Users and Merchants group", () => {
  const groups = getNavigationMenu("admin-control-center", { auth: "authenticated", roles: ["admin"] });
  const group = groups.find(entry => entry.group?.id === "ADM-GRP-02");
  assert.equal(group?.group?.implemented, true);
  assert.equal(group?.items.find(item => item.id === "ADM-008")?.implemented, true);
});

test("visitors can open the product catalogue from desktop and mobile navigation", () => {
  for (const surface of ["header-top", "mobile-drawer"] as const) {
    const links = getNavigationItems(surface).filter(item => item.destination === "/products");
    assert.equal(links.length, 1);
    assert.equal(links[0].label, "Products");
    assert.equal(links[0].type, "internal");
  }
});
