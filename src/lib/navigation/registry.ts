export type NavSurface =
  | "header-top"
  | "header-category-row"
  | "mobile-drawer"
  | "mobile-bottom"
  | "footer-discovery";

export type NavType = "internal" | "category" | "action";

export type NavItem = {
  id: string;
  surface: NavSurface;
  parentId?: string;
  order: number;
  label: string;
  type: NavType;
  destination: string;
  icon?: string;
  accessibleName?: string;
  visibility: {
    auth?: "guest" | "authenticated" | "any";
    roles?: string[];
    markets?: string[];
    locales?: string[];
    conditions?: string[];
  };
  schedule?: { from?: string; to?: string };
  enabled: boolean;
  implemented: boolean;
};

export type NavContext = {
  auth?: "guest" | "authenticated";
  roles?: string[];
  market?: string;
  locale?: string;
  conditions?: Record<string, boolean>;
  now?: Date;
};

const anyUser = { auth: "any" as const };

export const storefrontNavigation: readonly NavItem[] = [
  { id: "EXP-HDR-001", surface: "header-top", order: 1, label: "Manticore home", type: "internal", destination: "/", accessibleName: "Manticore home", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-004", surface: "header-top", order: 2, label: "All Categories", type: "action", destination: "openAllCategories", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-006", surface: "header-top", order: 3, label: "All Shops", type: "internal", destination: "/shops", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-013", surface: "header-top", order: 4, label: "Brands", type: "internal", destination: "/#brands", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-003", surface: "header-top", order: 5, label: "Search", type: "action", destination: "focusSearch", accessibleName: "Focus marketplace search", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-007", surface: "header-top", order: 6, label: "Sell on Manticore", type: "internal", destination: "/#seller-interest", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-005", surface: "header-top", order: 7, label: "Offers", type: "internal", destination: "/offers", visibility: { ...anyUser, conditions: ["offers.active"] }, enabled: true, implemented: false },
  { id: "EXP-HDR-008", surface: "header-top", order: 8, label: "Account", type: "action", destination: "openAccountMenu", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-HDR-009", surface: "header-top", order: 9, label: "Orders", type: "internal", destination: "/account/orders", visibility: { auth: "authenticated" }, enabled: true, implemented: false },
  { id: "EXP-HDR-010", surface: "header-top", order: 10, label: "Cart", type: "internal", destination: "/cart", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-HDR-011", surface: "header-top", order: 11, label: "Help", type: "internal", destination: "/help", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-HDR-002", surface: "header-top", order: 12, label: "Market / delivery location", type: "action", destination: "openMarketSelector", visibility: { ...anyUser, conditions: ["market.enabled"] }, enabled: true, implemented: false },

  { id: "EXP-CATROW-001", surface: "header-category-row", order: 1, label: "All Categories", type: "action", destination: "openAllCategories", visibility: anyUser, enabled: true, implemented: true },

  { id: "EXP-MOB-001", surface: "mobile-bottom", order: 1, label: "Home", type: "internal", destination: "/", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-MOB-002", surface: "mobile-bottom", order: 2, label: "Categories", type: "action", destination: "openAllCategories", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-MOB-003", surface: "mobile-bottom", order: 3, label: "Search", type: "action", destination: "focusSearch", accessibleName: "Focus marketplace search", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-MOB-004", surface: "mobile-bottom", order: 4, label: "Cart", type: "internal", destination: "/cart", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-MOB-005", surface: "mobile-bottom", order: 5, label: "Account", type: "action", destination: "openAccountMenu", visibility: anyUser, enabled: true, implemented: false },

  { id: "EXP-DRAW-001", surface: "mobile-drawer", order: 1, label: "Home", type: "internal", destination: "/", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-002", surface: "mobile-drawer", order: 2, label: "All Categories", type: "action", destination: "openAllCategories", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-003", surface: "mobile-drawer", order: 3, label: "Browse catalogue", type: "internal", destination: "/products", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-004", surface: "mobile-drawer", order: 4, label: "All Shops", type: "internal", destination: "/shops", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-005", surface: "mobile-drawer", order: 5, label: "Brands", type: "internal", destination: "/#brands", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-006", surface: "mobile-drawer", order: 6, label: "Sell on Manticore", type: "internal", destination: "/#seller-interest", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-007", surface: "mobile-drawer", order: 7, label: "Offers", type: "internal", destination: "/offers", visibility: { ...anyUser, conditions: ["offers.active"] }, enabled: true, implemented: false },

  { id: "EXP-FTR-001", surface: "footer-discovery", order: 1, label: "Categories", type: "internal", destination: "/categories", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-FTR-002", surface: "footer-discovery", order: 2, label: "All Shops", type: "internal", destination: "/shops", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-FTR-003", surface: "footer-discovery", order: 3, label: "Brands", type: "internal", destination: "/#brands", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-FTR-004", surface: "footer-discovery", order: 4, label: "Demo catalogue", type: "internal", destination: "/products", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-FTR-005", surface: "footer-discovery", order: 5, label: "Offers", type: "internal", destination: "/offers", visibility: { ...anyUser, conditions: ["offers.active"] }, enabled: true, implemented: false },
];

export function isNavigationItemVisible(item: NavItem, context: NavContext = {}): boolean {
  if (!item.enabled || !item.implemented) return false;

  const visibility = item.visibility;
  const auth = context.auth ?? "guest";
  if (visibility.auth && visibility.auth !== "any" && visibility.auth !== auth) return false;
  if (visibility.roles?.length && !visibility.roles.some((role) => context.roles?.includes(role))) return false;
  if (visibility.markets?.length && (!context.market || !visibility.markets.includes(context.market))) return false;
  if (visibility.locales?.length && (!context.locale || !visibility.locales.includes(context.locale))) return false;
  if (visibility.conditions?.some((condition) => context.conditions?.[condition] !== true)) return false;

  if (item.schedule) {
    const now = (context.now ?? new Date()).getTime();
    if (item.schedule.from && now < Date.parse(item.schedule.from)) return false;
    if (item.schedule.to && now > Date.parse(item.schedule.to)) return false;
  }

  return true;
}

export function getNavigationItems(surface: NavSurface, context: NavContext = {}): NavItem[] {
  return storefrontNavigation
    .filter((item) => item.surface === surface && isNavigationItemVisible(item, context))
    .sort((a, b) => a.order - b.order);
}
