# Manticore — Marketplace Product & Operations Blueprint

Status: owner-directed product blueprint; source of truth for future product planning  
Last updated: 2026-11-29  
Product: Manticore — AI-powered multi-vendor marketplace  
Tagline: One Marketplace. Endless Possibilities.

## 1. Product vision and non-negotiable principles

Manticore is intended to become a robust, international-ready multi-vendor marketplace, not a decorative storefront or a collection of disconnected pages. It must connect customer discovery, seller commerce, marketplace operations, and platform-owner control.

The owner knows the product intent but should not be required to inspect code or diagnose technical defects. ChatGPT acts as technical lead and performs continuous self-review as documented in docs/SELF_REVIEW_PROTOCOL.md.

Principles:
1. Build functional workflows, not placeholder pages or decorative buttons.
2. Homepage is the primary discovery experience. Do not add redundant top-level Discover or Products pages merely to create navigation labels.
3. Customers must be able to discover the complete eligible catalogue and every approved, active, publicly visible shop through search and directories; homepage modules are selections, never the entire database.
4. Product, shop, brand, seller/business and category facts must come from authoritative marketplace records.
5. The admin should be able to operate and configure routine marketplace functions without a developer, within secure permissions.
6. Design for international expansion from the data and service boundaries, but enable each market only after its legal, financial, fulfilment and support requirements are configured and tested.
7. Start with a modular monolith and staged delivery; do not implement every future capability at once or introduce microservices without evidence.
8. Use small, exact-path, dependency-aware batches; preserve current working paths and inspect the actual repository before every change.
9. No false trust signals: never fabricate counts, ratings, reviews, sales, popularity, inventory, shop verification, delivery promises, ad performance or integration status.
10. AI interprets typed search intent; the catalogue/database supplies facts. No OCR or text-to-speech.

## 2. Marketplace entities and relationships

Keep these concepts distinct in the data model:
- Customer/account: person or organization using the marketplace.
- Seller: approved account or organization responsible for selling.
- Shop/storefront: customer-facing seller shop; a seller may have multiple shops only if the business rules permit.
- Business profile: organization identity and business discovery attributes, where supported.
- Brand: product brand; not the same as seller or shop.
- Product: catalogue identity and specifications.
- Listing/offer: seller-specific sale of a product, including price, condition, stock, shipping and listing status. Decide whether product and seller listing are separate entities before catalogue implementation.
- Category: dynamic hierarchical taxonomy with category-specific attributes and rules.
- Order, order item snapshot, payment, refund, shipment, return, settlement and payout: separate records with lifecycle and audit history.
- Campaign, coupon, ad campaign, ad placement, impression, click and attribution: separate marketing/ad records.
- Market: configured country/region with currency, language, tax, payment, shipping, restrictions and policies.

Do not collapse seller, shop, brand and business into one field or assume every seller has only one shop.

## 3. Customer-facing navigation

### Desktop primary controls
- Manticore logo/home.
- Delivery destination / market selector.
- Global search with product, shop, brand and supported business scopes.
- All Categories mega menu.
- Offers / deals (only actual active promotions).
- All Shops directory.
- Sell on Manticore.
- Account.
- Orders.
- Cart.

The header can use compact primary and secondary rows. Exact placement may be responsive, but functions must remain discoverable.

### Navigation that should not be top-level by default
Discover, Products, New Arrivals, Best Sellers, Recommended, Featured Shops and similar labels are homepage modules, category shortcuts, filters or campaign destinations unless a distinct functional purpose is demonstrated. The homepage itself is the discovery hub.

### Mobile
Use a compact responsive header and bottom navigation such as Home, Categories, Search, Cart and Account. Search should focus immediately when invoked. Category navigation should be keyboard accessible and usable as a full-screen/slide-over panel. Orders, Shops, Offers and Sell remain reachable from suitable menus.

