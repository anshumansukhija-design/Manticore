export type NavSurface =
  | "header-top"
  | "mobile-drawer"
  | "mobile-bottom"
  | "footer-discovery"
  | "customer-account"
  | "seller-portal"
  | "admin-control-center"
  | "footer-shop"
  | "footer-sell"
  | "footer-support"
  | "footer-legal";

export type NavType = "internal" | "category" | "action";

export type NavVisibility = {
  auth?: "guest" | "authenticated" | "any";
  roles?: string[];
  markets?: string[];
  locales?: string[];
  conditions?: string[];
};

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
  visibility: NavVisibility;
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
const accountAccess: NavVisibility = { auth: "authenticated" };
const sellerAccess: NavVisibility = { auth: "authenticated", roles: ["seller"] };
const adminAccess: NavVisibility = { auth: "authenticated", roles: ["admin"] };
const walletAdminAccess: NavVisibility = { auth: "authenticated", roles: ["admin"], conditions: ["wallet.enabled"] };


export const storefrontNavigation: readonly NavItem[] = [
  { id: "EXP-HDR-001", surface: "header-top", order: 1, label: "Manticore home", type: "internal", destination: "/", accessibleName: "Manticore home", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-PRODUCTS", surface: "header-top", order: 1.5, label: "Products", type: "internal", destination: "/products", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-004", surface: "header-top", order: 2, label: "All Categories", type: "internal", destination: "/categories", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-006", surface: "header-top", order: 3, label: "All Shops", type: "internal", destination: "/shops", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-013", surface: "header-top", order: 4, label: "Brands", type: "internal", destination: "/brands", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-003", surface: "header-top", order: 5, label: "Search", type: "action", destination: "focusSearch", accessibleName: "Focus marketplace search", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-HDR-007", surface: "header-top", order: 6, label: "Sell on Manticore", type: "internal", destination: "/seller/apply", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-HDR-005", surface: "header-top", order: 7, label: "Offers", type: "internal", destination: "/offers", visibility: { ...anyUser, conditions: ["offers.active"] }, enabled: true, implemented: false },
  { id: "EXP-HDR-008", surface: "header-top", order: 8, label: "Account", type: "action", destination: "openAccountMenu", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-HDR-009", surface: "header-top", order: 9, label: "Orders", type: "internal", destination: "/account/orders", visibility: { auth: "authenticated" }, enabled: true, implemented: false },
  { id: "EXP-HDR-010", surface: "header-top", order: 10, label: "Cart", type: "internal", destination: "/cart", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-HDR-011", surface: "header-top", order: 11, label: "Help", type: "internal", destination: "/help", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-HDR-002", surface: "header-top", order: 12, label: "Market / delivery location", type: "action", destination: "openMarketSelector", visibility: { ...anyUser, conditions: ["market.enabled"] }, enabled: true, implemented: false },


  { id: "EXP-MOB-001", surface: "mobile-bottom", order: 1, label: "Home", type: "internal", destination: "/", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-MOB-002", surface: "mobile-bottom", order: 2, label: "Categories", type: "internal", destination: "/categories", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-MOB-003", surface: "mobile-bottom", order: 3, label: "Search", type: "action", destination: "focusSearch", accessibleName: "Focus marketplace search", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-MOB-004", surface: "mobile-bottom", order: 4, label: "Cart", type: "internal", destination: "/cart", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-MOB-005", surface: "mobile-bottom", order: 5, label: "Account", type: "action", destination: "openAccountMenu", visibility: anyUser, enabled: true, implemented: false },

  { id: "EXP-DRAW-001", surface: "mobile-drawer", order: 1, label: "Home", type: "internal", destination: "/", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-PRODUCTS", surface: "mobile-drawer", order: 1.5, label: "Products", type: "internal", destination: "/products", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-002", surface: "mobile-drawer", order: 2, label: "All Categories", type: "internal", destination: "/categories", visibility: anyUser, enabled: true, implemented: true },

  { id: "EXP-DRAW-004", surface: "mobile-drawer", order: 4, label: "All Shops", type: "internal", destination: "/shops", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-005", surface: "mobile-drawer", order: 5, label: "Brands", type: "internal", destination: "/brands", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-013", surface: "mobile-drawer", order: 13, label: "Wishlist", type: "internal", destination: "/wishlist", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-006", surface: "mobile-drawer", order: 6, label: "Sell on Manticore", type: "internal", destination: "/seller/apply", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-DRAW-007", surface: "mobile-drawer", order: 7, label: "Offers", type: "internal", destination: "/offers", visibility: { ...anyUser, conditions: ["offers.active"] }, enabled: true, implemented: false },
  { id: "EXP-DRAW-008", surface: "mobile-drawer", order: 8, label: "Account", type: "action", destination: "openAccountMenu", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-DRAW-009", surface: "mobile-drawer", order: 9, label: "Orders", type: "internal", destination: "/account/orders", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-DRAW-010", surface: "mobile-drawer", order: 10, label: "Cart", type: "internal", destination: "/cart", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-DRAW-011", surface: "mobile-drawer", order: 11, label: "Help", type: "internal", destination: "/help", visibility: anyUser, enabled: true, implemented: false },
  { id: "EXP-DRAW-012", surface: "mobile-drawer", order: 12, label: "Market / delivery location", type: "action", destination: "openMarketSelector", visibility: anyUser, enabled: true, implemented: false },

  { id: "EXP-FTR-001", surface: "footer-discovery", order: 1, label: "Categories", type: "internal", destination: "/categories", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-FTR-002", surface: "footer-discovery", order: 2, label: "All Shops", type: "internal", destination: "/shops", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-FTR-003", surface: "footer-discovery", order: 3, label: "Brands", type: "internal", destination: "/brands", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-FTR-004", surface: "footer-discovery", order: 4, label: "Demo catalogue", type: "internal", destination: "/products", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-FTR-006", surface: "footer-discovery", order: 6, label: "Wishlist", type: "internal", destination: "/wishlist", visibility: anyUser, enabled: true, implemented: true },
  { id: "EXP-FTR-005", surface: "footer-discovery", order: 5, label: "Offers", type: "internal", destination: "/offers", visibility: { ...anyUser, conditions: ["offers.active"] }, enabled: true, implemented: false },

  // Planned account, seller, admin and utility menus. Entries remain hidden until their
  // routes/actions and domain workflows are implemented; registry presence is not permission.
  { id: "ACC-001", surface: "customer-account", order: 1, label: "Overview", type: "internal", destination: "/account", visibility: accountAccess, enabled: true, implemented: false },
  { id: "ACC-002", surface: "customer-account", order: 2, label: "Orders", type: "internal", destination: "/account/orders", parentId: "ACC-GRP-01", visibility: accountAccess, enabled: true, implemented: false },
  { id: "ACC-003", surface: "customer-account", order: 3, label: "Returns & Refunds", type: "internal", destination: "/account/returns", parentId: "ACC-GRP-01", visibility: accountAccess, enabled: true, implemented: false },
  { id: "ACC-004", surface: "customer-account", order: 4, label: "Wishlist", type: "internal", destination: "/account/wishlist", parentId: "ACC-GRP-01", visibility: accountAccess, enabled: true, implemented: false },
  { id: "ACC-005", surface: "customer-account", order: 5, label: "Reviews", type: "internal", destination: "/account/reviews", parentId: "ACC-GRP-01", visibility: accountAccess, enabled: true, implemented: false },
  { id: "ACC-006", surface: "customer-account", order: 6, label: "Notifications", type: "internal", destination: "/account/notifications", parentId: "ACC-GRP-01", visibility: accountAccess, enabled: true, implemented: false },
  { id: "ACC-007", surface: "customer-account", order: 7, label: "Wallet", type: "internal", destination: "/account/wallet", parentId: "ACC-GRP-01", visibility: { ...accountAccess, conditions: ["wallet.enabled"] }, enabled: true, implemented: false },
  { id: "ACC-008", surface: "customer-account", order: 8, label: "Profile & Addresses", type: "internal", destination: "/account/profile", parentId: "ACC-GRP-02", visibility: accountAccess, enabled: true, implemented: false },
  { id: "ACC-009", surface: "customer-account", order: 9, label: "Privacy & Consent", type: "internal", destination: "/account/privacy", parentId: "ACC-GRP-02", visibility: accountAccess, enabled: true, implemented: false },
  { id: "ACC-010", surface: "customer-account", order: 10, label: "Security & Sessions", type: "internal", destination: "/account/security", parentId: "ACC-GRP-02", visibility: accountAccess, enabled: true, implemented: false },
  { id: "ACC-011", surface: "customer-account", order: 11, label: "Sign Out", type: "action", destination: "signOut", parentId: "ACC-GRP-02", visibility: accountAccess, enabled: true, implemented: false },
  { id: "SELL-001", surface: "seller-portal", order: 1, label: "Dashboard", type: "internal", destination: "/seller/dashboard", parentId: "SELL-GRP-01", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-002", surface: "seller-portal", order: 2, label: "Shop Profile", type: "internal", destination: "/seller/shop", parentId: "SELL-GRP-01", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-003", surface: "seller-portal", order: 3, label: "Staff & Roles", type: "internal", destination: "/seller/staff", parentId: "SELL-GRP-01", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-004", surface: "seller-portal", order: 4, label: "Listings", type: "internal", destination: "/seller/listings", parentId: "SELL-GRP-02", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-005", surface: "seller-portal", order: 5, label: "Inventory", type: "internal", destination: "/seller/inventory", parentId: "SELL-GRP-02", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-006", surface: "seller-portal", order: 6, label: "Orders", type: "internal", destination: "/seller/orders", parentId: "SELL-GRP-03", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-007", surface: "seller-portal", order: 7, label: "Returns & Disputes", type: "internal", destination: "/seller/returns", parentId: "SELL-GRP-03", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-008", surface: "seller-portal", order: 8, label: "Support", type: "internal", destination: "/seller/support", parentId: "SELL-GRP-03", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-009", surface: "seller-portal", order: 9, label: "Promotions", type: "internal", destination: "/seller/promotions", parentId: "SELL-GRP-04", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-010", surface: "seller-portal", order: 10, label: "Settlements & Payouts", type: "internal", destination: "/seller/settlements", parentId: "SELL-GRP-04", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-011", surface: "seller-portal", order: 11, label: "Analytics", type: "internal", destination: "/seller/analytics", parentId: "SELL-GRP-04", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-012", surface: "seller-portal", order: 12, label: "Settings", type: "internal", destination: "/seller/settings", parentId: "SELL-GRP-05", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "ADM-001", surface: "admin-control-center", order: 1, label: "Overview / Command Center", type: "internal", destination: "/admin", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-002", surface: "admin-control-center", order: 2, label: "Homepage Experience Manager", type: "internal", destination: "/admin/experience", parentId: "ADM-GRP-01", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-003", surface: "admin-control-center", order: 3, label: "Design, Theme & Branding", type: "internal", destination: "/admin/design", parentId: "ADM-GRP-01", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-004", surface: "admin-control-center", order: 4, label: "Navigation & Menus", type: "internal", destination: "/admin/navigation", parentId: "ADM-GRP-01", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-005", surface: "admin-control-center", order: 5, label: "Categories & Product Taxonomy", type: "internal", destination: "/admin/categories", parentId: "ADM-GRP-01", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-006", surface: "admin-control-center", order: 6, label: "Products & Catalogue", type: "internal", destination: "/admin/products", parentId: "ADM-GRP-01", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-007", surface: "admin-control-center", order: 7, label: "Shops, Brands & Businesses", type: "internal", destination: "/admin/shops", parentId: "ADM-GRP-02", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-008", surface: "admin-control-center", order: 8, label: "Sellers & Verification", type: "internal", destination: "/admin/sellers", parentId: "ADM-GRP-02", visibility: adminAccess, enabled: true, implemented: true },
  { id: "ADM-009", surface: "admin-control-center", order: 9, label: "Customers & Customer Groups", type: "internal", destination: "/admin/customers", parentId: "ADM-GRP-02", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-010", surface: "admin-control-center", order: 10, label: "Users, Roles & Permissions", type: "internal", destination: "/admin/users", parentId: "ADM-GRP-02", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-011", surface: "admin-control-center", order: 11, label: "Orders & Fulfillment", type: "internal", destination: "/admin/orders", parentId: "ADM-GRP-03", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-012", surface: "admin-control-center", order: 12, label: "Inventory & Stock", type: "internal", destination: "/admin/inventory", parentId: "ADM-GRP-03", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-013", surface: "admin-control-center", order: 13, label: "Cart, Checkout & Commerce Rules", type: "internal", destination: "/admin/commerce", parentId: "ADM-GRP-03", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-014", surface: "admin-control-center", order: 14, label: "Shipping, Delivery & Returns", type: "internal", destination: "/admin/shipping", parentId: "ADM-GRP-03", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-015", surface: "admin-control-center", order: 15, label: "Payments & Gateways", type: "internal", destination: "/admin/payments", parentId: "ADM-GRP-04", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-016", surface: "admin-control-center", order: 16, label: "Commissions, Fees & Payouts", type: "internal", destination: "/admin/finance", parentId: "ADM-GRP-04", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-017", surface: "admin-control-center", order: 17, label: "Wallet & Finance Administration", type: "internal", destination: "/admin/wallet", parentId: "ADM-GRP-04", visibility: walletAdminAccess, enabled: true, implemented: false },
  { id: "ADM-018", surface: "admin-control-center", order: 18, label: "Promotions, Coupons & Campaigns", type: "internal", destination: "/admin/promotions", parentId: "ADM-GRP-04", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-019", surface: "admin-control-center", order: 19, label: "Advertising & Sponsored Listings", type: "internal", destination: "/admin/advertising", parentId: "ADM-GRP-04", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-020", surface: "admin-control-center", order: 20, label: "Search & AI Search", type: "internal", destination: "/admin/search", parentId: "ADM-GRP-05", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-021", surface: "admin-control-center", order: 21, label: "Reviews, Ratings & Moderation", type: "internal", destination: "/admin/reviews", parentId: "ADM-GRP-05", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-022", surface: "admin-control-center", order: 22, label: "Content, SEO & Media", type: "internal", destination: "/admin/content", parentId: "ADM-GRP-05", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-023", surface: "admin-control-center", order: 23, label: "Google, Meta & Marketing Integrations", type: "internal", destination: "/admin/marketing-integrations", parentId: "ADM-GRP-05", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-024", surface: "admin-control-center", order: 24, label: "Other Integrations & API Connections", type: "internal", destination: "/admin/integrations", parentId: "ADM-GRP-05", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-025", surface: "admin-control-center", order: 25, label: "Analytics, Reports & Exports", type: "internal", destination: "/admin/analytics", parentId: "ADM-GRP-05", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-026", surface: "admin-control-center", order: 26, label: "Support, Tickets & Communication", type: "internal", destination: "/admin/support", parentId: "ADM-GRP-05", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-027", surface: "admin-control-center", order: 27, label: "Notifications & Templates", type: "internal", destination: "/admin/notifications", parentId: "ADM-GRP-05", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-028", surface: "admin-control-center", order: 28, label: "Countries, Languages & Currencies", type: "internal", destination: "/admin/markets", parentId: "ADM-GRP-06", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-029", surface: "admin-control-center", order: 29, label: "Tax, Legal & Marketplace Policies", type: "internal", destination: "/admin/policies", parentId: "ADM-GRP-06", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-030", surface: "admin-control-center", order: 30, label: "Trust, Safety, Risk & Fraud", type: "internal", destination: "/admin/trust", parentId: "ADM-GRP-06", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-031", surface: "admin-control-center", order: 31, label: "System Settings & Platform Health", type: "internal", destination: "/admin/system", parentId: "ADM-GRP-06", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-032", surface: "admin-control-center", order: 32, label: "Audit Logs, Security & Compliance", type: "internal", destination: "/admin/audit", parentId: "ADM-GRP-06", visibility: adminAccess, enabled: true, implemented: false },
  { id: "FTR-SHOP-001", surface: "footer-shop", order: 1, label: "All Categories", type: "internal", destination: "/categories", visibility: anyUser, enabled: true, implemented: true },
  { id: "FTR-SHOP-002", surface: "footer-shop", order: 2, label: "All Shops", type: "internal", destination: "/shops", visibility: anyUser, enabled: true, implemented: true },
  { id: "FTR-SHOP-003", surface: "footer-shop", order: 3, label: "Brands", type: "internal", destination: "/brands", visibility: anyUser, enabled: true, implemented: true },
  { id: "FTR-SHOP-004", surface: "footer-shop", order: 4, label: "Offers", type: "internal", destination: "/offers", visibility: { ...anyUser, conditions: ["offers.active"] }, enabled: true, implemented: false },
  { id: "FTR-SELL-001", surface: "footer-sell", order: 1, label: "Become a Seller", type: "internal", destination: "/seller/apply", visibility: anyUser, enabled: true, implemented: true },
  { id: "FTR-SELL-002", surface: "footer-sell", order: 2, label: "Seller Guidelines", type: "internal", destination: "/seller/guidelines", visibility: anyUser, enabled: true, implemented: false },
  { id: "FTR-SUPPORT-001", surface: "footer-support", order: 1, label: "Help Center", type: "internal", destination: "/help", visibility: anyUser, enabled: true, implemented: false },
  { id: "FTR-SUPPORT-002", surface: "footer-support", order: 2, label: "Contact Us", type: "internal", destination: "/contact", visibility: anyUser, enabled: true, implemented: false },
  { id: "FTR-SUPPORT-003", surface: "footer-support", order: 3, label: "Track Order", type: "internal", destination: "/track-order", visibility: anyUser, enabled: true, implemented: false },
  { id: "FTR-SUPPORT-004", surface: "footer-support", order: 4, label: "Report an Issue", type: "internal", destination: "/report-issue", visibility: anyUser, enabled: true, implemented: false },
  { id: "FTR-SUPPORT-005", surface: "footer-support", order: 5, label: "Grievance / Complaint", type: "internal", destination: "/grievance", visibility: anyUser, enabled: true, implemented: false },
  { id: "FTR-LEGAL-001", surface: "footer-legal", order: 1, label: "Terms of Service", type: "internal", destination: "/legal/terms", visibility: anyUser, enabled: true, implemented: false },
  { id: "FTR-LEGAL-002", surface: "footer-legal", order: 2, label: "Privacy Policy", type: "internal", destination: "/legal/privacy", visibility: anyUser, enabled: true, implemented: false },
  { id: "FTR-LEGAL-003", surface: "footer-legal", order: 3, label: "Cookie Policy", type: "internal", destination: "/legal/cookies", visibility: anyUser, enabled: true, implemented: false },
  { id: "FTR-LEGAL-004", surface: "footer-legal", order: 4, label: "Prohibited Items", type: "internal", destination: "/legal/prohibited-items", visibility: anyUser, enabled: true, implemented: false },
  { id: "FTR-LEGAL-005", surface: "footer-legal", order: 5, label: "Accessibility", type: "internal", destination: "/accessibility", visibility: anyUser, enabled: true, implemented: false },

];

export type NavGroup = {
  id: string;
  surface: NavSurface;
  parentId?: string;
  order: number;
  label: string;
  visibility: NavVisibility;
  enabled: boolean;
  implemented: boolean;
};


export const navigationGroups: readonly NavGroup[] = [
  { id: "ACC-GRP-01", surface: "customer-account", order: 1, label: "Shopping activity", visibility: accountAccess, enabled: true, implemented: false },
  { id: "ACC-GRP-02", surface: "customer-account", order: 2, label: "Account & privacy", visibility: accountAccess, enabled: true, implemented: false },
  { id: "SELL-GRP-01", surface: "seller-portal", order: 1, label: "Workspace", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-GRP-02", surface: "seller-portal", order: 2, label: "Catalogue & Inventory", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-GRP-03", surface: "seller-portal", order: 3, label: "Orders & Service", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-GRP-04", surface: "seller-portal", order: 4, label: "Growth & Finance", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "SELL-GRP-05", surface: "seller-portal", order: 5, label: "Settings", visibility: sellerAccess, enabled: true, implemented: false },
  { id: "ADM-GRP-01", surface: "admin-control-center", order: 1, label: "Experience & Catalogue", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-GRP-02", surface: "admin-control-center", order: 2, label: "Users & Merchants", visibility: adminAccess, enabled: true, implemented: true },
  { id: "ADM-GRP-03", surface: "admin-control-center", order: 3, label: "Commerce & Operations", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-GRP-04", surface: "admin-control-center", order: 4, label: "Finance & Marketing", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-GRP-05", surface: "admin-control-center", order: 5, label: "Content & Integrations", visibility: adminAccess, enabled: true, implemented: false },
  { id: "ADM-GRP-06", surface: "admin-control-center", order: 6, label: "System & Trust", visibility: adminAccess, enabled: true, implemented: false },
];

/**
 * Checks whether a registered item may appear in a menu for this context.
 * This is a presentation filter only; it is not authentication or authorization.
 * It intentionally does not require the destination to be implemented so menu
 * shells can show planned entries with a non-interactive "Coming soon" state.
 */
export function isNavigationEligible(item: NavItem | NavGroup, context: NavContext = {}): boolean {
  if (!item.enabled) return false;

  const visibility = item.visibility;
  const auth = context.auth ?? "guest";
  if (visibility.auth && visibility.auth !== "any" && visibility.auth !== auth) return false;
  if (visibility.roles?.length && !visibility.roles.some((role) => context.roles?.includes(role))) return false;
  if (visibility.markets?.length && (!context.market || !visibility.markets.includes(context.market))) return false;
  if (visibility.locales?.length && (!context.locale || !visibility.locales.includes(context.locale))) return false;
  if (visibility.conditions?.some((condition) => context.conditions?.[condition] !== true)) return false;

  if ("schedule" in item && item.schedule) {
    const now = (context.now ?? new Date()).getTime();
    if (item.schedule.from && now < Date.parse(item.schedule.from)) return false;
    if (item.schedule.to && now > Date.parse(item.schedule.to)) return false;
  }

  return true;
}

export function isNavigationItemVisible(item: NavItem | NavGroup, context: NavContext = {}): boolean {
  return item.implemented && isNavigationEligible(item, context);
}

export function getRegisteredNavigationItems(surface: NavSurface): NavItem[] {
  return storefrontNavigation.filter((item) => item.surface === surface).sort((a, b) => a.order - b.order);
}

export function getRegisteredNavigationGroups(surface: NavSurface): NavGroup[] {
  return navigationGroups.filter((group) => group.surface === surface).sort((a, b) => a.order - b.order);
}

export function getNavigationGroups(surface: NavSurface, context: NavContext = {}): NavGroup[] {
  return getRegisteredNavigationGroups(surface).filter((group) => isNavigationItemVisible(group, context));
}

export type NavigationMenuGroup = {
  group?: NavGroup;
  items: NavItem[];
};

export function getNavigationMenu(surface: NavSurface, context: NavContext = {}): NavigationMenuGroup[] {
  const eligibleGroups = getRegisteredNavigationGroups(surface).filter((group) => isNavigationEligible(group, context));
  const eligibleGroupIds = new Set(eligibleGroups.map((group) => group.id));
  const eligibleItems = getRegisteredNavigationItems(surface)
    .filter((item) => isNavigationEligible(item, context))
    .filter((item) => !item.parentId || eligibleGroupIds.has(item.parentId));

  const grouped: NavigationMenuGroup[] = eligibleGroups.map((group) => ({
    group,
    items: eligibleItems.filter((item) => item.parentId === group.id),
  })).filter((entry) => entry.items.length > 0);

  const ungrouped = eligibleItems.filter((item) => !item.parentId);
  if (ungrouped.length > 0) grouped.unshift({ group: undefined, items: ungrouped });
  return grouped;
}

export function getNavigationItems(surface: NavSurface, context: NavContext = {}): NavItem[] {
  const visibleGroupIds = new Set(getNavigationGroups(surface, context).map((group) => group.id));
  return getRegisteredNavigationItems(surface)
    .filter((item) => isNavigationItemVisible(item, context))
    .filter((item) => !item.parentId || visibleGroupIds.has(item.parentId));
}