### Customer account
- Profile and organization information.
- Addresses and delivery locations.
- Orders and tracking.
- Returns, refunds and cancellations.
- Wishlist/saved products and shops.
- Recently viewed.
- Payment methods/tokenized provider references (never raw card data).
- Coupons/rewards, if implemented.
- Reviews and questions.
- Notifications/preferences.
- Security, sessions and privacy.
- Language, region, currency and measurement preferences.
- Sign out and account closure request.

Only show actions that are applicable to the customer's actual state.

## 4. Homepage: dynamic marketplace discovery

The homepage must clearly expose products, categories, shops and business identities and must be manageable by the owner through a homepage/experience manager.

Potential configurable sections:
- Search and delivery destination.
- All Categories / category tiles.
- Active campaign banners and offers.
- Shop by category rows.
- Product rows based on real rules: newly listed, relevant, recently viewed, curated, category-specific, or genuinely popular based on a defined metric.
- Featured/verified shops (only when criteria are met).
- Brand collections.
- Shop/business discovery and links to the complete directory.
- Sponsored placements, clearly labeled and only when ad system is active.
- Seasonal or regional collections.
- Seller invitation.
- Customer trust/help information and footer.

Every module must have a defined source and eligibility rule. Sources may be admin-curated records, catalogue queries, active campaigns, category/shop records or supported recommendation services. Empty modules should hide, collapse or display a truthful empty state; never fill them with fabricated listings.

### Homepage/Experience Manager
Admin functions:
- Create, edit, duplicate, reorder, enable/disable and remove sections.
- Select section type/layout and responsive behavior.
- Configure title, subtitle, image, destination and accessible text.
- Select category, products, shops, brands or campaigns, or configure a safe query rule.
- Set start/end schedule and market/locale visibility.
- Draft, preview, publish and rollback/version history.
- Preview desktop/mobile and relevant market.
- Validate broken links, unavailable products, expired campaigns and missing images before publishing.
- Publish atomically and retain previous published version for rollback.

Homepage is not the complete catalogue. All eligible records remain discoverable through search and directories.

## 5. Categories and product taxonomy

Use an admin-managed hierarchical taxonomy; do not hardcode a finite category list into UI source. Support parent/child categories and future nested levels, translations, slugs, ordering, visibility, market restrictions, category images, SEO, listing forms, attribute sets and filter configuration.

Initial broad families to seed/consider (not a complete or immutable taxonomy):
- Electronics; Computers & IT; Mobile devices and accessories; Audio/video/cameras.
- Home appliances; Home & living; Furniture; Kitchen & dining; Lighting; Décor.
- Fashion/apparel; footwear; bags/luggage; jewellery/watches/accessories.
- Beauty/personal care; health/wellness; medical and dental equipment.
- Industrial/scientific; machinery; tools; fasteners; instruments; components.
- Automotive/transport parts and accessories.
- Building/construction; hardware; plumbing; electrical supplies.
- Agriculture/farming; irrigation; farm tools/equipment.
- Food/grocery; packaged foods; pantry; beverages (subject to local rules).
- Office/business supplies; commercial equipment.
- Books/education; toys/baby; sports/fitness; outdoor/camping.
- Garden/plants; pets/animal care; arts/crafts/hobbies; musical instruments.
- Digital products/licences, only where legally and operationally supported.
- Collectibles/specialty/other categories as policy permits.

Category configuration should include:
- Display names, localized names, slug, hierarchy, icon/image, sort order and activation.
- Required/optional product attributes and validation.
- Search facets, filters, sorting and units.
- Seller/listing eligibility and moderation rules.
- Restricted/prohibited product policy links.
- Market/country availability and required disclosures.
- SEO metadata and structured-data rules.
- Homepage placements and listing form schema.

Examples: footwear requires size/fit/material/colour/target; dental equipment needs technical specifications and safety/compliance fields; fasteners need dimensions, thread, material and grade. Attribute sets must be category-specific, typed, searchable and unit-aware.

## 6. Products, catalogue and listings

Catalogue functions:
- Product creation/editing, drafts, approval, publication, suspension and archive.
- Product variants, SKU/GTIN/MPN where applicable, brand, category and attributes.
- Image/media gallery, accessibility alt text and safe upload validation.
- Seller-specific listing/offer, condition, price, currency, stock, shipping and status.
- Duplicate detection and product/listing relationship rules.
- Bulk import/export with validation, error report and rollback-safe processing.
- Product compliance, restricted goods and moderation.
- Listing history and audit.
- Product detail must show authoritative seller, price, availability, specifications, delivery/returns information and purchase controls.
- Product card actions and links must lead to working destinations; no fake stars or badges.

Do not assume a single seller's offer is the entire product. Multi-seller offers and variant selection need deliberate design.

## 7. Shops, brands and business discovery

All approved and active public shops must be available in a complete, paginated, searchable directory—not only homepage featured cards.

Directory/search dimensions may include shop name, seller/business name, brand, category, location/market, verified status and supported attributes. Do not expose private seller details.

Shop storefront capabilities:
- Public shop identity, logo/banner, description and eligible verification status.
- Shop catalogue, category navigation and search within shop.
- Active offers, product availability and seller policies.
- Shipping/returns information by market.
- Ratings/reviews only when supported by authentic records and defined rules.
- Follow/save shop, where implemented.
- Contact seller through a safe, moderated communication workflow, where enabled.
- Seller's other shops only if public and permitted.

Admin can approve, feature, unfeature, edit permitted public metadata, suspend/reactivate, review reports and configure shop visibility. Changes must be audited.

## 8. Seller experience and operations

Public Sell entry: seller information, requirements, onboarding, application status and support.

Seller portal modules:
- Overview and actionable tasks.
- Seller profile, organization and verification documents.
- Shop creation/settings and permitted multi-shop management.
- Product catalogue/listings, variants and bulk operations.
- Inventory, stock adjustments and inventory movement history.
- Orders, picking/packing/fulfillment and shipping labels where provider-supported.
- Cancellations, returns and customer messages under policy.
- Promotions/coupons and advertising account.
- Sales analytics and downloadable reports.
- Payments, commissions, settlements, payout status and statements.
- Seller performance and policy notifications.
- Team members and granular roles, if supported.
- Help, tickets and announcements.

Seller data access must be tenant-scoped server-side. A seller must never access another seller's private orders, inventory, customer data or financial records.

## 9. Admin Control Center — platform operating system

Admin must be comprehensive, modular, searchable and permission-based. It should allow the owner/authorized operators to control routine business operations without code changes while preserving safe technical boundaries.

### Admin navigation domains
1. Command center/platform overview.
2. Homepage & experience manager.
3. Theme, branding and design system.
4. Navigation, menus and footer.
5. Categories, attributes and taxonomy.
6. Products, catalogue and listing moderation.
7. Shops, brands and business profiles.
8. Sellers, applications and verification.
9. Customers and customer groups.
10. Orders, fulfillment and order exceptions.
11. Inventory and stock operations.
12. Cart, checkout and commerce configuration.
13. Payment providers, methods and transaction operations.
14. Commissions, platform fees, settlements and payouts.
15. Shipping zones, carriers, delivery, returns and refunds.
16. Promotions, coupons, campaigns and pricing rules.
17. Advertising, sponsored products/shops and placements.
18. Search, synonyms, ranking and AI search controls.
19. Reviews, Q&A, reports and moderation.
20. Content, CMS, SEO, redirects and media library.
21. Integrations center (Google, Meta and other providers).
22. Analytics, dashboards, scheduled reports and exports.
23. Support tickets, communication and notification templates.
24. Markets, countries, languages, currencies and localization.
25. Tax, legal, policies and product restrictions.
26. Trust, safety, fraud/risk and dispute management.
27. Users, roles, permissions and staff access.
28. System configuration, feature flags and maintenance.
29. Platform health, jobs, webhooks, logs and monitoring.
30. Security, audit trail, backups and recovery status.

Admin menus are domains; actual implementation should be decomposed into specific screens/actions and delivered in dependency order.

### Admin operation contract
For each configurable feature define:
- Who may view/change/approve/publish it.
- Current value, status and scope.
- Validation and safe defaults.
- Preview/test mode where applicable.
- Save/draft/publish/rollback behavior.
- Audit event (actor, action, target, time, reason and before/after where safe).
- Error and recovery handling.
- API/service/data ownership.
- Tests and acceptance criteria.

High-impact operations (payment/live mode, payout, tax, access control, deleting records, market activation, secrets, bulk changes) require stronger permissions, confirmation, idempotency and/or dual approval where appropriate.

## 10. Theme, branding and design configuration

Admin-configurable design system should support approved tokens and components, not arbitrary unrestricted scripts/CSS:
- Marketplace name, logo, favicon and brand assets.
- Brand palette and semantic colors.
- Approved font families, weights and typography scale.
- Heading/body/UI fonts, line-height and responsive type sizes.
- Header/footer layout, navigation visibility and approved content blocks.
- Button, card, spacing, border, radius and grid density tokens.
- Product card/media aspect ratio and responsive layout.
- Market-specific theme/locale if required.
- Accessibility contrast checks and reduced-motion respect.
- Draft/preview/publish, version history and rollback.

Uploaded fonts/assets require file type/size validation, licensing confirmation and safe storage. A theme change must not permit script injection or compromise checkout/security-critical UI.

## 11. Advertising and seller monetization

Admin advertising controls:
- Ad products, inventory and placements.
- Sponsored product/shop campaigns.
- Banner and campaign placements.
- Seller eligibility and campaign approval.
- Targeting by approved category/market/context.
- Budget, bid, spend limits, schedule and pause/stop.
- Impression/click/conversion definitions and attribution windows.
- Billing, invoices and campaign reports.
- Ad moderation, fraud/invalid traffic monitoring and disputes.
- Placement density, disclosure and organic-ranking separation.

Sponsored results must be conspicuously disclosed and distinguishable from organic results. Ads must not silently override relevance, safety or listing eligibility. No ad revenue, impressions or conversion data may be fabricated.

## 12. Integrations Center

Integrations are provider adapters with explicit status and scoped permissions. Potential categories/providers include:

### Google
- Analytics (GA4)
- Search Console
- Merchant Center/product feed
- Ads conversion measurement
- Google sign-in
- reCAPTCHA
- Maps/address tools if required
- Tag Manager only if approved by the privacy/tracking architecture

### Meta
- Meta Pixel
- Conversions API
- Product catalogue/feed
- Ads attribution
- Facebook/Instagram login only if supported

### Other provider categories
- Payment gateways and alternative payment methods.
- Email, SMS and push providers.
- WhatsApp Business messaging.
- Shipping, carrier, fulfillment and tracking.
- Tax calculation and invoicing.
- Currency/FX data.
- Media/object storage and image processing.
- Search/indexing, analytics and monitoring.
- ERP, PIM, WMS, CRM and accounting.
- Affiliate/referral services.
- External catalogue feeds, webhooks and public/private APIs.

Each integration should expose: connect/authorize, disconnect/revoke, setup, scope/permission summary, sandbox/test, connection status, last success, sync controls, errors/logs, health, retry and safe credential replacement. Secrets must be encrypted server-side, masked after saving, never committed, logged or sent to client components. Use official APIs and OAuth/token flows where supported. Consent and privacy rules apply to analytics and advertising.

## 13. Payments and financial operations

Admin payment controls:
- Provider connection and sandbox/live mode.
- Enable/disable payment methods by market/currency/order eligibility.
- Transaction lookup and reconciliation.
- Payment failures, retries and disputes.
- Refund approvals and provider status.
- Webhook health, signature verification and idempotency.
- Seller commission/fee rules and effective dates.
- Seller settlement/payout status and statements.
- Financial exports and accounting reconciliation.

Do not store raw card data. Use provider-hosted/tokenized payment flows and maintain immutable transaction/order references. Live provider credentials, actual transactions and payout actions require owner authorization and sandbox verification first.

## 14. Search and AI search controls

Admin search tools:
- Search provider/index status and rebuild operations.
- Synonyms, spelling normalization and brand aliases.
- Category and attribute mapping.
- Filter/facet configuration.
- Ranking/relevance controls and safe boosts.
- Search analytics, zero-result and failed-query reports.
- Test query workbench and quality evaluation set.
- AI provider/model configuration where approved.
- Request budgets, rate limits, usage/cost monitoring and fallback.
- AI output schema/version and allowlist.
- Search index synchronization and stale-record monitoring.

AI search remains a typed-query interpreter. It cannot fabricate results, read arbitrary private data, mutate listings or bypass normal visibility/authorization. Database/search service returns factual results; conventional search remains available if AI fails.

## 15. Content, SEO and communications

Content/admin functions:
- CMS pages and help content.
- Homepage/landing/campaign content.
- SEO metadata, canonical rules and structured data.
- Sitemap/robots controls and redirects.
- Media library and asset lifecycle.
- Email/SMS/push templates with localization and preview.
- Notification rules, transactional vs marketing consent and unsubscribe controls.
- Seller/customer announcements and support knowledge base.

Only safe, approved content may be published. Bulk edits should be previewable and reversible.

## 16. International markets and localization

International capability must be modeled, not simulated by a currency dropdown.

Market configuration includes:
- Country/region, market status and domain/path strategy.
- Language, translation workflow and fallback.
- Currency, precision, formatting and FX source/time.
- Time zone, date/time and measurement units.
- Tax/VAT/GST configuration and invoice rules.
- Payment methods/providers and settlement currency.
- Shipping zones, carriers, delivery promises and return routes.
- Seller verification, business documents and local eligibility.
- Product restrictions, import/export requirements and disclosures.
- Consumer policies, privacy/consent and support language.
- Catalogue/category availability and translated attributes.
- Market-specific homepage content and promotions.

Do not activate a market until its operational checklist is complete. Currency conversion display does not by itself authorize charging or settling in that currency. Taxes and legal rules require qualified review.

## 17. Trust, safety, privacy and security

- Seller/business verification workflow and document retention controls.
- Product/listing review and restricted-category enforcement.
- Counterfeit/unsafe product reporting and takedown/appeal.
- Customer/seller dispute and case management.
- Authentic review rules and moderation.
- Fraud/risk signals, rate limits and account protection.
- Data minimization, access controls, retention and deletion workflows.
- Audit logs for admin/seller sensitive actions.
- Secure secrets, webhook verification, backups and restore tests.
- Admin and seller role-based access with least privilege.
- No public exposure of private contact, documents or customer order data.

## 18. Analytics and platform health

Owner/admin dashboards may report, when backed by reliable data:
- Catalogue/listing health.
- Active shops/sellers and onboarding funnel.
- Orders, gross merchandise value and platform revenue with precise definitions.
- Search usage, relevance, zero-result queries.
- Category/shop/product performance.
- Advertising performance and attribution.
- Payments, refunds, settlement and payout status.
- Inventory/stock errors and fulfillment exceptions.
- Customer support and trust/safety queue.
- Integration, job, webhook and platform health.

Every metric needs a definition, date/market scope, source and refresh timestamp. Exports must respect permissions and privacy.

## 19. Roles and permission model

Potential staff roles: Super Admin, Marketplace Operations, Seller Operations, Catalogue Manager, Content/Experience Manager, Advertising Manager, Finance Manager, Customer Support, Trust & Safety, Analyst and Technical Administrator.

Permissions should be action- and scope-based: view, create, edit, approve, publish, suspend, export, configure and manage access. Role names alone are not sufficient; server-side checks are mandatory. Sensitive changes must be audited.

## 20. Functional completion standard

A menu/button is not complete until it has:
- Correct role and route/screen.
- Working user interaction and feedback.
- Validated server-side operation/API/service.
- Correct data read/write and ownership checks.
- Loading, empty, success and error states.
- Accessibility and responsive behavior.
- Tests for success, failure and security boundaries.
- Documentation, manifest status and review evidence.

No dead links, fake controls, placeholder success messages or silently nonfunctional integration settings should be considered done.

## 21. Delivery sequence and dependencies

1. Reconcile project documents and product decisions; preserve existing foundation.
2. Correct storefront/navigation and demo-data honesty; homepage experience specification.
3. Select database, environment, validation, logging and testing architecture.
4. Implement catalogue taxonomy, products/listings and category attributes.
5. Implement seller/shop/business identity and approval/visibility.
6. Implement conventional product/shop search and complete directories.
7. Add typed AI search on top of conventional search.
8. Add authentication, customer account and seller portal/ownership.
9. Add inventory, cart, checkout, order snapshots and stock reservation.
10. Add payment sandbox, order lifecycle, shipping/returns and finance operations.
11. Add admin foundations: RBAC, audit, configuration framework, then catalogue/seller/order operations.
12. Add homepage builder, CMS, theme tokens, markets/localization and integrations center.
13. Add advertising, sponsored placements, analytics and seller monetization.
14. Harden, test, deploy and activate markets only after readiness review.

This sequence may be refined as dependencies are inspected. Admin should be built incrementally alongside the domain it manages rather than postponed as one giant final project.

## 22. Scope boundary

This blueprint is comprehensive planning guidance, not a promise that all features will be launched at once. Paid providers, account connections, live payment/payouts, legal/tax choices, market activation and irreversible actions require explicit owner decisions. Implementation must follow the exact-path manifest and mandatory self-review protocol.

## 23. Related source documents

- docs/PROJECT_SPEC.md — core product and technical constraints.
- docs/PROJECT_MANIFEST.md — exact path/batch authority.
- docs/MASTER_STATE.md — current verified repository state.
- docs/ARCHITECTURE.md — technical boundaries and request flow.
- docs/ARCHITECTURE_DECISIONS.md — accepted/proposed decisions.
- docs/DEPENDENCY_MAP.md — dependency sequence.
- docs/SELF_REVIEW_PROTOCOL.md — mandatory continuous self-review.
- docs/BUILD_ROADMAP_AND_PROMPTS.md — owner-provided build roadmap.

## 24. Navigation, menu registry and route completion contract (owner-confirmed)

The storefront navigation is a product system, not a few hardcoded links. The menu structure must be planned against the full marketplace experience and implemented incrementally. A Categories link or category page alone does not mean the navigation system is complete.

### Customer-facing menu inventory

Desktop header and accessible menus should provide these capabilities in a deliberate responsive arrangement:
- Home/logo.
- Delivery destination / market selector, once market/address capability exists.
- Global search with product, shop, brand and supported business scopes.
- All Categories: complete hierarchical category menu and category/subcategory destinations.
- Offers: only active, eligible promotion/campaign destinations.
- All Shops: complete public shop directory, not a hand-picked subset.
- Business directory: only when the business-profile domain exists and has eligible public records.
- Sell on Manticore: seller information and onboarding/application workflow.
- Account: sign-in/profile, addresses, preferences, security and applicable account actions.
- Orders: order history and tracking for authenticated customers.
- Cart: actual cart state and checkout entry only when implemented.
- Help/support and policy links in utility/footer navigation.

Do not add redundant top-level Discover or Products destinations by default. Product discovery belongs in the homepage, category pages, search results, shop storefronts and campaign destinations. A separate Products route may remain as a catalogue endpoint without becoming a redundant primary menu item.

### Menu item data and behavior contract

Each menu item, including admin-configurable items, must define:
- Stable identifier and type: route, category, shop, campaign, approved external URL, action or submenu.
- Localized visible label, accessible name, optional approved icon and display order.
- Destination/handler, required role/authentication and market/locale visibility.
- Desktop/mobile placement and submenu behavior.
- Active/selected state and keyboard/focus behavior.
- Eligibility and publication status; unavailable destinations must not appear as active links.
- Optional schedule for time-bound campaigns/content.

Every visible item must have a valid destination or working action. No dead routes, fake login/cart destinations, decorative buttons or empty placeholders may be represented as completed. If a capability is not implemented, omit it or provide a truthful informational/onboarding page.

### Menu administration

The future Navigation & Menus admin module should allow authorized staff to:
- Manage header, category menu, mobile navigation, account menu, seller navigation and footer separately.
- Add, edit, reorder, nest, enable/disable and schedule supported entries.
- Choose validated destination types; resolve categories, shops and campaigns by record ID where possible.
- Set locale/market visibility and accessible labels.
- Preview desktop/mobile and draft changes before publication.
- Validate destination availability, permissions and required labels before publishing.
- Publish a version, retain history and roll back.
- Preserve mandatory legal, privacy, safety and account-security links according to policy.

Menu configuration is data-driven, but must not allow arbitrary JavaScript, unsafe HTML, unrestricted external redirects or permission bypass. Hiding an admin menu is not access control; server-side authorization remains authoritative.

### Category and shop completeness rules

- Category menus and directories draw from the complete active taxonomy, including nested categories; the homepage may feature a subset but must link to all categories.
- Every approved, active, publicly visible shop must be in the complete directory and discoverable through supported search. Homepage featured shops are editorial selections only.
- Product-type tiles lead to validated category/attribute filters and results; they must not imply a matching product exists unless the catalogue query confirms it.
- Shops, brands, sellers and business profiles remain separate domain entities and appear only according to public visibility rules.
- Search, category, shop and campaign routes preserve applicable filters, market context and pagination without exposing private data.

### Homepage information architecture acceptance

The homepage must make these discovery paths easy to find using eligible records and admin-managed sections:
1. All Categories / category browsing.
2. Product discovery and category-specific product rows.
3. All Shops and featured shop selections.
4. Brands and supported business profiles.
5. Active offers/campaigns and clearly labeled sponsored placements when enabled.
6. Seller invitation and customer help/trust information.

Each section has a source rule, eligibility rule, empty-state behavior and destination. Homepage featured cards are not the complete catalogue; full directories/search remain available. Section order and visibility are controlled through the Homepage/Experience Manager with draft, preview, validation, publish and rollback.

### Menu/navigation acceptance tests

Before a navigation batch is accepted:
- Every visible link resolves to an implemented route or valid action.
- No menu entry is duplicated without a distinct user purpose.
- All active categories and public shops can be reached, not just featured records.
- Selected category/subcategory state is correct and deep-linkable.
- Search and filters produce real catalogue results or truthful no-results states.
- Desktop, mobile, keyboard, focus, escape/close and screen-reader semantics are reviewed.
- Unavailable, suspended, unpublished or market-ineligible records are excluded.
- Admin changes are permission-checked, validated, audited and versioned.
- Route/link checks and relevant tests are recorded; a successful build is not treated as visual browser verification.

## 25. Planning and implementation memory rule

Before deciding or proposing the next Manticore implementation task, read the current repository versions of docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md, docs/PROJECT_SPEC.md, docs/PROJECT_MANIFEST.md, docs/MASTER_STATE.md, docs/ARCHITECTURE.md, docs/ARCHITECTURE_DECISIONS.md, docs/DEPENDENCY_MAP.md, docs/BATCH_LOG.md and docs/SELF_REVIEW_PROTOCOL.md.

Also inspect relevant source files, routes, tests, current Git branch and CI evidence. Update the control documents when a product decision, implementation status, dependency or verification result changes. Repository documents are the durable project memory; conversational memory is a pointer, not a substitute for reading current files.


## 26. Requirements traceability and readiness status

The detailed owner acceptance requirements are indexed in `docs/REQUIREMENTS_TRACEABILITY.md`, with Section 46 as the source checklist. This ledger is for implementation planning and evidence; it does not change the product blueprint or indicate that Admin, Seller, Customer wallet, integrations, advertising or international market operations are live. Use the live manifest, dependency map and current code to select staged implementation slices.


## Section 47 additions to the operating blueprint
Operating policy must cover customs/landed-cost mode and importer responsibility per lane, HS/origin and customs document evidence, cross-border return hubs/origin/returnless policy, regional payment capability/mandates, country-specific address/tax-ID validation, financial period close and reconciliation exceptions, IP/brand/recall response, scoped support inspection/elevation, WAF/bot/abuse controls, seller warehouse allocation/carrier labels/manifests/RTO/statutory docs/staff roles, customer invoices/warranty docs/address continuity/returns/disputes/notification preferences, and conditional fleet dispatch/POD/trusted tracking. These are requirements; Phase 1 vs Phase 2 gates and unresolved decisions are defined in Section 47.


## Section 47 additions to the operating blueprint
Operating policy must cover customs/landed-cost mode and importer responsibility per lane, HS/origin and customs document evidence, cross-border return hubs/origin/returnless policy, regional payment capability/mandates, country-specific address/tax-ID validation, financial period close and reconciliation exceptions, IP/brand/recall response, scoped support inspection/elevation, WAF/bot/abuse controls, seller warehouse allocation/carrier labels/manifests/RTO/statutory docs/staff roles, customer invoices/warranty docs/address continuity/returns/disputes/notification preferences, and conditional fleet dispatch/POD/trusted tracking. These are requirements; Phase 1 vs Phase 2 gates and unresolved decisions are defined in Section 47.


## Section 47.11 operating policy additions
Define market/lane export and sanctions screening; product safety certification, lot/batch recall and seller liability/insurance; marketplace seller/platform/paid-placement/total-price/consumer-rights disclosures; chargeback representment evidence and deadlines; and seller statutory reporting. Policies and evidence must be jurisdiction-scoped, source-versioned and legally reviewed; AI is never authoritative for sanctions, safety or legal classification.


## International operating expansion — Sections 67–68
The canonical owner requirements now include a full operational international-market layer: market/legal activation evidence and consumer disclosures; customs classification, Incoterms and landed-cost quotes; regional payment capability and address/tax-ID schemas; financial period close and reconciliation; IP/counterfeit/recall; scoped support, WAF/bot and AI cost controls; sanctions/export screening and seller reporting; multi-location seller inventory, allocation, carrier/RTO, staff roles, probation/reserves, pause/offboarding and bulk imports; customer documents, split-package state, saved addresses/preferences, returns/disputes, notification consent, guest-cart/session safety, wishlist alerts; integer-minor-unit pricing, partial refund allocations and seller recovery; ambiguous payment outcome reconciliation; and safe migration recovery.

Phase 1 is a single owner-approved market/entity/language/currency pilot with durable DB, auth/RBAC, seller/listing/inventory, deterministic search, basic checkout/payment/refund/shipping/support, admin queues, audit and reconciliation visibility. Multi-market/currency, DDP/customs, regional rails, multiple warehouses, automated carrier/fleet/POD/live ETA, advanced recall/IP, customer stored-value wallet funding/transfers, ad billing, B2B credit, ERP/PIM/WMS and PWA/native apps are Phase 2/gated unless explicitly approved. Requirements are not implementation status; exact manifest paths, owner decisions and acceptance evidence are mandatory.
