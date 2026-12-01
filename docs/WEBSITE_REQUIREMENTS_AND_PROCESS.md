# Manticore — Website Requirements and Process

**Status:** Owner-approved product direction and engineering constraints  
**Added:** 2026-11-29  
**Sources incorporated:** `MARKETPLACE_BUILD_ROADMAP_AND_PROMPTS(3).md`, *Beginner's Master Build Roadmap — Multi-Vendor AI Marketplace (Complete Edition)* (18-page PDF), owner-provided marketplace operating blueprint, and the owner-provided category-navigation reference screenshot.

This document consolidates the additional requirements from the supplied materials. It supplements—not replaces—the current implementation facts in `MASTER_STATE.md`, exact-path rules in `PROJECT_MANIFEST.md`, and the detailed product blueprint in `MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md`. If source roadmap examples conflict with the actual repository, record the conflict and preserve the working code; do not blindly copy a target tree or stage number into the live project.

## 1. Product goal and non-negotiable boundaries

Manticore is intended to become a robust international multi-vendor marketplace with four connected operational areas:
1. Customer storefront and account.
2. Seller portal and shop operations.
3. Admin control center and marketplace operations.
4. Delivery operations only if Manticore later operates its own delivery fleet or service.

Sellers should eventually register, apply for shop verification, manage shop profiles, publish product listings, manage pricing and inventory, review stock movements, and fulfill orders. Customers should browse categories, search products and shops, view product details and shop storefronts, maintain a wishlist/cart, checkout, pay, track orders and contact support. Admins should moderate sellers/listings/orders, manage taxonomy and brands, configure commissions, review reports, and inspect audit records.

**AI search boundary:** understand typed natural-language product requests, convert intent into schema-validated/allowlisted search criteria, and query real catalogue/shop records. AI is not a source of catalogue truth and must never invent or alter product, shop, price, stock, rating, review, delivery-time or location facts.

**Explicit exclusions:** no OCR of product images and no text-to-speech/voice search or output. Product images are for display unless the owner explicitly changes this requirement.

## 2. Architecture and engineering rules

- Begin with a **modular monolith**; do not prematurely split into microservices.
- Current repository stack is Next.js App Router, TypeScript, Tailwind CSS and ESLint. The supplied roadmap recommends MongoDB Atlas + Mongoose, Zod, an explicitly selected Auth.js/other auth provider, cloud object storage, Vitest/Jest and Playwright. These are target choices, not permission to add dependencies immediately. Record decisions and versions in architecture/decision documents before implementation.
- Use one consistent database access approach. Multi-document inventory reservation requires a MongoDB replica set/transaction-capable deployment if MongoDB is selected.
- Pin compatible package versions; check official provider/framework documentation when introducing or changing integrations.
- Do not create all target folders/routes upfront. Add only exact manifest-approved paths when their stage is ready.
- Routes/pages call feature services; pages must not import database models or perform raw database queries.
- Shared UI components must not access server secrets, database connections or domain business logic.
- Feature modules communicate through explicit service contracts, not arbitrary imports of another feature's internals.
- Server/database/auth/security layers must not import React UI or browser-only code.
- Validate external inputs, environment variables, form bodies, query parameters and AI outputs with schemas (Zod is the roadmap's recommendation).
- Use cloud object storage via a server-side adapter for product media; do not store large images inside database documents.
- Use typed application errors, structured logs with secret/PII redaction, rate limiting, security headers, upload validation, server-side role checks and ownership checks.
- Do not silently delete or overwrite working code. Preserve user changes and explain any replacement.

## 3. Manifest-first, beginner-safe execution protocol

Before every implementation decision or code batch, read the current repository files:
`docs/PROJECT_SPEC.md`, `docs/PROJECT_MANIFEST.md`, `docs/MASTER_STATE.md`, `docs/ARCHITECTURE.md`, `docs/ARCHITECTURE_DECISIONS.md`, `docs/DATA_MODEL.md`, `docs/API_CONTRACTS.md`, `docs/DEPENDENCY_MAP.md`, `docs/AI_SEARCH_SPEC.md` when relevant, `docs/SECURITY_CHECKLIST.md`, `docs/QA_CHECKLIST.md`, `docs/BATCH_LOG.md`, `docs/SELF_REVIEW_PROTOCOL.md`, `docs/BUILD_ROADMAP_AND_PROMPTS.md`, this supplement and the Marketplace Product Operating Blueprint.

Then inspect the actual source files, current branch/tree, latest commits and relevant CI evidence. If docs conflict, stop, identify the discrepancy and reconcile before code.

Rules:
- Exact file path must be in the approved manifest before creation or modification.
- Code batches are at most 1–3 files; complex page/schema/API work should be 1–2.
- Each handoff must state exact paths, purpose, complete implementation, commands, expected result, acceptance tests, limitations/dependencies, required env vars and state/log updates.
- Do not fabricate stubs, placeholders, TODOs or omitted code unless explicitly approved.
- Stop on missing dependencies, unclear business rules or missing required context.
- Do not claim tests pass unless the command was actually run and output observed.
- Run lint, typecheck, build and relevant tests; inspect diffs and review security, accessibility, responsive behavior, edge cases and route correctness.
- Commit only verified milestones; keep secrets in local/hosting environment secrets, never Git.
- Update master state, manifest, dependency map, QA and batch log with truthful evidence.

## 4. Target route and domain map (gradual, not immediate scaffolding)

Target customer/storefront routes include homepage, search results, product details, shop storefronts, category browsing, cart and checkout. Account routes include overview, profile/address management, order list/detail and wishlist. Auth routes include login, registration and recovery. Seller routes include overview, products/listing create/edit, inventory, incoming orders, shop profile and settings. Admin routes include overview, seller/product/order moderation, category management, reports and settings. API handlers are added only with their feature. Delivery routes are deferred unless Manticore runs delivery operations.

Routes are created only after their backing data/service, authorization, empty/loading/error states and acceptance tests are ready. Never create a collection of empty pages simply to make the menu look complete.

## 5. Feature modules and service boundaries

Target modules, created as needed:
- Storefront/catalog: home, categories, brands, products, shops, search, AI search.
- Identity/seller: auth, access-control, sellers, customers, media, pricing, inventory.
- Commerce: wishlist, cart, checkout, orders, payments, shipping, returns.
- Operations: promotions, notifications, support, moderation, admin, commissions, payouts, analytics, localization.
- Server foundations: database connection/indexes, auth/session, permissions, validation, errors, logging, rate limits, security, transactions, storage, email, payments, search, jobs.

Use feature-local components/schemas/services/repositories/types/tests where useful; avoid empty folders and unnecessary tiny files.

## 6. Customer experience, category navigation and screenshot reference

The owner-provided reference screenshot shows a marketplace category mega-menu/browse page: a vertical left rail of broad category families with a clearly selected state; a large right content area titled by the selected family; a grid of visual subcategory/product-type tiles with image, concise label and generous spacing. The screenshot uses product/lifestyle imagery rather than text-only icons, a pale sidebar, clear active-category accent, and multiple subcategory columns. Treat this as a design reference, not a request to copy another company's brand or assets.

Required behavior:
- Every active category and nested subcategory must be reachable through the complete category taxonomy.
- Sidebar selection updates the right-hand content and active state; each tile links to a valid category/subcategory result route.
- Responsive mobile layout must turn the category rail into an accessible compact selector/drawer/scrollable list without hiding taxonomy.
- Keyboard navigation, focus visibility, meaningful image alt text, semantic headings and touch targets are required.
- Use licensed/owned media or generated neutral category illustrations; do not hotlink/copy proprietary marketplace imagery. Until approved imagery exists, use intentional consistent placeholders and do not claim the reference visual is finished.
- Category imagery is editorial guidance; category membership and products come from real catalogue data.
- Product listing pages must support category-specific attributes and filters, not just generic labels.

Customer navigation should include logo/home, market/delivery location when supported, global search (products/shops/brands and supported business profiles), All Categories, active Offers, All Shops, Sell on Manticore, Account, Orders, Cart, Help and policy links. Desktop may use compact header plus category row; mobile reorganizes navigation responsively. Avoid redundant top-level Discover or Products menus by default: homepage is discovery; search/category/shop/product/campaign pages are task-specific destinations.

## 7. Product taxonomy: starting global category families

Taxonomy is dynamic, nested and admin-managed—not a hardcoded permanent list. Initial family seeds include:
- Electronics; Computers & IT; Home Appliances.
- Fashion & Apparel; Home & Living; Kitchen & Dining.
- Beauty & Personal Care; Health & Medical.
- Industrial & Scientific; Automotive; Building & Construction.
- Agriculture & Farming; Food & Grocery; Office & Business Supplies.
- Books & Education; Toys & Baby; Sports & Fitness.
- Jewellery & Accessories; Luggage & Travel; Pets & Animal Care.
- Garden & Outdoor Living; Arts, Crafts & Hobbies; Musical Instruments.
- Digital Products (only eligible/legally supported); Specialty & Other.

The taxonomy must expand through admin-managed parent/child nodes, localized names, stable slugs, image/icon, order, visibility, activation, SEO, product type, required/optional attributes, filters/sort options, seller/listing eligibility, moderation rules, restricted/prohibited items, market availability, tax/compliance references and homepage placement.

Category hierarchy is recursive and must support **unlimited logical nesting depth**: administrators may create a category beneath any eligible category and continue adding child, grandchild and deeper descendants without a product-defined maximum level or hard-coded depth. The data model, APIs, validation, route generation, breadcrumbs, navigation, category selectors, seller listing forms, filters, SEO metadata, sitemap generation and admin tools must treat categories as a tree/recursive hierarchy rather than fixed fields such as level1/level2/level3. A category may have zero or many children, and any node may itself be a parent while also being assignable as a leaf where the category governance rules permit. Do not impose an arbitrary business depth limit; apply configurable operational safeguards against pathological payloads, cycles, resource exhaustion and abuse, with safe traversal and pagination/lazy loading for large trees. Such safeguards must not silently cap normal category depth or prevent an administrator from creating a deeper valid category.

Examples of category-specific schema: footwear size/colour/material/fit; dental scanners technical specifications; fasteners diameter/length/thread/material/grade. Category forms and filters derive from validated attribute definitions. Category/attribute edits must preserve old listing data and have migration/versioning strategy.

## 8. Seller, shop, brand and business distinctions

These are separate domain entities:
- Seller: person or organization operating on the platform.
- Shop: storefront/catalog presentation; a seller may have multiple shops if approved by business rules.
- Brand: brand identity attached to products.
- Business profile: broader public business identity only if supported by the business model.

All approved, active, publicly visible shops must appear in the complete directory and be searchable; homepage featured shops are only a curated subset. Search may include shop name, seller, brand, category, location and supported attributes. Shop storefronts should show catalogue, shop offers, policies and delivery information when data exists. Suspended/closed/ineligible shops and unpublished products must be excluded from public discovery.

Never claim verified, popular, top-rated, best-selling or customer-loved unless the platform has a defined, auditable data basis. Do not fabricate ratings/reviews or business information.

## 9. Admin Control Center — full target module inventory

Admin is the marketplace operating control center, not a small settings page. Target modules (build incrementally, with role/action authorization):
1. Overview & Command Center.
2. Homepage & Website Experience.
3. Design, Theme & Branding.
4. Navigation & Menus.
5. Categories & Product Taxonomy.
6. Products & Catalogue.
7. Shops, Brands & Businesses.
8. Sellers & Verification.
9. Customers & Customer Groups.
10. Orders & Fulfillment.
11. Inventory & Stock.
12. Cart, Checkout & Commerce Rules.
13. Payments & Gateways.
14. Commissions, Fees & Payouts.
15. Shipping, Delivery & Returns.
16. Promotions, Coupons & Campaigns.
17. Advertising & Sponsored Listings.
18. Search & AI Search.
19. Reviews, Ratings & Moderation.
20. Content, SEO & Media.
21. Google, Meta & Marketing Integrations.
22. Other Integrations & API Connections.
23. Analytics, Reports & Exports.
24. Support, Tickets & Communication.
25. Countries, Languages & Currencies.
26. Tax, Legal & Marketplace Policies.
27. Trust, Safety, Risk & Fraud.
28. Notifications & Templates.
29. Users, Roles & Permissions.
30. System Settings & Platform Health.
31. Audit Logs, Security & Compliance.

Admin features should expose operational states, validation, errors, activity history and safe workflows. Hiding a menu item is not authorization; server-side checks are mandatory. Sensitive or irreversible changes need confirmation/step-up authorization and immutable audit trails.

## 10. Admin-managed homepage, design and menus

Homepage Experience Manager:
- Add/remove supported section types; enable/disable/reorder; choose layout and heading/description/link.
- Select categories, products, shops, brands, campaigns or validated auto-population rules.
- Configure desktop/mobile presentation, schedules, market/locale visibility and empty-state behavior.
- Draft, preview, validate, publish, version history and rollback.
- Source modes: automatic catalogue rules, manual selection, campaign, category, shop, or validated recommendation system.
- Featured content never substitutes for complete catalogue/category/shop directories.

Design & Theme:
- Marketplace name, logo, favicon, brand colours, header/footer, button and design tokens, typography, heading/body/UI fonts, approved weights, sizes, line heights, card density, image ratio, desktop/mobile layout and optional light/dark theme.
- Fonts must be licensed/validated; uploads need type/size checks. Do not allow arbitrary CSS/JS injection.
- Draft, preview, publish, version and rollback.

Navigation manager:
- Separate header, category mega-menu, mobile/bottom navigation, account, seller and footer menus.
- Validated item types and destinations; localized labels, order, nesting, role/market visibility, schedule and accessible name.
- Validate all destinations before publication; preserve mandatory legal/security links; prevent unsafe external redirects and script injection.
- Each item must be a real route/action or be omitted until its workflow exists.

## 11. Integrations Center

Manage integrations centrally, using official APIs/OAuth where available, consent/privacy controls and least privilege.

Google candidates: Analytics 4, Search Console, Merchant Center, Ads, sign-in, reCAPTCHA, Maps/address service when required, and Tag Manager only if approved by tracking design.

Meta candidates: Pixel, Conversions API, catalogue sync and advertising attribution; customer authentication is exclusively governed by Section 72.

Other integration categories: payment gateways, email/SMS, WhatsApp Business, push, shipping/logistics, tax calculation, FX, ERP/PIM/WMS/accounting/CRM, affiliate tools, external product feeds, webhooks and marketplace APIs.

Each provider's management workflow should include connect/authorize, scopes/permissions, configure, test, status (connected/disconnected/error/expired), logs, sync/run operation, last-success health, disconnect/revoke, secret rotation and masked credential display. Secrets must be encrypted server-side and never re-displayed in full. Tracking must respect consent and market privacy rules.

## 12. Advertising and sponsored placements

Target ad operations: overview, campaign create/approval, seller ad accounts, sponsored products/shops, homepage/category/search/shop placements, inventory, targeting, budgets/spend caps, schedules, impression/click tracking, conversion attribution, billing/invoices/reports, moderation and invalid-click/abuse monitoring.

Placements can include homepage hero/banner/product row, category placement, search sponsored listing, shop sponsored section and campaign page. Admin sets eligible placements, inventory limits, ad policies and market availability. Sponsored content must be conspicuously labeled and must not secretly manipulate organic ranking. Billing, attribution and seller charging require explicit accounting definitions before implementation.

## 13. Finance, payments and international markets

Payments: gateway connection, payment-method enablement by country/order type, transactions, failures, refunds, reconciliation, signed webhook monitoring, sandbox/live controls and live activation approval.

Marketplace finance: platform/category/seller commissions, fees, refund deductions, payout schedule/status, seller statements, failed payouts, invoices and financial reporting. Financial records need immutable amount/currency snapshots and reconciliation.

Market configuration: country/region, locale/language, currency and formatting, timezone/date format, measurement units, tax/VAT/GST, payment methods, shipping zones/providers, returns, seller KYC, product restrictions, localized policies/catalogue/support and market URL/domain. Cross-border readiness also requires legal/privacy/consumer-law review. A currency selector alone is not international readiness; market activation must be gated by a checklist and explicit approval.

## 14. Search and AI Search Admin

Admin controls may include provider/model selection, provider status, request limits, cost monitoring, synonyms, category/attribute/brand mapping, relevance/ranking rules, query analytics, no-result/failure reports, fallback settings, query test console, quality evaluation and abuse/rate-limit settings.

AI produces validated intent only. The regular search service enforces permissions, eligibility and database truth. AI must not bypass catalogue status, pricing, stock, ranking policy or access controls.

## 15. Additional operations

Content/SEO/media: campaign/static/help pages, titles/descriptions, sitemap, redirects, structured metadata, media library, alt text and publication workflow.

Trust/safety: seller verification, listing moderation, restricted items, counterfeit reports, complaints/disputes, review moderation, fraud alerts, suspensions, appeals and audit history.

Analytics: sales/orders/customers/sellers, product/category/search/ad performance, revenue/commissions/payouts/refunds/inventory/geography and controlled exports.

Support/communications: tickets, customer/seller communication, templates for email/SMS/WhatsApp, notification rules, order alerts, seller/platform announcements and delivery status.

## 16. Staged implementation sequence (roadmap target; reconcile with live manifest)

The supplied roadmap defines these dependency stages:
0. Project control docs and source-of-truth files.
1. App setup and responsive visual foundation.
2. Database/server foundation.
3. Authentication, sessions and server-side role/ownership guards (must precede protected seller/admin operations).
4. Product/category schemas, catalogue, safe media and seller listing foundation (the exact source roadmap numbers differ; reconcile before scheduling).
5. Seller/shop onboarding, approval and ownership.
6. Seller listings and inventory.
7. Deterministic database search, filters, sort and pagination.
8. AI natural-language search through validated filters and existing search service.
9. Customer profile, addresses, wishlist and cart.
10. Checkout, order snapshots, atomic inventory reservation and payment/webhook flow.
11. Admin moderation, taxonomy, commissions, reports and audit.
12. Shipping, returns, support and notifications.
13. Security/performance/accessibility hardening, backup/restore, monitoring, legal review and pilot launch.

**Stage-number reconciliation:** the attached PDF places auth/role guards early and includes separate product/catalog, seller/inventory and search stages; the Markdown guide has a shorter/differently numbered outline. Do not silently renumber completed work. Preserve the dependency order and map stage names to the current manifest. The next code batch is decided from actual current state, not this target sequence alone.

## 17. Mandatory QA/security gates (17)

1. Seller tenant isolation: Seller A cannot read/change/delete Seller B's private listings, inventory logs, orders or shop settings.
2. Customer privacy isolation: Customer A cannot access Customer B's private profile, cart, wishlist or orders.
3. Moderation visibility: unapproved/suspended shops and listings never appear publicly.
4. AI output schema enforcement: strict schema and allowlisted filters.
5. Zero AI hallucination: AI cannot create/alter catalogue, price, stock, reviews or orders.
6. AI fallback/prompt-injection resilience: malformed, timed-out, adversarial or unavailable AI falls back safely or reports a clear error.
7. Live database accuracy: search/cart checks reflect current records, price and stock.
8. Upload security: MIME/size validation, safe filename handling and secure object storage.
9. XSS/NoSQL injection protection for user content and query inputs.
10. Concurrency/oversell prevention for last-unit checkout.
11. Reservation timeout release on failed/cancelled/expired payment.
12. Payment webhook idempotency against duplicate/replay events and duplicate payout/stock effects.
13. Immutable order snapshots for product, variant, seller, price and commission at purchase.
14. Secret/bundle hygiene: credentials never in Git or browser bundle.
15. Rate limiting and schema validation for auth, search/AI, uploads and checkout.
16. Immutable audit logging for critical actions plus clean lint/typecheck/build gate.

17. Security and marketplace-integrity gates must also cover: complaint/grievance deadlines and privacy; notice/report/appeal workflow; buyer-seller message/thread tenant isolation and attachment safety; consent-gated analytics/ads; seller/product disclosure validation; price-history and discount evidence; ranking/sponsored-label transparency; dark-pattern review; seller scorecard fairness/minimum sample and appeal; and market-specific regulatory acceptance. These are acceptance requirements, not claims that current code already passes them. Each is implemented/tested at the relevant stage.

## 18. Owner-provided visual reference interpretation

The uploaded category page screenshot is a visual reference showing:
- Left vertical category selector with distinct selected state.
- Main heading for selected category.
- Spacious multi-column subcategory grid.
- Product/lifestyle image above each subcategory label.
- Light neutral rail, subtle dividers and a clear accent marker.
- Labels that may wrap but remain legible.

Acceptance: responsive, accessible, real category links, image assets with rights/alt text, selected state synchronized to content, complete category directory. The screenshot does not authorize copying third-party brand logos, exact assets or proprietary UI artwork.

## 19. Required documentation and current-state discipline

The following docs must remain synchronized: project spec, manifest, master state, architecture, architecture decisions, data model, API contracts, AI search spec, dependency map, security checklist, QA checklist, release checklist, batch log, roadmap, product operating blueprint and self-review protocol.

After any change, update only relevant docs with observed facts. Preserve historical log entries. Record blockers, dependencies, risks, migrations/indexes, environment variables and next approved batch. A successful build does not prove browser visual behavior, business readiness or production integration.


---

## 20. Source authority, precedence and conflict resolution

Use this document as the expanded owner requirements reference, not as a substitute for the live implementation or exact manifest.

Precedence for decisions:
1. Explicit, latest owner-approved product decision.
2. Current repository implementation and verified state for claims about what exists.
3. Approved PROJECT_MANIFEST.md for which exact paths may be changed.
4. PROJECT_SPEC.md, architecture/decision records, data/API contracts and dependency map for technical contracts.
5. This requirements/process document and MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md for target product scope.
6. Roadmap/prompt examples and proposed architecture trees as guidance, not automatic file or dependency approval.

When two sources conflict, record the conflict in project controls and batch log, preserve working code and user changes, and ask only for the decision that cannot be safely inferred. Do not treat a target route/tree, sample category, provider suggestion, stage number or example prompt as permission to create files, select a paid provider, activate a market or claim a feature is live.

Requirements may be refined as the business model and provider constraints become known. Preserve the original intent, identify the reason for the change, update traceability and ensure the new requirement is reflected in the manifest, contracts, tests and current-state records before implementation.

## 21. Customer journeys and page-level behavior

This is a functional contract, not a claim that these routes or services already exist.

### Discover and browse
1. Homepage immediately exposes search, categories, products, shops/brands and active campaigns.
2. All Categories exposes the complete active taxonomy, including nested subcategories.
3. Selecting a category updates URL, selected state, heading, breadcrumb and results consistently.
4. Filters/sort preserve valid query state; changing filters resets or validates pagination.
5. Product detail identifies the actual seller listing/offer, valid options, price, stock and supported delivery data.
6. Shop/business profiles expose eligible catalogue and profile details.
7. Search supports product intent, SKU/model where available, brand, shop and business; no-result recovery must not fabricate results.

### Product/listing detail
Support, when applicable: breadcrumbs; title/brand/model; media gallery and alt text; canonical product information separated from seller offer; shop identity; price/currency/tax/shipping disclosure; variant/SKU selector; stock and quantity rules; category specifications; authorized manuals; delivery coverage from a configured service; market-applicable warranty/returns; wishlist/compare/share/contact/add-to-cart only when implemented; data-grounded related products; report-listing action; and loading/error states.

Never fabricate stars, savings, urgency, “bestseller”, low-stock warnings or delivery promises. Discounts and reference prices must be supported by price history and promotion rules.

### Shop/business profile
Public profile fields may include name, unique URL, logo/banner, description, industry/category, public business location/service area when consented, hours, approved contact channel, catalogue, brands, offers, policies and evidence-backed status. Provide shop search, filters, catalogue pagination, report/contact actions and eligible follow/save actions only when implemented. Suspension/closure must immediately affect public visibility and purchase eligibility.

### Account and post-purchase
Target account areas: profile, verified email/phone, addresses, market/language preferences, privacy/consent preferences, security/session management, orders, tracking, cancellation eligibility, return/refund requests, eligible reviews, wishlist/lists and notifications. Customers may access only their own private records. Order timelines use authoritative events. Address changes follow shipping-state rules.

---

## 22. Expanded category and product-type catalogue

The taxonomy is dynamic. This comprehensive seed is not a fixed global limit; administrators may add, merge, rename, localize, deactivate or market-restrict categories with a migration and redirect plan.

The category tree is recursively nested with no fixed number of levels or children per node. Admins may add categories beneath any eligible node at any depth; safe operational resource controls are permitted, but must not create a hidden shallow depth cap or silently truncate children. See Section 51 for the complete hierarchy, ownership, inheritance, safe-change and acceptance requirements.

| Family | Example subcategories/product types |
|---|---|
| Electronics | Mobiles, tablets, TVs, monitors, cameras, lenses, audio, speakers, headphones, smart devices, cables, chargers |
| Computers & IT | Laptops, desktops, servers, processors, memory, storage, GPUs, peripherals, printers, networking, software/licenses where legal |
| Home Appliances | Refrigerators, washing machines, ACs, fans, heaters, water purifiers, vacuum cleaners, kitchen appliances |
| Fashion & Apparel | Men, women, kids, clothing, footwear, bags, belts, eyewear, watches, seasonal wear |
| Home & Living | Furniture, décor, wall art, lighting, curtains, bedding, rugs, storage and organization |
| Kitchen & Dining | Cookware, utensils, tableware, glassware, food storage, kitchen tools and appliances |
| Beauty & Personal Care | Skincare, haircare, cosmetics, grooming, hygiene and beauty tools; restricted claims/products reviewed |
| Health & Medical | Dental equipment, diagnostic devices, mobility aids, medical furniture, consumables and regulated wellness items subject to eligibility |
| Industrial & Scientific | Machinery, tools, fasteners, bearings, pumps, motors, sensors, instruments, safety equipment, lab supplies |
| Automotive & Mobility | Parts, accessories, tyres, batteries, lubricants, tools, helmets and components subject to law |
| Building & Construction | Hardware, plumbing, electrical supplies, paint, flooring, roofing, insulation and fixtures |
| Agriculture & Farming | Seeds, irrigation, pumps, farm tools, machinery, animal husbandry, greenhouse items; chemicals subject to rules |
| Food & Grocery | Packaged foods, pantry, snacks, spices, beverages, specialty foods; fresh foods only with suitable logistics/compliance |
| Office & Business | Stationery, office furniture, printers, paper, packaging, commercial and workplace supplies |
| Books & Education | Books, school supplies, educational kits, learning tools and licensed digital resources |
| Toys & Baby | Toys, games, baby care, nursery, feeding and safety products subject to standards |
| Sports & Fitness | Fitness equipment, sportswear, cycling, outdoor recreation, camping, team sports and protective gear |
| Jewellery & Accessories | Jewellery, watches, fashion accessories and precious metals/stones subject to authenticity/legal controls |
| Luggage & Travel | Suitcases, backpacks, travel organizers and accessories |
| Pets & Animal Care | Pet food, accessories, grooming, habitats and eligible veterinary-related products |
| Garden & Outdoor | Plants, seeds, pots, gardening tools, irrigation, outdoor furniture and landscaping |
| Arts, Crafts & Hobbies | Craft materials, painting, sewing, model kits, collectibles and hobby tools |
| Musical Instruments | Instruments, studio equipment, microphones, audio accessories and licensed sheet music |
| Business/Wholesale Supplies | Bulk packs, MOQ-based products, trade supplies, industrial procurement and quote-request products |
| Digital Products | Eligible downloads, software licenses and subscriptions only after licensing, delivery and refund rules are defined |
| Services (optional) | Repair, installation, consulting or local services only after booking, verification, scope and liability are designed |
| Specialty & Other | Admin-created niche families with explicit attributes, owner and market restrictions |

### Category schema and governance
Each node requires stable ID, parent ID, canonical slug, localized labels, description, image reference, order, active/visible state, market availability, SEO, attribute-set version, product/listing form, filters/facets, seller eligibility, moderation/restriction policy, tax/compliance mapping and homepage eligibility.

Lifecycle: draft → review → published → changed/deprecated. Deactivation must not orphan products. Renames require slug history/redirect. Attribute changes define grandfathering, revalidation, hiding or migration. Tree edits require preview, validation, impact summary and audit.

### Attribute system
Support typed attributes: text, integer/decimal with unit, boolean, single/multi-select, date, dimension, weight, colour, size, identifier and structured specification. Define allowed values, normalization, display units, searchable/filterable/sortable flags, requiredness by listing status/market and localization. Avoid arbitrary unbounded seller fields in indexes.

---

## 23. Canonical product, variant, seller listing and offer

Do not model a product page as only one seller's record; multiple sellers may offer the same item.

- Canonical product: shared identity, content, specifications, brand and category.
- Variant/SKU: specific purchasable configuration such as size, colour, capacity or model.
- Seller listing/offer: seller/shop-specific price, currency, condition, stock, MOQ, fulfillment, status, lead time, warranty/returns and market eligibility.
- Inventory balance/event: current quantity plus immutable stock movement history.
- Brand: approved brand identity and aliases.
- Shop: storefront owning listings.
- Seller organization/person: operator and verification state.

If product matching is uncertain, keep separate records. Duplicate detection may suggest review; it must not silently merge or overwrite seller data.

Listing states should be explicit and transition-validated: draft, submitted, under review, approved/published, rejected, paused, out of stock, suspended and archived. Public search only returns eligible published listings from active approved shops in the selected market.

---

## 24. Seller portal and business operations

Target seller modules:
- Application, identity/business verification and controlled document submission.
- Dashboard with real pending approvals, low stock, unfulfilled orders, returns and payout status.
- Shop profile, logo/banner, policies, service areas and staff access.
- Listings: create/edit/duplicate/draft/submit/pause/archive, bulk edit and validated import/export.
- Variants, SKU/barcode, attributes, media, pricing, MOQ and market availability.
- Inventory: adjustment reason, ledger/history, locations if approved, low-stock thresholds, reservations, returns/restock and reconciliation.
- Orders: seller-specific fulfillment groups, valid acceptance/decline rules, packing, shipment/pickup, tracking, cancellation and exceptions.
- Seller-funded promotions, eligibility and budget limits.
- Analytics based only on instrumented events.
- Settlements: commission/fee breakdown, pending/available/paid/held balances, statements and payout status.
- Support, disputes, returns and appeals.
- Team roles with least privilege; shop owner invites/revokes staff only if enabled.
- Notification preferences, payout profile, tax/legal details and security settings.

Seller tenant isolation is mandatory. Bulk operations preview affected records, validate each row, report partial failures and use idempotency where needed.

---

## 25. Homepage content architecture and discovery completeness

The homepage is an admin-configurable composition of reusable section types, not a fixed hand-coded card collection.

Target section types:
- Hero/seasonal campaign; accessible controls if carousel is used.
- Search and market/delivery selector.
- All Categories and category mega-menu entry.
- Category image grid and category-specific product rows.
- Featured shops and brands.
- Shop/business discovery by industry, region or category.
- New listings based on actual publication date.
- Popular/trending/best-selling only from defined real events/orders and minimum thresholds.
- Deals only from valid promotion rules, stock and schedule.
- Admin collections or validated automatic catalogue rules.
- Clearly labeled sponsored placements.
- Seller invitation.
- Recently viewed/recommendations only with consent and a defined algorithm.
- Editorial/help/trust content and footer with policies, support, company and market controls.

A homepage row may show a curated subset, but its View All destination exposes the complete eligible directory. All eligible categories/products/shops/brands must be reachable through full directories/search. Never show fake counts, empty popularity claims, duplicated filler products or hidden shops because they were not featured. Omit empty sections or use a deliberate configured empty state.

Homepage Experience Manager workflow: draft → preview across device/market → validation report → schedule/publish version → monitor → rollback. Validate section schema, links, media rights/alt text, market schedule and source query. Publishing must be versioned/atomic; a bad draft cannot replace the current live homepage.

---

## 26. Navigation, menus and route registry

A shared navigation registry defines supported destinations; frontend and admin menu editor use the same validated definitions.

Menu surfaces: desktop header/secondary category row; category mega-menu and All Categories; mobile drawer/bottom nav; account menu; seller/admin navigation; footer/policy links; breadcrumbs and contextual product/shop/category links.

Each item needs stable ID, localized label, type (internal route, approved external URL, category, search preset, campaign or action), destination reference, parent/order, approved icon/media, visibility conditions, market/locale, schedule, role and enabled state.

Publication validation:
- Internal routes must exist and be implemented.
- External URLs must use allowed protocols/domains and safe redirect rules.
- Actions must map to real behavior and permission.
- Required policy links remain available where applicable.
- Prevent duplicate IDs, parent loops, inaccessible labels and hidden-only navigation.
- Preview all states before publishing.
- Menu configuration cannot grant permissions; server-side authorization remains authoritative.
- Do not publish dead links; omit unfinished destinations or explicitly explain disabled state.

Acceptance: test every visible item on desktop/mobile, keyboard focus, correct destination, role/market visibility, browser back/forward, deep-link reload and error/not-found behavior.

---

## 27. Admin control center — operational design

The 31 modules in Section 9 are the high-level inventory. Common admin shell requirements:
- Searchable navigation grouped by business domain.
- Overview with configurable widgets, time range and market.
- Breadcrumbs, contextual help, saved filters and recent actions.
- Tables with pagination, sort, filters, column preferences and permissioned bulk actions.
- Detail pages with summary, status, relationships, history and actions.
- Loading, empty, validation, permission-denied, conflict, partial-success and service-error states.
- No menu item appears functional if route/action is not implemented.

Common record workflow: list/search/filter → detail → create/edit draft → validate/preview impact → approval if needed → publish/activate/schedule → history/audit → safe rollback/deactivation → controlled export.

Command-center metrics should link to real filtered reports: order/payment exceptions, seller/listing queues, inventory/order issues, integration health, failed jobs, support SLA, security alerts and ad pacing. Do not fabricate metrics.

Configuration registry should define key, scope (global/market/category/seller), schema/type, default, allowed values, secret flag, rollout, owner, validation, audit and version. Avoid a giant untyped settings bag. Payments, tax, shipping and permissions need typed domain configuration.

---

## 28. Minimum admin workflows by module

- Homepage: section library/order/source/schedule/market preview/publish/history.
- Theme: approved tokens/fonts/assets, responsive preview, contrast, version/rollback.
- Navigation: surfaces/items/routes/localization/preview/publish.
- Taxonomy/catalogue: category/attribute/brand, listing review, bulk import, duplicate review and restrictions.
- Sellers/shops/businesses: applications, verification cases, protected documents, approve/reject/re-request, suspend/reactivate, ownership, staff and appeals.
- Customers: masked support tools, consent/preferences, lock/unlock, privacy requests and controlled export.
- Orders: timeline, seller groups, exceptions, cancellation/refund eligibility, shipment and disputes.
- Inventory: adjustments, ledger, reservations, reconciliation, negative-stock prevention and locations if supported.
- Checkout: order limits, compatible payment/shipping methods, cart validation and market rules.
- Payments/refunds: provider state, transaction, webhook/idempotency, approval thresholds, reconciliation, sandbox/live separation.
- Commissions/settlements: versioned effective-date rules, category/seller overrides, ledger, holds, statements and reconciliation.
- Shipping/returns: zones, rates, coverage, carrier credentials, return windows, labels/tracking and exceptions.
- Promotions: eligibility, exclusions, stacking, budget/usage caps, schedule and abuse controls.
- Advertising: inventory, placements, creative review, budgets, pacing, billing, reporting and invalid traffic.
- Search/AI: synonyms, facets, ranking experiments, query/zero-result analysis, provider health/cost, fallback and evaluation.
- Reviews: reports, evidence, policy outcome, appeals, verified-purchase eligibility and rating aggregation.
- Content/SEO/media: page editor, redirects, metadata, asset rights, alt text, sitemap and publishing.
- Integrations: OAuth/scopes, health, test/sync, logs, revoke/rotate and webhook configuration.
- Analytics: definitions, filters, market/time, freshness, export permissions and audit.
- Support/notifications: queues, assignment, escalation, SLA, templates, localization, retries and suppression.
- Markets/tax/legal: activation checklist, policies, tax, restrictions, seller eligibility and approval evidence.
- Trust/safety: risk queues, reports, fraud, account actions, appeals and audit.
- Roles/system/security: role templates, permission matrix, MFA, sessions, feature flags, health, backups, incidents and audit search.

---

## 29. Price integrity, promotions and finance

- Store money as integer minor units or documented decimal-safe representation plus ISO currency; never use floating-point financial arithmetic.
- Preserve currency/tax snapshots on orders, payment attempts, refunds, commissions and payouts. Never silently recalculate historical amounts using current FX.
- Version price changes where required. Cart/checkout revalidate listing status, price, quantity, market and stock.
- Promotion rules define eligibility, dates/timezone, per-customer/global/seller budgets, stacking, exclusions, minimum order, caps, rounding and refund treatment.
- “Was” prices and savings require lawful, verified reference-price rules.
- Seller-funded and platform-funded discounts must be separated in ledgers and settlements.
- Server calculates price/tax/shipping totals; client totals are untrusted.
- Quote expiry and price/stock changes must be shown before payment.

---

## 30. Search, ranking, location and discovery quality

Search modes: keyword/identifier; product/category/brand; shop/business; faceted category; typed AI intent; location/service-area only when configured and consented.

Deterministic pipeline: normalize query/locale → parse supported fields → validate allowlist → bounded database query → enforce market/status/visibility → facets/ranking → paginated records.

Ranking policy may use textual/attribute relevance, listing completeness, fulfillment eligibility, stock and recency or customer-selected sort. Paid placement is separate, labeled and limited. Avoid undisclosed favoritism. Experiments require version, guardrails and rollback.

Search quality tools: privacy-minimized query logs, zero-result/click/conversion metrics where lawful, synonyms/aliases, typo tolerance, brand/model normalization, query test console and regression suite. Never expose personal/sensitive query data.

Location search requires address normalization, geocoding provider, service coverage/radius, coordinate precision, consent, retention and fallback. Do not expose exact customer/seller coordinates publicly or claim “near me”, open now or delivery time without live supported data.

---

## 31. APIs, events and background work

- Version APIs when external clients/integrations need stability; define deprecation.
- Contracts specify auth, permission, ownership, schema, pagination, errors, rate limits, idempotency and audit.
- Use consistent error codes and correlation IDs; do not leak stack traces/secrets.
- Webhooks require signature verification, replay protection, idempotency, bounded payload and retry handling.
- Use an outbox or equivalent reliable publication for critical order/payment/notification effects.
- Jobs need durable scheduling, retry/backoff, idempotency, dead-letter, monitoring and safe operator replay.
- Potential jobs: reservation expiry, payment/inventory reconciliation, search indexing, notification delivery, payouts, consent-based abandoned-cart messaging, analytics aggregation and media cleanup.
- Cache only with defined invalidation/freshness; never share private data across authorization boundaries.
- Integrations need documented scopes, quotas, timeouts, fallback/circuit-breaker behavior and retention.

---

## 32. Data governance, audit and lifecycle

- Define ownership, source of truth, retention, deletion/anonymization and export for each data domain.
- Separate public storefront data from private seller/customer/admin records.
- Stable IDs and indexes for slugs, SKU scope, ownership, order lookup, inventory events, webhook IDs and idempotency keys.
- Schema/index migrations are versioned, reviewed, observable and reversible where possible.
- Define archive/soft-delete/hard-delete by legal retention; never accidentally cascade-delete finance/audit history.
- Audit event includes actor/role/action/target/time/request ID/reason/redacted before-after/source/result; ordinary users cannot edit/delete audit.
- Audit homepage/theme/menu, taxonomy, provider, payment/commission, market activation and permission changes.
- Data correction tools require authorization, reason, preview and audit.
- Collect only necessary sensitive data; mask it in admin lists/logs.

---

## 33. Accessibility, responsive design and design system

Target WCAG 2.2 AA as a QA goal; do not claim compliance without audit. Require semantic HTML, heading hierarchy, keyboard operation, visible focus, skip links, accessible names, status announcements and associated form errors. Ensure contrast, scalable text, reduced motion, non-color-only status and adequate touch targets.

Menus/dialogs/drawers/tabs/filters/carousels/pagination need focus management and keyboard behavior. Informative images have alt text; decorative images have empty alt; don't bake text into images. Test narrow mobile/tablet/desktop/wide screens for overflow, clipped controls and hover-only behavior.

Set measured performance budgets for Core Web Vitals, image/JS payload, API and search latency before launch. Shared design tokens/components should unify buttons, forms, spacing, typography, cards, tables and feedback states.

---

## 34. Reliability and production operations

- Separate development, preview, staging and production with isolated data/credentials.
- Liveness/readiness checks; never leak connection details.
- Structured logs, request IDs, error reporting, metrics, traces and alert thresholds.
- Monitor API/search latency, errors, database pool/slow queries, queue age, job failures, payment/webhook health, inventory discrepancies, storage failures and provider quotas/cost.
- Backup retention and documented restore procedure; perform restore drills.
- Deployment/migration ordering, feature flags, canary/limited rollout, rollback and release notes.
- Incident response: severity, owner/contact, runbook, customer communication, evidence and post-incident review.
- Choose recovery point/time objectives (RPO/RTO) before production.
- Least-privilege production access; remove temporary credentials/debug routes.
- Public health page reveals only safe minimal status.

---

## 35. International markets and B2B/local commerce

Each market profile defines country/region, locale/translation completeness, currency, timezone, number/date format, measurement units, tax/VAT/GST, payment methods, shipping/returns, seller KYC, product restrictions, consumer terms, privacy/consent, support language and domain/path.

Market activation gate:
1. Legal entity and marketplace role review.
2. Seller KYC/verification standard.
3. Product restrictions/category eligibility.
4. Tax/invoice requirements.
5. Payment acceptance, refunds, reconciliation and settlement.
6. Shipping coverage, fulfillment and returns.
7. Local policies/support/customer communication.
8. Currency rounding/FX policy.
9. Privacy/consent/retention review.
10. Security/QA/monitoring and owner sign-off.

Optional B2B: organization accounts, verified business buyers, multiple buyer roles, business IDs, price lists, MOQ/pack size, quantity breaks, quote requests, purchase orders, credit terms only after risk/legal approval, invoices and bulk import. Customer-specific pricing/catalogues must never leak through public search/cache.

Local service listings require a separate booking/contact, provider verification, scope and liability model; do not overload product-shop records.

---

## 36. Feature readiness and definition of done

Before a feature is approved for coding, document:
- User problem/actor, scope, exclusions and success metric.
- Routes/menu destinations and responsive behavior.
- Domain entities/source of truth; API/service and migration/index contracts.
- Authentication, role, ownership and market rules.
- Loading/empty/error/permission/conflict states.
- Security/privacy/retention and abuse cases.
- Accessibility/performance acceptance.
- Unit/integration/e2e and applicable mandatory-gate coverage.
- Dependencies, environment variables, provider/cost and fallback.
- Exact manifest paths (1–3 files per batch) and rollback.
- Owner approvals and unresolved decisions.

A page alone is not done. The workflow must persist correct data, enforce permission/state rules, provide feedback, be testable and have operational ownership.

---

## 37. Requirement traceability and change control

Maintain a project-controls traceability matrix mapping:
Requirement ID → source → journey/module → exact manifest paths → API/data contract → acceptance test → status → evidence.

Suggested ID families: EXP (experience/navigation/home), CAT (taxonomy/catalogue), SHOP (seller/shop/business), ADM (admin), INT (integrations), COM (commerce/orders/payments), FIN (finance), ADV (ads), MKT (markets), SEC (security/privacy), OPS (operations), QA (testing/release), GRV (grievance/consumer complaints), MSG (buyer-seller communication), TRU (trust/safety/reporting/appeals), DISC (seller/product transparency and price claims), CONS (consent/tracking preferences), SELLQ (seller quality/performance), MOB (mobile web/PWA), and REG (market-specific regulatory controls). Section 65 requirements must receive stable IDs in the project traceability matrix before implementation; IDs are not inferred from section numbers alone.

Any requirement change identifies impact on UX, routes, data/API, security, manifest, dependencies, tests and migration. Preserve history; don't silently remove requirements.

---

## 38. Glossary

- Product: canonical item/content/specification.
- Variant/SKU: specific purchasable configuration/identifier.
- Listing/Offer: seller's market-specific commercial offer.
- Seller: person/organization operating shops.
- Shop: seller-owned storefront.
- Brand: brand identity associated with products.
- Business profile: public business/service identity, distinct from seller account and shop.
- Market: configured country/region with commercial/legal rules.
- Campaign: scheduled promotion/content/advertising initiative.
- Sponsored placement: paid listing clearly labeled and separated from organic results.
- Published/eligible: record passed moderation and market policy.
- Admin setting: typed, scoped, permissioned configuration with validation and audit.
- Verified: status backed by documented verification, not a decorative badge.

---

## 39. Historical implementation snapshot vs target scope

**Snapshot rule:** implementation statements in this section are dated context only. Before making any current-state claim, verify the repository branch/commit, MASTER_STATE.md, actual files and relevant CI/test evidence. Update this snapshot when the verified state changes.

This document is broad by design. At the original snapshot, the repository had a synthetic in-memory catalogue and demo storefront/directory work; this is not a current implementation claim. Later evidence is maintained in MASTER_STATE and the traceability ledger. Authentication, seller onboarding, shop profiles, admin operations, payments, real integrations, advertising, tax/shipping, settlements and international market activation remain unimplemented unless current MASTER_STATE evidence says otherwise.

Before every task, compare target requirements with the actual active development branch, main baseline, actual files and CI. Target requirements must never be reported as implemented features.

## 40. Source inventory and provenance — expanded

- MARKETPLACE_BUILD_ROADMAP_AND_PROMPTS(3).md: staged beginner-friendly rules, target stack/modules/routes and prompts.
- Beginner's Master Build Roadmap - Multi-Vendor AI Marketplace(1).pdf: 18-page technical plan, 12 staged steps, schema/API planning prompt, implementation/audit/debug/continuation prompts and 16 mandatory gates.
- Pasted text(2).txt: owner requirements for customer discovery, category taxonomy, shops/businesses, 31 admin domains, homepage/theme/menu management, integrations, advertising, finance and international operations.
- ROBUST_MARKETPLACE_ARCHITECTURE_V2.md: modular monolith, server platform, domain model, inventory/payment correctness, AI grounding, provider ports, jobs, security, testing and operations.
- Screenshot_20261129-160206.png: category browser reference described in Sections 6 and 18.

Sources are planning inputs, not proof of feature completion. Future source material must be incorporated into relevant sections, traceability and project controls; conflicts must be recorded before implementation.


---

## 41. Operational missing-spec addendum and decision tables

This addendum is required before implementing commerce, advertising, AI search, media, localization, privacy or production CI. Distinguish **fixed safety rules**, **proposed defaults**, and **market/provider settings**. Do not silently turn an illustrative default into a legal, financial or production policy. Record owner, rationale, scope, effective date, config key, test evidence and rollback for production decisions.

### 41.1 Order lifecycle state machine
Use separate order, payment, fulfillment, return/refund and settlement states; one status cannot represent multi-seller and partial outcomes.

Baseline order states: draft/cart; awaiting_payment; confirmed; processing; partially_fulfilled; fulfilled; delivered; completed; cancelled; exception/on_hold; closed. Example path: awaiting_payment → confirmed → processing → partially_fulfilled/fulfilled → delivered → completed. Cancellation is a request evaluated against payment, fulfillment, seller and policy boundaries—not a client-set status. Every transition has permitted actor/role, preconditions, side effects, event, reason and audit requirement. Admin override is restricted, reasoned and cannot bypass accounting/inventory invariants.

Payment attempt states: created → requires_action/processing → authorized (if supported) → captured/paid; alternatives: failed, cancelled, expired, voided, partially_refunded, refunded, disputed/chargeback, reconciliation_required. Verified provider evidence—not browser redirect—confirms payment. Multi-shop orders have seller-specific suborders/fulfillment groups and independent partial states.

### 41.2 Reservation TTL, expiry and late payment
**Proposed default:** 15-minute reservation TTL, configurable by market/payment provider/checkout type and approved before production.

Reservation states: active, consumed, released, expired, exception. Reserve atomically; prevent concurrent oversell. Expiry worker is a convenience, not correctness dependency: checkout/webhook must independently validate expiration. Release only when payment/authorization state permits. If a late success arrives after stock release, atomically re-reserve; if unavailable, do not oversell—void/refund according to provider capability, mark exception/reconciliation, notify and audit. Reservation and stock movement ledger is append-only; adjustments require reason/permission. Backorders/preorders require a separate explicit policy.

### 41.3 Payment webhooks and idempotency
Verify signatures; deduplicate by provider + event ID; handle out-of-order events without regressing captured state; validate provider object/version. Every capture/refund/payout uses provider idempotency keys. Unknown outcome means reconcile before retry, never blindly repeat. Store provider IDs, amount/currency, event time and verification/reconciliation result; redact payloads. Payment success with order-confirmation timeout must resolve through idempotent lookup, not create a duplicate order or second charge.

### 41.4 Commission, tax, refund and payout accounting
These are design defaults pending owner/accounting/legal review per market.

- **Proposed commission base:** eligible item subtotal after seller-funded item discount; exclude separately charged shipping, tax and tips/fees unless a documented contract/market rule says otherwise.
- Platform-funded discount is separately ledgered and does not automatically reduce seller commission base.
- Preserve immutable line snapshots: item price, quantity, discount source, tax, shipping allocation, currency, commission rule/version, seller net and rounding method.
- Tax comes from configured jurisdiction/product/transaction facts and approved engine; no global hardcoded rate.
- Partial refunds allocate item/tax/shipping/discount/commission/fees against original snapshots, not current rates/rules.
- **Proposed payout eligibility:** delivery + applicable return/dispute hold elapsed + no unresolved payment/verification hold; exact period is market/contract-configurable and owner-approved.
- Seller payable, reserve, commission, refund, provider fee and payout are ledger entries, not mutable status-derived balances. Payout states: pending, eligible, scheduled, processing, paid, failed, held, reversed/reconciled. Failed payouts remain payable and require reconciliation.
- Currency is fixed per transaction. FX records source rate/time/fees/rounding; historic currency is never rewritten. Reconcile order ledger, provider, refunds, settlement and payout.

### 41.5 Advertising charge model and eligibility
Each campaign explicitly chooses CPC, CPM, fixed placement/sponsorship, or approved hybrid; define rate/bid, currency, attribution, schedule/timezone, placement, market, targeting, daily/total caps, creative approval and billing status. Do not implement every model prematurely.

Sponsored placements are clearly labeled and independently ranked from organic results. Define click/impression eligibility, deduplication, bot/self-click filtering, invalid-traffic credits and appeal before billing. Charge only from server-side validated events. Immediately suppress out-of-stock, paused, suspended, expired, prohibited or market-ineligible listings; pause spend if eligibility cannot be verified. Maintain campaign ledger, invoice, budget alerts, reconciliation and stop-spend control.

### 41.6 Database constraints, indexes and deletion
Declare required/null fields, uniqueness scope, ownership/FKs, indexes, retention and deletion behavior per entity before migration.

Candidate constraints: slug unique by entity type and market/domain scope with slug history/redirect; seller SKU unique within shop or documented organization scope; provider + event/object ID unique; idempotency key unique within actor/operation/provider scope and retention; normalized verified login unique per rules; reservation/order-line uniqueness where duplicate allocation is invalid; category path/slug consistent with hierarchy.

Index measured query patterns: public listing eligibility/market/category; shop catalogue; SKU; order/customer/seller; inventory ledger; payment events; campaign pacing; audit actor/target/time and search facets. Use reviewed migrations and query plans.

Prefer archive/deactivation/soft deletion where history/relationships matter. Hard-delete only when lawful and no financial, dispute, audit or referential obligation remains. Privacy deletion may anonymize while retaining legally required transaction evidence. Define lifecycle and restore/reuse rules per entity; never cascade-delete finance/audit evidence because a shop/product/user is archived.

### 41.7 AI search schema, ambiguity and budgets

**Target status and measurement correction:** the numerical figures below are provisional evaluation benchmarks, not approved production SLAs or acceptance thresholds unless separately owner-approved in the decision register. Measure AI interpretation timeout, keyword-search p95, AI-assisted end-to-end p95, relevance/quality, index freshness and provider cost/token budgets as separate metrics; passing one does not prove another. Record workload, dataset, environment and measurement method before approving targets.
AI is a typed query interpreter, not a catalogue source or transaction agent. Illustrative allowlisted response shape: query_text; category_ids; brand_ids; shop_ids; attributes [{attribute_id, operator, value}]; price {min_minor, max_minor, currency}; condition; availability; sort; market_id; bounded page_size; clarification_required; clarification_reason. All fields optional as allowed by schema. No SQL, arbitrary fields, executable expressions, unverified IDs or product facts.

Application validates IDs/attributes/operators/values against taxonomy and market policy, then runs normal authorized search. Ambiguous high-impact constraints (compatibility, size, medical/industrial specs) require clarification; low confidence falls back to keyword search and displays applied filters. No results must not fabricate matches.

Proposed initial evaluation targets, to be measured before production: AI interpretation timeout 2 seconds p95; keyword search 500 ms p95; AI-assisted end-to-end search 2 seconds p95 under agreed load. Set provider token, rate and cost caps. Version evaluation cases for typos, multilingual queries, SKU/model, synonyms, negation, attributes, ambiguity, no-result, injection and restricted products. Re-evaluate prompts/models/ranking before rollout.

### 41.8 Media upload and image processing
Use authenticated upload intents/server-side storage adapter. Validate detected MIME/magic bytes, extension, size, dimensions, decoded pixel count and ownership; never trust client metadata. Proposed initial image types: JPEG, PNG, WebP, AVIF; max source 10 MB and bounded pixel count. Disable SVG uploads unless a reviewed sanitization/rasterization pipeline exists. Quarantine/scanning/moderation before public use.

Store originals under controlled access; generate responsive thumbnail/card/detail variants with bounded dimensions and stable asset IDs. Private assets use controlled/signed access; no storage credentials in client. Track states initiated, uploaded, scanning, processing, approved, rejected, cleanup_pending. Informative images require localized alt text; decorative images empty alt. Track rights/takedown. Orphan cleanup uses grace period/reference scan and must preserve draft, order, dispute and audit evidence.

### 41.9 Localization and translation fallback
Store stable language-neutral IDs separately from localized labels/content. Localize category/attribute labels/options, CMS, menus, policies/help and templates by locale/version. Product/seller text has source locale; machine translation is internally labeled and reviewed; never auto-alter technical specs, legal text or safety claims without approval.

Fallback: requested locale → market default locale → platform default. Missing critical legal/checkout text blocks market/page activation or uses an explicitly approved fallback. Currency, tax, units, timezone and policy are market settings, not translations. Version translations and refresh indexes. Test RTL, collation, pluralization, date/number formatting, localized slugs/redirects and completeness.

### 41.10 Stage 0 bootstrap and manifest lock
Before implementation after a roadmap/source change:
1. Inspect current branch/remote, working tree and control docs; preserve local edits.
2. Reconcile source stage numbers against completed commits, actual code, dependencies and CI. Never renumber completed work merely to match a new document.
3. Create mapping: source stage → capability → prerequisite → status/evidence → next safe work.
4. Approve exact manifest paths, purpose, dependencies and status before creating/modifying code.
5. Update MASTER_STATE, relevant API/data/dependency docs and batch log; record conflicts, blockers and owner decisions.
6. Freeze next batch (maximum 1–3 files under the project process), implement, inspect diff, test, fix/re-review and update controls.
This is a planning gate, not authority to decide legal, commercial or provider policy.

### 41.11 Environment variables, secrets and CI
Document variable names/purpose in a checked-in example with placeholders only. Plan categories as required: database/pooled connection; auth/session signing and OAuth clients; object storage; AI/search provider; payment secrets/webhook signing/test-live mode; email/SMS/WhatsApp; consent-aware analytics/Google/Meta; queue/cache/monitoring and encryption-key references.

Validate required variables for enabled capabilities. Server secrets never enter client bundles, logs, screenshots, errors or git. Use separate credentials per environment, least privilege, documented owner/rotation/revocation and incident runbook. Optional missing integration should disable that capability with health status, not break browsing.

CI baseline for app changes: reproducible lockfile install; format/lint; typecheck; unit tests; integration tests for changed contracts; production build; migration/schema validation; dependency/secret scanning as available; browser/e2e smoke tests for critical journeys when infrastructure exists. Branch protection requires applicable checks. Record unavailable checks honestly; build success alone is not domain/security/browser proof.

### 41.12 Privacy, retention, export and deletion
Create data inventory with purpose, lawful basis/consent, owner, sensitivity, provider, access, retention and export/deletion behavior. Retention durations require market/legal review, not one global guess.

Minimize/redact logs; restrict security/audit records. Support tickets and attachments have access/retention rules. Provide authenticated user export and privacy request workflow with identity verification, status, evidence and exceptions. Account deletion revokes sessions/tokens, disables account, removes/anonymizes public profile and unnecessary data, unlinks integrations and retains only legally required transaction/dispute evidence under restricted access. Document search/cache/derived-system and backup expiry; don't claim immediate physical backup deletion if it is scheduled. Consent is purpose- and market-specific, revocable and propagated to processors.

### 41.13 Storefront, cart and checkout edge cases
- Out-of-stock variant remains identifiable but cannot be selected/added; never silently substitute. Notification is optional and consented.
- Paused/suspended/discontinued deep link shows safe unavailable/gone state or relevant category/shop redirect; do not expose moderation details or redirect to unrelated product.
- Zero-result filters retain applied filters, offer clear/relax controls, validate page number and never show unrelated results as matches.
- Price change after cart add: show current price and change notice; material change requires acknowledgement before payment.
- Stock drop: atomically revalidate/reserve; clearly adjust/remove unavailable quantity and ask confirmation if contents change.
- Ineligible listing, unsupported market/shipping or invalid seller blocks checkout before charge.
- Cart is not a stock guarantee without active reservation; expired hold must revalidate.
- Partial fulfillment/cancel/return/refund is per line/fulfillment group.
- Deep links preserve safe product context when allowed, mark unavailable and link to relevant category/brand/shop; use 404/410 only when no safe historical page is allowed.

### 41.14 Decision register and production gates
Before activating each related production capability, record owner-approved decisions for reservation TTL; cancellation/completion boundaries; commission/discount/refund/payout rules; tax/invoice engine; ad charging/attribution/invalid traffic; AI provider/model/schema/budgets/evaluation; media/storage/retention; locale fallback/completeness; privacy retention/deletion; secrets/rotation and incident response.

Each record includes owner, rationale, market/provider scope, effective date, config key, migration impact, tests, monitoring and rollback/disable path. Unresolved financial/legal/provider decisions block live activation, but need not block safe demo UI or non-purchasing catalogue work.




## 42. Baseline transition actor matrix

The following is the default permission model to implement and test. Provider/market-specific exceptions must be documented in a decision record; clients never write lifecycle status directly.

| Transition | Permitted initiator | Required checks / side effects |
|---|---|---|
| draft/cart → awaiting_payment | Customer checkout / system | Revalidate listing, market, price, quantity, address and totals; create immutable checkout/order snapshot |
| awaiting_payment → confirmed | Payment service after verified capture, or approved configured payment method flow | Payment evidence, stock reservation/allocation, idempotency; send confirmation |
| awaiting_payment → cancelled/expired | Customer before payment, or expiry worker | No captured payment; release hold; record reason |
| confirmed → processing | Seller authorized staff or configured auto-accept service | Seller ownership, fulfillment capacity/policy, payment/stock validity |
| confirmed/processing → cancellation_requested | Customer or support acting for customer | Check line-level cancellation eligibility; this is a request, not terminal cancellation |
| cancellation_requested → cancelled | Seller within policy, or authorized support/system policy | Confirm no disallowed dispatch; void/refund payment as required; release unconsumed stock; ledger/audit |
| processing → partially_fulfilled/fulfilled | Seller fulfillment staff or verified fulfillment integration | Valid quantities, shipment/tracking evidence where required; consume reservation/stock |
| partially_fulfilled → fulfilled | Seller/fulfillment integration | All remaining eligible lines shipped/handed over |
| fulfilled → delivered | Carrier integration, customer confirmation, or support reconciliation | Verify shipment/line reference; preserve delivery evidence/source |
| delivered → completed | System after configured completion/return rule, or customer confirmation if policy permits | No unresolved return/dispute/payment exception |
| eligible state → exception/on_hold | System risk/reconciliation rules or authorized operations | Reason code, owner/queue, audit; block unsafe next actions |
| exception → eligible state/closed | Authorized operations/finance/support role per reason | Evidence/reconciliation, no invariant bypass, audit |
| delivered/completed → return_requested | Customer within policy, or support acting for customer | Eligible lines/quantities, window, reason and evidence |
| return_requested → approved/rejected | Seller/support/returns role under policy | Eligibility, reason, seller/market rules; rejection reason and appeal where applicable |
| approved → return_in_transit → received/inspected | Customer/carrier/seller warehouse or verified integration | RMA/label, quantity and condition evidence |
| inspected → refund_pending → refunded | Refund service/finance approval according to limits | Original payment/refund idempotency, line/component calculation, provider confirmation and ledger |
| payout eligible → scheduled/processing → paid | Finance automation or authorized finance role | KYC/hold checks, available balance, provider idempotency, reconciliation |
| payout processing → failed/held/reversed | Provider event or finance/risk system | Keep payable/hold reason; reconcile before retry or reversal |

Payment state is authoritative from verified provider evidence and reconciliation. A seller cannot mark a payment paid, a customer cannot mark an order shipped/delivered, and an admin cannot directly edit balances. Admin intervention must use a supported action with reason, permission, audit and compensating ledger/event entries.

Partial order cancellation, fulfillment, return and refund operate on order lines/fulfillment groups. Aggregate order state is derived from those records; do not force an entire multi-seller order into a single terminal status while other lines remain active.


## 43. Marketplace wallet system — customer, seller and finance

**Scope clarification:** seller earnings, seller payable, settlement statements and payout records are core marketplace finance capabilities and are not, by themselves, a customer stored-value wallet. Customer wallet funding, transferable/withdrawable stored value, gift balance and wallet-to-wallet transfers are separately gated capabilities. They remain disabled until market-specific legal, accounting, licensed-provider and owner approvals are recorded. This clarification controls any broader wording in this section or other sections.

The wallet is a first-class marketplace feature with customer-facing, seller-facing and finance/admin workflows. It must be designed as a regulated-money-sensitive ledger system, not as a mutable balance field or a simple UI counter. This is a target specification; wallet implementation and live-money activation are not yet claimed.

### 43.1 Wallet types and account separation

- **Customer wallet:** displays eligible available balance; supports approved funding methods, eligible wallet checkout, refunds back to wallet when the customer chooses or policy/provider rules require it, and separately identified promotional credits/cashback.
- **Seller wallet/earnings account:** separates pending earnings, held/reserved funds, available-for-payout funds, paid-out funds, adjustments and deductions. It is an earnings/settlement view, not an unrestricted customer top-up wallet.
- **Platform finance accounts:** platform collection/clearing, gateway settlement, seller payable, refund payable, fee/commission revenue, promotional liability, chargeback/dispute and reconciliation accounts as required by approved accounting design.
- Each wallet is owned by a verified account/entity and has a unique stable ID, status, permitted currency/currencies, market, limits and ledger references. No shared wallet across unrelated users.
- Keep cash-funded/withdrawable value distinct from promotional/non-cash credits. Promotional credits must have explicit eligibility, expiry, stacking, refund and transfer rules; never silently convert them into withdrawable cash.
- Wallets and ledger entries are currency-specific. No implicit FX or cross-currency wallet transfer; conversion requires a separately approved rate source, quote/fee disclosure and transaction snapshot.

### 43.2 Customer wallet capabilities

- Wallet overview: available balance, pending/processing activity, promotional balance, currency, recent transactions and downloadable/accessible transaction history.
- Add money only through an enabled, market-approved payment provider and verified payment confirmation. Never credit on client redirect alone.
- Use wallet balance during checkout, with clear split-payment display when wallet balance is less than order payable and a supported gateway can collect the remainder.
- Show a final order/payment breakdown: wallet amount, external gateway amount, taxes/fees/shipping, total, remaining wallet balance and payment status.
- Customer can select an eligible refund destination where supported; refund to wallet must be explicit and must not be forced where law/provider/policy prohibits it.
- Transaction detail includes reference, date/time, amount, currency, type, status, source/destination masked identifiers, related order/refund and support reference. Provide filters, pagination and empty/loading/error states.
- Optional future features: cashback, promotional credit, referral rewards, gift balance and wallet notifications. Each requires an approved funding source, liability accounting, abuse limits and terms.

### 43.3 Seller earnings and payout wallet

- Seller dashboard shows gross sales, cancellations/returns, platform commission/fees, tax/withholding where applicable, adjustments, pending/held, available, payout in progress, paid and payout failure/reversal.
- Earnings are not available immediately by default. Eligibility is calculated from the approved order, delivery, return/dispute hold, seller verification and market policy; exact hold periods are owner/provider/legal decisions.
- Seller payout methods require secure verification and masked display; changes may trigger cooling-off/step-up review and payout hold.
- Payout workflow: eligible balance → payout request/scheduled batch → provider/bank submission → confirmed paid or failed/reversed; idempotent provider reference and reconciliation required.
- Seller can view payout history, statements, deductions, fees, adjustment reason and downloadable period report. Seller cannot edit balances or self-approve payouts.
- Support partial order/line settlements, multiple sellers per order, reserve/hold release, negative balance recovery and dispute/chargeback handling without corrupting historical entries.

### 43.4 Ledger and transaction lifecycle

- Use an append-only, auditable double-entry ledger (or equivalent accounting-approved journal) with balanced entries for every value movement. Wallet balance is derived/materialized from ledger entries and reconciled; it is never directly edited.
- Every financial operation has unique transaction ID, idempotency key, currency, amount in integer minor units, actor/source, reason, creation/effective time, status, related order/payment/refund/payout/provider event, and reversal/correction linkage.
- Never delete or overwrite posted ledger entries. Correct errors using compensating/reversal entries with reason, permissions and audit history.
- Model transaction states such as initiated, pending, posted, failed, cancelled, reversed and disputed; only valid actor/precondition transitions are permitted. Keep provider payment status separate from wallet posting status.
- Enforce atomic reservation/debit at checkout, sufficient-funds checks, concurrency control and exactly-once effects through idempotency. Duplicate requests/webhooks must not double-credit, debit, refund or pay out.
- Reconcile gateway collections, wallet liabilities, refunds, seller payable, bank/provider payouts and ledger totals. Detect unmatched, delayed, duplicate and amount/currency-mismatched records; provide exception queue and auditable resolution.
- Support payment reversal, refund, chargeback, payout failure, payout reversal, expiry, partial refund and order cancellation through linked compensating entries, never destructive balance changes.

### 43.5 Wallet checkout, refunds and order rules

- Checkout revalidates wallet balance, order total, currency, eligible items, market, seller, promotions and stock immediately before committing.
- If wallet and gateway are combined, create a payment orchestration record that tracks each tender leg; handle partial gateway failure, wallet reservation release and late webhook without double charge or oversell.
- Refunds are line/item and tender aware. Refund to original tender by default where required; wallet refund is only an explicit supported destination. Promotional credits are restored according to the original terms and refund policy.
- Partial refunds, multiple sellers, shipping/tax adjustments, cancelled items and return outcomes must reconcile across customer wallet, seller payable, platform commission and provider settlement.
- Wallet balance cannot be used for restricted products, unsupported markets or disallowed transactions. Apply fraud/risk checks and transaction/velocity/amount limits.

### 43.6 Admin and finance control center

- Wallet administration: search wallet/account by authorized identifiers; view masked details, balance breakdown and ledger; freeze/unfreeze with reason; review limits/status; manage eligible wallet transaction types and market availability.
- Finance operations: ledger/reconciliation dashboard, gateway settlement matching, seller payout batches, failed payout queue, refund/chargeback/dispute queue, exception handling, financial exports and period reports.
- Manual credit/debit/adjustment is disabled by default. If approved, require dedicated finance permission, step-up authentication, mandatory reason/reference, policy limits, dual approval above configurable threshold, idempotency and immutable audit. Admin UI must not expose a generic editable balance field.
- Role separation: support may view limited details and initiate cases but cannot post money; seller cannot modify ledger; finance can perform approved actions; platform admin cannot bypass controls merely by being admin.
- Configure limits, fees, eligible markets, wallet tender rules, promotional rules and payout policies through validated, versioned, audited settings. Changes require preview/approval and rollback where safe.

### 43.7 API, privacy, availability and legal gates

- API families: wallet summary, transaction history/detail, funding intent, verified funding webhook, checkout wallet reservation/commit/release, refund destination/credit, seller earnings/statement, payout request/status, finance reconciliation and restricted admin actions.
- Require authentication, object ownership, RBAC, CSRF protection where applicable, rate limits, idempotency, request validation, audit and consistent errors. Never return full bank/card credentials or provider secrets.
- Store payment method tokens/references only through approved providers; do not store raw card PAN/CVV or bank login credentials.
- Notifications for funding success/failure, debit, refund, payout status, low balance/expiry and security events must avoid exposing sensitive data.
- Wallet ledger and financial records follow documented legal/accounting retention; account deletion must preserve required financial evidence while anonymizing non-required personal data where lawful.
- Before customer funds are held, transferable or withdrawable, obtain market-specific legal, tax, accounting, payment-provider and compliance approval. Use licensed payment/escrow/wallet providers where required. Manticore must not represent itself as a bank or licensed wallet operator without authorization. Live wallet funding, transfers and payouts remain disabled until approved.
- Acceptance requires ledger, concurrency, webhook, reconciliation, refund, payout, access-control, fraud and market-compliance tests; a successful build alone is not wallet readiness.


## 44. Full platform capability expansion — Admin, Seller, Customer and International

This section registers the owner's supplied capability inventory as target requirements. It does not imply that the features are implemented or that every item is authorized for the next coding batch. Preserve existing architecture, manifest exact-path control, actor matrix, financial invariants and market activation gates.

### 44.1 Admin Control Center — target module inventory

The Admin Control Center must ultimately provide a permissioned, auditable operational interface covering:

1. Overview/command center; homepage experience manager; design/theme/branding; navigation/menu manager.
2. Categories/product taxonomy; attribute definitions; brands; catalogue moderation; duplicate review; bulk import.
3. Seller verification/KYC; shop/business management; suspension/appeals; ownership and staff controls.
4. Customer management; consent/preferences; masked support tools; privacy requests; controlled exports.
5. Orders/fulfillment; seller suborders/fulfillment groups; exceptions; cancellation/refund eligibility; disputes.
6. Inventory/stock: adjustments, inventory ledger, reservations, reconciliation and negative-stock prevention.
7. Checkout/commerce rules: cart validation, market rules and order limits.
8. Payments/gateways: provider state, refunds, webhook/idempotency monitoring, sandbox/live separation and reconciliation.
9. Commissions/fees/settlements/payouts: versioned effective-date rules, holds, statements and failed-payout queues.
10. Shipping/delivery/returns: zones, rates, coverage, carrier credentials, labels/tracking and return windows.
11. Promotions/coupons/campaigns: stacking, exclusions, budgets and abuse controls.
12. Advertising/sponsored listings: placements, inventory, creative review, budgets, pacing, billing and invalid-click handling.
13. Search/AI Search administration: synonyms, facets, ranking, provider health/cost, query test console, no-result reports and fallback settings.
14. Reviews/ratings/moderation; content/SEO/media library; redirects; structured metadata; publication workflow.
15. Google/Meta/other integrations center: OAuth/scopes, health, test/sync, logs, revoke/rotate and webhook configuration.
16. Analytics/reports/exports; support/tickets/communications; notifications/templates.
17. Countries/languages/currencies; tax/legal/marketplace policies; trust/safety/fraud.
18. Users/roles/permissions; system settings/platform health; audit logs/security/compliance.
19. Wallet/finance administration: ledger reconciliation, payout batches, exception queues and restricted manual adjustments with dual approval and audit.

Admin requirements:
- Modules must use server-enforced RBAC, object/market scope, audited actions and safe error handling; hiding a control in the UI is not authorization.
- Financial, identity, integration and security data must be masked/minimized by role. Support access is scoped and logged.
- Configuration must be validated, versioned, previewable where applicable, and published/rolled back through supported workflows. Secrets are never displayed after saving.
- Bulk operations require preview, per-row validation, idempotency, permission checks, result summaries and partial-failure reporting.
- Admin state changes must use domain actions and compensating ledger/events, not direct arbitrary status or balance editing.

### 44.2 Seller Portal — target module inventory

- Seller application; identity/business verification; document submission; approval/rejection workflow and appeals.
- Seller dashboard with real pending approvals, low stock, unfulfilled orders, returns and payout status.
- Shop profile: logo/banner, policies, service areas and seller staff access/roles.
- Listing lifecycle: draft → submitted → review → approved/published → rejected/paused/suspended/archived, with authorized transition reasons.
- Product variants, SKU/barcode, category-specific attributes, media, pricing, MOQ and market availability.
- Inventory ledger, adjustment reasons, reservations, low-stock thresholds, returns/restock and reconciliation.
- Order fulfillment groups; accept/decline rules; packing; shipment/pickup; tracking; cancellation and exception handling.
- Seller-funded promotions with eligibility and budget limits.
- Analytics based only on instrumented events and clearly defined metrics.
- Settlements with commission/fee breakdown, pending/held/available/paid balances, statements and payout history.
- Support/disputes/returns/appeals; notification preferences; payout profile; tax/legal details; security settings.
- Mandatory seller tenant isolation: Seller A must not read or mutate Seller B's listings, inventory, orders, staff or shop settings.
- Bulk operations must be idempotent and return row-level validation and partial-failure results.

### 44.3 Customer account and storefront — target module inventory

- Authentication: registration/login, recovery, session and security management.
- Account: profile, verified email/phone, addresses, market/language preferences and consent/privacy preferences.
- Orders: list/detail, tracking, cancellation eligibility, return/refund requests, reviews, wishlist and notifications.
- Product detail separates canonical product, seller offer and variant/SKU; shows price/currency/tax/shipping disclosure, stock rules, category specifications, warranty/returns and report-listing action.
- Shop/business profiles and complete searchable shop directory.
- Category mega-menu/browse page: accessible responsive selector, complete taxonomy, real category links, selected state synchronized with content, licensed imagery and alt text.
- Search: keyword/identifier, brand, shop, category facets, filters, sort, pagination, no-result recovery and grounded AI search.
- Cart/checkout/payment: price/stock revalidation, reservation handling, split payments, wallet checkout, immutable order snapshots and clear price/stock-change notices.
- Customer wallet: available balance, transaction history, funding, wallet checkout/refunds; promotional credits separated from cash value (Section 43).
- Mandatory customer privacy isolation: Customer A cannot access Customer B's profile, cart, wishlist or orders.
- Edge cases include out-of-stock variants, paused/suspended listings, zero-result filters, late payment/webhook, partial fulfillment and partial refund.

### 44.4 International marketplace capability

International readiness is operational, not a currency selector. Required target capabilities:

- Market profiles: country/region, locale/language, currency, timezone, date/number format and measurement units.
- Market activation gate: legal entity review, seller KYC, product restrictions, tax/invoice requirements, payment acceptance/refunds/settlement, shipping/returns, localized policies/support, FX/rounding policy, privacy/consent review and security/QA sign-off.
- Multi-currency ledger with immutable currency/amount snapshots; historical FX values must not be rewritten.
- Tax/VAT/GST engine supporting jurisdiction/product/transaction rules and invoice requirements; no universal tax rate assumption.
- Country/order-type payment methods and provider reconciliation.
- Shipping zones, coverage, carriers, return windows and cross-border logistics.
- Localized catalogue, categories, attributes, menus, policies, help, notifications and support languages.
- RTL, locale-aware collation, pluralization, localized slugs/redirects, translation completeness and fallback.
- Market-specific privacy/consent, consumer-law review, product restrictions and seller eligibility.
- Market domain/path strategy and routing; a currency dropdown alone does not constitute internationalization.

### 44.5 Cross-cutting technical foundations

Before dependent production modules, establish and verify:

- Database connection, migrations, query indexes and transaction-capable deployment.
- Authentication/session provider and server-side role/ownership/tenant guards.
- API contracts, typed errors, correlation IDs, pagination, rate limits and idempotency.
- Media storage/upload adapter, MIME and size validation, image variants, alt text, quarantine and moderation.
- Signed webhooks with replay protection, idempotency and retry/reconciliation handling.
- Background jobs/outbox for reservation expiry, reconciliation, notifications, payouts and indexing.
- Structured logs with PII/secret redaction, monitoring/alerts, backups/restore drills and incident runbook.
- CI: lockfile install, lint, typecheck, unit/integration tests, production build, migration validation, secret/dependency scanning and end-to-end smoke tests.
- WCAG 2.2 AA as an accessibility target; responsive testing and measurable performance budgets.
- Privacy retention/export/deletion workflows and data inventory.
- Decision register for reservation TTL, commissions, refunds, payouts, tax, ads, AI provider/budgets, media retention, locale fallback, privacy and secret rotation.

### 44.6 Owner's recommended implementation priority

Use this sequence for planning; reconcile it with the actual repository, current manifest and dependency map before each batch:

1. Reconcile documentation/manifest/current state and freeze the next approved batch.
2. Database/server foundation.
3. Authentication, sessions, RBAC and ownership guards.
4. Taxonomy/product/media/seller listing foundation.
5. Seller onboarding/shop/verification.
6. Seller listings and inventory ledger.
7. Deterministic search/filters/sort/pagination.
8. AI search through validated filters and existing search service.
9. Customer account/wishlist/cart.
10. Checkout, orders, payments, reservations and immutable snapshots.
11. Admin moderation/taxonomy/finance/audit.
12. Shipping/returns/support/notifications.
13. Security/performance/accessibility hardening, backup/restore, legal review and pilot launch.
14. Wallet, advertising, advanced integrations, B2B and international market activation after core commerce and required legal/provider gates.

This ordering is a planning baseline, not a claim that the stages are complete or a substitute for exact-path manifest approval. Live-money and market activation remain gated by Sections 41–43 and applicable approvals.



## 45. Additional platform completeness gaps — beyond the Section 44 inventory

This addendum captures cross-module capabilities that are not fully explicit in Section 44. It supplements, rather than replaces, Sections 41–44. These are target requirements only; exact-path manifest approval, dependency order, actor permissions and production gates still apply.

### 45.1 Catalogue identity, offer governance and product integrity
- Maintain canonical product, product variant, seller offer and shop identity as distinct entities with stable identifiers and explicit ownership.
- Provide controlled duplicate merge/split workflows with preview, audit, reference migration, canonical URL/redirect handling and rollback where safe; never silently merge seller-owned offers or order snapshots.
- Track catalogue data provenance, confidence/quality checks, required attribute completeness, unit normalization, product compatibility and publication eligibility.
- Support product safety/compliance evidence, restricted-item rules, recalls, lot/serial traceability where the product/market requires it, and affected-order/customer notification workflows.
- Keep historical order line snapshots immutable when catalogue, offer, seller, product or variant details change.

### 45.2 Pricing governance and price integrity
- Define a validated pricing service for seller price, quantity/volume tiers, MOQ, market/currency eligibility, tax/shipping disclosure and promotion interaction.
- Record price-rule versions, effective dates, actor/source and audit history; distinguish current displayed price from historical order price and any legally required price history.
- Revalidate price and eligibility at cart, checkout and payment confirmation; present a clear change notice and require customer confirmation when material checkout totals change.
- Prevent invalid negative/overflow amounts, unsupported currency precision, stale promotion application and unauthorized cross-seller price edits.

### 45.3 Trust, risk and marketplace integrity operations
- Provide case-based workflows for suspected fraud, account takeover, bot abuse, counterfeit/restricted products, review manipulation, payment abuse and seller misconduct.
- Use risk signals and configurable review/hold actions with documented reason codes, least-privilege access, evidence handling, appeal and false-positive review.
- Apply legally relevant sanctions/denied-party or product restrictions only through approved data sources and market-specific compliance policy; do not imply universal screening coverage.
- Support seller/buyer risk history, chargeback/claim monitoring, rate/velocity limits and controlled escalation without exposing sensitive risk rules to unauthorized actors.

### 45.4 B2B procurement and negotiated commerce
- Define optional B2B buyer organization, verified business account, buyer staff/roles, purchasing approval limits and organization-level addresses/tax details.
- Support RFQ creation, seller quote response, quote validity/expiry, revisions, acceptance, purchase orders and conversion to an order with an immutable accepted quote snapshot.
- Support configured volume/tier pricing, MOQ, case packs, negotiated terms and market-approved invoice/credit terms; credit sales remain disabled until risk, legal and finance approval.
- Keep B2B permissions and negotiated pricing isolated by buyer organization and seller, with audit trails and explicit visibility rules.

### 45.5 Customer service and service-level operations
- Define support case types, ownership, queues, priority, response/resolution targets, business calendars, escalation rules and reopen/close criteria.
- Provide customer-visible case status plus private internal notes, safe attachment handling, linked order/listing/payment references and communication history.
- Measure actual response/resolution performance and customer satisfaction only from recorded events; define exception and breach reporting.
- Prevent support agents from changing money, identity verification or privileged account state without the separate permission and workflow required for that action.

### 45.6 Bulk data and migration operations
- Imports/exports must support schema mapping, dry-run preview, row-level validation, duplicate detection, permission/market checks, job progress, cancellation where safe and downloadable error reports.
- Long-running jobs must be queued, resumable/retryable, idempotent and bounded by file/row/processing limits; protect against formula injection, malicious files and resource exhaustion.
- Record who initiated each job, source, scope, result counts, rejected rows and audit reference; restrict exports containing personal or financial data and expire temporary files safely.
- Provide controlled migration/seed procedures that distinguish synthetic demo data from real production data and prevent demo fixtures from entering live commerce.

### 45.7 Configuration, release and feature governance
- Provide environment separation for local, test, staging and production; production credentials/data must not be copied into lower environments without approved sanitization.
- Use feature flags and market/provider kill switches for high-risk capabilities (checkout, payment methods, wallet, ads, AI provider, integrations and market activation).
- Configuration changes require validation, version history, impact preview where practical, approval by appropriate roles, audit and safe rollback; secrets are managed separately and never returned to clients.
- Define release gates, migration compatibility, deployment verification, rollback/roll-forward procedures and a change freeze/emergency change process.

### 45.8 API and integration lifecycle governance
- Establish API versioning, compatibility policy, deprecation notice, contract ownership and generated/documented schemas for internal and any future public APIs.
- Manage integration credentials with scoped permissions, expiry/rotation/revocation, ownership, health checks and least-privilege OAuth scopes.
- Track webhook delivery attempts, signatures, response codes, retry schedule, dead-letter state and controlled replay; replay must preserve idempotency and be permissioned/audited.
- Maintain provider sandbox fixtures and contract tests; sandbox and live credentials, endpoints, data and reporting must remain separated.

### 45.9 Reliability, disaster recovery and service objectives
- Define service-level indicators/objectives for availability, latency, error rates, search freshness, checkout/payment completion and job backlog; thresholds must be chosen from actual capacity and business needs, not invented as achieved targets.
- Set owner-approved recovery time and recovery point objectives, backup encryption/access, retention, restore verification and disaster-recovery runbooks.
- Test failure modes for database/provider outage, queue backlog, search-index lag, object-storage failure, deployment regression and regional/network interruption; document degraded-mode behavior.
- Provide capacity/load testing, resource limits, graceful shutdown, maintenance communication and incident roles/post-incident review.

### 45.10 Data, event and analytics governance
- Define a versioned event taxonomy with event owner, schema, source, timestamp semantics, consent/legal basis, deduplication and retention.
- Separate operational records from analytics aggregates; document attribution windows and metric definitions so dashboard counts are reproducible.
- Add data lineage and reconciliation for key metrics (orders, GMV, refunds, ad charges, seller earnings, payouts) against authoritative records.
- Prevent analytics, logs and exports from leaking credentials, payment details, sensitive documents or unnecessary personal data.

### 45.11 Seller lifecycle, quality and offboarding
- Define seller service/quality measures, policy warnings, corrective-action plans, appeal windows and graduated restrictions with transparent reason codes.
- Provide seller offboarding/closure workflow covering listing unpublishing, open orders/returns/disputes, outstanding settlements, staff access revocation, data export/retention and customer impact.
- Preserve lawful financial/audit records while removing or anonymizing non-required personal data according to approved retention policy.

### 45.12 Launch readiness and operational ownership
- Each production capability must have a named operational owner, support/runbook, alert routing, dependency/provider contacts, cost/budget controls and rollback/disable procedure.
- Define market pilot entry/exit criteria, seller/customer support readiness, monitoring period, incident escalation and evidence required to expand rollout.
- A feature is not production-ready solely because its UI, API or build exists; readiness requires functional, security, operational, legal/provider and market-specific evidence.

These requirements are additional planning coverage, not implementation status. Decisions involving legal obligations, money movement, provider selection, risk thresholds, service objectives or data retention require explicit owner/provider/market approval before activation.


## 46. Detailed functional acceptance scope supplied by the owner

This section refines the broad Section 44 inventory into module-level acceptance expectations and records the detailed Admin/Seller/Customer/International checklist supplied by the owner on 2026-11-29. It complements Sections 41–45; it does not mark any capability implemented or override the manifest, dependency order, legal/provider gates or the small-batch rule.

### 46.1 Admin shell — prerequisite for all 31 admin modules
- Searchable navigation grouped by business domain; no flat, unsearchable menu.
- Overview widgets configurable by authorized users, with time-range and market selectors. Every metric must be sourced, defined, and link to a filtered report.
- Breadcrumbs, contextual help, saved filters and recent actions.
- Reusable data tables: pagination, sorting, filtering, column preferences and permissioned bulk actions.
- Detail pages show summary, status, relationships, history and permitted actions.
- All routes/actions define loading, empty, validation, permission-denied, conflict, partial-success and service-error states.
- A menu item is visible only when its destination is implemented and available to that actor. Hiding a menu is not authorization: every server action independently checks role, scope and ownership.
- Every bulk operation previews affected records, validates each row, is idempotent, and reports partial failures.

### 46.2 Admin Control Center — module acceptance inventory
1. **Overview/command center:** real linked metrics and queues for order/payment exceptions, seller/listing moderation, inventory discrepancies, integration health, failed jobs, support SLA, security alerts and ad pacing.
2. **Homepage/experience manager:** section library; add/remove/reorder; auto-rule, manual, campaign, category, shop and recommendation sources; device/market preview; scheduling and empty-state behavior; draft → preview → validation → atomic publish → monitor → rollback.
3. **Design/theme/branding:** typed design tokens; licensed fonts with validated weights/sizes/line heights; density/image-ratio controls; light/dark modes; prohibit arbitrary CSS/JS injection; contrast preview, versioning and rollback.
4. **Navigation/menus:** header, mega-menu, mobile/bottom, account, seller and footer surfaces; internal route, approved external URL, category, search preset, campaign or action item types; validate destinations, duplicate IDs, parent loops, required policy links and safe protocols; menu configuration never grants access.
5. **Categories/taxonomy:** complete node schema, attribute sets, facets, market availability, seller eligibility, moderation/restriction, tax/compliance mapping, SEO and homepage eligibility; draft/review/publish/change/deprecate; slug history/redirects; prevent orphaned products; preview tree edits and impact.
6. **Products/catalogue:** canonical products, variants, seller listings/offers, listing review, bulk import and duplicate review; validate transitions; duplicates are suggestions for human review, never silently merged.
7. **Shops/brands/businesses:** complete public directory; featured is only a curated subset; exclude suspended/closed entities; no unsupported verified/popular/top-rated badges.
8. **Sellers/verification:** applications, protected KYC cases/documents, information requests, suspend/reactivate, ownership/staff controls and appeals; step-up authentication for sensitive actions.
9. **Customers/customer groups:** masked support tools, consent/preferences, lock/unlock, privacy requests and controlled exports; mask PII in lists and logs.
10. **Orders/fulfillment:** independent order, payment, fulfillment, return and settlement state machines; seller suborders/fulfillment groups and partial outcomes; each transition specifies actor, precondition, side effect, event, reason and audit.
11. **Inventory/stock:** adjustments, append-only ledger, reservations, reconciliation and negative-stock prevention; adjustment requires permission and reason.
12. **Cart/checkout/commerce rules:** order limits, compatible payment/shipping methods, cart validation and market rules; server-calculated totals; client totals are untrusted.
13. **Payments/gateways:** provider state, transactions, failures, refunds, reconciliation, signed webhook monitoring, sandbox/live separation and live activation approval; only verified provider evidence confirms payment, never a browser redirect.
14. **Commissions/fees/payouts:** versioned effective-date rules, category/seller overrides, ledger, holds, statements, failed-payout queue and reconciliation; immutable amount/currency snapshots; payout lifecycle pending → eligible → scheduled → processing → paid, or failed/held/reversed.
15. **Shipping/delivery/returns:** zones, rates, coverage, protected carrier credentials, labels/tracking, exceptions and return windows; returns scoped by line and quantity.
16. **Promotions/coupons/campaigns:** eligibility, exclusions, stacking, budgets/usage caps, schedules/timezones, rounding, refund treatment and abuse controls; separate seller-funded and platform-funded discount ledger treatment.
17. **Advertising/sponsored listings:** placements/inventory limits, creative review, budgets, pacing, billing, reporting and invalid-traffic handling; conspicuous labels, independent organic ranking and immediate suppression of ineligible listings.
18. **Search/AI Search:** provider/model, status, limits/cost, synonyms, mapping, relevance/ranking, query analytics, no-result/failure reports, fallback, test console, evaluation and abuse/rate controls; AI returns validated intent only, while deterministic search enforces permissions, eligibility and database truth.
19. **Reviews/ratings/moderation:** reports, evidence, policy decisions, appeals, verified-purchase eligibility and rating aggregation; no fabricated reviews/ratings.
20. **Content/SEO/media:** campaign/static/help pages, metadata, sitemap, redirects, structured metadata, media library, alt text and publication workflow; draft/publish versions.
21. **Google/Meta/marketing:** approved GA4, Search Console, Merchant Center, Ads, sign-in, reCAPTCHA, Maps/address, Tag Manager only under approved tracking design; Meta Pixel, Conversions API, catalogue sync and attribution; authentication is exclusively governed by Section 72; consent-aware tracking and least-privilege OAuth.
22. **Other integrations/API connections:** payment, email/SMS, WhatsApp Business, push, logistics, tax, FX, ERP/PIM/WMS/accounting/CRM, affiliate, feeds, webhooks and marketplace APIs; lifecycle connect/authorize/scopes/configure/test/status/logs/sync/health/disconnect/revoke/rotate with masked credentials.
23. **Analytics/reports/exports:** sales, orders, customers, sellers, product/category/search/ad performance, revenue, commissions, payouts, refunds, inventory and geography; permissioned, audited exports with documented metric definitions and freshness.
24. **Support/tickets/communication:** queues, assignment, escalation, SLA, templates, localization, retries and suppression; customer/seller communication history.
25. **Countries/languages/currencies:** market configuration for country, locale/language, currency/format, timezone, units, tax, payments, shipping, returns, KYC, product restrictions, localized policies/catalogue/support and URL/domain; activation requires checklist and explicit approval.
26. **Tax/legal/policies:** jurisdiction/product/transaction-based tax, VAT/GST, invoices, policies, restrictions, seller eligibility and approval evidence; never use a global hardcoded tax rate.
27. **Trust/safety/risk/fraud:** risk queues, reports, alerts, account actions, appeals and audit; seller verification, counterfeit reports, complaints and disputes.
28. **Notifications/templates:** rules, localization, retries, suppression, email/SMS/WhatsApp templates, order alerts and seller/platform announcements.
29. **Users/roles/permissions:** role templates, permission matrix, MFA, sessions and step-up auth; server checks; sensitive/irreversible changes require confirmation and immutable audit.
30. **System settings/platform health:** feature flags, health, backups, incidents and typed configuration registry with key, scope, schema/type, default, allowed values, secret flag, rollout, owner, validation, audit and version; no giant untyped settings bag.
31. **Audit/security/compliance:** immutable events with actor/role/action/target/time/request ID/reason/redacted before-after/source/result; ordinary users cannot edit/delete audit records.

### 46.3 Seller portal — detailed acceptance
- Onboarding: application, identity/business verification, validated document types/sizes and protected storage; case states draft → submitted → under_review → info_requested → approved/rejected/appeal; market-specific eligibility; seller → shops → listings → inventory → orders ownership.
- Dashboard: real pending approvals, low stock, unfulfilled orders, returns and payout status from instrumented records only.
- Shop: logo/banner, description, industry/category, policies, service areas, hours, approved contact channels; least-privilege staff invitations/revocation if enabled; suspension/closure immediately removes public visibility and purchase eligibility.
- Listings: create/edit/duplicate/draft/submit/pause/archive; validated bulk edit/import/export with row-level results; variants, SKU/barcode, category attributes, media, pricing, MOQ and market availability; controlled lifecycle draft → submitted → under review → approved/published → rejected/paused/out of stock/suspended/archived.
- Inventory: reasoned append-only adjustments, history, optional approved locations, low-stock thresholds, reservations, returns/restock and reconciliation; concurrency-safe no-negative-stock controls.
- Orders: seller-specific fulfillment groups; accept/decline rules, packing, shipment/pickup, tracking, cancellation and exceptions; seller cannot mark payment paid.
- Promotions/analytics: eligible seller-funded promotions with budget controls; analytics only from instrumented events.
- Settlements: fee/commission breakdown, pending/held/available/paid, statements, payout history; failed payouts remain payable pending reconciliation; seller cannot edit balance or self-approve payout.
- Support/security: disputes, returns, appeals, notification preferences, payout/tax/legal profile and security settings.
- Mandatory tenant QA: Seller A cannot read/change/delete Seller B private shop/listing/inventory/order data. Bulk actions are idempotent and return row-level validation/partial-failure reports.

### 46.4 Customer/storefront — detailed acceptance
- Discovery: homepage exposes search, categories, products, shops/brands and active campaigns; complete active nested taxonomy; category selection synchronizes URL, selected state, heading, breadcrumb and results; filters/sort preserve valid query state and reset/validate pagination.
- Category mega-menu: vertical family rail with distinct active state; selected family heading and multi-column subcategory tiles with image/concise label; valid destination links; mobile accessible selector/drawer/scroll; keyboard/focus/touch-target support; licensed/owned imagery and meaningful alt text; imagery does not define catalogue membership; category-specific attributes/facets.
- Product detail: breadcrumbs, title/brand/model, accessible gallery; canonical product separate from seller offer; shop, price/currency/tax/shipping disclosure, variant/SKU, stock/quantity rules, specs, approved manuals, configured delivery coverage, market warranty/returns, only implemented actions, grounded related products, report action and all states.
- Shop profile/directory: unique URL, identity/description/category, approved public location/service area/hours/contact, catalogue/brands/offers/policies/evidence-backed status, search/filter/pagination/report/contact; follow/save only if implemented; suspension/closure immediately affects visibility and eligibility.
- Account/post-purchase: verified contact, addresses, market/language, consent/privacy, session security; orders/tracking/cancellation/returns/refunds/reviews/wishlist/notifications; event-based timelines and address-change rules; customer private-data isolation.
- Cart/checkout: out-of-stock variants remain identifiable but disabled; paused/suspended listings show safe unavailable state without private moderation details; zero-result filters retain selections and offer clear/relax controls; price/stock changes require clear notice and acknowledgement where material; atomic stock reservation/revalidation; block ineligible market/shipping/listings before charge; expired holds revalidate; partial fulfillment/cancel/return/refund by line/group; safe deep links and appropriate unavailable/410 behavior.
- Wallet: available/pending/processing/promotional balances and currency; verified provider funding only; split tender shown clearly; complete final breakdown; supported refund destination choice; transaction detail/reference/history/filter/pagination/states; promo credit separated from cash and with explicit expiry/eligibility/refund/transfer rules.

### 46.5 International market acceptance
- Market profile fields: country/region, locale/language, currency/format, timezone/date, units, tax, payment, shipping, returns, KYC, restrictions, localized policy/catalogue/support and URL/domain.
- Enforce activation checklist: legal entity/market role; seller KYC; product restrictions; tax/invoice; payment/refund/reconciliation/settlement; shipping/returns; local policies/support; FX/rounding; privacy/consent/retention; security/QA/monitoring and owner sign-off.
- Money: integer minor units or documented decimal-safe representation; ISO currency; immutable order/payment/refund/commission/payout snapshots; FX source/time/fees/rounding; no historic rewrite or implicit conversion; separate approved conversion quote; reconcile order ledger/provider/refund/settlement/payout.
- Tax from approved jurisdiction/product/transaction facts and engine; no hardcoded global rate; category compliance and market invoices.
- Payment method eligibility by market/order type, verified webhooks and live approval; licensed providers where required.
- Shipping coverage/zones/rates/carriers/returns/cross-border customs.
- Localization: stable language-neutral IDs; localized taxonomy/attributes/CMS/menus/policies/help/templates; source locale and reviewed machine translation; do not auto-change specs/legal/safety text; fallback requested locale → market default → platform default; critical legal/checkout text blocks activation if missing unless approved fallback; version translations and reindex; test RTL/collation/pluralization/format/slugs/redirects/completeness.
- Privacy: purpose/market consent, revocation propagation, data inventory, legally reviewed retention, verified privacy request workflow; deletion revokes sessions/tokens, disables account, anonymizes non-required public data, unlinks integrations and retains only required records; document cache/search/derived/backup expiry.
- Optional B2B and local-service modules only with explicit approval; negotiated pricing must not leak into public search/cache; local services require separate booking/liability/provider model.
- Wallet legal gates: market-specific legal/tax/accounting/provider/compliance approval; Manticore must not imply bank/licensed wallet status; funding/transfers/withdrawals stay disabled until approved.

### 46.6 Cross-cutting acceptance details
- Data/server: connection pooling/indexes/migrations/transaction-capable deployment; one DB access pattern; repository/service layer; explicit module contracts.
- Auth: recorded provider decision; server-side roles/ownership; MFA/session controls; step-up for sensitive actions.
- APIs/events: versioned schema/auth/permission/ownership/pagination/errors/rate/idempotency/audit; typed errors/correlation IDs/no stack trace leakage; signed/replay-protected bounded webhooks; reliable outbox; durable retry/backoff/dead-letter jobs; safe operator replay; cache freshness/invalidation and private-cache isolation.
- Media: authenticated upload intents; detected MIME/magic/extension/size/dimensions/pixel/ownership checks; proposed JPEG/PNG/WebP/AVIF, max source 10 MB and bounded pixels (limits to be validated/approved); SVG disabled absent reviewed sanitization/rasterization; quarantine/scan/moderate; responsive variants; controlled private access; localized alt/rights/takedown; orphan cleanup grace; lifecycle initiated → uploaded → scanning → processing → approved/rejected → cleanup_pending.
- Reliability: isolated dev/preview/staging/prod; safe liveness/readiness; redacted structured logs, request IDs, errors/metrics/traces/alerts; monitor API/search/DB/queue/payment/webhooks/inventory/storage/provider cost; backup/restore drills; deployment/migration order, flags, canary/rollback/release notes; incident severity/owner/runbook/customer comms/evidence/postmortem; owner-defined RPO/RTO.
- CI/QA: reproducible lockfile install, format/lint/typecheck/unit/integration/build/migration validation/secret+dependency scan/browser smoke; branch protection; unavailable tests disclosed; maintain the 17 mandatory gates enumerated in Section 17 and mirrored in QA; older source material's 16-gate count is historical.
- Accessibility/performance: WCAG 2.2 AA target; semantic/keyboard/focus/forms/status/contrast/reduced motion/touch targets; menus/dialogs/drawers/tabs/filters/carousels/pagination focus; responsive widths and no hover-only/overflow; measured Core Web Vitals/image/JS/API/search budgets.
- Traceability: requirement ID → source → journey/module → exact manifest paths → API/data contract → acceptance test → status/evidence; ID families EXP, CAT, SHOP, ADM, INT, COM, FIN, ADV, MKT, SEC, OPS, QA.
- Decision register: reservation TTL, cancellation/completion, commission/discount/refund/payout, tax/invoice, ad charging/attribution/invalid traffic, AI provider/model/schema/budget/evaluation, media/storage/retention, locale fallback/completeness, privacy retention/deletion, secrets/rotation, incident response.

### 46.7 Explicit acceptance definition
- Admin: every visible item has a real route/action; sensitive actions are server-authorized, reasoned and audited; no editable raw balances/fake metrics/dead links; bulk actions are previewed, validated, idempotent and row-resulted.
- Seller: tenant isolation proven; only permitted actors transition listings/inventory/orders/payouts; seller cannot confirm payment or edit balances.
- Customer: private data isolation proven; no fabricated claims; cart/checkout edge cases tested; wallet reconciles.
- International: activation gate enforced; money snapshots immutable; localization fallback/RTL/formatting tested; legal/provider approvals evidenced.
- Cross-cutting: all mandatory gates have evidence; CI/a11y tests run; restore drill and incident runbook exist.
- These criteria define completion evidence. They do not assert that any area is complete today.

### 46.8 Mapping note
Section 46 explicitly enumerates the owner's 31 Admin modules and detailed Seller, Customer, International and Cross-cutting acceptance criteria. Where Sections 44–45 already state a requirement, Section 46 makes its module-level behavior and completion evidence more precise; it does not silently replace or contradict those earlier sections.


## 47. International, financial-close, IP, seller operations, customer documents and delivery expansion (owner review 2026-11-29)

This section extends Sections 41–46. It records requirements and phase gates; it does not mean these capabilities exist in the demo. Requirement IDs below are for traceability and must be linked to manifest paths and acceptance tests before implementation.

### 47.1 International landed cost, customs and cross-border returns
- Each product/listing may carry reviewed HS/commodity code, country of origin, customs description, declared-value rules, export-control/restricted-market classification and supporting evidence. Codes and origin are seller-entered but validated/reviewed; never AI-inferred as authoritative.
- Each market/shipping lane must explicitly select supported import-cost mode: DDP (duties/taxes calculated and collected upfront through an approved provider/engine) or DDU/DAP-style delivery with import charges payable by recipient. Do not call DDU and DAP interchangeable legal terms; select the contractual Incoterm/version and responsibility matrix for the lane.
- Checkout must disclose who is importer of record, which duties/taxes are included/excluded, estimates vs guaranteed amounts, currency, carrier/broker fees, and what happens if customs reassesses. Never promise landed cost without validated data/provider support.
- Customs documents (commercial/pro-forma invoice, packing list, declarations, origin certificates where required) are generated from immutable order/line snapshots and accessible only to authorized actors; store versions, submission status and correction history.
- Cross-border return policy is market/lane/product-specific: local return hub/consolidator, direct return to seller/origin, or approved returnless refund. Eligibility, payer, label, customs declaration, import/export charges, inspection, restock/disposal and refund timing must be explicit. Returnless threshold is a configurable, abuse-controlled policy with audit, not a universal hardcoded value.
- Reverse logistics must support line/quantity-level RMA, carrier tracking, customs status, consolidation and exception/claim evidence. Refunds remain tied to return/inspection policy and ledger events.

### 47.2 Regional payment rails and country-specific identity/address validation
- Market payment configuration defines available rails by country, currency, order type, seller/consumer eligibility and transaction type. Examples to evaluate—not assumed enabled—include India UPI/net banking/cards, SEPA/European local methods, iDEAL, BNPL only where approved, regional wallets and COD where legal and operationally supported.
- Provider capability matrix records authorization/capture/refund/partial refund/recurring mandate/chargeback/settlement support, fees, limits, currencies, webhook signature/replay rules and required merchant entity.
- Recurring billing mandates, cancellation, renewal notice, consent and stored-payment token rules are market/provider-specific. Age-restricted goods/services, product restrictions, local licensing and payment/COD restrictions must be enforced before offer, cart and payment.
- Country-specific address schemas support required/optional fields, administrative divisions, postal formats, phone country code, tax identifiers (GST/VAT/EORI or other applicable IDs), validation provider/version and manual correction. Do not force a single address template or assume all countries use postal codes.
- Data residency/transfer rules, processor locations, localization and retention are per market and require legal/privacy approval before activation.

### 47.3 Financial close, period locks and reconciliation exceptions (Admin/Finance)
- Financial period workflow: open → close_requested → review → closed/locked; reopening requires authorized reason, approval, audit and a controlled adjustment/reversal rather than silent mutation.
- Closed periods prohibit backdated edits to ledger postings, commissions, tax, payout and reconciliation results. Corrections use current-period compensating entries with links to original transaction and accounting rationale.
- Reconcile gateway/provider settlement batches, fees, refunds, chargebacks, bank transfers, seller payouts and internal double-entry ledger. Store imported batch identity, currency, value date, source, matching rules and evidence.
- Exception queue supports unmatched/unallocated funds, duplicate/short/over settlements, chargebacks/disputes, stale payout, currency/fee variance and reconciliation failure; each exception has owner, severity, age, reason, evidence, resolution and audit trail.
- No editable balances; no deleting financial history; export/close requires role authorization and period lock evidence.

### 47.4 IP, brand authorization, counterfeit, recalls and safety notices
- Intake supports trademark/copyright/brand authorization/counterfeit reports with claimant verification, rights/territory/expiry, product/listing/shop references, evidence, declaration, timestamps and appeal/counter-notice where legally applicable.
- Brand registry/authorization checks are evidence-based and scoped by brand, seller, market, product and validity dates. Registry/authorization status must not create a fabricated trust badge.
- Workflow: received → evidence_review → action_pending → listing/offer restricted or removed → seller/claimant notified → appeal/counter-notice → resolved/reinstated/escalated. Legal deadlines and jurisdiction-specific procedures require counsel-defined configuration.
- Repeat-infringer policy tracks substantiated outcomes, strike expiry/appeal and proportionate enforcement; avoid automatic punitive action based solely on unreviewed allegations.
- Product safety/recall notice can identify affected SKU/variant/lot/batch and buyers/sellers from purchase/fulfillment snapshots, pause sale, notify affected parties, track acknowledgements, refunds/returns/disposal and regulator/legal evidence.

### 47.5 Scoped support access, WAF, rate limits and bot controls
- Support access defaults to masked, read-only record inspection. Any approved impersonation/view-as is disabled by default and requires ticket/reason, target, narrow scope, just-in-time step-up/MFA, time-limited grant, visible session banner, restricted actions and immutable start/stop/access/action audit.
- Support must never reveal password, full payment credentials, secret tokens or unmasked sensitive documents. No silent account impersonation; user consent/notification and legal policy are explicit decisions.
- Admin controls/observability for WAF/bot policy, login brute-force and credential stuffing, checkout attempts, coupon enumeration, wallet funding/transfer, search requests/tokens/cost, API/webhook abuse and suspicious scraping.
- Rate limits are risk- and actor-aware (IP/account/device/tenant/market as lawful), configurable with safe bounds, progressive challenge/lockout, allowlist only by documented exception, metrics and alerting. Avoid revealing account existence or sensitive risk rules.
- AI search has request/token/cost budgets, schema validation, timeout, abuse detection and deterministic fallback; model output cannot grant access or bypass catalogue filters.

### 47.6 Seller multi-location inventory, fulfillment and staff roles
- If multi-location is enabled, model seller-owned warehouse/location, address/market, operating hours, pickup capability, carrier service, stock ledger per SKU/variant/location, safety stock, reservation and transfer events.
- Allocation policy (seller preference, proximity, delivery promise, stock, cost, split shipment) is explicit, deterministic, testable and market-approved. Pickup and shipping location assignment must be visible; no location stock aggregation may oversell.
- Location-specific low-stock thresholds, reconciliation, transfer, receiving, damaged/quarantined stock, returns/restock and audit. Concurrency-safe reservations are transaction-backed.
- Carrier label/AWB generation or manual tracking entry, pickup booking, handover manifest, scan/acceptance evidence, cancellation/void, carrier exceptions, failed delivery, RTO and damage-in-transit claims. Label creation is not proof of pickup/delivery.
- Seller statutory profile includes registered entity, market tax IDs, invoice preferences and responsibility split for platform-collected vs seller-collected tax. Provide downloadable commission/fee/tax/settlement statements and documents according to configured law/provider.
- Concrete seller roles (least privilege): owner; shop_admin; catalog_manager; inventory_manager; order_fulfillment; customer_support; finance_viewer; marketing_manager. Permission matrix is configurable only within platform-approved boundaries. Fulfillment role cannot see payout/bank/tax secrets; finance_viewer cannot change bank details or approve their own payout; only owner/authorized admin can invite/revoke staff.

### 47.7 Customer documents, saved preferences, returns/disputes and notification controls
- Customer can access order receipt, tax invoice where issued, warranty/manual/product documents authorized for the purchased item, and split-shipment tracking with per-fulfillment milestones. Document links are private, time-limited where appropriate, and tied to order/listing version.
- Multiple saved shipping/billing addresses, default address, contact verification, and persisted market/language/currency/unit preferences. Validate address against selected market/carrier at checkout; explain and request correction if stale/incompatible; never silently switch country, currency or address.
- Customer return/replacement/exchange flow: select eligible line/quantity and reason, choose return vs replacement where policy permits, upload validated evidence, receive RMA/label/instructions, track carrier and inspection, see decision/refund/replacement status, and escalate dispute. Eligibility and deadlines are server-calculated from order/market/product policy.
- Notification settings distinguish mandatory transactional/security alerts from optional marketing; per-channel email/SMS/WhatsApp/push consent, frequency and quiet hours where legally permissible. Critical fraud/security/order status messages cannot be silently converted into marketing; preferences, suppression, delivery/retry and consent changes are audited.

### 47.8 Delivery operations (conditional capability, not required to launch as own fleet)
- If Manticore operates or contracts an integrated fleet, define driver/rider onboarding and verification, vehicle/role status (available/on_delivery/offline), hub/zone assignment, shift, dispatch/pickup assignment, safety/incident and access control.
- Delivery proof may be OTP, recipient signature or photo, according to market/privacy policy. Store timestamp, actor/device/source, location only with lawful basis, evidence retention and dispute handling. Client-submitted status alone is never authoritative.
- Carrier/fleet event ingestion maps verified events such as label_created, picked_up, in_transit, out_for_delivery, delivered, delivery_failed and rto_initiated to normalized tracking timeline. Validate source/signature, event order, replay/idempotency and corrections.
- Failure reason (recipient unavailable, unreachable, address issue, refused, damage), configurable maximum attempts, customer contact/reschedule, fee treatment, inventory custody and RTO transition are defined per market/carrier. RTO receipt/inspection determines restock/refund/claim; never auto-restock merely on RTO initiation.
- Live ETA is displayed only when provider data supports it, with timestamp/freshness and uncertainty; no fabricated precise ETA.

### 47.9 Phase boundaries: launch focus vs. gated target

**Phase 1 — Core marketplace pilot (minimum safe transactional scope):**
- One approved launch market, one legal entity/operating model, one primary language and currency; country-specific address/tax/policy configuration even if only one market.
- Durable transaction-capable database, migrations, server/service/repository boundaries, auth/session, RBAC/ownership and tenant/privacy isolation.
- Seller application/verification with manual review; shop profile; product/variant/offer lifecycle; restricted-product checks; protected media workflow.
- Inventory ledger and concurrency-safe reservations (single location per seller may be pilot limitation, but schema must not block future locations); deterministic search, filters, category/shop directories; AI search only after deterministic service and only validated intent.
- Market/category restricted-product eligibility and required sanctions/export-control screening using approved authoritative data and human review for uncertain matches; no AI-only legal classification. For a single domestic pilot, implement applicable prohibited/restricted-goods checks and explicitly configure cross-border screening as inactive until cross-border lanes are approved.
- Baseline account/session security, recovery and sensitive-action step-up; privacy notice, data inventory/retention, applicable access/correction/deletion/export requests, consent/withdrawal where required, and incident/vulnerability handling with an assigned operational owner.
- Customer account, saved address, cart, server price/stock validation, order snapshots, seller fulfillment groups, one approved payment rail/provider, signed idempotent webhooks, refund/cancel states, basic shipping/tracking and support.
- Minimum consumer-protection offering: accessible complaint/grievance intake and case tracking; a documented notice/report/appeal route for unsafe/illegal listings; seller/product/offer disclosures required for the approved market; customer-facing privacy/consent preferences; and a buyer-seller inquiry channel only if staffed and abuse-moderated. Market-specific grievance deadlines and public contacts must be configured and tested before launch.
- Minimum Admin: real queues/reports, moderation, seller/listing review, orders/refunds, market/payment config, roles, audit, health and reconciliation exception visibility. No menu for nonworking actions.
- Seller: onboarding, listing, stock, order pack/ship, tracking, support and settlement statement visibility; seller cannot mark payment paid or edit balances.
- Customer: browse/detail, account, checkout, order history/tracking, invoice/receipt when legally required, return/refund request, privacy and transactional notification controls. Show seller identity and required product/offer disclosures, clear sponsored labels, accurate prior-price/discount evidence where applicable, and an accessible complaint/report path.
- Financial controls: balanced ledger, immutable snapshots, provider reconciliation, controlled refunds/payouts, basic period close/lock before any production financial close.
- Pilot gates: legal entity/market/provider approvals, privacy/security review, critical journey tests, all applicable QA gates, backup/restore drill, support and incident runbooks, monitoring, accessible responsive audit; verified complaint/grievance handling and regulatory contacts; notice/report/appeal; seller/product/price disclosures; consent enforcement; and applicable market compliance checklist with evidence.

**Phase 2 — Post-pilot / gated modules:**
- Multi-country/locale/currency activation; DDP/recipient-paid customs lanes; customs broker/document integration; cross-border reverse logistics.
- Additional regional payment rails, BNPL/recurring mandates/COD, multiple tax/payment/shipping engines, local data residency and market-specific legal changes.
- Multi-warehouse allocation, carrier label/manifest automation, fleet/dispatch/POD/live ETA.
- Advanced IP/brand registry integrations, recall orchestration, advanced fraud/WAF/bot policy console, scoped support elevation; automation beyond a safe, staffed pilot process.
- Wallet funding/transfers/withdrawability, advertising billing, B2B credit terms, local services, complex seller financing, external ERP/PIM/WMS integrations. These remain disabled until accounting, legal, licensed-provider, risk and operational approvals are documented.
- Installable PWA features, push notifications and offline caching are optional gated scope; if deferred, the responsive web pilot remains fully supported. Native iOS/Android apps are separate future products.

**Full enterprise/international target:** Sections 41–47 plus the product operating blueprint remain the long-term target. Phase classification is a sequencing guardrail, not deletion of requirements. Phase 1 may use manual operations only when explicitly staffed, audited, documented and not represented as automation.

### 47.10 Open Decisions Checklist — owner sign-off before affected implementation

These decisions are not silently resolved by this requirements section. Record chosen option, rationale, owner, date, affected requirements, migration/rollback and approval evidence in the decision register before coding the dependent module.

- [ ] Launch country/market, legal entity, marketplace role, seller-of-record vs platform-of-record responsibilities and initial seller eligibility.
- [ ] Market compliance owner and dated legal register; applicable grievance officer/contact, complaint SLA, National Consumer Helpline participation/convergence process and evidence.
- [ ] Seller/product disclosure fields and invoice seller-name presentation; price-history source and prior-price calculation; ranking-parameter public explanation; sponsored-listing labeling; dark-pattern annual self-audit/certificate responsibilities.
- [ ] Consent purposes/vendors and any market-specific affirmative-consent requirements; marketplace data-use and fee-bundling policy.
- [ ] Whether PWA is included in pilot; if not, confirm responsive web scope and explicitly defer PWA/native apps.
- [ ] Auth/session provider, account verification, MFA/step-up policy and support access/impersonation policy.
- [ ] Database engine/deployment, transaction capability, migration tooling, backup RPO/RTO and restore owner.
- [ ] Default inventory reservation TTL, renewal/release conditions, oversell policy and cancellation/completion boundaries.
- [ ] Single customer order with seller suborders vs explicit split orders; shipment/return/refund granularity and partial failure semantics.
- [ ] Commission base (tax/shipping/discount treatment), seller/platform-funded promotion allocation, fees, refund/chargeback allocation and payout eligibility/hold period.
- [ ] Tax/invoice engine and responsibility split; payment provider/rail, capture model, settlement reconciliation and live activation approval.
- [ ] Shipping model: seller-fulfilled vs carrier integration; pickup, delivery promises, RTO attempts/fees, insurance/claims and customs broker.
- [ ] International Incoterm (named rule + version) per lane; DDP vs recipient-paid import charges; importer of record; HS code/origin responsibility; landed-cost quote guarantees.
- [ ] Cross-border return destination (local hub/consolidator vs seller/origin), returnless threshold, return shipping payer and customs refund process.
- [ ] Currency/FX source, quote validity, markup/fees, rounding, wallet currency rules and reconciliation owner.
- [ ] Locale fallback/completeness thresholds, translation review and localized slug/redirect strategy.
- [ ] Privacy lawful basis/consent, data residency/transfer, retention schedule, deletion/backup expiry and processor inventory per market.
- [ ] Media storage/scanning/moderation/rights policy and retention/takedown SLA.
- [ ] Seller warehouse model and allocation/routing strategy; staff role permission matrix and payout-profile change controls.
- [ ] Customer replacement/exchange eligibility, return inspection, dispute escalation and notification quiet-hour rules.
- [ ] Delivery fleet ownership/contract model, driver verification, POD evidence/retention, ETA source and RTO policy (if delivery operations enabled).
- [ ] IP notice/counter-notice procedure, repeat-infringer thresholds, brand authorization evidence and recall/legal owner.
- [ ] WAF/rate-limit policy, bot/challenge thresholds, abuse appeals, AI provider/model/token budget and deterministic fallback.
- [ ] Financial period calendar, close approvers, lock/reopen policy and reconciliation exception ownership.
- [ ] Pilot acceptance criteria, supported browsers/devices, accessibility/performance budgets, support hours, incident severity and release/rollback owner.


### 47.11 Additional high-impact compliance controls identified during review
- **Export controls and sanctions:** market/lane screening for restricted destinations, sanctioned parties, embargoes, dual-use/restricted goods and seller/product eligibility, using approved authoritative screening sources and documented review/appeal. Do not rely on AI classification. Screening must be refreshed at appropriate transaction stages and retain decision/source/version evidence without exposing sensitive risk rules.
- **Product safety and seller liability:** required certifications, conformity declarations, safety warnings, recall/lot/batch traceability, market-specific listing evidence and seller responsibility/insurance where legally or commercially required. Unsafe/recalled goods can be blocked, affected offers paused and affected purchasers notified from immutable order/lot records.
- **Marketplace consumer disclosures:** market-specific display of seller legal identity/contact, Manticore's role, who sells/ships/collects tax, ranking/paid placement disclosure, total-price/mandatory-fee transparency, cancellation/withdrawal rights and complaint/ADR channels where required. A sponsored listing must remain conspicuously labeled.
- **Chargeback representment:** deadlines, reason codes, evidence packet (order acceptance, verified payment, delivery/POD, communications, refund/return history), owner/assignee, submission receipt and outcome must be tracked. Chargeback outcome posts ledger entries and may affect seller reserve/eligibility only under approved policy.
- **Seller risk and statutory reporting:** seller/product liability evidence, market-specific seller reporting/tax platform reporting obligations, reportable transaction data, corrections and filing evidence must be configured with legal/accounting review. Do not hardcode one country's reporting rules globally.



### 47.12 International operating decisions to sign before dependent implementation

In addition to the Section 47.10 register, record explicit owner-approved values (or mark not applicable with rationale) for: launch country/market and legal entity; marketplace role and seller/platform/merchant-of-record; grievance officer/contact and complaint deadlines; seller/product disclosure schema and invoice seller identity; price-history source/calculation and discount evidence; public ranking explanation and sponsored labels; dark-pattern review/certificate responsibility; consent purposes/vendors and data-use/fee-bundling policy; auth/session/MFA and guest checkout; database/transaction deployment, RPO/RTO and close approvers; reservation TTL, order/suborder/package model and allocation; commission base, discount funding, tax engine and invoice rules; payment rails, provider entity, authorization/capture/partial capture/refund and COD; shipping responsibility, Incoterms rule/edition/named place, importer/exporter, customs/landed cost and cross-border returns; FX source/timestamp/rounding; locale fallback/RTL; privacy retention/data residency/processors; media rights/retention; seller warehouse/staff model, probation/reserve/appeal; customer return/exchange/dispute rules; delivery fleet/POD decision; WAF/rate/bot controls; financial period close/reconciliation; seller reporting obligations; pilot acceptance criteria, monitoring, incident/support ownership and recovery. Each decision includes owner, scope, effective date, config key, migration impact, tests, monitoring, rollback/forward recovery and evidence. No default is silently treated as owner approval.

## 48. Operational, cross-border and transaction edge cases (owner review, 2026-11-29)

This section supplements Sections 41–47. It is requirements-only and does not mark any workflow implemented. Market-specific legal, tax, export-control, payment-provider and carrier rules must be approved by qualified owners before activation; do not hardcode one jurisdiction's rules globally.

### 48.1 Cross-border export records, remittance and order responsibility
- For each seller, shipment lane and transaction, track applicable exporter/importer identities and registrations, export/import licence or credential requirements, invoice/customs declaration, HS classification, origin evidence/certificate where required, export declaration/clearance references and document versions. For India-origin flows, treat IEC, LUT/GST export treatment, shipping bill and related documentation as conditional compliance items to validate with the seller's authorized tax/customs adviser—not universal assumptions.
- Reconcile order, invoice, shipment/export declaration, payment-provider settlement, seller payout and foreign-exchange/remittance evidence. Store applicable due/expected date, actual receipt/settlement date, currency/amount, bank/provider reference, exception reason, responsible owner and escalation/audit trail. Configure reporting/repatriation deadlines from approved market/legal rules; never invent a single global timeline.
- Each order and seller suborder must snapshot the seller/merchant of record (MoR), platform role, invoice issuer, tax collector/remitter, fulfillment party and consumer-contract responsibility. A change in global configuration must not rewrite historical orders. Invoice/receipt and checkout disclosures must use the order snapshot.
- Export/import restrictions, licensing, sanctions and lane-specific product eligibility must be checked at the appropriate seller, listing, order and dispatch stages using approved sources; preserve source/version and review evidence.

### 48.2 Lane- and category-specific shipping eligibility
- Maintain versioned allow/deny/conditional rules by origin, destination, carrier/service, product category and relevant attributes (including battery chemistry/Wh, liquid/aerosol, ingredients, food/seed, medical/optical device, precious metal/value and other carrier/regulatory restrictions).
- A product may be legal domestically yet unavailable for a particular international lane or service. Block checkout or offer a valid alternative only when authoritative rules support it; show a clear reason without exposing sensitive screening rules. Seller declaration and AI classification alone are not authoritative.
- Rules need effective dates, evidence/source, owner, review cadence, exceptions/appeals and audit history. Unknown or missing mandatory attributes must fail closed for the affected lane.

### 48.3 New-seller cold-start risk and payout eligibility
- Apply configurable, explainable probation controls to new/unproven sellers: listing/volume caps, quality review, delayed payout eligibility, rolling reserve/holdback and enhanced monitoring. Thresholds, duration and release criteria require owner, legal, payment-provider and risk approval; do not hardcode arbitrary values.
- Payout eligibility is computed from settled funds, delivery/return/chargeback exposure, reserve policy, seller verification and open risk/dispute cases. An open dispute may place only the affected amount or policy-defined reserve on hold; show reason, amount, review date and appeal path. Never silently freeze unrelated funds or bypass ledger/reconciliation controls.
- Seller risk status, hold/release decisions, approver, evidence, notices and changes are auditable. Seller cannot approve their own reserve release or alter payout balances.

### 48.4 Seller vacation / temporary pause
- Provide seller-controlled temporary pause/vacation mode with start/end or manual resume, optional buyer-facing message, existing-order handling and scheduled reopening. It prevents new order acceptance without changing policy/enforcement status to suspended.
- Preserve seller access to fulfill existing orders, support customers, manage returns and view finance as permitted. Search/index/availability and checkout must consistently reflect pause state. Pause/resume is audited; policy suspension remains a separate authorized enforcement workflow.

### 48.5 Bulk catalogue and concurrent price/stock updates
- Bulk CSV/API import is a staged job: upload validation, schema/version and market/currency checks, row-level diagnostics, preview, explicit confirmation, idempotent job identity, progress and downloadable result report. Invalid rows are rejected/quarantined; valid rows may apply only under a documented atomic-per-row or all-or-nothing policy. No silent partial corruption.
- Validate seller ownership, SKU/variant identity, required attributes, duplicate keys, price/currency/market consistency, stock bounds, media references and permissions. Never trust client-provided totals or cross-seller identifiers.
- Price/stock edits use optimistic concurrency/version checks. Checkout revalidates current offer, market, price, tax, stock and reservation server-side; stale cart prices require customer acknowledgement before payment. Order price/offer/discount/tax snapshots remain immutable. Inventory updates must use transaction/ledger/reservation rules and not overwrite stock reserved or sold concurrently.

### 48.6 Guest cart, account merge and session safety
- Owner decision must define guest browsing/cart/checkout eligibility and required verification/payment step-up per market/provider. Guest carts use high-entropy, scoped, expiring server-side identifiers; do not put sensitive personal/payment data in client storage or URLs.
- On sign-in, merge guest and account carts deterministically by product/variant/offer and market; preserve quantities within limits, report unavailable/price-changed items, and never overwrite the account cart wholesale. Revalidate ownership, stock, prices and reservations.
- Rotate session identifiers at authentication/privilege changes, revoke guest tokens after merge/expiry, prevent fixation/CSRF and cross-account cart leakage, and test concurrent tabs/devices and sign-out.

### 48.7 Promotion calculation and partial refund allocation
- Define a versioned deterministic pricing waterfall for each market: item/offer price and item discounts; eligible coupon/promotion allocation; shipping/handling and shipping promotions; taxes/fees according to jurisdictional tax base; then payable total and payment tender allocation. The exact tax/discount order is market-specific and must be approved; the example is not a universal tax rule.
- Record per-line allocations for seller-funded vs platform-funded discounts, coupon funding, shipping discount, tax, fees and rounding. Use integer minor units and documented currency rounding; no floating-point money.
- On partial return/refund, reverse the original line-level allocations proportionally or by the documented allocation rule. Re-evaluate minimum-spend/free-shipping benefits using an approved policy: disclose whether benefit is retained, prorated, or recovered from refund, with legal review and no surprise fee. Refunds must not exceed the remaining provider-permitted refundable amount from captured funds, subject to the provider's refund rules; do not treat provider settlement or seller payout as the same state as payment capture. If seller funds were already paid out, process the valid customer refund through approved ledger-managed seller recovery/offset or reserve policy—not by silently denying a legitimate refund solely because settlement occurred. Track capture, provider settlement, seller payout and refund as distinct states and reconcile provider plus ledger.
- Prevent stacking beyond configured combinations, scope and limits; reserve/redeem coupon idempotently; restore coupon only when policy permits. Maintain audit evidence for pricing and refund calculations.

### 48.8 Saved items and optional alerts
- Wishlist, back-in-stock and price-drop alerts are opt-in where required and use channel-specific consent, purpose, frequency limits, unsubscribe/opt-out, suppression and delivery audit. Transactional/security notices remain separate from marketing.
- Recheck listing status, market eligibility, current price/stock and alert freshness at send time. Discontinued, suspended, recalled or ineligible listings suppress alerts and may trigger a factual status notice where permitted. Never promise availability or a price that is no longer valid.

### 48.9 Split shipments and partial delivery
- Model shipment/fulfillment packages independently from customer order and seller suborder. One order may have packages from multiple sellers or warehouses, each with carrier/service, tracking ID, item/quantity allocation, dispatch/delivery promise, event timeline, exception, delivery proof and status.
- Customer and support views show per-package tracking and partial-delivery state; order completion, cancellation, return window and refund eligibility derive from line/package quantities and authoritative events. A delivered package must not mark the whole order delivered while other packages remain open.
- Split/merge package changes are versioned and audited; shipment events are authenticated/validated, idempotent, ordered or corrected with provenance. Do not fabricate ETA or tracking events.

### 48.10 Address, damage, RTO and shipping responsibility
- Address validation/verification is market/carrier-aware and occurs before fulfillment. Invalid/incomplete addresses require customer correction or an authorized support workflow; never silently change destination. Record failed delivery, customer no-show/refusal, damaged seal/parcel, loss and RTO with carrier evidence, timestamps, contact/reschedule attempts and custody.
- Define per market/order policy for re-shipping, RTO, return shipping, insurance/claim and customer/seller/platform fee responsibility, including seller fault, carrier fault and customer-caused failure. Disclose applicable fees before purchase or at the legally required point; no arbitrary post hoc charges.
- Inventory returns to sellable stock only after physical receipt, identity/quantity and condition inspection, and authorized disposition. RTO initiation or carrier scan alone is not restock proof. Damaged/unsafe/recall stock is quarantined; preserve lot/serial and claim evidence.
- Support both seller-managed shipping (seller selects/records carrier and tracking under SLA) and platform/aggregator shipping (rate/label/pickup/manifest integration). Distinguish label-created from carrier-accepted/picked-up. Track dispatch SLA, late/no tracking, cancellation, claims and seller performance with appeal/correction.

### 48.11 Scoped support/admin inspection and masking
- Support access is ticket-bound, reason-coded, least-privilege and preferably read-only/masked by default. Any elevated or time-limited access requires authorized approval, explicit scope, expiry, and audit of actor, ticket, records viewed, exports/actions and revocation.
- Mask personal data and documents by default; ordinary admin/support roles must not view passwords, authentication secrets, full card data, bank credentials or unredacted identity documents. Access to sensitive evidence requires dedicated permission, lawful purpose, break-glass controls and immutable audit. Export is separately controlled and logged.
- Impersonation, if permitted at all, must be disabled by default, visibly marked, consent/approval and session-scoped, unable to perform financial/security-sensitive actions, and fully audited. Prefer support preview that does not create an authenticated customer session.

### 48.12 Abuse, scraping and AI cost controls
- Apply layered rate limits and abuse detection to login, approved account recovery, OTP send/verify, registration, checkout, coupon redemption, cart mutation, reviews, seller APIs, bulk import, catalogue endpoints and AI search. Use per-account, IP/network, device/session and risk signals with privacy/legal review; implement lockout/backoff, challenge, alert and recovery without enabling denial-of-service against legitimate users.
- Prevent credential stuffing/OTP brute force, coupon farming, payment/checkout retries, inventory hoarding, bot scraping and seller data enumeration. Use pagination ceilings, response minimization, cache controls, bot/WAF policy, API quotas and anomaly detection; protect legitimate search engine indexing through explicit policy.
- AI search has payload/token/output caps, per-user and global budgets, concurrency/timeouts, circuit breaker, provider/model allowlist, prompt-injection-resistant data boundaries, abuse monitoring and deterministic search fallback. Cost/latency quotas must never permit AI to invent catalogue facts or bypass authorization/product eligibility.

### 48.13 Migration rollback, compatibility and recovery
- Every schema/index/data migration includes purpose, owner, dependencies, expected duration/locking, data-volume estimate, forward procedure, validation queries, rollback or forward-recovery plan, backup/restore point, compatibility window and abort criteria.
- Use expand/contract where practical: deploy backward-compatible schema/API changes, backfill idempotently with checkpoints, validate counts/invariants, switch reads/writes, then remove old fields only after safe release window. Coordinate application versions, jobs, indexes and event consumers.
- Test migrations and recovery on representative sanitized staging/sample data and realistic scale before production. Run pre/post checks, backup verification and restore/rollback drill; monitor errors/latency/data integrity and define operator authority. If destructive rollback is unsafe after writes, document forward-fix/recovery instead of claiming rollback.
- Record migration version, checksum, execution status, actor, timestamps, validation evidence and recovery outcome. CI must test migration ordering and compatibility where supported; production cutover requires explicit approval and incident/rollback runbook.

### 48.14 Phase and acceptance boundary
- Phase 1 pilot must implement the minimal safe subset needed for its approved market and provider: immutable order/MoR snapshots, seller pause, safe price/stock revalidation, reliable cart/session behavior for the chosen guest policy, promotion/refund accounting, per-package shipment states where split fulfillment is supported, scoped support, abuse protections and tested migration/recovery. If a capability is deliberately deferred, constrain the pilot so the unsupported path cannot be used and disclose the limitation.
- Phase 2/international expansion adds lane/category rule engines, export/remittance document workflows, advanced seller probation/reserves, broad bulk tooling, cross-border returns, multi-warehouse split shipments, advanced support elevation and full abuse/migration operations as approved.
- Each acceptance test must cover success, stale/conflict, duplicate/replay, unauthorized actor, partial failure, cancellation/refund and recovery where applicable. These requirements do not authorize app paths, database schema, provider integrations or live financial/market activation; exact paths remain governed by the manifest and open decisions.

### 48.15 Cross-border delivery terms, landed cost and quote validity
- For each international lane/offer, record the selected delivery term using the exact rule, edition/version, named place/point and responsible parties for export clearance, carriage, insurance, import clearance, duties/taxes and unloading where relevant. Treat Incoterms as a contract allocation aid—not a substitute for defining importer of record, local legal eligibility or consumer disclosures.
- Use the selected Incoterms edition's valid rules. DDU was removed from Incoterms 2010; do not present it as an Incoterms 2020 rule or treat it as interchangeable with DAP. If a legacy contract uses “DDU,” preserve the actual contract wording and obtain legal review; otherwise select and disclose an appropriate current rule (for example, DAP or DDP) with a named place. DAP and DDP allocate import clearance/duty responsibility differently; do not infer responsibility from a generic “delivery included” label.
- Where the checkout can calculate landed cost, display an itemized, market-specific quote: goods and discounts, carriage, insurance if charged, import duty, import tax, brokerage/handling and other mandatory charges, currency and rounding. Identify who pays each component, whether it is included in the checkout total, and whether the amount is firm or estimated. If charges cannot be reliably calculated or collected, state that clearly before order confirmation and identify the likely payer/payment point; never display an unknown amount as zero or claim DDP.
- Snapshot the delivery rule/version/named place, importer-of-record arrangement, charge components, currency, FX source/rate/timestamp if conversion is used, quote source and validity/expiry, estimate-vs-guarantee flag, carrier/service and customer disclosure acknowledgement with the order. Revalidate at checkout; if the quote expires or mandatory amount/responsibility changes, require customer review/acceptance before payment. Do not silently rewrite a placed order's quote or responsibility snapshot.
- DDP may be offered only where the responsible seller/platform can legally and operationally perform the import-clearance, tax/duty and delivery obligations for that market/lane. Unsupported DDP lanes must be disabled or use a legally reviewed alternative. Legal/tax owners approve market wording and treatment.

### 48.16 Checkout/payment partial failure and reconciliation
- Specify a provider-aware, idempotent checkout state machine covering cart validation, inventory reservation, order/suborder creation, payment authorization, capture, provider confirmation, cancellation and reservation release. The exact order/capture sequence is a documented architecture decision per provider; no client action or timeout may directly mark an order paid.
- Handle partial failures explicitly: reservation succeeds but payment fails/declines; authorization succeeds but order persistence fails; capture succeeds but the response is lost; webhook arrives before/after the customer response; duplicate/out-of-order webhook; provider timeout with unknown outcome; order cancellation races with capture; and partial capture/refund where supported. Use idempotency keys, durable provider references, authenticated webhook inbox/deduplication and transactional outbox or equivalent reliable dispatch where appropriate.
- For an ambiguous provider result, query/reconcile using the provider reference/idempotency key before retrying or presenting a final state. Apply provider-supported void/reversal/refund and release only unconsumed reservations according to the state machine. Never double-capture, double-refund, mark unpaid orders paid, or release stock still committed to a valid order.
- Customer and seller views must show truthful pending/failed/confirmed states and a safe next step; do not ask customers to repeat a payment while the first outcome is unknown. Route unresolved mismatches to a monitored reconciliation queue with owner, age/SLA, evidence and audit. Provider settlement and seller payout reconciliation must not be conflated with order payment confirmation.
- Acceptance tests cover idempotent retry, lost response, duplicate/out-of-order webhook, reservation expiry race, cancellation/capture race, provider outage, reconciliation recovery and ledger balance invariants. These requirements do not select a payment provider or authorize live payment.


### 48.17 Requirements governance and acceptance evidence
- This document is the canonical owner requirements source for all numbered sections of this document (currently 1–84, subject to phase and decision status), subject to the source precedence in Section 20. Supporting documents (manifest, master state, architecture decisions, dependency map, data model, API contracts, security/QA/release checklists, traceability, roadmap, self-review and batch log) must reference and operationalize these requirements; they must not silently change or narrow owner-approved requirements. Implementation status remains determined by verified repository and test evidence, not by this document.
- Every requirement selected for implementation must be mapped to an approved phase/market, responsible owner, exact manifest-approved file paths, dependencies, decision records, API/data contract where applicable, and observable acceptance evidence. Maintain a traceable status of **target / approved for implementation / implemented and verified / deferred / blocked**; never mark implemented from documentation edits or a passing documentation PR alone.
- Acceptance criteria must cover applicable actor and authorization, preconditions, allowed state transitions, server-authoritative validation, idempotency/replay, audit evidence, privacy/security, failure and recovery paths, and accessible customer/seller/admin feedback. Include success, stale/conflict, duplicate/replay, unauthorized, partial failure and recovery cases where relevant.
- If a supporting document identifies a requirement not yet stated here, add it to this canonical document first (with a unique subsection or requirement reference), then synchronize the affected supporting documents and traceability. Resolve contradictory wording explicitly; do not keep conflicting parallel rules.
- Requirements-only changes do not authorize new application paths, schema, dependencies, external providers, credentials, live financial activity or market activation. Those require their own approved decisions, manifest updates, implementation review and release gates.
- A successful GitHub check verifies only the checks actually run. It does not constitute legal/tax/provider approval, product acceptance, production readiness or evidence that a described capability exists.



## 49. Operational assurance and acceptance hardening (2026-11-29)

This supplements Sections 1–48 without duplicating their marketplace capabilities. These are target requirements, not implementation evidence or launch approval.

### 49.1 Security assurance lifecycle
Maintain versioned threat models for high-risk domains (identity/session, RBAC/tenant isolation, media, moderation, checkout/payment/webhooks, wallet/ledger/payout, integrations/secrets, AI/search abuse and sensitive data), recording assets, trust boundaries, abuse cases, controls, residual risk, owner and review triggers. Define risk-based security testing including dependency/secret scanning, authorization tests and independent penetration testing before public launch and periodically. Track severity, remediation owner/target, exception expiry and retest; critical/high findings block release unless an accountable owner approves a documented time-limited exception. Maintain component inventory/SBOM or equivalent provenance where supported, vulnerability monitoring, emergency patch/recovery procedures and an incident playbook covering containment, evidence, key rotation, recovery, notification assessment and corrective actions. Legal notification deadlines are market-specific.

### 49.2 Privacy and processor operations
Maintain a market-specific rights matrix (applicable access, correction, deletion, portability, objection/restriction and consent withdrawal), verification, owner, deadline, exceptions and escalation. Keep data inventory and processor/subprocessor register current, including purpose/legal basis where applicable, categories, locations/transfers, retention/deletion, security and DPA status. Assess cross-border transfers/residency; provider availability is not legal permission. Test request propagation to primary records, search/index caches, derived data, media, exports and connected processors as required; apply documented backup retention and lawful-hold rules. Test identity, partial completion, processor failure, deadline escalation and cross-tenant isolation.

### 49.3 Seller due diligence and financial-crime controls
Before seller/payout activation, define risk-based identity/legal-entity, beneficial ownership where applicable, controlling-party and payout-account verification for the selected market/provider. Define enhanced-review triggers, evidence expiry/reverification, escalation and applicable sanctions/restricted-party screening using approved sources. Where legally required, assign suspicious-activity investigation/reporting ownership and protect confidential reports. Record source/version, match resolution, reviewer, date, rationale and status. AI may assist triage but is not authoritative. Exact obligations, sources, thresholds and retention are market/legal/provider decisions; do not invent universal AML duties.

### 49.4 Product compliance evidence lifecycle
For categories/markets requiring certificates or compliance evidence, define document type/authority, scope, SKU/variant/lot, language, validity and responsible seller. Maintain review status, version/history, expiry reminders, renewal/revalidation and reviewer decision. Expired, revoked, mismatched or unverified mandatory evidence blocks affected publication/sale where required. Recall must trace affected offers, inventory, order lines, shipments and purchasers from authoritative records; restrict affected listings, preserve evidence, notify relevant parties and track remedy/return/disposition. Test expiry, revocation, cross-market applicability and recall traceability.

### 49.5 AI/search quality and index freshness
Maintain a versioned, privacy-safe evaluation set covering intents, category attributes, SKU/model identifiers, typos, synonyms, localization, ambiguity, no-results and adversarial inputs. Define owner-approved relevance/safety metrics and thresholds (e.g. precision/recall at selected ranks, filter extraction, groundedness, latency and cost); do not guess numerical targets. Evaluate retrieval/ranking separately from AI intent parsing. AI output is schema-validated/allowlisted and applied through deterministic search; it cannot invent catalogue facts or bypass permissions/market eligibility. Set index-freshness objective; monitor lag, failed updates, deletion propagation and reconciliation. Test retry/rebuild, stale-index detection and authoritative fallback. Run regression for model/prompt/ranking/taxonomy/attribute changes and record versions/results/approval.

### 49.6 Accessibility and release evidence
WCAG 2.2 AA remains the target. Automated scans are insufficient alone; record manual keyboard, focus, screen-reader, zoom/reflow, contrast, touch-target and error/loading/payment announcement checks. Audit critical customer, seller and admin journeys across relevant breakpoints; track findings, owner, fix, retest and approved time-limited exceptions. Release evidence identifies exact commit/build, environment, test data, automated/manual checks, known defects, approvals and rollback/recovery decision. Green CI alone is not product, security, privacy, legal or accessibility acceptance.

### 49.7 Ownership and decision register
Assign accountable roles before market/high-risk activation for security incidents, privacy requests, seller due diligence, product compliance/recall, finance reconciliation, AI/search quality, accessibility, support escalation and release. Record market/provider choices, sources, thresholds, SLAs, deadlines, retention, review cadence and exceptions with owner, date, scope, rationale, evidence and review/expiry date. Missing owner, legal/provider decision, authoritative source or runbook means blocked/deferred and disabled—not an implementation default. This section authorizes documentation alignment only, not app code, schema, dependencies, providers, credentials, live finance or market launch.

## 50. Automatic sitemap generation and Admin SEO control (2026-11-29)

This section defines the target sitemap and crawler-directive capability for Manticore. It is a requirements specification, not evidence that sitemap generation, SEO controls, or search-engine submission are implemented. It extends the existing Content/SEO/Media, Admin Control Center, route registry, publishing, background-work, international-market, and operational requirements.

### 50.1 Goals, ownership and scope
- Manticore must provide an automatically maintained XML sitemap system for eligible public, canonical, indexable URLs. It must scale from the initial marketplace to a large multi-vendor, multi-market, multilingual catalogue without requiring routine manual XML editing.
- The public sitemap entry point is the canonical absolute HTTPS URL `/sitemap.xml`. It may serve a sitemap index that references generated child sitemap files. Sitemap child routes, storage and caching strategy are architecture decisions recorded before implementation.
- Provide a controlled `/robots.txt` response that identifies the current sitemap location when sitemap publication is enabled and includes only reviewed, environment-appropriate crawler directives.
- The sitemap system is a discovery aid, not an indexing guarantee. Search engines decide whether and how to crawl or index submitted URLs; Manticore must not promise ranking, indexing or a fixed indexing time.
- Admin controls must operate on validated configuration and domain records, never by allowing administrators to edit arbitrary XML, inject untrusted URLs or bypass publication/security rules.

### 50.2 URL eligibility and exclusions
- Include only URLs that are publicly accessible without authentication, successfully resolve in the intended market/language, return the expected successful response, are canonical, are intended for search indexing, and are approved/published under the relevant content lifecycle.
- Supported content types are configurable from the approved SEO settings and may include public products/product landing pages, categories, brands, shops, collections, editorial/help/landing pages and other approved public route types. A type is not included merely because a route or database record exists.
- Exclude drafts, pending review, rejected, suspended, archived where not publicly indexable, deleted, private, expired/unavailable content where policy says it is not indexable, account/customer/seller/admin dashboards, internal APIs, cart, checkout, order/payment pages, private documents, internal search results, session/preview URLs, duplicate URLs, non-canonical URLs, noindex pages, error pages and non-public staging/development URLs.
- Never expose confidential or restricted URL existence through sitemap files, status counts visible to unauthorized users, logs or preview tools. A robots.txt disallow rule is not access control; private data and routes must remain protected by authentication/authorization.
- Respect canonical URL policy, stable route/slug history, redirect rules and market availability. Do not include redirecting URLs, alternate host aliases, tracking/session parameters, sort/filter combinations or arbitrary query-string URLs unless an explicitly approved, evaluated SEO policy identifies them as canonical indexable landing pages.
- Product variants, facets, pagination, filtered category pages and similar URL families must follow an explicit SEO policy. Avoid generating crawl traps or near-duplicate URL explosions. Include only distinct, valuable, indexable landing pages approved by that policy.
- Per-record SEO exclusions and inclusion overrides may be available to authorized roles with a reason and audit entry, but an override must never defeat privacy, access control, mandatory noindex, legal restriction, market ineligibility, unpublished status or canonical/redirect rules.

### 50.3 Automatic updates, consistency and recovery
- Maintain sitemap output from authoritative publication, route, canonical, market and indexability data. Do not rely on the client browser or an AI model to determine sitemap membership.
- Content publication, unpublication, deletion, suspension, canonical/slug change, market/language activation, indexability change and other relevant SEO mutations must enqueue or trigger a reliable sitemap/index update through the approved event/background-job architecture. Use durable event/outbox or equivalent delivery, deduplication, retries, observability and reconciliation so missed or duplicate events do not corrupt the result.
- Use a scheduled reconciliation/rebuild to detect drift between authoritative eligible URLs and generated sitemap artifacts. Support manual regeneration and safe recovery from failed, delayed or partially completed jobs.
- Build sitemap artifacts in a versioned/staged form and publish them atomically so crawlers do not receive a half-written index or mixed generation. Preserve the last known-good generation for rollback, but do not knowingly continue advertising URLs that have become private, prohibited or non-canonical.
- Safety-critical removals and invalidations (such as deletion, suspension, privacy/access change, mandatory noindex, redirect or canonical change) must not be silently postponed by an admin pause of routine generation. If freshness cannot be guaranteed, invalidate affected output or fail safely, expose a clear stale/degraded status and alert the responsible operator.
- Store generation timestamp, source/version or checkpoint, job status, counts, duration, errors, retry state and last successful generation. Define an owner-approved freshness objective and alert threshold before launch; do not invent a numerical SLA in this requirements document.

### 50.4 Admin Control Center — Sitemap & SEO Management
- Add a dedicated Sitemap & SEO Management area under the Admin Control Center, integrated with existing Content/SEO/Media and permission/audit systems.
- Authorized administrators can: enable/disable sitemap publication; configure inclusion of approved content types; manage validated exclusions and eligible per-entity SEO overrides; preview the proposed URL set and representative XML; request a full regeneration; view current published generation and last successful run; inspect URL counts by content type/market/language; view stale/degraded state, failed jobs and actionable errors; and review generation/configuration history.
- Provide a clear distinction between automatic maintenance, publication availability and manual rebuild. Pausing routine automatic generation must display the resulting freshness risk and status. Safety-critical invalidations remain active. Disabling sitemap publication must remove or update the sitemap directive in robots.txt and must not leave a misleading stale sitemap index advertised as current.
- Preview must use the same eligibility rules as production and clearly distinguish preview from published output. Preview URLs and artifacts must be protected from public indexing and unauthorized access.
- Admin configuration changes require appropriate role/permission, server-side validation, CSRF/session protections as applicable, audit record (actor, timestamp, before/after, reason), and safe rollback. Bulk changes require impact preview and confirmation. Do not grant sitemap configuration to sellers or ordinary content editors unless a narrowly scoped permission is explicitly approved.
- Admin may edit validated crawler directives only through a safe allowlisted interface. Prevent arbitrary host/path injection, XML/robots content injection, unsafe disallow rules, accidental production-domain changes and environment leakage. Warn when a robots rule could block intended public pages; do not treat robots.txt as a substitute for noindex or authorization.

### 50.5 Large-scale, international and multilingual behavior
- Support sitemap index and multiple child sitemap files, partitioned by content type, market, language or another documented strategy when needed. Follow the current applicable sitemap protocol and search-engine published file/URL limits at implementation; do not assume a single XML file can grow without bound.
- Generate absolute canonical URLs using the approved production origin and route registry. Never construct public URLs from an untrusted Host header or arbitrary seller-provided domain. Custom seller domains, if approved later, require domain verification, canonical-host policy and explicit sitemap ownership.
- For localized or market-specific pages, include only active, available, indexable versions. Where language/region alternates are used, emit valid reciprocal hreflang annotations and consistent canonical relationships across the alternate set. Do not list unavailable market variants or claim a translation exists when fallback content is not approved as indexable.
- Use truthful last-modified metadata only when a meaningful public content change is known and the timestamp is reliable. Do not fabricate lastmod values, update every URL timestamp on every rebuild, or rely on unsupported change-frequency/priority values as a ranking control.
- Support compression, caching, conditional responses and efficient generation/delivery where appropriate. Cache invalidation must be coordinated with published sitemap generations and urgent removals.

### 50.6 SEO and crawler integration safeguards
- Keep sitemap membership consistent with page metadata, canonical tags, redirects, robots meta/header directives, market/language availability and the public route registry. Detect and report contradictory signals (for example, sitemap URL canonicalizing elsewhere, redirecting, blocked unintentionally or marked noindex).
- The robots.txt response must be environment-aware: production may advertise the production sitemap; preview, test and local environments must not accidentally advertise production URLs or invite indexing of non-production content. Apply appropriate non-production indexing protection separately from access control.
- Provide a documented, permissioned process for search-engine webmaster verification/submission or external integrations if adopted. Submission credentials and provider connections are secrets/integration configuration, not sitemap XML content. Sitemap availability must not depend on a third-party submission API being healthy.
- Search engine submission, crawl requests and index-removal requests are distinct operations. Record provider response/status and audit privileged actions; never claim that a submission guarantees indexing or removal.

### 50.7 Acceptance, monitoring and release evidence
- Acceptance tests must verify eligible published content is included and drafts, private, suspended, deleted, noindex, redirected, duplicate and non-canonical URLs are excluded.
- Verify create/publish, edit, slug/canonical change, unpublish, suspension, deletion, market/language activation/deactivation and SEO override changes update the sitemap correctly and within the approved freshness objective.
- Verify sitemap index/child partitioning at protocol limits, valid XML encoding/escaping, absolute HTTPS URLs, canonical host, correct lastmod, hreflang reciprocity, compression/cache behavior and atomic publication.
- Verify admin authorization (including seller/unauthorized access denial), configuration validation, audit history, preview isolation, manual rebuild, automatic-update pause behavior, safety-critical invalidation, failure/retry, reconciliation, last-known-good recovery and stale/degraded alerts.
- Verify robots.txt has the correct sitemap directive and safe environment behavior; test that robots rules are not relied on to protect private pages. Include automated XML/schema/protocol validation and representative browser/crawler checks.
- Release evidence must include exact tested commit/build, configuration, test cases/results, generated sitemap sample or validation report, failure/recovery evidence, freshness objective and owner approval. A documentation change or green CI alone does not mean this feature is implemented or SEO-ready.

## 51. Recursive category hierarchy with unlimited nesting (2026-11-29)

### 51.1 Unlimited category depth
- Manticore category taxonomy must support **unlimited levels of subcategories** from the product/business perspective. There is no fixed maximum depth such as 3, 5 or 10 levels and no hard-coded hierarchy schema.
- Categories form a recursive parent-child tree (or a formally documented recursive taxonomy model if later business needs require multiple classification paths). A category can have child categories at any depth. Administrators must be able to continue creating descendants beneath descendants without requiring a developer, database schema change, deployment or code edit for each new level.
- A category may be a parent and contain children, and may be selectable as a product/listing category only when its category policy permits. Category creation must support root categories and child categories, with validated parent selection.
- There is no fixed maximum number of child categories/siblings per node from the product perspective. Any parent may have zero or many children; enforce only documented operational safeguards (such as pagination, payload/query budgets and abuse limits) without silently dropping valid children.

### 51.2 Data model and API requirements
- Store hierarchy using stable category IDs and a parent reference (root parent is null/explicitly represented). Do not model hierarchy using fixed columns or separate hard-coded fields for each level.
- Enforce referential integrity, valid parent references, uniqueness rules for slugs within the approved route/locale/market scope, and prevention of self-parenting and ancestor cycles. Category moves must validate that the destination is not the category itself or one of its descendants.
- Category APIs, imports, exports, admin actions, seller listing flows and category-derived attributes must work with recursive depth. Request validation must not reject a valid category solely because it exceeds an arbitrary fixed depth.
- Define and test safe traversal, pagination/lazy loading, bounded query cost, caching and indexes appropriate to the chosen database. Operational limits may protect against abusive or pathological requests, but must be configurable/documented safeguards rather than a hidden product-level depth cap.

### 51.3 Admin taxonomy management and safe changes
- Admins with taxonomy permissions can create, edit, reorder, activate/deactivate, move and archive categories at any depth through a tree-aware interface. The interface must support searching/selecting parents in large trees, breadcrumbs, expansion/collapse and lazy loading or equivalent usability controls.
- Moving, renaming, changing a slug, archiving or deleting a category must provide an impact preview covering descendants, products/listings, seller forms, attributes/facets, navigation, internal links, canonical URLs, redirects and sitemap membership.
- Prevent orphaning or silently losing descendants/listings. Use explicit migration/reassignment rules, audit history, confirmation for high-impact operations, and rollback/recovery where feasible. Hard deletion is restricted by data-retention, order-history and audit requirements; prefer safe archival/deprecation when referenced.
- Permissions, validation, concurrency handling and audit logging apply regardless of hierarchy depth. Seller and customer roles cannot create or restructure platform taxonomy unless a separately approved scoped capability explicitly allows it.

### 51.4 Storefront, SEO and international behavior
- Render breadcrumbs and category navigation from the actual ancestor chain at any depth; ensure accessible keyboard navigation, responsive behavior and no reliance on a fixed number of breadcrumb levels.
- Generate canonical category routes and metadata from stable IDs and approved slug/route rules. Support slug history and redirects for category moves/renames without creating loops or duplicate canonical URLs.
- Category-level product attributes, filters, seller eligibility, moderation/restriction, market availability, tax/compliance references and homepage placement must inherit or resolve through the recursive hierarchy according to explicit governance rules. Define precedence and conflict handling between ancestor and descendant settings; never silently assume inheritance when it affects legal, safety, listing or tax decisions.
- Sitemap generation (Section 50) must discover eligible public category pages at any depth while excluding unpublished, unavailable, noindex, duplicate or non-canonical nodes. Deep URLs must not be omitted merely due to nesting depth.
- Localized labels and market-specific availability must be supported at every level. Missing translations must follow the approved fallback and indexability policy; do not fabricate localized content or index unapproved fallback pages.

### 51.5 Seller-facing category capabilities and ownership
- The platform administrator owns and governs the shared global category taxonomy. Sellers may not directly create, rename, move, reorder, deactivate, delete or publish global categories, nor change global attributes, restrictions, tax/compliance mappings or eligibility rules.
- Seller listing workflows must allow sellers to browse/search the complete hierarchy, expand or navigate to any depth, see useful breadcrumbs, and select the deepest applicable category that is allowed for their seller, product and market. Do not force sellers into a shallow category merely because a picker has a limited number of visible levels; use searchable/lazy-loaded tree selection and retain selection state accessibly.
- Where enabled, sellers may create and manage their own shop collections/custom navigation (including separately configured nesting), but these are seller-owned merchandising structures—not global taxonomy. They must not alter category IDs, shared category routes, other shops, global search facets, tax/compliance rules or marketplace-wide sitemap eligibility. Apply shop-ownership checks, validation, moderation and audit as appropriate.
- Sellers may submit category creation, placement or mapping requests with rationale, proposed parent, product examples and relevant market/context. Provide request status and admin review history. Admin approval is required before a request changes the shared taxonomy or seller category eligibility.
- If no valid category exists or a seller is unsure, allow draft save or a category-review request according to listing policy. Do not publish an inaccurately classified product or bypass restricted-category controls to keep the workflow moving.

### 51.6 Acceptance and verification
- Create and browse a test taxonomy substantially deeper than any previous fixed-level implementation; verify creation, editing, parent assignment, API retrieval, category selection, breadcrumbs, URLs and sitemap inclusion without depth-based failure.
- Verify root categories, empty categories, categories with many children, moving nodes, invalid parent references, self-parenting, cycle attempts, duplicate slugs, concurrent edits and archived descendants.
- Verify deep category pages and admin tree remain performant and usable with large sibling/descendant counts using pagination/lazy loading, appropriate indexes and bounded requests.
- Verify category moves/slug changes correctly update descendants, listings, attributes, redirects, canonical metadata and sitemap output, with no orphaned data or redirect loops.
- Record test evidence and the actual tested depth/scale. Test depth is evidence of implementation robustness, not a new maximum-depth requirement. Documentation alone does not mean recursive taxonomy is implemented.

## 52. General site settings and marketplace configuration (2026-11-29)

This section defines the target configuration capability corresponding to the supplied marketplace theme's general-settings screen. It refines the existing Admin Control Center, Design & Theme, Countries/Languages/Currencies, Commerce Rules, Shipping, SEO and Integrations requirements. These are target requirements only; they do not indicate that settings or an admin UI currently exist.

### 52.1 Site identity, public URL and brand assets
- Authorized administrators must be able to configure the marketplace display name/site title, short site name, tagline, approved canonical public site URL, and public-facing copyright/ownership text.
- Site title/name/tagline must feed approved page titles, metadata, header/footer and relevant structured metadata consistently, with sensible length validation and localization support. Avoid duplicated, contradictory site identities across pages.
- The canonical public URL must be an explicitly configured and verified production origin. Do not derive canonical URLs, redirects, sitemap links or security-sensitive absolute links from an untrusted Host header. Validate HTTPS and allowed hostnames; preview/staging origins must be separately configured and must not leak into production SEO.
- Provide separate branding asset slots for light-background logo, dark-background logo, compact/tiny logo and favicon. Support responsive variants/retina sizes or a documented generated-variant strategy; do not assume one uploaded image fits every surface.
- Uploads must validate actual file content/type, dimensions/aspect ratio, size, transparency and safe decoding; reject malformed or active-content files, sanitize/transform supported formats, and store through the approved media-storage service. Show preview, crop/fit guidance, replacement impact and fallback behavior. Preserve a usable default brand asset when an optional upload is absent.
- Favicon generation/delivery must support current browser/device expectations (including appropriate sizes/formats and manifest references), not only a single 16×16 PNG. Keep browser metadata, application icons and logo variants synchronized on publish.
- Branding changes require permission, preview, version/history, publication and rollback. Do not permit uploaded assets or settings to inject HTML, CSS, JavaScript or arbitrary remote resource URLs.

### 52.2 Timezone, language, direction and regional formats
- Configure a platform default timezone using a valid IANA timezone identifier (for example, Asia/Kolkata), while preserving each market's and user/account's applicable timezone where required. Store timestamps consistently and render local times contextually; do not treat a fixed UTC offset as a timezone.
- Configure supported platform languages/locales and default language, with market-level and user-level selection where applicable. Translate interface strings through managed locale resources; never assume changing the language selector automatically translates seller-created product content.
- Support left-to-right and right-to-left direction based on locale, including layout, navigation, forms, icons where direction-sensitive, keyboard flow, text alignment and responsive behavior. Direction must be derived safely from approved locale configuration, not arbitrary user input.
- Configure locale-sensitive date/time, number, decimal, grouping, measurement and address formats. Test mixed-language content, fallback locale, missing translation and RTL accessibility.

### 52.3 Currency and exchange-rate policy
- Configure a default display/operating currency and a set of currencies enabled for each market. A single default currency setting must not be treated as complete multi-currency checkout or settlement support.
- Define currency code, symbol/placement, decimal precision, rounding rules, market eligibility and formatting from authoritative currency metadata. Do not assume every currency uses two decimal places.
- If conversion is offered, define the approved rate source or controlled manual-rate workflow, rate timestamp, refresh cadence, stale-rate alert, rounding and fallback behavior, and audit history. Do not use an unexplained hard-coded multiplier or silently present an outdated rate as current.
- Clearly distinguish display conversion from the currency actually charged, seller settlement currency and accounting currency. At checkout/order creation, persist immutable currency and exchange-rate snapshots as applicable; refunds, reconciliation and seller statements must use the documented financial rules.
- Currency changes must not rewrite historical order, payment, refund, invoice or ledger amounts.

### 52.4 Minimum order and free-shipping rules
- Admins may configure a minimum order amount and a free-shipping threshold, with explicit enable/disable behavior, market/currency scope, effective dates and audit history. A zero minimum means no minimum only when the setting is enabled and interpreted accordingly.
- Define which amount is compared: eligible merchandise subtotal, after/before discounts, excluding/including tax, and excluding shipping/fees. Define treatment of coupons, gift cards, partial cancellations, split shipments, multi-seller carts and mixed-currency carts.
- Free shipping is a shipping-promotion rule, not a global promise. Configure eligible market, shipping method/zone, seller participation, products/categories, customer groups, shipment/consignment scope, maximum shipping charge and exclusions. Show the customer how much remains to qualify and clearly disclose exclusions.
- Calculate and enforce these rules server-side using authoritative cart/order data at checkout; never trust a client-calculated subtotal or let a seller override platform-wide rules. Revalidate on cart changes and before order/payment commitment.

### 52.5 Store prefix and identifiers
- If a store/order/reference prefix is supported, define its purpose (for example, human-readable order or invoice references), allowed characters/length, uniqueness scope, localization and change policy.
- Prefixes must not be used as authorization, tenant identity or the sole source of uniqueness. Generate identifiers with collision-safe server-side logic and preserve immutable historical references.
- Changing a prefix must affect only newly generated references according to an explicit effective-date policy; it must not rewrite existing orders, invoices, payment references, webhooks or audit records. Preview examples and check collisions before saving.

### 52.6 Appearance mode and user preference
- Admin may set the default appearance mode (light, dark or system where supported) and approved theme tokens. Respect a customer's saved preference and device preference according to the documented precedence; provide an accessible control if theme switching is enabled.
- Theme changes must maintain contrast, focus visibility, readable states, image/logo variant selection and WCAG 2.2 AA behavior. A theme setting must not be a security boundary or allow arbitrary CSS/JS injection.
- Preview and publish appearance changes with versioning and rollback. Apply consistently across storefront, customer account, seller portal and admin surfaces as those surfaces are implemented.

### 52.7 Maps and third-party configuration
- Map/address integrations must be configured through the approved Integrations Center, with provider selection, purpose, market scope, connection/test status, usage limits, billing/health visibility and disconnect/rotation procedures.
- Treat credentials according to their actual exposure model: server secrets must be encrypted and never exposed to clients; browser-visible map keys must be explicitly treated as public identifiers and restricted by provider-side allowed origins/APIs, quotas and monitoring. Never place unrestricted credentials in source code, public configuration or version control.
- Do not make a map API key mandatory for the whole marketplace if maps are not enabled or an alternative address workflow is available. Provide graceful fallback and do not block checkout solely because a nonessential map provider is unavailable.

### 52.8 General settings governance and acceptance
- Group settings into clear admin sections (General Identity, Branding, Localization, Currency, Commerce Rules, Appearance and Integrations) with descriptions, valid defaults, inline validation, permission boundaries and safe empty/error states.
- Validate settings server-side, including cross-field and market-specific constraints. Use typed configuration schemas, versioned changes, audit actor/time/reason, preview where relevant, staged publication, rollback and cache invalidation. Secrets are handled by the integration/secret-management system rather than ordinary text fields.
- Configuration changes that affect active carts, prices, orders, URLs, tax, shipping, seller settlements or legal disclosures must include impact analysis and effective-date rules. Never retroactively mutate committed financial or legal records.
- Test unauthorized edits, invalid timezone/locale/currency, missing/incorrect logo variants, malformed uploads, canonical-origin mismatch, RTL layout, stale exchange rates, rounding, minimum-order boundaries, free-shipping exclusions, prefix collision, map credential restrictions, preview/publish/rollback and configuration cache propagation.
- The provided theme's sample values (FastKart name, URL, currency, prefix, threshold, map-key placeholder and copyright text) are reference/demo values only. They must not be copied into Manticore production defaults or treated as owner-approved business, market, legal or provider decisions.
- Documentation alone does not mean General Settings, branding uploads, currency conversion, commerce-rule controls or integrations are implemented.


### 52.9 Settings architecture, scopes and precedence

- Implement General Settings as a governed configuration capability, not a single untyped key/value table or a collection of unrelated form fields. Before coding, record an architecture decision for the configuration model, persistence, schema/versioning, caching, secret references, change publication and rollback. The design must fit the approved backend/database and deployment architecture.
- Separate at least these configuration domains: (1) public site identity and brand, (2) localization and regional presentation, (3) market/country profile, (4) currency/FX policy, (5) commerce and shipping rules, (6) appearance/theme defaults, (7) external integrations, and (8) operational feature switches. Do not place credentials, financial ledger data, user preferences or seller-owned content inside the ordinary public settings record.
- Every setting must have a documented key, data type, purpose, owning domain, allowed scope, default/fallback, validation, sensitivity classification, effective-time behavior, consumer(s), cache/invalidation behavior, audit requirement and change-impact level. Use typed/versioned schemas and explicit migrations; reject unknown or malformed values rather than silently accepting them.
- Define scopes explicitly: platform-wide, market/country, locale, and (only where the product requirement permits) individual user preference. Seller/shop scope is separate and must not override platform policy, global branding, tax/compliance, payment, security, currency charging, shipping eligibility or other marketplace-owned rules. Do not introduce arbitrary scope inheritance simply because a configuration framework supports it.
- Where multiple scopes are permitted, publish a deterministic precedence rule (for example, platform defaults → market overrides → locale presentation → user preference for personal presentation only). Document which setting families may be overridden at each scope. Security, legal, financial, eligibility and access-control settings must not be weakened by lower-privilege or user-level overrides.
- Distinguish a configuration value from a feature flag, an integration connection, a secret, and an immutable transaction snapshot. Feature flags require controlled rollout/kill-switch semantics; integrations require provider lifecycle/health; secrets require secret management; committed order/payment/ledger records retain their own immutable snapshots.
- Provide safe behavior when a setting is absent, invalid, unavailable, stale or only partially published. Use a documented safe default or disable the dependent nonessential feature; never invent a value, fall back to a demo credential, silently change currency/market, or leave the system in a half-applied state.

### 52.10 General Settings screen specification

The admin screen must be organized into navigable sections/tabs rather than one long form. Each section must show the current effective value and its scope, whether it is inherited/overridden, validation errors, last-change metadata where permitted, and whether a change is draft, scheduled or published.

| Admin section | Settings and controls | Required behavior |
|---|---|---|
| Site Identity | Site title, short site name, tagline, verified canonical URL, copyright/footer ownership text | Localizable where appropriate; canonical host verification; live preview; no untrusted host-derived URLs |
| Brand & Icons | Light logo, dark logo, compact logo, favicon/app icon variants | Safe upload, image validation, crop/fit preview, fallback, asset version, rollback |
| Regional Defaults | Default timezone, supported/default language, direction, locale formats | IANA timezone; locale validation; RTL/LTR preview; market and user context |
| Markets | Enabled country/market, market display name, language availability, currency availability, public URL/route policy, market status | Admin-approved activation workflow; disabled markets cannot appear as available for checkout or indexable content |
| Currency & FX | Default display currency, enabled currencies, precision/rounding metadata, FX source/method, refresh/status and stale-rate policy | Separate display, charge, settlement and accounting currencies; immutable transaction snapshots |
| Commerce Rules | Minimum order, free-shipping threshold, eligible scope, effective dates, exclusions | Explicit calculation basis; server-side enforcement; impact preview and boundary tests |
| Reference Format | Store/order/reference prefix and permitted format | Collision preview; applies only to new references; historical references remain unchanged |
| Appearance | Default light/dark/system, approved theme tokens, preview | Customer preference/device precedence; accessibility checks; rollback |
| Integrations | Maps and other approved provider connections | Connect/test/status/usage/rotation/disconnect; secret-safe UI; graceful fallback |
| Change History | Published versions, pending changes, actor, reason, timestamp, affected scope | Permissioned audit view; compare versions; rollback where safe |

- The table is a functional screen inventory, not a requirement to activate every market, currency, provider or commerce rule at launch. A feature must remain unavailable until its dependencies and owner approvals are satisfied.
- Provide Save Draft, Validate, Preview, Publish/Schedule and Roll Back actions as appropriate. Do not make every field immediately live on keystroke. Display a clear confirmation describing scope and affected systems before high-impact publication.
- For long forms, preserve draft input on validation errors, show field-level and cross-field errors, provide accessible labels/help text, and prevent duplicate submissions. Confirm successful persistence and publication separately; a saved draft is not an active setting.

### 52.11 Configuration publication, concurrency and operational safety

- Treat settings updates as controlled state transitions: draft → validated → approved (where required) → scheduled/published → superseded/rolled back. The exact states may vary by setting risk, but the lifecycle and allowed transitions must be explicit.
- Publish related settings atomically when partial application could produce inconsistent behavior (for example, canonical URL and sitemap origin, market currency and checkout availability, or logo variants and theme metadata). Use versioned snapshots or equivalent consistent reads so different services do not observe incompatible partial updates.
- Detect concurrent edits using optimistic concurrency/version checks. If another administrator publishes a newer version, show the conflict and require review/merge; never silently overwrite the newer configuration.
- Apply settings through a reliable change event/outbox or equivalent mechanism when downstream consumers/caches need propagation. Include idempotency, retries, dead-letter/error visibility, reconciliation and a way to verify the active version at each consumer.
- Define cache keys/invalidation by configuration version and scope. A cache failure must not cause a mix of old and new security/financial/legal settings. Sensitive or high-impact changes require immediate or bounded propagation according to an owner-approved objective; do not invent numeric SLA values here.
- Rollback must restore a prior configuration version only when safe. Before rollback, evaluate whether the old value would re-enable a disabled market/provider, expose a private URL, change current prices/eligibility, violate a legal hold or affect already committed transactions. Historical transactions are never rolled back by changing current settings.
- Provide health/status indicators for pending, published, propagation-delayed, failed and rolled-back changes. Alert the responsible operator for failed high-impact publication, stale configuration, expired provider credentials or broken canonical/market settings.
- Emergency disable controls may be provided for nonessential features/integrations, with least privilege, reason, audit and post-action review. Emergency controls must not bypass authentication, authorization, financial integrity, data retention or legal obligations.

### 52.12 Roles, security and data classification

- Define granular permissions for viewing, editing, validating, publishing, scheduling, rolling back and managing integrations. Separate high-impact publish permission from routine draft editing where risk warrants it. Require stronger authorization or dual approval for production origin, market activation, payment/financial configuration, legal policy, provider secrets and other high-risk changes according to the approved threat model.
- Enforce permissions on the server/API for every operation; hiding a button is not authorization. Sellers, shop staff, customers and ordinary content editors must not access platform-wide General Settings or secrets. Shop-owned theme/collection settings, if offered, use a separate scoped settings domain and ownership checks.
- Classify fields as public, internal, sensitive or secret. Never return secrets to the browser after saving; show only safe metadata such as provider name, connected status and masked identifier. Secret rotation must not require exposing the previous secret.
- Protect settings APIs and uploads against CSRF where applicable, injection, path traversal, malicious files, SSRF through arbitrary URL fields, mass assignment, insecure direct object references, privilege escalation and abuse. Validate URL/domain and provider callback/redirect destinations against allowlists or verified ownership.
- Audit high-impact changes with actor, role, timestamp, source, scope, reason, prior/new nonsecret values or redacted diff, approval and outcome. Avoid logging credentials, personal data or secret values. Audit records must be tamper-resistant and retained under the approved policy.

### 52.13 Dependencies, launch gates and non-goals

- Settings are not a substitute for the underlying capability. A currency selector does not implement multi-currency payment/settlement; a shipping threshold does not implement carrier rates or fulfillment; a market toggle does not complete tax, privacy, payment, seller, shipping or legal readiness; a map key does not implement address validation; and a sitemap setting does not guarantee indexing.
- Before exposing a setting, identify its owning subsystem, source of truth, server-side enforcement point, dependency status, rollback path and acceptance tests. If the subsystem is not implemented, show the capability as unavailable/planned rather than presenting a nonfunctional toggle.
- Production defaults must be explicitly approved for the initial market and deployment. Do not adopt FastKart/theme sample values or assume India, USD, Asia/Kolkata, a free-shipping amount, copyright text, or any provider as the final Manticore policy without owner confirmation.
- Launch gates must identify settings that are required for a safe deployment (such as verified canonical origin, platform identity, operational timezone, enabled market policy, security contacts, and approved provider configuration where used) and those that are optional. Missing critical settings must block launch or disable the affected feature with an actionable error; they must not be silently replaced by sample values.
- Acceptance evidence must cover role matrix, scope/precedence, validation, concurrent updates, atomic publication, propagation/cache invalidation, rollback, secret redaction, safe defaults, market isolation, historical financial immutability, accessibility and responsive UI. Documentation and a settings mockup are not evidence of implementation.


## 53. Email delivery, SMTP/provider configuration and notification templates (2026-11-29)

This section defines Manticore's email infrastructure and admin-managed email templates, based on the supplied theme's Mailer/SMTP and template screens. It extends the existing Integration Center, notification, account security, seller, order, refund, support, consent and operational-job requirements. It is a target specification only: SMTP, email templates, test sending and delivery monitoring are not considered implemented unless verified in the application and release evidence.

### 53.1 Email transport and provider configuration

- Email delivery must use an approved transport abstraction that can support authenticated SMTP and, where selected and approved, a reputable transactional email provider API. Do not hardwire the application to one theme-specific mail driver or assume the production provider before the owner selects it.
- Admins with integration-management permission may configure a named mail connection/profile with: provider/driver, host or provider endpoint, port, transport encryption mode, username, secret/password or API credential reference, sender display name, sender address, reply-to address where needed, and optional provider-specific settings. Include connection status, enabled/disabled state, environment (sandbox/production), sending limits and health metadata where supported.
- SMTP host, port, encryption and authentication must be validated as a compatible set. Support standard secure SMTP behavior: port 587 normally uses explicit TLS via STARTTLS; port 465 normally uses implicit TLS. Other ports/modes are permitted only when documented by the chosen provider. Do not blindly switch TLS to SSL to “fix” errors, and do not disable certificate/hostname verification. The provider's current official configuration is authoritative.
- Prefer TLS with certificate validation. Reject insecure plaintext authentication in production unless a documented, risk-approved exception exists. Validate hostname, port range, connection timeout, TLS negotiation, authentication and sender/provider authorization. Do not expose low-level stack traces or credentials in UI errors.
- A local sendmail/MTA transport may be supported only when the deployment has an explicitly configured, monitored and secured mail transfer agent. It is not an automatic fallback for failed SMTP, and switching transport must not silently bypass provider policy, authentication, rate limits, bounce handling or delivery monitoring.
- Treat username/password/API token as secrets: store them in the approved secret-management facility or encrypted secret reference, never in source code, ordinary settings JSON, client bundles, URLs, logs, test output or version control. After save, show only masked metadata; support rotation/revocation without revealing the old value.
- Sender address and sender domain must be verified/authorized by the provider. Configure and monitor SPF, DKIM and DMARC for production sending domains with aligned From identity where applicable. Provide setup guidance and status checks; do not claim a message is authenticated merely because SMTP connection succeeded.
- Support separate sandbox/test and production profiles, environment-safe recipients and an explicit production-send guard. Test mode must not trigger real customer/order/newsletter messages or accidentally use production credentials. Never ship theme placeholders or sample secrets as working defaults.

### 53.2 Test email and operational diagnostics

- Provide a “Send test email” action with a recipient (“To Mail”) field, chosen mail profile, and clear test-only message content. Require an authorized user, validate the address, apply rate limits, and prevent test sends from becoming arbitrary bulk-mail functionality.
- A test send must report distinct stages where available: configuration validation, connection, TLS, authentication, provider acceptance and resulting message/reference ID. Explain that provider acceptance or SMTP handoff is not proof of inbox delivery; recipient spam filtering, bounces and downstream delivery remain separate.
- Provide actionable, redacted errors and a diagnostic timestamp/profile ID. Never display or log passwords, API keys, full authentication commands, private message content or sensitive recipient data unnecessarily.
- Support a safe “verify configuration” check that does not send mail, plus a separately confirmed test send. Test actions and profile changes must be audited. Prevent repeated clicks and abuse with idempotency/cooldown controls.
- Provide operational status for connection/configuration, sender/domain verification, queue backlog, oldest queued message, recent success/failure, provider throttling, bounce/complaint signals and credential/domain expiry where provider data is available. Do not invent delivery metrics the provider does not expose.

### 53.3 Email event catalog and recipient rules

- Implement an event-to-notification catalog rather than sending email directly from page components or ad hoc business logic. Each event definition must identify the authoritative domain event, allowed recipient roles, template, locale selection, delivery class, required variables, suppression/consent policy, retry policy and audit/retention requirements.
- Required template families include, subject to the corresponding feature being implemented:
  - **Account and security:** email verification; approved OTP/recovery events; verified contact or identity-change confirmation; new/unknown sign-in or security alert where risk policy requires; account recovery and account-status notices. OTP/recovery tokens must be short-lived, single-use, rate-limited, purpose-bound and never included in logs or analytics.
  - **Welcome and onboarding:** customer signup welcome; seller application received; seller approval/rejection or further-information request; seller/shop activation and onboarding steps. Signup bonus/perk copy must only be used when the promotion is real, approved and eligible.
  - **Visitor and support communication:** visitor/contact inquiry forwarded to authorized support/admin recipients; support ticket received, reply, assignment/escalation and resolution messages where supported. Do not forward unrestricted form content to arbitrary configured addresses.
  - **Seller/admin operations:** new seller/vendor registration notification; withdrawal/payout request received; payout/withdrawal status update with approved status and safe explanation; required seller account/compliance notices. Do not promise a payout date or amount unless the authoritative payout system supplies it.
  - **Order and payment lifecycle:** order placed/confirmation; payment success/failure/pending where meaningful; cancellation; invoice/receipt availability; shipment/dispatch; tracking update; delivery; order status change; pending/unprocessed order alert; partial shipment/cancellation/refund where applicable.
  - **Returns, refunds and disputes:** return/refund request received for authorized admin/seller recipients; request status; refund decision (approved/denied/partial) to customer; return label/instructions where supported; dispute/escalation and resolution. Do not disclose another seller's order lines, customer details or internal deliberations.
  - **Marketplace safety and compliance:** product recall/safety notice, affected-order/customer notice, account restrictions or required legal/market notices when an approved workflow determines recipients and content. These must be treated as high-priority operational communications, not marketing.
  - **Marketing and newsletters:** newsletter/promotional campaigns only with lawful, recorded opt-in where required, clear sender identity, unsubscribe and preference management, suppression checks and campaign-level approval. Marketing must not be bundled into mandatory transactional messages in a way that defeats consent.
- The theme's “Order Confirmation” must not be interpreted as a single email containing every customer's, seller's and admin's information. Generate role- and order-scoped messages: customer receives only their order; each seller receives only their own authorized order lines and necessary fulfillment data; admin receives a minimized operational notice or secure admin link. Use BCC only where an approved operational need exists, not as a substitute for recipient authorization.
- Define notification priority and delivery class: mandatory transactional/security, operational alert, and optional marketing. User preferences may control optional channels/categories, but must not silently suppress legally required, critical security or essential order/payment notices where policy requires delivery. Respect applicable law and documented market policy.

### 53.4 Template management and content safety

- Provide a dedicated Admin Notification & Email Templates area with searchable template catalog, category, event key, locale, active status, channel, version and last-change metadata. Sellers may not edit platform-wide templates; seller-specific templates, if introduced, must be separately scoped, constrained and reviewed.
- Admins with the correct permission may edit subject, plain-text body and accessible HTML body; preview rendered content; select locale; view required/optional variables and example safe values; validate missing/unknown variables; send a test; save draft; publish/schedule; compare versions and roll back safely.
- Use a documented, allowlisted template syntax with escaping and safe helper functions. Disallow arbitrary server-side code, template evaluation of user input, unsafe HTML/script, unrestricted file access, dynamic includes, arbitrary URL fetching or secret access. Sanitize or safely encode user-generated fields; prevent HTML injection, phishing links and header injection.
- Define a versioned variable schema per event. Examples may include recipient display name, order/reference ID, safe order summary, status, approved action URL, support contact and localized date/amount. Variables must be sourced from authoritative event/domain data, validated, minimized by recipient role and escaped for the output context. Never expose passwords, OTPs after use, payment credentials, full internal notes, secret tokens, unrelated seller/customer data or raw database objects.
- Use secure, purpose-specific, expiring signed action links for verification and approved non-sign-in recovery actions, tracking where private, return/refund actions and account management. Avoid embedding sensitive data in query strings; prevent open redirects; validate host/path against approved canonical origins. Links must have appropriate expiry and one-time semantics where required.
- Provide fallback locale policy, translation status and versioning. Critical security, checkout, legal or market-specific messages must not silently fall back to an inaccurate translation; use an approved fallback or block the relevant workflow until required content is reviewed. Support RTL, text-only clients, accessible structure and mobile email rendering.
- Template changes must be previewable against representative event fixtures, validated for required variables and reviewed/approved where high-risk. Record the template version used for each queued/sent message so later edits do not change already queued message content unexpectedly; define whether queued messages use a frozen rendered snapshot or a safely pinned template version.

### 53.5 Reliable event-driven delivery

- Critical business events must commit independently of email provider availability. Use a transactional outbox or equivalent durable event mechanism so an order, payment, refund or seller workflow is not lost because SMTP is temporarily unavailable.
- Deliver through background workers/queues with bounded retries, exponential backoff and jitter, provider rate-limit handling, timeout controls, dead-letter/error inspection, replay tooling and reconciliation. Avoid synchronous email sending in checkout, registration or other latency-sensitive transactions except where an explicitly designed verification flow requires a controlled response.
- Ensure idempotency/deduplication using stable event/message keys so retries, duplicate webhooks or job replay do not send repeated confirmations or alerts. Define whether repeated state transitions produce a new notification and suppress stale/out-of-order events.
- Persist delivery lifecycle metadata (queued, processing, accepted, delivered where provider-confirmed, deferred, bounced, complained, suppressed, failed, cancelled) with timestamps, provider/message reference, template version, recipient classification and sanitized error. Distinguish accepted/handoff from delivered and from read; do not claim open/read tracking unless explicitly enabled, lawful and privacy-reviewed.
- Support per-event priority, queue isolation or reserved capacity for critical account/security/order mail so newsletters cannot starve transactional messages. Enforce provider/account/domain rate limits, quotas and campaign pacing; define backpressure and emergency pause behavior.
- On permanent bounce, complaint, unsubscribe or invalid address, update suppression/preferences according to policy and provider feedback. Do not retry permanent failures indefinitely. Allow authorized, audited reactivation only after the recipient/provider status is corrected and lawful.
- If provider webhooks are used, verify signatures, replay windows and event authenticity; handle duplicates/out-of-order delivery idempotently; minimize stored payload; and never trust unsigned delivery-status callbacks.

### 53.6 Consent, privacy, deliverability and retention

- Maintain channel/category preferences and consent evidence with timestamp, source, locale, policy/version and withdrawal. Apply unsubscribe/suppression before every marketing send, including queued campaigns. Provide a functioning unsubscribe/preference link and process requests promptly under applicable law.
- Keep transactional and marketing recipient lists, sender identities, templates, analytics and suppression rules logically separated. Never use order/account email addresses for marketing without the required lawful basis and consent.
- Collect only data required for the message. Minimize recipient exposure, use per-recipient messages rather than visible group To/Cc, avoid sensitive content in subject lines, and use secure account links for details. Apply privacy notice, access controls, retention/deletion rules and data-subject request handling to delivery logs and provider records.
- Define retention periods for message metadata, rendered content, provider events, suppression records and support email forwarding based on legal/business need. Retain minimum suppression evidence needed to honor opt-out; do not retain full message bodies indefinitely by default.
- Establish sender reputation and deliverability operations: domain authentication (SPF/DKIM/DMARC), verified sender identities, bounce/complaint monitoring, warm-up/volume ramp where appropriate, list hygiene, abuse detection, provider policy compliance and incident response. Avoid purchased/scraped mailing lists and deceptive sender/subject practices.
- Provide a privacy-reviewed policy for optional open/click tracking, pixels and analytics; default to minimal tracking. Respect applicable consent and cross-border data-transfer requirements.

### 53.7 Permissions, audit, settings and launch gates

- Mail profile management, secret rotation, sender/domain configuration, template editing, template publishing, test sending, campaign sending, suppression override and delivery-log access require separate least-privilege permissions. Enforce authorization server-side; a hidden UI action is not a control.
- Audit changes to mail profiles, sender identity, secrets/credential references, template versions, recipient rules, marketing campaigns, suppression overrides and production test sends. Redact secrets and sensitive message data.
- Integrate email profiles with the General Settings/Integrations Center governance in Section 52. Email credentials are secret references; mail transport configuration is an integration; templates are versioned content; delivery jobs and events belong to the notification subsystem. Do not store all of these in one general settings blob.
- Before launch, require an approved sending domain/provider, valid sender authentication, production/test separation, verified support/security contact addresses, tested transactional templates for enabled workflows, bounce/complaint handling, unsubscribe/suppression for marketing, delivery monitoring, retry/dead-letter recovery, rate limits and incident/credential-rotation runbook.
- If email delivery is unavailable, preserve business events and expose a clear operational failure state. Do not report registration, order, payment, refund or payout as failed solely because a non-transactional notification failed; do not report an email as delivered merely because the event was queued.
- Acceptance tests must cover secure SMTP negotiation (including 587 STARTTLS and 465 implicit TLS), certificate validation, invalid credentials, secret redaction, verified sender/domain, test-send permissions, template variable validation/escaping, locale/RTL, role-specific recipient data isolation, OTP expiry/reuse/rate limits, transactional outbox, retry/idempotency, duplicate/out-of-order events, provider throttling, bounce/complaint/unsubscribe suppression, webhook signature/replay, queue outage/recovery, dead-letter replay, audit, responsive/accessibility behavior and launch-gate enforcement.
- The FastKart sample values and its suggested port/encryption troubleshooting text are not Manticore production defaults. SMTP port/encryption must match the selected provider's current documented configuration; never disable TLS verification or use a theme's “switch to sendmail” suggestion as an unreviewed production workaround.
- This section is requirements documentation only. It does not claim SMTP/provider integration, mail templates, test email, notification queues or deliverability operations are implemented.

## 54. Multi-provider SMS gateway and notification management (2026-11-29)

This section defines Manticore's target SMS capability, extending Sections 52–53 and the account, seller, order, refund, wallet/withdrawal, consent, privacy and operational requirements. Manticore must support multiple interchangeable SMS providers, not a Twilio-only implementation. This is requirements documentation only; no provider is connected and no SMS is being sent.

### 54.1 Provider-neutral gateway, provider adapters and secure configuration

- Provide a provider-neutral SMS gateway with separately maintained provider adapters. Keep business events, templates, recipient policy, queueing and delivery records independent of any provider's API. Twilio is one selectable adapter, not a required sole provider. Do not hard-code Twilio SDK calls throughout business workflows.
- The Admin Integrations Center must support a provider directory and named provider profiles. Each profile must include a provider identifier/name, profile title, environment, region/market coverage, sender mode, provider-specific credential fields, connection status and enablement. It must support multiple profiles and multiple providers at the same time. For the Twilio adapter, expose these provider-specific fields:
  - **Title:** human-readable profile name, not a secret or sender identity.
  - **twilio_sid:** Twilio Account SID, or an explicitly approved subaccount SID where subaccount isolation is designed.
  - **twilio_number:** verified SMS-capable sender number in E.164 format, including country code, authorized for the selected account and destination markets.
  - **twilio_auth_token:** Twilio Auth Token, treated as a secret.
  - **Status:** system-derived connection/configuration health and enabled state, never free text that lets an administrator falsely mark the profile connected.
- If Twilio Messaging Service SID support is enabled, define it as a separate sender mode and require exactly one valid sender configuration; do not confuse it with a phone number. Other adapters may use their own sender ID, messaging service, API key, endpoint, region or account fields; use provider-specific validated schemas rather than forcing every provider into Twilio's SID/number/token field shape.
- Store the Auth Token in the approved secret manager or encrypted secret reference. Never commit it, return it to the browser after save, place it in URLs, or expose it in logs, errors, analytics, source maps or client bundles. Show masked metadata and support rotation/revocation without revealing the old value.
- Restrict profile configuration, enable/disable, rotation and test sending through separate least-privilege permissions enforced server-side. Audit actor, timestamp, profile, action and non-secret change details.
- Separate test and production configuration. Production test sends require explicit confirmation and recipient allowlisting. Never ship placeholder SID, number or token as working defaults.
- Distinguish configuration validation, authentication, sender authorization and message acceptance. Successful API authentication does not prove every destination can receive SMS. Monitor provider errors, quotas and spend where available; establish owner-approved limits before launch.

### 54.2 Required SMS event catalog

Implement an event-to-SMS catalog with stable event key, authoritative business trigger, recipient rules, template/version, locale, delivery class, required variables, consent/suppression checks, idempotency key, retry policy and audit/retention policy. Generate messages from committed domain events or a durable outbox—not directly from UI clicks.

The following ten notifications are required configurable entries. They remain unavailable until the underlying business event and recipient policy exist.

1. **Cancel Order SMS Notification** — triggered after an order cancellation by an authorized consumer or admin is committed. Notify the affected customer and, when operationally required, only seller(s) responsible for affected order lines. Distinguish who initiated cancellation only when authoritative and appropriate. Never expose another seller's lines or customer data.
2. **Refund Request SMS Notification** — triggered when a consumer submits a return/refund request. Acknowledge to the consumer if enabled and notify authorized refund/admin staff and relevant seller(s) under the return-ownership policy. Do not imply approval or payment.
3. **Withdrawal Request SMS Notification** — triggered when a vendor submits a withdrawal request against eligible wallet balance. Notify authorized finance/admin recipients with a safe reference and submitted status; do not imply funds transferred.
4. **Pending Order Reminder SMS Notification** — triggered when an order has remained pending for more than 24 hours, using a reliable timestamp and deduplicated scheduled job. A customer may receive a payment/action reminder only if an action is genuinely available; notify seller/admin only when their action is required. Suppress misleading reminders for internal review/provider confirmation and cancel a queued reminder if the order changes state.
5. **Order Placement SMS Notification** — triggered after successful order placement/commit. Send customer confirmation if enabled. Notify each seller only about their own order lines and fulfillment data. Admin notifications are separately configurable; do not expose the full multi-vendor order to every seller.
6. **Signup Bonus SMS Notification** — triggered only after an approved bonus/reward is actually credited. Use the rewards ledger for real amount/points and terms; registration alone must not trigger a false bonus message.
7. **Order Status Update SMS Notification** — triggered by an authoritative, customer-visible status transition. Notify the customer for configured meaningful statuses; suppress internal-only, duplicate or stale transitions. Seller messages remain seller/order-line scoped.
8. **Refund Request Update SMS Notification** — triggered by a customer-visible refund/return status such as approved, rejected, partially approved, processing or completed, only where those states exist. Approval is not refund completion; claim funds received only when the payment/refund system confirms it.
9. **Withdrawal Request Update SMS Notification** — triggered by an approved/rejected/needs-information/processing/completed withdrawal transition. Notify only the requesting vendor's verified phone number. Claim payout completion only after authoritative settlement confirmation.
10. **Vendor Registration SMS Notification** — triggered after a new vendor application is recorded. Notify designated admin/vendor-review recipients, not every seller or an arbitrary number. Use a safe reference or secure admin link, not sensitive application details. Applicant acknowledgement is a separate configurable message.

- The Admin Notification area must show each entry's title, event key, description, enabled state, recipient rule, template/locale, last update and real delivery health. Blank status fields in the supplied theme are not evidence of activation. Use truthful states such as disabled, configured, blocked, queued, degraded or unavailable.
- Recipients must come from verified, authorized account/contact records or approved operational contacts—not arbitrary numbers supplied by event payloads or templates. Centralize event routing so separate code paths cannot send conflicting messages.
- Do not activate an SMS entry if its underlying subsystem is not implemented; show it as unavailable/planned rather than a nonfunctional toggle.

### 54.3 Templates, variables and message construction

- Provide an Admin SMS Templates/Notification Settings interface. Authorized admins may draft, preview with safe fixtures, validate variables, test to an allowlisted number, publish/version and roll back. Sellers cannot edit platform-wide templates.
- Use documented allowlisted template syntax with safe escaping. Disallow arbitrary code, raw database objects, unsafe URLs and access to secrets. Minimize variables by recipient role; never include passwords, tokens, full payment details, internal notes or another customer/vendor's data.
- Typical permitted variables include recipient display name, safe order/request reference, approved status, actual credited reward, next-step short link and support contact, sourced from authoritative event data.
- Use clear concise messages, approved Manticore identity where appropriate, and HTTPS links on the canonical domain. Private actions require authentication and authorization; sensitive data must not be placed in query strings. Prevent open redirects.
- Account for GSM-7 versus Unicode encoding, segment limits and provider billing. Show estimated characters/segments in the editor and warn when Unicode/long content increases cost. Never silently truncate a required reference, status or legal/opt-out text. Provider's current segment rules are authoritative.
- Support localization and RTL-safe content. Critical legal/security/market wording requires review; do not silently use an inaccurate fallback. Pin template version or rendered snapshot to queued messages so later edits do not unexpectedly alter them.

### 54.4 Consent, opt-out and market compliance

- Before enabling SMS in a market, document applicable sender registration/number requirements, consent, quiet hours, opt-out, content restrictions, data protection, retention and cross-border processing with responsible owner/provider/legal review. Twilio availability alone does not establish legal permission.
- Maintain channel/category preferences and consent evidence where required (timestamp, source, purpose and policy version). Keep essential transactional/security/operational SMS separate from optional marketing. Any promotional content or campaign must be separately classified and must not be appended to evade consent.
- Process applicable opt-out keywords, including STOP where supported, and provider suppression promptly. Check suppression immediately before dispatch, including queued messages. Do not bypass opt-out with another sender. Any transactional exception must be lawful and documented.
- Apply recipient-local quiet hours to non-urgent messages under approved policy; use only approved exceptions for critical security/time-sensitive events. Store verified phone numbers in normalized E.164 form where appropriate, minimize admin exposure and never disclose a customer's number to unrelated sellers.
- Define retention/deletion for phone numbers, consent records, message bodies, callbacks and provider logs. Default to minimal metadata rather than indefinite full-message retention.

### 54.5 Reliable delivery, callbacks and failure handling

- Use a durable transactional outbox or equivalent so committed order, cancellation, refund, withdrawal or reward events are not lost during provider outages. SMS failure must not roll back or falsely fail the business transaction.
- Dispatch asynchronously with bounded retries, exponential backoff/jitter, throttling, timeouts, dead-letter inspection, replay/reconciliation and alerts. Avoid blocking checkout or account workflows on SMS delivery.
- Use stable idempotency keys based on event, recipient, channel and template policy. Prevent duplicates from retries, repeated clicks, duplicate webhooks or replay; handle stale/out-of-order events and cancel obsolete reminders.
- Record distinct states such as queued, processing, accepted/submitted, sent, delivered (only when provider callback confirms), undelivered, failed, suppressed and cancelled. Store provider message SID, timestamps, event key, template version and sanitized error as appropriate. API acceptance or “sent” is not “delivered.”
- If Twilio status callbacks are used, validate authenticity using the provider's current documented signature method and exact configured callback URL. Protect against replay and duplicate/out-of-order callbacks; process idempotently. Never trust unsigned callbacks for delivery status or business/financial actions.
- Do not retry permanent invalid-number, blocked/opted-out, sender-ineligible or policy failures indefinitely. Provide audited recovery controls and an incident runbook for provider outage, token revocation, account suspension and unexpected spend.
- No automatic provider fallback unless a separately approved policy covers consent, sender identity, market capability, cost, suppression synchronization and audit.

### 54.6 Cost, security and administrative controls

- Treat SMS segments and destination markets as billable. Monitor estimated/actual usage, spend, provider limits/balance where available, delivery ratio, errors, backlog and oldest queued message.
- Establish owner-approved budgets, alerts, per-event/per-recipient rate limits, frequency caps and emergency stop before production. Protect against loops, signup/order abuse and repeated status transitions that could generate excessive spend.
- Keep tokens server-side, restrict provider access, use HTTPS, rotate credentials and redact logs. Provide a controlled test SMS action with profile selection, recipient validation/allowlist, rate limit, fixed safe test content, environment warning and audit. Test sends must not impersonate real business events or contact customers.
- Integrate with Section 52 settings governance and Section 53 notification lifecycle: credentials are secret references; Twilio sender/profile is an integration; templates are versioned content; event routing, queues and delivery records belong to the notification subsystem. Do not store everything in one untyped settings blob.
- Admin UI must be accessible/responsive, show truthful configuration and health states, and distinguish provider health from individual message status.

### 54.7 Acceptance tests and launch gates

- Test valid/invalid SID, sender number format/capability, wrong-account sender, token authentication, masking, rotation/revocation, environment separation and server-side permissions.
- Verify all ten events trigger only after the correct authoritative event; recipient roles are correct; multi-vendor data is isolated; variables are accurate; and no message is sent for failed, rolled-back, duplicate, stale or ineligible events.
- Test admin/customer cancellation; refund request and supported outcomes; withdrawal request and supported outcomes; vendor registration; reward actually credited; order placement/status transitions; pending reminder after 24 hours and suppression when state changes before dispatch.
- Test consent, phone verification, opt-out, quiet hours, market sender restrictions, localization/RTL, encoding/segment estimation, safe links and no sensitive-data leakage.
- Test outbox durability, queue outage/recovery, retries, idempotency, dead-letter/replay, throttling, callback signature/replay validation, duplicate/out-of-order callbacks, truthful delivery status, spend/rate limits, alerting and emergency disable.
- Launch requires at least one owner-approved provider profile with a verified/authorized sender for the target market, secret management, market/consent review, reviewed templates, test evidence, delivery monitoring, budget/rate controls, incident/rotation runbook and owner sign-off. Each provider/market/sender combination must pass its own launch gate. Record tested commit/build, redacted configuration, results, sample messages, provider usage/cost evidence, risks and approval.
- A documentation change, configured SID, successful API test or green CI alone does not mean SMS is production-ready. This section is requirements documentation only and does not claim any provider integration, SMS sending, templates, event triggers, callbacks or compliance workflows are implemented.

### 54.8 Provider choice, switching, routing and failover

- Build a provider-independent gateway contract covering message submission, sender selection, destination normalization, message encoding/segment estimates, provider message IDs, status mapping, callbacks/webhooks, error classification, rate limits, health checks and capability reporting. Each adapter must map provider-specific responses into the common Manticore lifecycle without discarding raw sanitized diagnostics.
- The Admin SMS Provider screen must let authorized administrators:
  - Browse approved/available provider adapters and their supported countries/markets, sender types, message types, encoding/callback capabilities and known constraints.
  - Add and configure multiple provider profiles; validate credentials and sender authorization; send controlled test messages; enable/disable a profile; set a preferred provider and explicit priority.
  - Choose a global default, market-specific provider, or approved event/category routing policy. Where configured, choose an explicit secondary provider for failover.
  - View provider health, delivery performance, error rate, queue backlog, estimated/actual spend, market coverage and configuration expiry/rotation warnings where available.
  - Switch the default provider through a validated, audited publish operation with preview of affected markets, sender identity, queued jobs, cost and capability gaps. The UI must not imply that a provider is ready merely because its credentials were saved.
- Support an extensible adapter catalog. Candidate providers for evaluation may include Twilio, Vonage, Sinch, Plivo, Telnyx, Infobip, AWS End User Messaging/SNS SMS where appropriate, and regional/local providers such as MSG91, Gupshup, Route Mobile or Kaleyra. This is an example evaluation list, not a promise that each adapter is implemented, available in every country, or approved for production. Provider selection requires current capability, pricing, regulatory, security, deliverability and account verification.
- Do not assume all providers support the same countries, sender types, Unicode/concatenation behavior, delivery receipts, sender registration, two-way SMS, template controls or API semantics. Maintain a provider/market capability matrix and validate the selected provider against each enabled notification and destination market.
- **Switching must be safe and non-destructive.** Changing the default affects new eligible messages after the configuration's effective time. Queued messages must retain their event, recipient, consent/suppression result, template snapshot and routing policy. At dispatch, they may use the new provider only if the documented policy permits and the provider supports the market/content; otherwise hold for review or use the prior eligible route. Never rewrite historical provider IDs, delivery records, costs or message statuses.
- Provider failover must be an explicit policy, not a blind retry. If the primary definitively rejects a request before accepting it, a secondary may be selected when authorized and compatible. If the result is ambiguous (timeout after request, connection loss after possible acceptance, or missing response), do not immediately resend through another provider because this can duplicate SMS and charges. Reconcile by provider message ID/status or hold for safe recovery.
- Define provider error classes: permanent recipient/sender/policy failures; credential/account failures; throttling; transient provider/network failures; and ambiguous submission outcomes. Retry and failover only according to the class, configured limits, consent/sender compatibility and idempotency controls.
- Keep opt-out/suppression and recipient preferences centralized across providers. Before failover or provider switch, verify that suppression state, sender identity, consent and destination-market policy remain valid. A provider-specific STOP list alone is insufficient to guarantee platform-wide opt-out.
- Keep provider credentials and sender registrations isolated by environment and profile. Rotation or disablement of one provider must not corrupt other profiles. Provide an emergency global SMS stop and per-provider/per-market stop, with audited re-enable.
- Acceptance tests must cover adding two distinct provider adapters, provider-specific field validation, simultaneous configured profiles, default and market routing, event routing, controlled switch, queued-message behavior, provider capability mismatch, primary rejection failover, ambiguous submission/no duplicate, cross-provider opt-out synchronization, provider outage, credential rotation, historical status/cost preservation and rollback of routing configuration.
- The SMS system must remain operationally truthful when only one provider is currently implemented: show the provider architecture and planned adapters as planned/not available; never display a provider as selectable for production unless its adapter, credentials, market capability and launch checks are actually verified.

## 55. Admin Content, Merchandising, Banners, Hero Sections, Pop-ups, Sliders and Advertising

### 55.1 Content & Promotions Center

- Provide a unified **Admin Content & Promotions Center** for managing visual/editorial content and promotional placements across the storefront without code changes.
- The center must organize content by type and placement, with search/filtering, status, owner, market/locale, start/end time, last edited/published, version and performance summary.
- Supported content types include banners, hero sections, promotional tiles, sliders/carousels, pop-ups/modals, announcement bars, landing/campaign pages, native/sponsored content, display-ad creatives and reusable content blocks.
- Admins may create, edit, duplicate, preview, schedule, publish, pause, archive and version content according to permission. Provide draft, scheduled, published, paused, expired, archived, validation-error and unavailable states as appropriate.
- Content must be data-driven and rendered through approved components and schema-defined settings. Do not permit arbitrary admin HTML, JavaScript, CSS, iframe, script tags or unsafe embed code. Any future rich-text editor must sanitize and allowlist supported formatting and links.
- Provide desktop, tablet and mobile previews; locale/market preview; and authenticated preview links that expire and do not expose unpublished content publicly or to search engines.
- Support draft/save, validation, approval where configured, publish, scheduled publication, automatic expiry, revision history, compare and rollback. Publication should be atomic so visitors do not see partially updated campaigns.
- Keep content management separate from theme/design tokens, taxonomy, product catalogue, campaign finance and ad delivery, while allowing safe references to those entities.
- All referenced products, categories, shops, brands, pages, campaign IDs and destinations must be validated against current status and access rules. Missing, suspended, deleted or unpublished targets must be handled with a defined fallback and surfaced to administrators.

### 55.2 Banner and Hero Section Manager

- Admin can create multiple banners and hero sections and assign each to an explicit placement, page, market, locale, audience and schedule.
- Banner fields may include internal name, content title, subtitle/body, image/media asset, accessible alt text, optional CTA label and validated destination, background/foreground design token, layout, priority, campaign reference and active period.
- Hero sections may support a single hero or a coordinated multi-slide hero, with responsive image/video rules where supported, content alignment, overlay/contrast settings, text and CTA, and fallback presentation.
- Support separate desktop and mobile media crops/asset variants with validated dimensions, file type, size, compression and storage policy. Preserve aspect ratio and use responsive image delivery; do not stretch low-quality assets or load unnecessarily large media on mobile.
- Require meaningful alt text for informative images; mark decorative images appropriately. Text must remain real accessible text, not baked into an image. Validate contrast, keyboard-accessible CTAs, focus behavior and mobile text overlap.
- Allow placement such as homepage hero, category top banner, product/category campaign, shop page banner, search promotion, landing page and approved promotional strip. Placement inventory is explicit and configurable, not a hardcoded assumption that every page has a hero.
- Admin can reorder items and set placement-specific priority. Define tie-breaking and fallback behavior; do not silently show conflicting campaigns in the same exclusive slot.
- Support effective dates/time zone, market/country, language/locale, device class, page/category/shop targeting and approved audience rules. Audience targeting must be privacy-reviewed and based only on authorized data; no sensitive-trait targeting.
- When a banner or hero expires, is paused, has a broken target or references unavailable content, remove it from public rendering and use the approved fallback/empty state. Record the reason in admin diagnostics.

### 55.3 Slider and Carousel Manager

- Admin can configure a slider/carousel as a collection of ordered, individually managed slides. Each slide may have its own image/media, title, text, CTA, destination, accessibility text, market/locale and schedule.
- Support manual ordering and approved automatic selection rules; define whether slide order is fixed, randomized or rule-based. Do not change ordering unpredictably without the configured rule.
- Configure autoplay only when appropriate, with duration, pause-on-hover/focus, pause when off-screen, and reduced-motion behavior. Autoplay must not prevent users from reading or interacting; provide pause/stop controls and honor prefers-reduced-motion.
- Provide accessible previous/next controls, keyboard operation, visible focus, slide position/status announcements, touch/swipe support without blocking page scrolling, and sensible static/mobile fallback.
- Do not assume every carousel is a hero carousel. Each carousel has an approved placement, layout, content source and maximum visible/inventory rule.
- Validate empty, one-slide, many-slide, expired-slide, failed-image and mixed schedule cases. Hide or degrade gracefully when no eligible slide remains.
- Track impressions and CTA clicks only under the approved analytics/consent policy; avoid counting repeated auto-rotation as unlimited meaningful engagement.

### 55.4 Pop-up, Modal and Overlay Manager

- Admin can create and manage promotional pop-ups, announcements, newsletter prompts, coupon messages, campaign overlays and other approved modal/overlay types using safe, predefined templates.
- Configure trigger rules such as page/placement, delay, scroll threshold, exit-intent only where supported and appropriate, campaign/market/locale, device class and audience eligibility. Do not use deceptive, obstructive or inaccessible triggers.
- Configure frequency caps and suppression rules by visitor/account and campaign, including once per session, once per defined period, dismissal cooldown, conversion suppression and campaign-level maximum exposure. Store only necessary preference identifiers and respect consent/privacy settings.
- Define priority and conflict resolution so multiple pop-ups do not stack or repeatedly interrupt the same visitor. Provide a global emergency pause and per-campaign pause.
- Pop-ups must have accessible dialog semantics, focus management, keyboard Escape behavior where appropriate, focus return, clear close/dismiss controls, readable content and responsive layout. Never trap users in an overlay or make dismissal intentionally difficult.
- Support safe CTA destinations, expiry, preview, schedule and conversion goal. Do not show a signup, coupon or reward claim unless the underlying workflow exists and terms are accurate.
- Test first-visit, returning visitor, logged-in/out, dismissed, converted, expired, consent-denied, mobile, keyboard and screen-reader scenarios.

### 55.5 Native Ads, Sponsored Content and Display Ads

- Distinguish **native advertising** (sponsored content that follows the surrounding content format) from **display advertising** (graphic/image/HTML5 creatives in defined ad slots). They share campaign governance but have different rendering, labeling and creative requirements.
- Admin Advertising Manager must support campaign/ad records, advertiser or seller account, approved creative, destination, placement/slot, campaign objective, targeting rules, start/end, budget/spend cap, bid/pricing model where applicable, approval/moderation status, reporting and billing references when the billing subsystem exists.
- Native placements may include sponsored product/shop cards, sponsored search/category results, sponsored editorial tiles, promoted collection/brand content and sponsored homepage sections. Native ads must be clearly and consistently labeled “Sponsored” or another approved equivalent adjacent to the creative; visual similarity must not conceal paid status.
- Display placements may include approved responsive banner slots and creative formats on homepage, category/search, product, shop and campaign pages. Define supported sizes/aspect ratios, responsive behavior, file limits, animation restrictions, click destination validation and fallback creative.
- Define an explicit placement registry with placement ID, location/page type, eligible creative type, dimensions/aspect rules, inventory/slot count, market availability, allowed targeting, floor/price model if applicable, viewability rules and fallback behavior. Admin can enable/disable a placement and preview it on relevant page templates.
- Allow approved direct-sold campaigns and, only after a separate integration and policy decision, external ad-network serving. Do not assume Google AdSense, Google Ad Manager or any other network is connected or authorized by adding a settings field.
- Any external ad-network integration requires provider-specific setup, privacy/consent review, domain/account verification, policy compliance, secret/key handling, ad quality controls and launch approval. Provider code must be isolated behind a documented adapter; ad network scripts must not be injected as arbitrary admin content.
- Admin can moderate creatives and destinations, reject misleading/prohibited ads, manage advertiser/seller eligibility, pause campaigns, inspect complaints and prevent malicious redirects, malware, phishing, deceptive claims or policy-restricted content.
- Paid placement must not secretly alter organic ranking. Sponsored inventory and organic relevance remain distinguishable, with ranking/bidding rules documented and auditable.
- Impression, viewability, click and conversion definitions must be precise, deduplicated and resistant to bot/invalid traffic. Do not count mere carousel autoplay or repeated refresh as unlimited billable impressions. Respect analytics consent, privacy requirements and data minimization.
- Budget pacing, spend limits, frequency caps, campaign status, billing and advertiser charges require an authoritative ads/finance subsystem. Never display estimated or unverified values as actual spend, invoice, conversion or payout.
- If ad serving, seller billing, attribution or network integration is not implemented, show those functions as planned/unavailable rather than a functional toggle or fake dashboard.

### 55.6 Targeting, scheduling and precedence

- Common campaign/content rules should support start/end time, timezone, market/country, locale, page/placement, device class and permitted audience segments, with explicit precedence and conflict resolution.
- Use server-authoritative time and market configuration; store effective timestamps consistently and display the configured timezone clearly to administrators.
- Define priority, exclusivity, rotation and fallback at the placement level. A campaign cannot override a higher-priority legal notice, safety alert, mandatory navigation or critical system message.
- Avoid targeting based on sensitive personal data or inferred sensitive traits. Personalization must be purpose-limited, transparent where required, consent-aware and governed by the platform privacy policy.
- Content and ads must not appear in unsupported markets, restricted product categories or contexts where policy/legal rules prohibit them.
- A schedule change or campaign pause must propagate reliably to cached pages and edge/CDN delivery; provide invalidation/reconciliation and visible publication health.

### 55.7 Analytics and administration

- Provide campaign/content reporting appropriate to the subsystem: eligible impressions, viewable impressions where defined, clicks, CTR, conversions only when a real conversion event is available, placement, market, locale, device class and time range.
- Distinguish organic content performance from paid advertising and distinguish raw events from deduplicated/validated metrics. Document attribution windows and avoid claiming causal sales attribution without an approved methodology.
- Admin list and detail views should expose status, placement, targeting, schedule, approval, version, recent errors, delivery/render health and performance; provide safe export only with appropriate permission and privacy controls.
- Record who created, edited, approved, published, paused, scheduled or rolled back each content/campaign item, with timestamp, version and sanitized change summary. Apply role/action permissions server-side.
- Support audit, draft preview, approval workflow, bulk operations with confirmation, safe duplicate/copy, archive and rollback. High-impact campaigns and paid ad changes may require separate approval permissions.
- Protect against XSS, unsafe URL schemes, open redirects, unauthorized media access, malicious uploads, click fraud, impression inflation, unauthorized targeting, cross-tenant data leakage and secret exposure. Validate and sanitize all admin input and external callbacks.
- Apply accessibility, responsive, performance, caching, localization, RTL and SEO rules. Promotional content must not create duplicate canonical pages or index private preview routes.
- Acceptance tests must cover every content type; create/edit/preview/schedule/publish/pause/expire/rollback; role restrictions; invalid and deleted destinations; market/locale/device eligibility; conflict/fallback; mobile/keyboard/screen-reader behavior; reduced motion; popup frequency/dismissal; ad labeling; impression/click deduplication; consent; cache invalidation; and audit history.
- These are product requirements only. They do not mean banner/hero/popup/carousel/ad management, ad serving, ad network integrations, analytics, campaign billing or any related Admin UI has been implemented or is production-ready.

## 56. Admin Category Creation, SEO Governance and AI-Readable Taxonomy

### 56.1 Category Management workspace and creation workflow

- Build a robust, dedicated **Admin Categories & Taxonomy workspace** with a category tree, search, filters, status, market/locale, product count, SEO/indexing health and last updated information. It must remain usable for very large taxonomies through pagination, lazy tree loading and server-side search.
- Provide a full create/edit category page—not a minimal name-and-image form—with logically grouped sections/tabs such as identity and hierarchy; category page content and media; product type and attribute schema; SEO and URL; AI/search understanding; market, seller and compliance rules; preview, validation and publication.
- Required identity fields include stable internal ID, category name, parent category (or root), localized display names, slug, category type, status and sort/order. Stable IDs must not change when names, slugs, parent or translations change.
- Support create, edit, duplicate-as-draft, move, reorder, publish, unpublish, deactivate and archive with permission checks and audit. Merge only through an approved migration workflow. Deletion must be guarded by product/child/URL/attribute references and normally use deactivation or explicit migration instead of destructive deletion.
- Parent selection must support any depth of the recursive taxonomy; do not limit the editor to a fixed number of levels. Show the complete breadcrumb path and parent/child context. Prevent self-parenting, descendant-parenting, cycles, invalid root transitions and conflicting slugs.
- Support bulk import/export with schema validation, dry-run, row-level error report, duplicate detection, parent resolution by stable ID or validated path, safe rollback and permission controls. Never partially publish a malformed import.
- Provide autosave or safe draft saving, unsaved-change warning, server validation, helpful field-level errors, keyboard accessibility, responsive layout and a preview of the resulting public category page.
- A category may be a navigable parent and also receive products only when its category policy explicitly permits it. Show this setting clearly and validate resulting listing/filter behavior.

### 56.2 Category content and page composition

- Category page content may include localized H1/title, concise introduction, longer editorial description, category image/thumbnail, optional banner, approved content blocks, subcategory navigation, product listing configuration, filters, sorting and FAQ only when supported.
- Admin can select validated subcategories, curated products/shops or campaign references. Auto-populated content must use real, eligible catalogue records and deterministic approved rules; never invent products, ratings, prices, availability or shop facts.
- Separate user-facing copy from internal admin notes and AI instructions. Internal notes must never be published or indexed.
- Provide desktop/mobile preview and locale/market preview, including breadcrumb, heading hierarchy, image crop, filters, product grid, empty state and structured data preview.
- Category-specific content must be useful and distinct. Avoid automatically generating large volumes of near-duplicate or thin SEO pages. Publication/indexing must be governed by content quality and real catalogue value.

### 56.3 Category attributes, product type and seller listing forms

- Admin can define a category's product type and reusable attribute schema, including attribute key/stable ID, localized label, data type, unit, allowed values/range, required/optional status, filter/sort/facet behavior, display order, search relevance and validation rules.
- Support appropriate types such as text, number, boolean, controlled vocabulary, multi-select, measurement with unit, date and structured specifications. Avoid treating all attributes as untyped text.
- Define inheritance from parent categories with explicit override/add/remove behavior and visible effective schema. Changes must be versioned and must not silently erase existing listing values.
- Configure which attributes appear in seller create/edit forms, product detail specifications, filters, facets, AI retrieval and product feed/export. Sellers may supply values only for permitted fields; admin owns the global taxonomy and schema.
- Provide attribute validation, unit normalization, synonyms, locale-aware labels and controlled value mapping. Do not mix product-specific factual values with category-level descriptive defaults.
- Category schema edits require impact preview: affected products/listing forms/search facets/filters/feeds/AI index/SEO content and migration needs. Preserve historical listing data and provide a safe migration/reindex plan.

### 56.4 SEO fields and URL governance

- Every category should have a dedicated SEO panel with per-locale fields where relevant: SEO/meta title with length guidance and preview; meta description with guidance and snippet preview; stable slug and canonical public URL preview; indexing directive governed by policy and publication eligibility; optional Open Graph/social title, description and image; optional approved SEO content/FAQ fields; and breadcrumb/title overrides only where semantically valid.
- Generate sensible default title, description and slug from approved category data, but allow authorized editorial correction. AI-generated suggestions must be labeled as suggestions and require human review before publication.
- Slugs must be normalized, unique within the correct routing/locale scope, safe, stable and localized when market/locale routing requires it. Preserve stable category IDs independently of slugs.
- When a published slug or URL changes, require a redirect-impact preview, create an appropriate permanent redirect when approved, prevent redirect loops/chains where possible, and update internal links, canonical references, breadcrumbs, sitemap and feeds. Never silently break old URLs.
- Canonical URLs must derive from the configured trusted canonical domain and route policy—not the incoming Host header or user-controlled URL. Define canonical treatment for filter/sort/query parameter variants to prevent crawl traps and duplicate pages.
- Category pages must use semantic heading structure, descriptive internal links, accessible images and clean crawlable HTML. Important category content and links must not depend solely on client-side interaction or AI runtime calls.
- Add appropriate structured data only when supported by actual page content and current schema policy (for example BreadcrumbList and valid category/product listing structures). Validate schema and do not invent aggregate ratings, reviews, prices or product availability.
- Category SEO must integrate with the sitemap system: only eligible canonical public pages included; publish/unpublish/slug/locale changes trigger reliable updates; sitemap lastmod reflects meaningful content changes; noindex/private/draft/empty or policy-excluded pages remain out.
- Support localized metadata, locale-specific canonical and hreflang relationships only for genuinely equivalent translated pages. Do not emit hreflang to missing, unpublished or unrelated translations.
- Provide SEO health checks and warnings for missing/duplicate titles, missing/duplicate descriptions, invalid or duplicate slugs, broken links, missing alt text, thin content, orphan categories, invalid canonical, redirect issues, noindex conflicts, sitemap mismatch and structured-data errors.
- Include SEO preview for search snippets, social sharing, breadcrumb trail, canonical, robots directive, sitemap eligibility and URL redirect outcome. Preview is diagnostic, not a guarantee of ranking or indexing.

### 56.5 AI/Search understanding fields and taxonomy ingestion

- The category record must expose a structured, versioned, machine-readable representation to Manticore's AI/search services. AI must be able to read and process all approved category fields and relationships—not just the visible category name.
- AI/search ingestion should include, where present and authorized: stable category ID, parent ID, full ancestor/descendant path and sibling context; canonical category name, localized names, aliases, synonyms, abbreviations and spelling variants; approved description, product type, intended product scope and inclusion/exclusion guidance; category attributes, units, controlled values, required fields and attribute synonyms; category-specific filters/facets and searchable attribute mapping; approved brand/product-type associations, seller eligibility, market availability and restrictions; SEO title/description and public page content as contextual signals, not higher authority than structured taxonomy or catalogue data; related categories and approved cross-category mappings.
- Maintain a versioned taxonomy/search document or equivalent structured projection. Do not make AI scrape the public category page as its only source of truth.
- Category create/edit/move/rename/publish/deactivate, attribute changes, translations and approved synonym updates must trigger durable, idempotent downstream events/jobs to refresh search indexes, embeddings/vector indexes where used, AI retrieval caches, category suggestions, filters/facets, sitemap and relevant feeds.
- Provide queue health, last indexed version/time, indexing status, retry/reconciliation and safe reindex controls. UI must distinguish saved/published category data from successfully indexed AI/search data.
- AI retrieval must be grounded in the current authorized taxonomy and actual catalogue. It may suggest a category or map a user's query to category IDs and validated attribute filters, but search service must verify category status, market eligibility, product visibility and permissions before returning results.
- AI must not invent categories, attribute values, products, shops, pricing, stock, ratings, delivery promises or category membership. If category intent is ambiguous, return multiple valid candidates or ask a clarifying question rather than fabricate a taxonomy node.
- AI category recommendations for seller listing creation must use the approved category tree and category-specific attribute schema. Suggestions are advisory until confirmed or accepted through a validated workflow; sellers cannot use AI to bypass category eligibility or restricted-product checks.
- Support query/category mapping evaluation: representative natural-language queries, expected category IDs, attribute extraction, synonyms, ambiguous terms, no-result cases, locale variants and regression tests. Admin may review approved mappings and synonym rules with audit/versioning.
- Use embeddings or semantic indexing only where an architecture decision approves provider/model, privacy, cost, update lifecycle, fallback and evaluation. Store model/index version metadata and support re-embedding/reindexing without losing canonical taxonomy.
- AI context must be scoped to public/approved category content and permitted operational metadata. Never send secrets, private admin notes, seller/customer personal data or restricted records to an AI provider. Respect configured data retention and provider privacy terms.

### 56.6 AI-assisted category content and administration

- Admin may request AI assistance to draft category descriptions, SEO titles/descriptions, synonyms, attribute suggestions, FAQ drafts, related-category suggestions and natural-language query examples.
- AI output must be grounded in existing category schema, approved source facts and market policy. Show source fields/assumptions, flag unsupported claims and allow edit/reject. Do not auto-publish AI-generated content or automatically create unrestricted categories/attributes without human approval.
- Do not generate deceptive keyword stuffing, repeated doorway pages, fabricated specifications, unsupported health/safety claims, false compatibility, misleading brand claims or copied competitor text.
- Provide an AI preview/test panel where an admin can enter a sample shopper query and see interpreted intent, selected valid category candidate(s), extracted validated attributes, retrieval sources and fallback/ambiguity behavior. Do not expose hidden chain-of-thought; show concise user-appropriate explanations and grounded evidence.
- Keep AI-generated suggestions, admin edits, approval and published values separately traceable. Record actor, model/provider/version where applicable, prompt/template version, source category version, review outcome and timestamp without logging sensitive data.

### 56.7 Publication, permissions, governance and acceptance

- Category publication must validate required identity/content fields, parent validity, slug uniqueness, category schema, market/legal restrictions, SEO settings, media and internal references. Provide blocking errors separately from warnings.
- Define states such as draft, pending review, published, scheduled, inactive and archived, with explicit transitions and role permissions. Public pages, product assignment, AI retrieval and sitemap must follow the authoritative state.
- Require granular permissions for taxonomy edit, SEO edit, attribute/schema edit, publish, move/merge, bulk import, AI suggestion approval and reindex. Hiding controls is not authorization; enforce all actions server-side.
- Maintain audit history and versioned rollback. For structural changes, preview affected descendants, products, seller forms, URLs/redirects, SEO, feeds, filters and AI/search index before committing.
- Acceptance tests must cover deep nested trees, large sibling counts, cycle prevention, localized slugs and metadata, duplicate prevention, attributes/inheritance, product migration, SEO validation, canonical/robots/hreflang/sitemap, redirect safety, accessibility, responsive editor, bulk import dry-run, role authorization, AI ingestion and reindex events, stale-index recovery, grounding, ambiguous query handling, privacy boundaries and rollback.
- This section defines requirements only. It does not claim a production category editor, SEO workflow, taxonomy database, search index, embedding pipeline, AI category understanding or admin UI is implemented.

## 57. Admin and Seller Dashboards — Operational Command Centers

The supplied FastKart admin dashboard screenshot is a **layout/reference inspiration only**: role-aware left navigation, top utility/search/quick-action bar, metric cards and order-status summaries. Manticore must use its own brand, accessible design system and real data. Do not copy FastKart branding/assets or display its sample values as Manticore data.

### 57.1 Shared dashboard requirements
- Build distinct Admin and Seller dashboards with shared UI primitives but separate permissions, navigation, data scope and actions.
- Dashboards are operational workspaces: every metric, alert and quick action must drill into an authorized list or real workflow; do not create decorative/inert controls.
- Show period, timezone, currency, last-updated time and whether data is live, delayed, estimated or unavailable. Provide loading, empty, error and stale states. Never silently display zero when a query fails.
- Maintain a metric dictionary with definitions, inclusions/exclusions, authoritative source, date boundaries and currency/FX basis. Never aggregate unlike currencies without disclosed conversion.
- Responsive desktop/tablet/mobile; accessible keyboard/focus/contrast, screen-reader labels, reduced motion, localization/RTL and usable data-table alternatives for charts.
- Permit authorized users to reorder/pin widgets, save views and reset defaults. Personal layout preferences never change authorization or business rules.
- Search, quick links, notifications and exports return only authorized records; avoid exposing sensitive data in browser storage, URLs or suggestions.
- Use server-side aggregates, pagination and scoped queries; do not load entire user/order/catalogue datasets into the browser.
- Alerts show severity, reason, time, status/owner and actionable destination; support acknowledgement/assignment where appropriate and prevent duplicate/noisy alerts.
- Never expose secrets, full payment credentials, tokens or unnecessary personal data on cards.

### 57.2 Admin Command Center
Admin overview should support configurable, permissioned widgets for:
- Platform health: service/provider status, queue backlog, failed jobs/webhooks, search/index freshness, email/SMS delivery and integration errors.
- Commerce: orders by status, GMV/order value, captured payments, refunds, cancellations, disputes and checkout/payment failure rate.
- Catalogue: active/draft/rejected/suspended listings, moderation queue, inventory/price anomalies, category coverage, missing attributes/media/SEO.
- Sellers: applicants, verification/KYC queues, verified/active/on-hold/suspended sellers, shop/listing policy issues, fulfillment exceptions and payout problems.
- Users/customers: registered/active accounts, verification/security issues, support volume and risk alerts; aggregate by default, reveal records only with role and operational need.
- Finance: platform fees/commission, seller payable vs settled, payout queue/failures, reconciliation differences, tax/invoice exceptions and refund liabilities. Clearly distinguish GMV, captured payments, platform income, seller payable and cash settlement.
- Work queues: order exceptions, late fulfillment, returns/refunds/disputes, moderation, support, failed integrations, pending content/SEO and security alerts.
- Growth: campaigns, sponsored placements, SEO/sitemap health and AI/search quality/no-result trends only when the relevant subsystem exists.
- Trends by date/market/category/seller/channel with valid permission and currency scope; provide accessible chart data.
- Admin activity feed with actor, target, time, outcome and audit reference; redact confidential fields.

### 57.3 Admin navigation and quick links
Use a collapsible, scalable side navigation grouped by domain, active states, nested items and actionable queue counts. Show only implemented and authorized modules—no false “coming soon” links presented as working. Top bar may include authorized global search, Quick Links, market/locale context, alerts, help, profile, secure session controls and theme preference. Quick actions (create category, review seller, moderate listing, inspect order exception, create promotion) appear only when their workflow exists and the actor is permitted.

### 57.4 Admin user management — complete lifecycle
Provide a searchable/filterable/paginated Users workspace and detailed user record. Search/filter by stable ID, masked verified email/phone, account type/status, verification, market, registration/activity and risk flags. Show privacy-minimized profile, security/consent state, relevant orders/support and linked seller/shop relationships only as authorized.

Admin actions, with granular permissions, should include:
- Approve/reject/hold verification; request information; initiate approved verification/recovery; require re-verification.
- Revoke sessions/tokens, sign out all devices, apply/remove restrictions, suspend/reactivate/ban with reason, scope and effective period.
- Assign/revoke ordinary roles through controlled workflow. Super-admin access must never be granted through routine profile editing; require step-up and/or dual approval.
- Process correction, access/export, deletion/anonymization and retention requests through privacy workflow; retain legally required transaction/audit records as applicable.
- Never view plaintext passwords or manually set/view authentication secrets; use secure recovery procedures.

### 57.5 Admin seller and shop control
Seller management must distinguish seller identity/business, verification, shops, seller staff, listings, orders, inventory, finance and compliance. Admin workspace should support:
- Application/KYC review, required-document status/expiry, market checks, approve/reject/request information/hold and reasoned re-review.
- Restrict features, suspend/reinstate seller, shop or listings with reason, scope, duration/effective date, review/appeal path and notifications.
- Manage selling eligibility, permitted markets/categories, listing limits, shop eligibility and policy settings within approved rules.
- Inspect seller catalogue, stock, fulfillment, returns, complaints, shop profile and audit trail. Customer details are accessible only for legitimate case handling and minimum necessary.
- Manage seller team roles, ownership transfer and verified shop relationships.
- Review statements, fees/commissions, reserves/holds, payout eligibility and exceptions. Financial corrections use audited ledger/reconciliation entries; never edit or erase settled ledger history.
- Send notices, set remediation deadlines, track appeals/case outcomes.
- Bulk operations require preview/count, permission checks, rate limits, confirmation and per-entity audit; provide safe undo where possible.

**“Full control” means authorized platform governance, not silent unrestricted access or bypass of privacy, law, financial controls or security.** Every privileged action is server-authorized and tenant/market-scoped; record actor, target, action, reason, timestamp, before/after or change reference, outcome and correlation ID. Sensitive actions (privileged role change, verification decision, suspension, payout release/hold, financial adjustment, export/deletion, provider/live-market activation) use step-up and/or dual approval based on risk. Use separation of duties where appropriate. Never delete audit history.

Before actions, preview impacts on shops/listings, open orders, customer access, pending payouts, ads, search visibility, integrations and legal retention. Suspension must not corrupt open orders, refunds, disputes, invoices or payout obligations. Admin impersonation, if separately approved, is disabled by default, time-limited, clearly bannered, audited, and read-only/narrowly scoped; prohibit payment, password, payout and security-setting changes.

### 57.6 Seller Dashboard — shop operations
Seller dashboard is scoped to the authenticated seller and only shops they can operate. Include:
- Business overview: shop status, verification/KYC checklist, profile completeness, market/category eligibility and admin requests.
- Orders: new/pending/processing/shipped/delivered/cancelled/return/dispute status, actionable queue, deadlines, exceptions and customer messages.
- Products: active/draft/rejected/suspended listings, Add Product/Edit shortcuts, moderation feedback, missing attributes/media/SEO and product performance.
- Inventory: available/reserved/committed/low/out-of-stock quantities, stock movements and adjustment workflow; sellers cannot bypass reservation/ledger integrity.
- Performance: views/clicks/conversion/units, gross sales, discounts, refunds, fees/commission and net proceeds, with period/currency/source. Do not confuse views or AI estimates with confirmed sales.
- Finance: pending/available/on-hold/paid payout balances, statements/invoices, payout status/failure and reconciliation notices. Clearly separate estimated earnings from settled funds.
- Promotions/ads: eligible campaigns, sponsored listing status, budgets/spend and impression/click/conversion only when ads subsystem exists; label sponsored content.
- Shop profile preview/edit, logo/banner, description, policies, shipping/returns, approved shop collections; global taxonomy stays admin-controlled.
- Support: permitted order inquiries, tickets, returns, response deadlines and privacy-safe templates.
- Seller-scoped report exports with minimized fields, permission, audit, rate limit and expiring downloads.
- Alerts for orders, low stock, rejected listings, verification expiry, payout issues, policy notices and integration failures.

Seller navigation may include Overview, Products, Add Product, Inventory, Orders, Returns & Disputes, Shop Profile, Promotions/Ads, Finance & Payouts, Analytics, Messages/Support, Team & Permissions and Settings—but only when implemented and permitted.

### 57.7 Seller teams and tenant isolation
If multi-user seller teams are supported, provide least-privilege owner/admin/manager/catalogue/fulfillment/support/finance roles. Owners may invite/remove staff and assign only seller-scoped roles; never platform-admin. Enforce seller/shop ownership in every API, query, file access, export, background job and event subscription—not only the UI. Owner transfer, staff removal and session/token revocation require verification and audit. Test seller A cannot access seller B, and each seller's multi-shop scope is correct.

### 57.8 Metric and financial truth
Define order count by status, GMV, net sales, platform revenue, seller earnings, commission, refunds, payout balance, conversion and inventory availability. Separate order placement, authorization, capture, refund, dispute, settlement and payout. Use immutable financial snapshots/ledger; define partial refunds, discounts, tax/shipping/fees, split orders and FX treatment. Prevent double-counting retries, partial shipments and multi-seller orders with idempotent aggregation and reconciliation. Store timestamps consistently and present market/user timezone with explicit date boundaries.

### 57.9 Acceptance and status
Test admin vs seller roles, seller-to-seller isolation, direct API authorization, multi-shop scope, bulk safeguards, audit completeness, financial reconciliation, stale/error widgets, role revocation across sessions/caches/jobs, responsive/accessibility/localization, pagination and performance. A read-only admin role may see approved aggregates without access to underlying personal records. If a subsystem is unavailable, mark its widget not configured/unavailable with reason; do not invent figures.

This section is a requirements addition only. It does not claim production Admin/Seller dashboards, user/seller management, authorization, data models or analytics are implemented.

## 58. Advanced Dashboard Design, Intelligence and Operational Resilience

This section extends Section 57 with additional design and workflow capabilities. These are target requirements, not a claim that dashboard intelligence, analytics or live operational data currently exist.

### 58.1 Dashboard information architecture and visual system
- Use a clear hierarchy: global context/utility bar, page title and primary action, critical alerts/action queue, high-value KPI summary, trends/analysis, then detailed operational tables and activity.
- Avoid a wall of equally prominent cards. Use progressive disclosure, sensible grouping, consistent spacing, typography, alignment, icon semantics and restrained status colors. Color must never be the only way to communicate status.
- Define reusable dashboard design tokens and component patterns for KPI cards, trend indicators, status chips, charts, tables, filters, empty states, alerts, confirmation dialogs and action menus.
- Provide compact/comfortable density, collapsible navigation, breadcrumbs, page-level help and a clear active workspace. Keep critical navigation discoverable when the sidebar is collapsed.
- Use consistent status vocabulary and color semantics across admin and seller areas; include text labels and accessible contrast.
- Make cards configurable by widget library, size, position and visibility. Prevent invalid layouts and preserve a usable default. Store preferences per user/role and migrate safely when widgets change.
- Support a saved dashboard layout per role and optional personal layouts; administrators may publish role-default layouts without overwriting users' private preferences.
- Provide a focused full-screen or expanded view for complex charts/tables, with a way back to the dashboard and preserved filters.

### 58.2 Universal dashboard filter and comparison bar
- Support applicable shared filters: date range/preset, comparison period, market/country, currency/display basis, locale, category, shop/seller, order channel and status.
- Filter availability is permission-aware and feature-aware. Seller filters are limited to their own authorized shops; seller must never select another seller as a scope.
- Show active filters as removable chips, offer clear/reset, preserve filters when drilling into a list and provide shareable saved views only through safe authorized references.
- Date presets include today, yesterday, last 7/30/90 days, month-to-date, previous month and custom range where supported. Define timezone and inclusive/exclusive boundaries.
- Comparison indicators must use equivalent periods and compatible data; explain whether change is absolute or percentage and handle zero/negative baselines without misleading percentages.
- Distinguish current-period partial data from completed periods. Do not compare partial today with a full prior day without a clear label.
- Filter changes update all dependent widgets consistently. Display when a widget does not support a selected filter rather than silently ignoring it.

### 58.3 Action Center and task workflow
- Add a prioritized Action Center for work requiring attention, such as seller verification, product moderation, low stock, late orders, refund/dispute deadlines, failed payouts, integration failures and security review.
- Each action has a unique case/task ID, type, priority, source entity, created/updated time, due date/SLA if defined, assigned owner/team, state, reason and authorized next action.
- Support assign/reassign, acknowledge, snooze where policy permits, resolve, reopen and escalation with audit. Resolve tasks automatically only when the authoritative event confirms completion.
- Group duplicate alerts by root cause and provide linked affected records/counts. Do not discard distinct cases merely because they share a message.
- Provide queue filters, bulk triage with preview, saved work queues and workload distribution where supported.
- SLA timers must use defined business calendars, timezone, pause conditions and escalation rules. Do not invent an SLA where the business has not configured one.

### 58.4 Smart insights, anomaly detection and forecasts
- Provide optional rule-based insights for unusual changes: sudden order/payment failures, refund spikes, suspicious listing growth, stock-out risk, late fulfillment, seller inactivity, search no-result increase, indexing lag, email/SMS bounce spikes and payout/reconciliation mismatches.
- Insights must identify metric, observed value, comparison baseline, time window, threshold/method, confidence/limitations and affected scope. Link to evidence and a safe investigation workflow.
- Start with explainable deterministic rules; advanced statistical/AI detection requires an approved architecture, data quality, evaluation, privacy and cost controls.
- Forecasts (sales, demand, inventory, payout/cash planning) must be clearly marked estimates, disclose horizon/assumptions and uncertainty, and never become authoritative financial or inventory records.
- AI-generated dashboard summaries must cite the underlying authorized metrics/records, distinguish observation from inference, avoid unsupported causal claims and provide a way to inspect source data.
- No automatic high-impact action based solely on an AI insight. Admin/seller must review and confirm; sensitive actions follow existing approval controls.
- Provide mute/feedback controls and monitor false positives, drift and usefulness. Do not expose one seller's patterns or customer-level information to another seller.

### 58.5 KPI details, drill-down and data lineage
- Every KPI opens a definition/detail view with calculation, source systems, inclusion/exclusion, applied filters, data freshness, currency/FX basis and relevant records or aggregate breakdown.
- Drill-down must preserve dashboard filters and apply the same authorization rules as the destination page/API.
- Provide metric lineage/versioning: metric definition version, aggregation job/version, source event window and last successful refresh. If values are recalculated, indicate refresh and reconcile differences.
- Support downloadable detail only where allowed, with field-level permission, export reason where sensitive, audit, rate limits and expiring links.
- Charts support meaningful time granularity, accessible tooltips, legends, no-data states, outlier handling and data-table view. Do not smooth or omit material values without disclosure.
- Keep historical snapshots/reports reproducible where business or financial reporting requires it; dashboard aggregates must reconcile with source ledgers and operational records.

### 58.6 Notification and alert center
- Central notification center with unread/read, severity, category, timestamp, source entity, concise message and authorized deep link.
- Separate actionable operational alerts from informational announcements and marketing. Respect user notification preferences except legally/security-critical notices.
- Support in-app and approved email/SMS/push channels only when configured, consented and supported by notification rules.
- Deduplicate by event/case key, batch repetitive notices, support mark-read/mark-all-read and controlled retention.
- Never include full personal, financial or secret information in notification text; verify permission again when opening a deep link.
- Admin may configure alert thresholds, routing, escalation and quiet hours for non-critical alerts with audit. Critical security and compliance alerts follow policy overrides.

### 58.7 Admin governance and operational controls from dashboard
- Admin dashboard may surface system-wide maintenance mode/status, feature/provider health, queue controls, scheduled jobs, failed webhook/job review, backup/restore health and security posture only when the corresponding infrastructure provides verified signals.
- Provide controlled feature flags/market rollout status, release health and rollback links where supported; dashboards must not allow arbitrary code/config execution.
- Critical controls (market disable, payment provider stop, payout hold, seller-wide restriction, emergency ad stop) require explicit scope preview, reason, confirmation, role permission and step-up/dual approval according to risk.
- Distinguish platform-wide incident, market-specific issue, provider outage and individual seller/customer case.
- Keep incident timeline, owner, severity, status, affected services/markets, updates and post-incident reference; avoid exposing internal sensitive incident details to sellers/customers.
- Do not display “healthy” merely because a status endpoint responds; define meaningful health checks and freshness.

### 58.8 Seller business coach and operational recommendations
- Seller dashboard may provide grounded recommendations such as complete required listing attributes, improve valid product media/SEO, replenish stock based on actual sales/lead time, respond to pending orders/messages, review rejected listings or check payout documentation.
- Recommendations must be based on seller's own authorized data and explain the evidence, expected action and uncertainty. Avoid guarantees of sales/ranking or fabricated demand.
- Product performance comparisons use appropriate category/market cohorts only when privacy-safe, sufficiently aggregated and approved; never reveal competitor confidential data.
- Provide seller goals/targets only when seller/admin explicitly sets them; distinguish target from actual performance.
- Allow seller to dismiss, mark done or provide feedback; dismissal must not bypass mandatory compliance tasks.
- Recommendations must not promote prohibited products, deceptive SEO, policy evasion or paid placements as a condition of organic visibility.

### 58.9 Dashboard reliability, performance and security
- Establish performance budgets for initial dashboard shell, first useful data, widget refresh and interactive filtering; use lazy loading for noncritical widgets and avoid layout shifts.
- Widget failures are isolated: one failed chart must not take down the dashboard. Provide retry, last successful data with clear stale label, and per-widget diagnostics appropriate to the role.
- Use caching only with correct user/tenant/market keys, permission-aware invalidation and no private data leakage. Sensitive data must not be cached in shared/public caches.
- Refresh strategies must be documented (event-driven, polling interval or manual refresh), rate-limited and respectful of provider/API quotas. Show refresh time and prevent duplicate concurrent requests.
- Protect dashboard APIs against injection, broken object-level authorization, over-fetching, mass assignment, scraping, export abuse and denial-of-service. Validate filters and enforce server-side limits.
- Audit privileged actions and sensitive exports; redact logs and telemetry. Avoid recording full query strings, personal data or credentials.
- Provide resilience tests for partial outage, delayed events, duplicate events, stale cache, failed aggregation, permission revocation and recovery/reconciliation.

### 58.10 Dashboard acceptance checklist
- Validate consistent filter propagation, saved views/layouts, widget permissions and accessible chart/table alternatives.
- Verify KPI drill-down matches its metric definition and reconciles with authoritative source data.
- Verify Action Center ownership, SLA, escalation, deduplication and case closure.
- Test anomaly/forecast labels, uncertainty, source evidence and non-automatic high-impact actions.
- Test admin critical controls with approval, scope preview and audit; test seller recommendations for grounding and tenant isolation.
- Test keyboard/screen-reader/mobile/RTL, large datasets, slow networks, widget failures, stale data, refresh limits and safe exports.
- Ensure all sample/demo data is visibly marked and never mixed with production metrics.
- These are requirements only; implementation and production readiness must be verified separately.

## 59. Admin Payments Center — Payment Methods, Providers and Lifecycle Control

This section defines the target Payments area in Admin. It must manage the complete payment lifecycle across supported payment methods and multiple payment service providers (PSPs), while keeping payment-method choice separate from provider integration. Requirements do not imply that any gateway, method, country or live merchant account is already connected or approved.

### 59.1 Payment architecture and terminology
- Use a provider-neutral payment orchestration layer with a stable internal payment/transaction model and separate adapters for each PSP or payment rail. Checkout/order business logic must not call one provider's SDK directly.
- Distinguish: **payment method** (UPI, card, cash, etc.), **payment rail/network**, **PSP/acquirer/provider**, **merchant account/profile**, **payment transaction**, **order**, **refund**, **dispute/chargeback**, **settlement**, and **seller payout**. These are related but not interchangeable.
- Support multiple provider integrations and multiple named merchant profiles concurrently, subject to market, currency, method, entity and provider eligibility. One provider may support several methods; one method may be available through several providers.
- Maintain authoritative records for payment intent, attempts, captures, refunds, reversals, disputes, settlement and reconciliation. Keep provider references alongside stable Manticore IDs; never use provider IDs as tenant or authorization identity.
- Use explicit, versioned state machines and transition rules. Record event time, received time, source, provider/profile, currency/amount, outcome and correlation/idempotency keys.
- Payment state must not be inferred solely from a browser redirect, client callback, screenshot, seller claim or unverified webhook. Confirm status through authenticated provider events and/or provider API reconciliation.
- Payment operations must be idempotent and resilient to retries, duplicate/out-of-order events, delayed confirmation and ambiguous network timeouts.

### 59.2 Payment methods and availability management
Admin Payments should maintain a method catalog with method ID, customer-facing name/icon, description/instructions, payment type, supported markets/currencies, eligible order types, provider/profile mapping, limits, fees where known, settlement characteristics, risk controls, display order, status and effective dates.

Methods to evaluate/support where legally, commercially and technically available:
- **UPI:** approved PSP/acquirer-supported UPI intent/deep-link, app switching, QR and/or collect flows where currently permitted; dynamic order-bound QR preferred for reconciliation. Show expiry and pending status; handle app return without assuming payment success.
- **Cards:** credit/debit and supported domestic/international schemes through compliant providers; tokenized/hosted fields or PSP-hosted checkout only.
- **Net banking / bank redirect**, supported bank transfer or account-to-account methods.
- **Wallets:** market/provider-supported third-party wallets; do not create an unregulated Manticore stored-value wallet merely by adding a dashboard toggle.
- **Cash on Delivery (COD):** order acceptance, confirmation, shipment, delivery collection and remittance tracking; configurable eligibility, order/value limits, risk/verification, partial COD only if explicitly supported and reconciled.
- **Cash / in-person payment:** for approved pickup, POS or offline workflows only; record cashier/operator, location, receipt, collection time, amount and reconciliation evidence. Never mark online payment as paid merely because an order exists.
- **EMI/installments, BNPL, local payment methods and international bank/payment methods** only after market/provider/legal review, transparent customer terms and supported integration.
- Admin can enable/disable a method by market, currency, customer/order/seller eligibility and effective schedule. Validate dependencies before publishing; disabling a method affects new checkout attempts while preserving existing transactions and payment obligations.
- Display method availability, customer instructions, fees, limits and expected timing truthfully. Do not promise instant settlement or zero fees without provider-confirmed terms.

### 59.3 Admin Payments workspace and transaction search
Create a dedicated Admin Payments Center with summary cards and searchable, filterable, paginated transaction tables. Filters should include Manticore payment/order ID, provider reference, merchant profile, provider, method, market, currency, amount range, status, date, customer/seller (permissioned), risk flag, refund/dispute state and reconciliation status.

Transaction detail should present:
- Order/payment linkage, authorized amount, captured/paid amount, currency and payment-method display.
- Attempt history and provider/profile used; timestamps, provider response category, sanitized reason and correlation ID.
- Authorization, capture, void, reversal, refund, dispute, settlement and reconciliation events as applicable.
- Fees, tax/FX information and net settlement only when sourced and defined; separate provider-reported values from Manticore-calculated estimates.
- Customer/seller references masked by default; reveal sensitive details only to authorized staff for a legitimate case.
- Evidence/document links with access checks, retention and audit.
- Clear next permitted action, required approval and consequences; hide or disable actions that are invalid for the current state.

### 59.4 Payment provider and merchant account integrations
- Admin Integrations/Payments should support provider directory, adapter status, multiple named profiles per provider, test/live environment separation, supported methods/markets/currencies, merchant entity, account identifiers, health, capability matrix and activation state.
- Configure provider-specific public/non-secret fields separately from credentials. Store API secrets, signing keys, certificates and tokens in a secret manager or encrypted secret references; mask after entry, never return to browser, logs, analytics or exports.
- Support secure credential rotation, revoke/replace, key expiry alerts, least-privilege credentials and provider account ownership. Separate sandbox/test and production profiles and prevent test credentials from processing live orders.
- Provider setup workflow: documentation/capability review, required merchant KYC/account approval, credentials, webhook registration, test scenarios, reconciliation test, approval, staged activation and rollback.
- Show only provider capabilities actually verified for the selected account/market. A provider may be configured but unavailable for a method/country/currency; show the exact reason.
- Candidate PSPs/aggregators are evaluation options only; do not imply they are integrated or available: Razorpay, Cashfree, PayU, PhonePe PG, Paytm Payment Gateway, Stripe, Adyen, Checkout.com, Worldpay and other approved local providers. Maintain an extensible catalog and make selection based on Manticore's entity, market, commercial terms, coverage and compliance.
- Do not require a specific PSP in core business logic. Provider SDKs and API versions must be pinned/reviewed, maintained and isolated behind adapters.

### 59.5 Routing, priorities, failover and provider switching
- Admin can configure eligible provider/profile routing by market, currency, payment method, order amount, customer segment where lawful, seller/order type, provider health and effective time.
- Support primary/secondary priorities, capability-based routing, explicit provider preference where permitted, provider availability and controlled traffic allocation/rollout.
- Provide a routing preview showing which provider/profile would handle representative transactions and why, without initiating a real charge.
- Provider switch affects eligible new payment attempts after publish time. Existing intents/attempts must retain their original provider/profile and references for status, refund, dispute and reconciliation.
- Automatic retry/failover is permitted only when the previous attempt is definitively rejected or known not accepted and the new route is eligible. If timeout/network failure leaves acceptance ambiguous, reconcile/hold and show pending; do not blindly submit another charge through a second provider.
- Never retry a capture/refund/void with a new idempotency key merely to force completion. Use provider-supported idempotency and reconciliation.
- Provider circuit breaker/disable controls require scope, reason, confirmation and audit; routing must respect market eligibility and method availability. No silent failover that changes customer terms or duplicates charges.

### 59.6 Payment lifecycle actions and state management
- Define and validate payment lifecycle states, including created/pending, requires customer action, authorized, captured/paid, failed, cancelled, expired, partially refunded, refunded, reversed and disputed where applicable. Provider-specific states map to documented canonical states without losing raw provider status.
- Distinguish authorization from capture and capture from settlement. Support immediate capture and authorized delayed/manual capture only when the provider and order policy support it.
- Provide permitted actions such as retry payment, cancel/expire intent, capture, void authorization, request status/reconciliation and refund; each action is state-aware, permissioned, idempotent and audited.
- A payment failure must not automatically cancel an order if the order policy permits a retry/payment-pending window. Define order/payment relationship and timeout behavior.
- Payment success after order cancellation/expiry must enter an exception workflow for safe refund/reconciliation; never silently discard captured funds or create a duplicate order.
- Handle partial/multiple captures only if explicitly supported by provider and order model. Prevent over-capture and enforce amount/currency bounds server-side.
- Maintain a clear customer-facing status and safe support instructions for pending UPI/redirect/QR payments, delayed confirmations and duplicate payment reports.

### 59.7 Refunds, reversals and customer payment queries
- Admin Refunds workspace linked to order, payment, transaction and dispute. Support full/partial refund where provider permits, reason codes, item/shipping/tax/discount allocation, refundable balance, original payment method and provider limits.
- Validate that cumulative refunds do not exceed captured refundable amount (including concurrent requests); reserve/refund balance atomically.
- Refund workflow: request, eligibility check, approval based on role/amount/risk, provider submission, pending/confirmed/failed status, reconciliation and customer notification. Provider acceptance is not necessarily bank/customer receipt; communicate status accurately.
- Never promise a refund is complete until the authoritative status supports it. Preserve refund request and provider response history; failed refunds require retry/reconciliation guidance, not duplicate blind submissions.
- Support customer service cases for payment pending, failed but debited, duplicate charge, amount mismatch, wrong order, COD collection issue, refund delay, receipt/invoice request and provider reference lookup.
- Provide safe resolution playbooks and escalation deadlines configured by policy/provider; avoid collecting card PIN, UPI PIN, OTP, CVV, passwords or full credentials in support messages.
- Allow authorized staff to resend receipt/payment instructions, inspect sanitized provider status and initiate permitted workflows; record case ID and communications.

### 59.8 COD and offline cash operations
- COD must have explicit states for confirmation, eligible/accepted, dispatched, delivered/collected, remittance pending, remitted/reconciled, failed delivery, refused/returned and exception.
- Track collection responsibility, delivery partner/cashier, collection amount, remittance batch/reference, variance, fees and reconciliation status.
- Define COD limits, risk checks, confirmation methods, cancellation/return handling, seller eligibility, market rules and buyer communication.
- Cash/in-person collection requires controlled cashier/operator role, location/register, receipt number, shift/close report, evidence and reconciliation. Separate cash received from cash deposited/remitted.
- Prevent seller or customer from self-marking a COD/cash transaction as verified paid without authorized evidence and required reconciliation.
- Support cash discrepancy, missing remittance and duplicate receipt investigations with immutable adjustment entries.

### 59.9 Settlement, reconciliation, fees and financial reporting
- Provide settlement batches/reports per provider/profile, expected vs actual settlement, gross captures, refunds, reversals, provider fees, taxes/withholding where applicable, reserves, net settlement, currency, settlement date and bank reference (masked).
- Reconcile provider transaction/settlement files or APIs against Manticore payments, orders, refunds, fees and ledger entries using stable references and amount/currency checks.
- Dashboard shows unmatched, missing, duplicate, delayed, amount/currency mismatch and stale reconciliation items with owner, aging, evidence and resolution status.
- Support scheduled and on-demand reconciliation, import validation, duplicate-file protection, safe reprocessing and immutable audit of corrections.
- Maintain double-entry or otherwise formally controlled financial ledger design; payment dashboard figures must derive from authoritative transaction/ledger data and reconcile. Do not edit balances directly.
- Separate customer payment, platform fee/revenue, seller payable, provider settlement, bank cash and seller payout. Payment provider settlement to Manticore is not the same as seller payout.
- Fees/commission, FX, tax, reserve and chargeback allocation must be defined by contracts and finance/legal policy; display estimates separately from provider-confirmed amounts.
- Reports/exports require permission, scope, minimization, audit, rate limits and expiring downloads.

### 59.10 Disputes, chargebacks and payment risk
- Provide dispute/chargeback case management with provider/network reference, amount/currency, reason/category, deadlines, status, evidence checklist, responsible owner, seller/order scope and outcome.
- Collect/order evidence from authorized records, redact unnecessary personal data and submit only through supported provider workflows; track submission confirmation and deadlines.
- Seller notifications reveal only their own relevant order and permitted evidence; avoid exposing platform-wide risk rules or other sellers' data.
- Risk controls may include velocity/amount limits, duplicate-attempt detection, suspicious payment/order flags, COD risk and provider fraud signals where available.
- Rules must be explainable, versioned, monitored for false positives and reviewed by authorized staff. Provide manual review/appeal where appropriate.
- Do not treat an AI risk score as proof of fraud or as the sole basis for irreversible action. Preserve evidence and audit decisions.

### 59.11 Security, compliance and privacy
- Never store/process raw card PAN, CVV or sensitive authentication data unless a formally approved compliant architecture specifically requires it; prefer PSP-hosted/tokenized payment components and provider tokens. Never store CVV after authorization.
- Keep payment secrets and signing keys server-side. Validate webhook signatures, timestamp/replay protection, event IDs, account/profile mapping and payload schema before processing.
- Webhook processing uses durable queues, idempotency, retry/backoff, dead-letter handling and reconciliation. A valid webhook must not bypass state transition or amount/currency/order checks.
- Apply least privilege, role separation, step-up authentication and dual approval for high-risk refunds, capture, provider activation, routing change, settlement adjustment and financial export according to risk.
- Log actor, target, reason, timestamp, action, outcome, before/after change reference and correlation ID; redact secrets and sensitive payment/customer data.
- Define retention, deletion, access requests, data residency, PCI DSS scope, local payment regulations, consumer protection, AML/KYC obligations where applicable, provider contracts and market-specific legal review before launch.
- Do not claim PCI compliance or regulatory approval merely because a PSP is used. Document the actual scope, responsibilities, assessments and required certifications.

### 59.12 Payment dashboard KPIs and alerts
Admin payment overview should include, with definitions and filters:
- Payment attempts/success/failure rate and conversion by method/provider/market.
- Pending/ambiguous transactions and age buckets.
- Captured amount, refunds, reversals and disputes, with currency separation.
- Provider uptime/latency/error categories and integration/webhook backlog.
- Settlement expected vs received, reconciliation exceptions and aging.
- COD collection/remittance outstanding and cash variances.
- Provider fees and net settlement when verified.
- Fraud/risk review queue and chargeback ratios when valid data exists.
- Alerts for provider outage, credential expiry, webhook failures, abnormal declines, duplicate charge signals, pending payment aging, refund backlog, settlement delay, reconciliation mismatch and dispute deadline.
- Every card drills into the authorized transaction/case list and shows data freshness. Do not mix sandbox and production metrics.

### 59.13 Seller payment and finance access
- Seller dashboard shows only seller-scoped order payment status, permitted fee/commission breakdown, seller payable, reserve/hold, statement and payout status.
- Distinguish customer payment received by provider/platform from seller funds available and seller payout completed.
- Sellers may request permitted refund/cancellation actions only under order policy; admin/provider authorization remains authoritative.
- Sellers cannot edit payment status, provider transaction IDs, captured/refunded amounts, settlement or ledger entries.
- Seller access to customer payment details is minimized; never expose card/bank credentials or another seller's transaction data.

### 59.14 Test, sandbox and rollout controls
- Provide sandbox/test mode with test profiles, simulated or provider-issued test credentials, test payment method labels and test webhooks. Clearly segregate test records from live orders, finance, analytics and customer communications.
- Support test cases for success, decline, cancellation, pending, timeout/ambiguous result, duplicate webhook, delayed success, partial/full refund, reversal, dispute, provider outage, failover, settlement mismatch, COD/cash variance and credential rotation.
- Use staged enablement by market/method/provider, internal test, limited rollout, monitoring and rollback. Validate legal/provider approval and customer disclosures before live activation.
- Admin configuration must support draft, validate, preview, approve, schedule, publish, pause/disable and rollback where safe; record configuration version and effective time.
- Acceptance criteria include no duplicate charge/refund under retries, no cross-provider accidental retry after ambiguous acceptance, correct currency/amount/state, accurate reconciliation, seller/customer privacy, role authorization, immutable financial history and reliable recovery.
- This section is a requirements addition only. It does not claim payment integrations, payment orchestration, checkout, refunds, COD/cash reconciliation, finance ledger or live payment processing are implemented.

## 60. Enterprise Payment Governance, Reliability and Financial Operations

Section 60 strengthens Section 59 with deeper payment governance and operational requirements. It is a target specification only; no payment service, payment rail, financial ledger or production payment workflow is asserted to be implemented.

### 60.1 Payment domain model and financial invariants
- Define separate canonical entities for checkout payment intent, payment attempt, authorization, capture, void, refund, reversal, dispute, provider settlement batch, settlement line, cash/COD collection, reconciliation item, financial ledger entry and seller payout.
- Define immutable identifiers and relationships: Manticore payment ID, order ID, attempt ID, provider/profile ID, provider transaction/reference ID, capture/refund ID, settlement batch/line ID and ledger reference. Store provider raw references as attributes, never as authorization or tenant keys.
- Amounts use integer minor units or a rigorously specified decimal representation; never binary floating point for money. Every monetary value has explicit ISO currency and currency exponent/precision metadata.
- Enforce invariants: no capture above valid authorization/order amount; no refund above eligible captured amount; no negative/overdrawn seller payable unless an explicitly governed accounting event permits it; no payment state regression without a compensating event; no deletion or mutation of posted financial ledger entries.
- Preserve original amount/currency and authoritative FX quote/rate/source/time when conversion occurs. Display currency conversion is not a change to the charged or settled currency.
- Separate operational status from financial posting status and provider-reported status. A provider status change alone must not silently rewrite accounting history.
- Use event-sourced or equivalently append-only, auditable transaction history with controlled projections. Corrections use reversal/adjustment entries referencing the original record.

### 60.2 Payment orchestration and attempt policy
- Use a payment orchestration service to create intents, validate order/market/method eligibility, select provider/profile, create provider request, persist attempt and return safe customer action details.
- Persist an attempt before external side effects where feasible; use durable idempotency keys scoped to merchant profile, operation and payment/attempt. Reuse the same key for safe retries of the same operation.
- Define a unique attempt policy: a customer retry may create a new attempt only after prior attempt is confirmed failed/expired or a controlled recovery rule establishes no payment was accepted. Preserve every attempt and link to the parent intent.
- Support pending states with expiration and reconciliation; do not force pending to failed based only on a local timer if provider may still confirm.
- Handle payment success arriving after timeout, cancellation, order expiration or duplicate checkout. Route to exception handling with correct order/payment linkage and safe refund/fulfillment decision.
- Use concurrency controls and atomic state/amount checks for capture/refund/void so parallel admin requests cannot overrun authorized/refundable amounts.
- Separate customer browser return, provider webhook, provider status API and settlement file as distinct evidence sources with documented precedence and reconciliation behavior.

### 60.3 Provider capability and contract governance
- Maintain versioned provider capability contracts: methods, markets, currencies, minimum/maximum amount, recurring/one-time support, authorization/capture, partial capture/refund, refund window, QR/redirect/tokenization, settlement currencies, webhook/status API, idempotency behavior, rate limits, maintenance and restrictions.
- Capability status values should distinguish verified-supported, configured, test-verified, production-approved, temporarily unavailable, unsupported and unknown.
- Provider onboarding must record technical owner, business owner, contract/merchant entity, support contacts/escalation, pricing schedule, settlement terms, service-level terms, data-processing terms, security review, operational runbook and exit/disable procedure.
- Pin API/SDK version and document deprecation/upgrade plan. Test provider changes in sandbox and regression suite before production.
- Maintain provider scorecard with success rate, latency percentiles, timeout/ambiguous rate, decline categories, refund performance, settlement timeliness, incident history and cost; compare only compatible market/method/currency cohorts.
- Provider scorecard and routing optimization must not use misleading raw success rates that mix issuer declines, customer abandonment, unsupported methods or provider outages.

### 60.4 Routing policy lifecycle
- Routing rules are typed, versioned and deterministic, with explicit priority, eligibility conditions, effective dates, fallback behavior and owner.
- Provide draft, validation, simulation, approval, scheduled publish, live version, rollback and audit. Validate overlapping/conflicting rules and show precedence.
- Simulation uses sanitized historical or synthetic scenarios and must not issue charges. Display chosen route, rejected candidates and reason codes.
- Traffic allocation/weighted routing is permitted only where provider contracts, risk, market eligibility and finance controls allow; define stable assignment and rollback.
- Route by provider health only using fresh, meaningful signals. A stale health check must not send traffic to a provider marked healthy.
- Define safe circuit-breaker states (closed/open/half-open), recovery probes and operator override. Avoid rapid route flapping.
- Failover must account for acceptance ambiguity, customer experience, method-specific behavior and provider idempotency. No cross-provider duplicate submission when original acceptance is unknown.
- Keep a transaction's original provider/profile for subsequent query, refund, dispute and reconciliation unless a documented provider-supported migration process applies.

### 60.5 Payment operations workbench and exception queue
- Create a unified Payment Operations queue for pending/ambiguous payments, duplicate payment reports, success-without-order, order-without-payment, refund exceptions, webhook failures, settlement mismatches, COD variances and dispute deadlines.
- Each exception has severity, reason code, amount/currency, age, owner, SLA where configured, related IDs, evidence, next permitted action and full event timeline.
- Support assign/reassign, notes, internal-only comments, escalation, evidence attachment, resolution code and controlled reopening. Keep customer-visible communications separate from internal notes.
- Use reason-coded resolution outcomes and root-cause categories for reporting; prevent closing a case while required reconciliation/evidence steps remain incomplete.
- Bulk resolution must be limited to safe, homogeneous actions with preview, count, permission, idempotency and per-record outcome. Never bulk mark transactions paid/refunded/settled without authoritative evidence.
- Provide an incident mode for provider-wide failures with affected profile/method/market scope, customer messaging, route changes, support playbook and post-incident reconciliation.

### 60.6 Provider webhook and asynchronous processing
- Webhook endpoint validates TLS, provider signature/secret, timestamp/replay window, event identity, merchant profile, expected amount/currency and schema/version. Verify signatures against the exact raw payload as required by provider.
- Persist accepted webhook events durably before acknowledging; process asynchronously. Maintain event inbox/deduplication, outbox for downstream effects, retry/backoff, dead-letter queue and safe replay.
- Treat webhook delivery as at-least-once; downstream order/payment/ledger actions must be idempotent. Handle duplicates and out-of-order events with state transition rules and provider reconciliation.
- Monitor webhook receipt lag, signature failures, processing latency, retry count, dead-letter backlog and provider callback outages.
- Replay tooling must preview impact, preserve original event ID, use controlled replay metadata and prevent duplicate financial posting. Restrict replay to authorized operators and audit it.
- Do not trust provider webhook data to change order price, customer identity, seller ownership or currency outside the original server-created payment intent.

### 60.7 Payment reconciliation hierarchy and close process
- Define reconciliation layers: payment attempt/order ↔ provider transaction; capture/refund ↔ provider transaction; provider settlement batch/line ↔ Manticore ledger; provider settlement ↔ bank statement; COD/cash collection ↔ remittance/deposit; seller payable ↔ seller payout.
- Establish match keys and tolerance rules by provider/market/currency. Amount differences must not be silently accepted; tolerance exceptions require documented policy and approval.
- Provide daily close/period close workflow with completeness checks, unresolved exception report, sign-off, locked close snapshot and controlled reopening with reason/audit.
- Import settlement files with schema validation, checksum/duplicate-file detection, encoding/timezone/currency handling and secure storage. Validate totals/control sums before posting.
- Support provider API and file-based reconciliation adapters, incremental updates, late-arriving records and reruns without duplicate postings.
- Track expected settlement date, actual settlement date, settlement delay and aging. Do not call a provider payment “settled” solely because a transaction was captured.
- Produce finance-ready reports with period, timezone, currency, filters, data cutoff, definitions and reconciliation status; preserve historical report version where required.

### 60.8 Fees, commissions, reserves and seller financial statements
- Model provider fee schedules, fixed/percentage fees, taxes on fees, currency-specific charges, refunds/chargeback fees, FX costs and effective dates based on signed provider contracts.
- Distinguish provider fees from Manticore commission, seller-funded discounts, platform-funded promotions, tax collected, shipping, reserves, chargeback liability and seller payable.
- Allocate multi-seller order payment, discount, tax, shipping, partial refund and chargeback according to explicit, versioned rules; preserve allocation snapshots for historical transactions.
- Seller statement must reconcile order-level gross, deductions, commission, refunds, reserves/holds, adjustments and net payable to ledger and payout references.
- Reserve/hold release requires configured condition, source event and audit. No manual balance overwrite.
- Provide finance adjustment workflow with reason, supporting evidence, maker-checker approval, balanced accounting entries and linked original transaction.
- Tax/accounting treatment is market-specific and must be confirmed by qualified finance/legal owners before production; dashboard labels must not imply tax advice or legal compliance.

### 60.9 Refund governance and refund abuse controls
- Configure refund policy by market, order type, payment method/provider, return state, time window and refundable components; customer-facing policy must match server-enforced rules.
- Support refund request, review, approval, provider submission, asynchronous status, reconciliation, notification and exception resolution.
- Define approval thresholds by amount/currency, risk, seller/platform liability and refund reason; use maker-checker for high-value or exceptional refunds.
- Prevent duplicate refund requests with idempotency and locked refundable balance; handle partial refunds and concurrent admin/customer requests safely.
- Track refund destination and provider-specific restrictions; do not promise a refund to a different instrument unless provider and policy support it.
- Detect suspicious refund patterns and repeated failed refund attempts; use human review and proportionate controls, not automatic accusation or irreversible denial.

### 60.10 Dispute, chargeback and evidence management
- Maintain dispute lifecycle with received, evidence gathering, submitted, accepted/contested, won/lost/withdrawn and fee/liability outcomes as provider/network supports.
- Deadline calendar uses provider/network timezone and required submission cutoffs; escalate well before deadline and record submission receipt.
- Evidence bundles are versioned, source-linked, minimized and reviewed before submission. Include only relevant order, fulfillment, customer communication and refund evidence permitted by policy.
- Restrict access to sensitive evidence; audit downloads and submissions; enforce retention and secure deletion when permitted.
- Track dispute loss, win rate, reason category, fee, liability allocation and seller impact without exposing confidential risk thresholds.
- Dispute outcomes post appropriate ledger events and do not directly overwrite historical payment status.

### 60.11 COD, cash and offline tender control matrix
- Define payment collection modes separately: courier COD, store/POS cash, pickup cash, bank transfer proof and other offline tenders. Each mode has its own workflow and evidence requirements.
- Configure eligible market, seller, shipping method, order amount, product/category, buyer risk, confirmation requirement and fee policy.
- Record custody chain: responsible courier/cashier, collection location/time, receipt, amount/currency, deposit/remittance batch, handoff and reconciliation.
- Support shift open/close, cash drawer expected vs counted, over/short variance, supervisor review and immutable adjustment history where POS cash is supported.
- COD delivery status and collection status are separate; delivery scan alone must not prove correct cash remittance.
- Handle refusal, partial delivery, return-to-origin, partial collection and remittance discrepancy using defined policy and accounting impact.
- Prevent double collection and reconcile cash, courier remittance and seller/platform ledger independently.

### 60.12 Customer and seller payment transparency
- Customer payment page/order history shows method, amount/currency, payment status, receipt/reference, pending explanation, refund status and safe support path.
- Provide downloadable receipt/invoice only from authoritative records, with correct seller/platform legal entity and tax fields for the applicable market.
- Seller order view shows authorized payment state and settlement/payout distinction, but never exposes provider credentials, card data or another seller's financial records.
- Define notification events for payment initiated/pending/success/failure, refund requested/processing/completed/failed, COD instructions and dispute outcome, with accurate status language and localization.
- Support payment status lookup by authenticated customer/order and secure support case; public reference lookup must be rate-limited and reveal minimal information.
- Receipt regeneration must be traceable and must not create a second financial transaction.

### 60.13 Risk, fraud and operational limits
- Define configurable limits for amount, velocity, attempts, refund frequency, COD eligibility, provider/API rate and exposure by market/method/profile; apply server-side and version changes.
- Use provider risk signals, 3DS or other authentication only where supported and required/appropriate; document exemptions and liability implications with provider/legal review.
- Risk rules are versioned, explainable and evaluated with false-positive/false-negative monitoring. Provide manual review, appeals and audit.
- Separate risk flag from confirmed fraud. Avoid using protected/sensitive attributes or unsupported proxies for payment decisions.
- Emergency controls can stop new attempts, a method, provider/profile, refund submissions or COD acceptance independently; define effect on in-flight payments and recovery procedure.
- Emergency stops require strong permission, reason, confirmation, notification and incident record; maintain an audited break-glass process for critical outage.

### 60.14 Security, resilience and recovery
- Define threat model for payment endpoints, checkout, provider adapter, webhook, admin actions, seller APIs, reports and support tools.
- Require secure secrets lifecycle, key rotation, signature verification, TLS, least privilege, environment separation, dependency review and security logging.
- Define availability/recovery objectives for payment initiation, status updates, webhook processing and reconciliation; provider outages must not corrupt order or financial state.
- Maintain backups and recovery procedures for payment metadata, configuration, audit trail and ledger, with restore tests and reconciliation after recovery.
- Do not replay external charge/refund requests as part of database recovery without checking provider state.
- Test degraded provider, network partition, queue backlog, database failover, delayed callbacks, credential expiry, clock skew, duplicate/out-of-order events and partial recovery.
- Provide incident runbooks, escalation contacts, customer communication templates, status page integration where approved and post-incident action tracking.

### 60.15 Privacy, access and audit matrix
- Define roles such as payment viewer, payment operations, refund reviewer, refund approver, provider/config administrator, reconciliation operator, finance controller, dispute specialist and auditor, with least-privilege permissions.
- Separate configuration, execution, approval and reconciliation duties where risk requires; a provider credential administrator should not automatically have refund approval or ledger adjustment rights.
- Restrict high-risk action by amount, market, entity and transaction state. Require step-up/dual approval for provider live activation, routing changes, large refunds, manual capture, settlement/ledger adjustments and sensitive exports.
- Audit search/reveal, provider configuration, routing changes, transaction actions, refund decisions, evidence access, exports, reconciliation, replay and emergency controls.
- Record actor, delegated role, reason, case/ticket, scope, timestamp, request/correlation ID, outcome and before/after configuration/change reference. Redact secrets and sensitive personal/payment data.
- Admin visibility is governed and purpose-limited; do not enable unrestricted browsing of full customer payment details.

### 60.16 Payment test strategy and production-readiness gates
- Unit tests for state transitions, amount/currency invariants, fee/refund allocation, routing precedence and idempotency.
- Contract tests for each provider adapter, capability mapping, signature validation, error mapping, webhook schema and API-version compatibility.
- Integration tests for payment success/failure/pending, delayed success, customer return, capture/void, full/partial refund, duplicate/out-of-order webhook, ambiguous timeout, provider switch, failover, settlement import, reconciliation, dispute, COD and cash variance.
- Security tests for broken object-level authorization, privilege escalation, webhook forgery/replay, secret leakage, injection, mass assignment, export abuse and cross-tenant access.
- Load/chaos tests for provider outages, high webhook volume, queue delays, concurrent refunds/captures, retries and recovery.
- Finance acceptance requires reconciled sample period, ledger balancing, provider settlement match, seller statement match and sign-off by designated finance owner.
- Production launch gates: approved merchant account and contracts; method/market legal review; security/compliance assessment; verified credentials and webhook; tested refunds and reconciliation; customer/seller terms; support runbook; monitoring/alerts; rollback and incident plan; accountable business/finance owner.
- No production method/provider is considered active until its specific gate is satisfied. Dashboard toggles alone cannot establish readiness.

## 61. Customer and Seller Payment Experience — End-to-End Payment Reliability

This section defines customer-facing and seller-facing payment workflows that connect to Sections 59–60. The shared payment/ledger services are authoritative; each portal presents only its authorized view and actions. This is a target requirement, not an implementation claim.

### 61.1 Customer checkout payment experience
- Show eligible payment methods only after server-side evaluation of market, currency, order composition, seller eligibility, shipping method, amount limits, risk policy and provider capability.
- Before confirmation, display the final payable breakdown: item subtotal, seller/shop grouping where relevant, discounts, shipping, tax/fees, COD fee if applicable, currency and total. Clearly distinguish estimated from final amounts and disclose any supported payment fee before the customer commits.
- For multi-seller carts, define whether one payment intent covers the order or payment is split into multiple intents; show split-payment status and prevent a single successful sub-payment from falsely marking every seller order paid.
- Preserve cart/order context when a customer returns from a bank, UPI app, wallet or PSP-hosted page. Never depend solely on browser redirect to confirm payment.
- Provide accessible, mobile-friendly payment selection, clear method instructions, loading/processing state, expiry, retry/cancel where valid, and safe recovery if the browser closes or connection drops.
- Prevent accidental double-submit with client UX plus server-side idempotency. Disable repeated submission while a request is in progress, but do not rely on UI locking as the duplicate-charge control.
- Explain pending payments and expected next steps in plain language. Avoid falsely declaring failure while provider status is unresolved.
- If payment method/provider is unavailable after selection, explain the reason safely and offer only eligible alternatives without changing order total or terms without renewed customer confirmation.

### 61.2 Customer payment status and payment activity
- Customer account must include a secure Payments/Transactions view and payment details reachable from the corresponding order.
- Show Manticore payment reference, order reference, method, amount/currency, created/updated time, status, attempt history where useful, receipt, refund/dispute status and support action.
- Canonical customer-visible states include awaiting payment/action, processing/pending confirmation, paid, failed, cancelled, expired, partially refunded, refunded and under review/disputed where disclosure is appropriate.
- Explain what each status means, whether the customer should wait, retry, contact support or avoid paying again. Provide a safe “check payment status” refresh that queries authoritative services.
- Display provider reference only when safe and useful; mask sensitive identifiers. Never expose raw provider payloads, internal risk rules, credentials or other customers' transactions.
- Payment history supports pagination, date/method/status filters, accessible empty states and export/receipt access only for the authenticated account.
- Order/payment linkage must remain available if order is cancelled, returned, split, partially fulfilled or refunded. Financial history is not deleted when the order lifecycle changes.

### 61.3 Customer payment retry, recovery and duplicate-charge handling
- Offer retry only when the prior attempt is confirmed failed/expired or a recovery policy establishes that a new attempt is safe. Pending/ambiguous attempts show status-check/recovery first.
- Preserve all attempts under one payment intent/order and identify the currently active attempt. Use stable idempotency for repeat submissions of the same operation.
- If a customer reports being debited but Manticore shows pending/failed, create a payment investigation case, collect only safe reference details and reconcile with provider; do not instruct the customer to pay again without status verification.
- Detect possible duplicate successful charges against the same order/customer/amount within configured windows; surface a review case and reconcile before refunding or changing order state.
- Provide customer-facing issue categories: debited but order unpaid, duplicate charge, incorrect amount, payment pending too long, payment method error, refund not received, receipt missing and COD/cash discrepancy.
- Case workflow includes reference number, status, expected next update, secure messages/attachments, resolution and reopening. Never ask for PIN, OTP, CVV, password or full card/bank credentials.
- Late payment success after order cancellation/expiry must be handled through a documented fulfillment-or-refund exception; customer receives an accurate notification.

### 61.4 Customer receipts, invoices and payment documents
- Provide transaction receipt for confirmed payment and appropriate credit/refund documentation when applicable; invoice/tax invoice is generated by the correct legal entity and authoritative order/tax records.
- Clearly distinguish payment receipt, order confirmation, tax invoice, refund receipt/credit note and provider transaction acknowledgement.
- Documents contain stable document number, order/payment references, issue date/timezone, seller/platform legal identity as required, item/tax/discount/shipping breakdown, currency, payment method and status.
- Support secure PDF/download/email delivery, resend, accessible document metadata and localized formats where required.
- Document regeneration must preserve original issued version or create a traceable corrected/reissued version; never silently alter historical tax/financial documents.
- Do not generate an invoice for an unconfirmed payment or claim tax/legal validity until market-specific requirements are verified.

### 61.5 Customer refunds, cancellations and return-related payment views
- Customer can view refund eligibility and policy for an order/item before submitting a request, based on actual return/cancellation rules.
- Support full/partial refund requests for eligible order lines/components with reason, evidence where required, request ID, timestamp and status.
- Show request received, under review, approved/rejected with policy reason, submitted to provider, processing, confirmed, failed or needs customer/support action as supported.
- Display refund amount, currency, source payment method/destination where safe, provider reference where useful, and estimated timing only from provider/market policy—not invented guarantees.
- Explain that provider confirmation and bank/card/wallet posting may occur at different times. Do not label “received in bank” without evidence.
- Prevent repeated requests and overlapping refunds for the same refundable amount; show remaining eligible amount after approved/processed actions.
- Customer cancellation, return, refund and payment status remain separate but linked. A cancelled order is not automatically proof of refund; a refund is not automatically proof of return completion.
- Provide appeal/escalation for rejected or delayed refund requests and clear policy links.

### 61.6 Customer payment method preferences and tokenized saved methods
- Saved payment methods are optional and provider-tokenized; Manticore must not store raw card PAN/CVV or payment authentication secrets.
- Customer explicitly consents to save a method and sees provider/brand plus safely masked identifier, expiry where applicable and default status.
- Support add, verify, set default, remove and replace/renew expired methods; reauthenticate/step-up when required.
- Deleting a saved token prevents future use but does not erase historical transaction records or affect legitimate pending/refund/dispute processing.
- Saved methods are scoped to the authenticated customer and eligible market/provider account; token portability between providers must never be assumed.
- UPI mandate/recurring payment, card recurring, wallet balance or any stored-value feature is separate from saving a token and requires distinct legal/provider approval, consent, mandate lifecycle and cancellation controls.
- No auto-charge, subscription or recurring payment unless a separate explicit agreement and compliant lifecycle are implemented.

### 61.7 Customer payment security and accessibility
- Secure checkout uses HTTPS, trusted hosted/tokenized payment UI, strict content/security policy and safe return URLs; do not collect sensitive authentication values in Manticore forms or support chats.
- Apply account/session security, CSRF protection where applicable, rate limits, device/session anomaly controls and risk-based step-up without creating inaccessible barriers.
- Confirm customer ownership server-side for every payment, receipt, refund, saved-method and support endpoint; use object-level authorization and non-guessable references.
- Mask personal and payment information by default. Require reauthentication for sensitive saved-method or account actions where risk warrants.
- Provide keyboard/screen-reader support, accessible errors, focus management, clear labels, reduced-motion support, localization and RTL layouts.
- Do not expose full transaction details through email/SMS/push or public order lookup. Notifications link to authenticated pages.

### 61.8 Seller payment onboarding and payout readiness
- Seller portal includes a guided financial onboarding checklist: legal seller/entity details, required KYC/business verification, tax information where required, payout beneficiary/bank account or approved payout instrument, provider/market eligibility, terms acceptance and verification status.
- Collect only data required for the seller's market and legal/provider requirements; sensitive identity/bank documents use secure upload/storage, restricted access and retention policy.
- Show onboarding states such as not started, information required, submitted, under review, verified, rejected with actionable reason, restricted or expired/reverification required.
- Clearly distinguish seller account verification, shop approval, payment receiving eligibility, payout eligibility and seller product/listing approval. One approval must not imply all others.
- Validate payout details through approved provider/bank verification where available; display masked account/beneficiary data and support controlled correction/reverification.
- Changes to payout destination require step-up authentication, risk review, cooling-off/hold where policy requires, notifications to old/new contact and audit. Do not allow a compromised session to redirect funds silently.
- Seller must see which requirements block activation or payout, who must act and how to submit a secure correction/appeal.

### 61.9 Seller finance dashboard and statement
- Seller finance overview shows gross sales, eligible order amount, commission/platform fees, seller-funded discounts, shipping/tax allocation where applicable, refunds, chargebacks, reserves/holds, adjustments, net seller payable, paid-out amount and pending payout—each with definitions and currency.
- Clearly separate customer-paid/captured amount, platform/provider settlement, seller payable/available balance and completed seller payout. Never present provider capture as seller earnings available.
- Include date range, currency, shop/market filters, data freshness and drill-down to authorized order/transaction/statement records.
- Seller statement is period-based, downloadable and reproducible; it includes opening/closing balances, line-item credits/debits, fees, refund/chargeback/reserve adjustments, payout IDs and reconciliation status.
- Statements use immutable period snapshots or versioned recalculation history; corrections appear as traceable adjustments in a later/current statement, not silent edits to issued statements.
- Provide invoice/fee/tax documents relevant to seller's account and applicable legal model, without implying Manticore's tax treatment before finance/legal validation.
- Support multi-shop sellers with shop-level and seller-entity consolidated views only where account ownership and ledger allocation are defined; prevent mixing unrelated legal entities or currencies.

### 61.10 Seller payout requests, schedules and status
- Support configured payout models: scheduled automatic payout, minimum-threshold payout, eligible seller-requested payout or other approved schedule. The available model must be explicit per market/provider/seller contract.
- Show payout eligibility rules, minimum amount, frequency, cutoff/timezone, processing days, fees, reserves, holds and required documents before seller relies on a payout date.
- Payout lifecycle includes eligible, requested, queued, under review, approved, processing/submitted, paid/confirmed, failed, returned, cancelled or held as supported.
- Each payout has stable payout ID, seller/legal entity, amount/currency, destination masked, included ledger items, provider reference, timestamps, status history and failure reason/next action.
- Enforce atomic balance reservation so concurrent payout requests cannot spend the same available funds. A payout request cannot exceed eligible available balance after holds/reserves/fees.
- Failed/returned payout restores or reclassifies balance through controlled ledger events; never manually increment seller balance.
- Do not mark payout paid based solely on a submitted request or provider acceptance if settlement/confirmation is still pending.
- Support payout cancellation only before the provider/state allows it; after submission, use return/reconciliation workflow.
- Payout schedule changes, destination changes, large payouts and manual release require policy-based risk checks and approvals.

### 61.11 Seller payout holds, reserves and financial restrictions
- Seller can view the existence, amount, currency, reason category, start date, review date/condition and appeal path for holds/reserves, subject to lawful risk-information limits.
- Hold reasons may include incomplete verification, chargeback/dispute exposure, returns/refunds, suspected account compromise, legal/regulatory requirement, payout failure or reconciliation exception.
- Distinguish rolling reserve, fixed reserve, temporary transaction hold, payout pause, account restriction and permanent forfeiture; never use ambiguous “balance unavailable” without explanation.
- Define hold creation/release authority, evidence, review cadence, expiration/review triggers, maker-checker and audit.
- Seller-facing notices must be accurate and proportionate; sensitive fraud/risk signals may be withheld where legally/operationally necessary, but provide an appropriate review or appeal route.
- Admin changes to holds cannot alter underlying sale/refund history; release posts a ledger event and updates eligible balance after validation.

### 61.12 Seller order-level payment and refund operations
- Seller order detail shows customer payment status needed for fulfillment, payment method category, authorized amount/currency, relevant refund/return status and seller financial allocation; hide sensitive customer payment credentials and unnecessary provider details.
- Sellers cannot mark customer payment as paid, edit provider references, change captured/refunded amount, manipulate ledger entries or mark their own payout as complete.
- Seller may request cancellation/refund/return actions only within configured marketplace policy; the platform/payment service validates and performs the financial action.
- For seller-initiated partial refund, show eligible order lines, quantities, refund components and impact on seller payable/commission/tax; prevent duplicate/concurrent requests.
- Seller is notified of payment disputes/chargebacks affecting their order and given permitted evidence submission, response deadlines, status and outcome.
- Seller evidence is limited to their own order lines and necessary customer information. Admin/provider final outcome and financial posting remain authoritative.
- Show fulfillment/payment mismatch cases (e.g. shipment allowed only after valid payment/COD policy) and clear resolution path.

### 61.13 Seller financial support and dispute resolution
- Provide seller finance support center with case types: payout delayed/failed/returned, statement mismatch, commission/fee query, reserve/hold review, refund allocation dispute, chargeback/dispute, tax document issue and beneficiary verification.
- Each case has unique ID, linked payout/order/statement/ledger item, category, attachments, messages, assigned team, status, expected update policy and resolution.
- Allow seller to submit evidence securely, view platform responses, add clarifying information and appeal a decision within policy.
- Internal notes and risk data remain hidden; seller-facing responses are reviewed and appropriately redacted.
- Provide searchable finance help/FAQ and contextual guidance based on actual status; do not give ungrounded bank-processing guarantees.
- Cases must not permit sellers to alter payment data or bypass payout holds, verification or financial approval.

### 61.14 Seller finance notifications and account protection
- Notify seller of payout created/processing/paid/failed/returned, payout destination changed, verification required/approved/rejected/expired, hold/reserve applied/reviewed/released, statement available, refund/chargeback impact and finance case updates.
- Notifications include minimal data, event time, safe reference and authenticated portal link; never include full bank details or secrets.
- Important payout destination changes and suspicious activity trigger security notifications and appropriate account/session protection.
- Notification delivery status is separate from financial status; failed email/SMS must not reverse or falsely change payout.
- Seller controls noncritical notification preferences; mandatory security/legal/financial notices follow applicable policy.

### 61.15 Customer/seller payment permissions and tenant isolation
- Customer may access only their own payment intents, attempts, orders, refunds, receipts, saved methods and support cases.
- Seller may access only seller-owned shops, order lines, statements, payouts, financial cases and permitted payment-related customer data.
- Seller staff permissions are granular: finance viewer, order/payment viewer, refund requester, payout profile manager and statement/export access; sensitive actions may require owner/admin approval.
- Admin access follows payment role matrix from Section 60; seller portal must not expose admin provider settings, routing rules, platform-wide risk data or other sellers' financial records.
- Enforce authorization at API/service/data layer, not only UI navigation. Test IDOR/BOLA, guessed IDs, cross-shop staff access, multi-tenant queries, export/download URLs and revoked-session behavior.
- Audit sensitive seller/customer financial actions, payout destination changes, document access, exports and support evidence handling.

### 61.16 Financial accuracy, multi-currency and international seller experience
- Show amounts in transaction/statement currency; optionally display converted estimates only with explicit display currency, FX source/rate/time and “indicative” label.
- Never aggregate unlike currencies into one unqualified total. Provide per-currency totals or a clearly documented conversion basis.
- Seller settlement currency, payout currency, provider processing currency and customer charge currency may differ; show each distinctly and disclose applicable conversion/fees.
- Support locale-aware number/date formats, timezone and localized payment/refund/payout status, with consistent canonical amounts and machine-readable values.
- Market-specific payment methods, payout instruments, seller verification, tax documents, minimums, fees and timing require approved market configuration; do not assume one country’s rules apply globally.
- Seller statements and customer receipts preserve original historical currency/rate/amount even if market settings or FX rates later change.

### 61.17 Customer and seller payment acceptance tests
- Customer: successful, failed, pending, delayed success, browser-close/return, safe retry, duplicate submit, duplicate charge, amount mismatch, cancelled order with late payment, receipt/invoice, partial/full refund and refund delay.
- Customer: saved token add/remove/default, consent withdrawal, expired method, account compromise, payment support case, privacy/accessibility/localization and unauthorized transaction access.
- Seller: onboarding incomplete/rejected/approved/reverification, payout profile change/hold, scheduled/requested payout, concurrent payout request, failed/returned payout, reserve/hold/release and statement reconciliation.
- Seller: multi-shop scoping, seller staff permissions, seller-initiated refund request, dispute evidence, finance case, export access and cross-tenant isolation.
- End-to-end: order payment ↔ provider transaction ↔ platform ledger ↔ seller payable ↔ payout ↔ provider/bank reconciliation; verify every step and exception without duplicate financial posting.
- Production acceptance requires customer support playbooks, seller finance support, accurate status language, tested notification delivery, finance reconciliation and market/provider approval.
- This section is requirements only. It does not assert that customer checkout, saved methods, seller finance dashboard, payouts or payment support are currently implemented.

## 62. Payment System Master Blueprint — End-to-End Integrity and Production Governance

Section 62 is the cross-cutting master blueprint for Sections 59–61. It establishes shared invariants and operating rules across Admin, customer, seller, provider, finance and support experiences. This is a requirements specification, not evidence of implementation or regulatory approval.

### 62.1 One payment truth across all portals
- Establish a single authoritative payment domain service and ledger-backed financial records. Admin, customer, seller, support, reporting, notifications and checkout consume permission-scoped projections of the same source records; they must not maintain independent editable payment balances or competing status databases.
- Define a canonical payment vocabulary and state-transition matrix for intent, attempt, authorization, capture, refund, reversal, dispute, settlement, COD/cash collection and seller payout. For every state define entry evidence, permitted transitions, terminal/ non-terminal status, timeout behavior, responsible service and customer/seller/admin wording.
- Maintain distinct status dimensions: customer action, provider processing, Manticore payment state, order fulfillment state, accounting posting state, provider settlement state and seller payout state. Do not compress these into one ambiguous “paid” flag.
- Use authoritative server-side state for all permissions and actions. UI status, client storage, URL parameters, uploaded receipts, customer screenshots and seller claims are not proof of payment.
- Define state transition guards and invariants centrally; all APIs, background jobs, webhooks, admin actions and seller/customer workflows use the same rules.
- Preserve raw provider status/event references securely alongside canonical mapping and mapping version, so provider-specific meaning is not lost.

### 62.2 Marketplace payment model and legal/business decisions
- Before implementation, document Manticore's marketplace funds flow per market and legal entity: who is merchant of record, who contracts with customer, who receives customer funds, who owes seller proceeds, who issues invoices, who handles refunds/chargebacks/tax and who controls payout.
- Select a legally and contractually approved marketplace payment model (for example, PSP marketplace/split settlement, provider-managed submerchant accounts or another approved model) after specialist legal, tax, finance and provider review. Do not assume a generic gateway account may receive and distribute funds for many sellers.
- Determine whether Manticore may hold, control, pool, transfer or safeguard funds in each jurisdiction; do not implement an internal wallet, stored value, escrow-like balance or money-transfer functionality without explicit legal/provider approval and appropriate safeguards.
- Map seller onboarding/KYC, beneficial-owner checks, sanctions/AML screening where applicable, tax identity, submerchant registration and payout eligibility to provider and market rules. Define who performs each check, how status is verified and how re-verification/expiry is handled.
- Record approved funds-flow diagrams, contract owner, provider responsibilities, liability allocation, settlement/payout model, restricted markets and launch approvals. Reassess on provider, entity, product or market change.
- Do not represent Manticore as holding or guaranteeing customer/seller funds unless the approved legal and provider model supports that representation.

### 62.3 Method-specific user journeys and edge cases
- Maintain a tested journey and state model for every enabled method/provider combination, including initiation, authentication, customer return, asynchronous confirmation, failure, expiry, cancellation, refund, dispute and reconciliation.
- UPI/QR: bind dynamic QR/reference to the intended payment/order and amount where supported; define expiry, customer bank/app handoff, app not installed, customer returns late, repeated scan, partial/incorrect amount, duplicate transfer, payer name mismatch and delayed bank confirmation. Do not treat static QR or uploaded screenshot as automatically reconciled payment.
- Cards: use provider-hosted/tokenized collection, supported authentication/3DS flows, issuer decline categories, soft/hard decline handling, authorization expiry, capture/void, token lifecycle and recurring-payment controls only when separately approved.
- Redirect/net banking/wallet: preserve safe return state, handle bank/provider session expiry, browser close, delayed confirmation, callback loss and provider status query; no success solely from redirect.
- COD: define confirmation, shipment eligibility, delivery collection, remittance, refused/returned delivery, partial fulfillment and dispute path. COD status is not equivalent to online capture or platform settlement.
- Cash/POS/offline: require authorized operator, receipt, location/register, evidence and reconciliation; define cash drawer/remittance differences and correction procedure.
- Bank transfer: use unique reference/virtual account or approved reconciliation mechanism where available; define unmatched, short, excess, wrong-reference and late transfer handling. Do not mark paid based solely on a customer-entered transfer reference.
- Local/international methods: maintain market-specific currency, amount limits, payer authentication, settlement currency, refund behavior, provider support, consumer disclosure and legal approval.

### 62.4 Authentication, authorization and payment security lifecycle
- Define when payment authentication is required, delegated to PSP, stepped-up or repeated for high-risk actions. Never collect or store customer PIN, OTP, CVV or authentication secrets in Manticore application/support systems.
- Separate customer payment authentication from account login and seller/admin authorization. Successful payment authentication does not authorize account changes or payout destination changes.
- Protect payment initiation and action endpoints with CSRF protections as applicable, strict origin/return URL allowlists, rate limiting, bot/abuse controls, anti-replay and server-side amount/order validation.
- Use secure, short-lived, single-purpose payment action tokens where needed; bind them to customer/session, order/payment, amount, currency, operation and expiry. Do not put secrets or reusable tokens in analytics, logs or public URLs.
- Define tokenized saved-method lifecycle: provider token creation, consent, scope, display masking, expiry/update, revocation, deletion and behavior when provider account/profile changes. Token migration between providers is never assumed.
- Payment profile credential changes require approval, test, activation record and rollback/disable plan. Alert on credential expiry, unexpected provider account changes and signature/key rotation failure.
- Conduct threat modeling and independent security review for checkout, payment APIs, provider adapters, webhooks, saved methods, admin operations, payout profile changes and financial exports.

### 62.5 Financial ledger, allocation and correction rules
- Define a controlled double-entry or equivalent formally balanced accounting ledger before live marketplace money movement. Establish chart of accounts, legal entity, currency, debit/credit conventions, posting events, period rules and reconciliation ownership with finance.
- Every financial event has a unique posting key and source reference. Repeated event processing cannot post twice. Ledger entries are append-only; corrections are compensating entries linked to original entries with reason, actor and approval.
- Define allocation for multi-seller baskets, shipping, platform commission, seller/platform-funded discount, tax, refund, chargeback, provider fee, reserve, payout and currency conversion. Version allocation rules and snapshot the rule used for each order.
- Specify rounding method and residual allocation at currency minor-unit precision. Reconcile line-level allocations to order total and provider amount exactly; show any supported rounding residual transparently.
- Keep operational payment events, provider settlement data and accounting postings separate but linked. Failed/late event processing must trigger reconciliation rather than silently altering a posted ledger.
- Define negative seller balance handling, recovery/offset policy, reserve liability, seller termination and dormant/closed account treatment; do not create unapproved collection or set-off behavior.
- Historical statements, invoices, fees, FX rates and allocations must remain reproducible after settings, provider fees, tax rules or currency rates change.

### 62.6 Provider contract, account and lifecycle control
- For each provider/profile, maintain an integration record with owner, legal entity, merchant account, environment, methods/markets/currencies, contract/pricing version, settlement terms, provider support/escalation, API version, webhook key version, status, last tested time and approval.
- Use explicit lifecycle: discovered, evaluated, contract/KYC pending, configured, sandbox verified, production approved, staged, active, degraded, suspended, retiring and retired. Do not show unverified provider as available for live checkout.
- Support several providers/profiles concurrently with deterministic routing and independent enable/disable. Prevent credential/profile mix-ups across market, entity, currency and test/live environment.
- Provider activation requires validated credentials, account capability, webhook verification, successful test matrix, reconciliation test, operational owner, support plan and required business/security/legal approvals.
- Provider retirement includes stop-new-routing, preserve in-flight transaction access, refunds/disputes/reconciliation, key retention/rotation, data export/retention and documented fallback.
- Track provider API and SDK lifecycle, deprecation notices, security advisories, rate limits, outages, commercial changes and account restrictions. Assign owner and deadline for remediation.

### 62.7 Payment resilience, customer impact and degraded modes
- Define service-level objectives and recovery objectives separately for checkout initiation, provider confirmation, webhook processing, payment status, refund submission, settlement reconciliation and seller payout.
- When a provider is degraded, preserve customer cart/order and payment reference; show a truthful status and only offer an alternative when safe. Do not automatically redirect a customer to a second provider while the first attempt may have succeeded.
- Define degraded modes: provider unavailable, webhook delayed, status API unavailable, bank network outage, internal queue backlog, ledger posting delay, settlement file missing and payout provider outage.
- Use bounded retries with exponential backoff/jitter, provider-specific rate limits, circuit breakers, queue backpressure and dead-letter alerts. Retry only idempotent operations and respect provider acceptance ambiguity.
- Maintain durable payment metadata and event queues across restart/failover. Recovery procedures reconcile provider state before replaying any financial operation.
- Define customer-facing status page/incident messaging where appropriate, support macros, seller notices, incident owner and post-recovery reconciliation plan.
- No fallback mode may bypass amount validation, authentication, ledger posting, risk checks or financial approvals.

### 62.8 Reconciliation and financial close control framework
- Define reconciliation ownership, frequency, source systems, match keys, tolerances, aging buckets, escalation and sign-off for each reconciliation layer.
- Separate automatic exact-match, policy-approved tolerance match and manual exception. Manual match requires evidence, reason, permission and audit; high-risk adjustment requires maker-checker.
- Reconcile payment attempts/captures/refunds, provider settlement, bank deposits, cash/COD remittance, seller payable and payout independently; no single “reconciled” badge may conceal incomplete layers.
- Require control totals and completeness checks: transaction count, gross, refund, fee, tax, net, currency and date window. Identify missing/duplicate provider records and gaps in event sequence.
- Period close includes cutoff/timezone, pending items, unresolved exceptions, ledger balance validation, report snapshot, preparer/reviewer sign-off and controlled reopen.
- Late transactions, provider adjustments and chargeback fees after close post in a later period or controlled adjustment according to accounting policy; never silently rewrite a closed report.
- Provide audit-ready exports with provenance, filters, extraction timestamp, source cutoff, currency and definitions; sensitive export requires access approval and expiration.

### 62.9 Customer trust, seller trust and support service levels
- Define customer and seller communication policy for each payment state and exception: what happened, what is confirmed, what is pending, whether action is needed, what not to do (e.g. do not pay again while status is unresolved), case reference and next update.
- Provide support staff a role-limited payment case workspace with safe status lookup, event timeline, provider reconciliation request, receipt resend, refund/payout escalation and reason-coded resolution.
- Support must not have unrestricted access to payment credentials, full bank/card details, seller risk rules or other tenants' data.
- Define response/update targets by case severity and provider/market, and display only approved service targets. If an estimated resolution is not known, state that it is being investigated rather than inventing a date.
- Customer and seller can view case progress, submit permitted evidence, receive updates and reopen/appeal within policy.
- Maintain translated, accessible support content for pending, failed, duplicate, refund, payout, COD and dispute cases. Review critical payment language with operations/legal and test comprehension.

### 62.10 Payments observability and alerting
- Use correlation IDs across checkout, payment intent, attempt, provider request, webhook, order, ledger, refund, settlement and payout without exposing secrets.
- Monitor technical metrics: initiation latency, provider/API errors, timeout and ambiguous outcomes, webhook lag/signature failures, queue backlog, retry/dead-letter count, reconciliation lag, payout processing and provider availability.
- Monitor business/financial metrics: method/provider conversion, decline/abandonment categories, duplicate payment reports, refund aging, dispute deadlines, settlement variance, unmatched funds, COD variance and seller payout failures.
- Alert thresholds are configurable and owned; distinguish provider/issuer/customer decline from Manticore technical failure. Avoid paging for expected customer declines as if they were system outages.
- Dashboards show data freshness, sample size, market/method/provider filters and alert severity. Do not expose personal or payment secrets in logs, traces or metrics labels.
- Conduct regular alert tests and incident exercises; track alert acknowledgement, mitigation, root cause, corrective action and recurrence.

### 62.11 Payment configuration governance and safe change
- All payment settings are typed, validated, versioned and scoped by environment, legal entity, market, currency, method, provider/profile and effective time.
- Changes to provider credentials, live enablement, routing, fee/commission, refund policy, payout schedule, settlement currency, limits and risk rules require impact preview, authorized approver, reason, change ticket where appropriate, staged publish and audit.
- Detect conflicting/incompatible settings before publish; display which customer/seller/order cohorts are affected and what happens to in-flight transactions.
- Support rollback for configuration only where safe. Rollback must not reverse completed charges/refunds, rewrite historical terms or change original provider references.
- Provide configuration export/import with schema/version validation, secret exclusion, diff preview and environment protection; never copy production secrets into sandbox or development.
- Maintain emergency kill switches by provider, method, market and operation (new payment, capture, refund submission, payout initiation) with precise scope and clear impact on existing transactions.

### 62.12 Fraud, abuse and seller/customer fairness
- Establish policy for stolen payment instruments, account takeover, card testing, UPI/payment abuse, refund abuse, COD refusal, seller collusion, payout redirection and dispute manipulation.
- Use layered controls: provider signals, velocity/rate limits, account security, transaction context, manual review and market-specific authentication. Define data minimization and retention.
- Provide proportionate review and appeal for customer/seller restrictions where legally and operationally appropriate. Distinguish suspected risk from confirmed fraud.
- Avoid unfair or unsupported use of sensitive attributes or proxy features. Monitor false positives and disparate impact where lawful and appropriate.
- Seller/customer risk decisions must be explainable at an appropriate level without revealing exploitable internal thresholds. Preserve decision evidence and reviewer identity.
- Define abuse reporting, evidence preservation, incident escalation and account recovery; do not let payment support bypass security controls.

### 62.13 Data lifecycle, privacy and vendor boundaries
- Inventory payment data fields, purpose, legal basis/consent where applicable, controller/processor roles, provider sharing, residency, retention, deletion and access rights per market.
- Store only minimum payment metadata and provider tokens needed for operations. Never store raw authentication secrets or unnecessary card/bank data.
- Define secure retention and deletion for webhook payloads, provider files, receipts, dispute evidence, support attachments, audit logs and exported reports. Legal/accounting retention exceptions must be documented.
- Review provider data-processing agreements, subprocessors, breach notification, cross-border transfers, security posture and termination/export obligations.
- Keep payment analytics aggregated or pseudonymized where possible; prevent marketing/AI features from using sensitive payment data without approved purpose, consent/legal basis and access controls.
- Data subject/account deletion must not erase records legally required for financial, fraud, dispute or accounting retention; handle with documented restriction/anonymization rules.

### 62.14 Payment product quality and acceptance matrix
- Maintain a version-controlled test matrix by method × provider/profile × market × currency × order type × customer/seller scenario. Only tested combinations may be activated.
- Each matrix case records preconditions, expected state transitions, amount/currency, provider evidence, ledger effect, customer wording, seller impact, notifications, reconciliation result and rollback/recovery.
- Required scenarios include success, decline, pending, delayed/late success, timeout ambiguity, duplicate submission, duplicate/out-of-order webhook, provider outage, account/credential expiry, refund concurrency, partial capture/refund, chargeback, settlement variance, multi-seller allocation, FX/rounding, COD/cash exception, payout failure and recovery.
- Test access controls, tenant isolation, step-up approvals, maker-checker, audit, privacy redaction, accessibility, localization, load and chaos resilience.
- Run regression tests after provider/API/SDK change, routing/config change, payment state-machine change, ledger/allocation change and market activation.
- Production activation is per combination, not a global checkbox. Require business, finance, security, legal/provider and operations sign-off as applicable.
- Define rollback and kill-switch drill before launch; verify in-flight payment/refund/payout handling during rollback.

### 62.15 Ownership and implementation sequencing
- Assign accountable owners for payment architecture, provider integrations, checkout UX, financial ledger, refunds/disputes, settlement/reconciliation, seller payouts, security/compliance, customer support and seller finance support.
- Maintain decision log for unresolved choices: merchant-of-record/funds flow, provider contracts, markets/currencies, split payment model, settlement/payout model, fee/commission rules, tax treatment, refund policy, reserves, risk thresholds and service targets.
- Build in dependency order: legal/business funds-flow decision and architecture; canonical domain/state machine and ledger; sandbox provider adapter; checkout and customer status; webhook/idempotency/reconciliation; refund and dispute workflows; seller payable/statement/payout; Admin operations and reporting; additional providers/methods/markets.
- Use feature flags and sandbox fixtures, but never use fake payment success as production fallback. Demo/simulated payments must be visibly marked and segregated from live orders, ledger, seller balances, reports and notifications.
- Keep a requirements traceability matrix linking each requirement to design, manifest-approved files, implementation PR, tests, evidence, unresolved risks and acceptance owner.
- Payment launch is not complete until end-to-end financial reconciliation, operational support, provider approval, security review, market/legal review and recovery testing are signed off.
- This section is requirements only and does not assert any payment capability is currently implemented.



## 63. Requirements normalization, correction register and authoritative roadmap (owner review 2026-11-29)

This section records cross-document corrections needed to keep the large requirements set coherent. It does not delete the capabilities already specified. Where earlier wording conflicts with this section, this section controls until a dated owner-approved decision supersedes it.

### 63.1 Canonical requirements and implementation truth
- This document is the canonical owner requirements source for all numbered sections of this document (currently 1–84, subject to phase and decision status). PROJECT_MANIFEST.md controls exact paths that may be changed; PROJECT_SPEC.md, architecture/decision records, data/API contracts and dependency maps define technical contracts; MASTER_STATE.md and repository/test evidence define verified implementation status. No planning document or UI menu proves implementation.
- Every requirement must have a stable requirement ID, owning domain, phase, dependency, decision status, acceptance evidence and implementation status. New requirements in every section must be added to the traceability matrix before implementation.
- Use statuses: proposed, owner-approved, blocked-by-decision, deferred, implemented-unverified, verified, retired. “Implemented” requires code evidence; “verified” requires recorded test/acceptance evidence.

### 63.2 One authoritative phase and release roadmap
- Section 47.9 is the authoritative product phase boundary: Phase 1 pilot, Phase 2 post-pilot/gated capabilities, and enterprise/international target. Sections 16, 44, 47, 62 and any roadmap/prompt must reference that phase model rather than independently inventing or reordering phases.
- A capability may be split into foundation, operational/manual pilot, automation and advanced expansion. State explicitly which slice is in each phase; do not imply that a complete enterprise module is required to launch the pilot.
- Section 65 is integrated into the requirements set and must not remain an isolated appendix: its launch-critical market/customer-protection slices are included in Section 47.9 Phase 1 and Section 17 QA; gated capabilities (PWA/native apps, advanced seller scoring, automated chat/marketing) remain phase-controlled.
- Each release gate records capability, requirement IDs, dependency, market/provider/legal decision, migration/rollback, tests, operational owner and evidence. Manual operations are acceptable only when staffed, documented, access-controlled, audited and disclosed as manual.

### 63.3 Proposed defaults and owner decisions
- Any numeric value, policy, provider, country, currency, legal model, reservation TTL, commission basis, hold period, SLA, AI quality target, fraud threshold, retention period or routing rule not explicitly owner-approved is a proposal—not a production default.
- Label values as fixed invariant, proposed default, owner decision, market/provider-specific or verified technical constraint. Record the selected value, rationale, approving owner/date, affected requirement IDs and migration/rollback in the decision register.
- Do not hardcode proposed values into production logic. Use validated, versioned configuration only where the relevant requirements and manifest authorize it.

### 63.4 Financial and wallet boundary reconciliation
- The authoritative financial domain and append-only ledger govern payment, wallet, seller payable, refund, settlement, commission and payout records. A UI balance is a derived view, not a source of truth.
- Core pilot finance includes payment records, seller payable calculations, refunds, reconciliation visibility and legally approved payout operations. These do not automatically authorize customer wallet top-ups, stored value, transfers, gift cards or withdrawable customer balances.
- Customer wallet funding/transfer/withdrawability, internal credit products, escrow-like holding and platform custody of customer/seller funds require separate market-specific legal, accounting, provider and owner approval. Keep such features disabled until approved; use appropriately licensed providers where required.
- Provider payment success, platform ledger posting, provider settlement and seller payout are distinct events and statuses. No gateway redirect or seller action can prove payment or settlement.

### 63.5 AI/search target and safety clarification
- Separate latency, timeout, availability, relevance/quality, index freshness, cost/token budget and fallback behavior. Provisional numerical targets remain evaluation benchmarks until owner-approved and recorded.
- AI output may propose intent, attributes, category mapping or content, but cannot create authoritative facts, grant permissions, bypass filters/restrictions, set legal/tax classifications, approve sellers or finalize compatibility/safety determinations.
- Deterministic validation, authorization, policy filters and server-side data remain authoritative. On timeout, malformed output, low confidence or budget exhaustion, use a documented deterministic fallback and preserve a usable customer journey.

### 63.6 Consolidation and heading/traceability maintenance
- Sections 9, 44.1 and 46.2 describe overlapping Admin capabilities; Sections 24, 44.2, 46.3 and 57 overlap seller capabilities; Sections 21, 44.3 and 46.4 overlap customer capabilities; Sections 13, 41, 43 and 59–62 overlap finance/payment. Keep detailed behavior in the domain's designated canonical section and use references/mappings elsewhere. Do not delete owner requirements merely to reduce repetition.
- Keep section numbering and heading hierarchy consistent. Numbered sections use “## N. Title”; subsections use “### N.x Title”; explanatory mapping notes are not peer numbered sections. Contents/anchors and traceability links must be updated after renumbering.
- Section 51 seller-facing category capabilities must precede its acceptance/verification subsection. Do not create fixed category-depth limits when the requirement is logically recursive.
- Update source inventory entries with exact repository path, source revision/date, authority level and sections incorporated. Unavailable source artifacts must be identified as unresolved rather than treated as reviewed.

### 63.7 Acceptance definition and evidence
- A requirement is testable only when its actor, preconditions, permitted action, expected state/result, failure behavior, authorization boundary and measurable acceptance evidence are specified where applicable.
- For money, inventory, order, identity, moderation and other high-integrity domains, include concurrency, retries, duplicate events, partial failure, permission denial, recovery and audit tests—not only happy-path UI tests.
- A visual control without a functioning authorized workflow must be hidden, disabled with a clear explanation, or explicitly labeled as a non-production demo. Never expose a control that appears to perform a financial or administrative action but does not.
- Production readiness requires domain acceptance, security/privacy review, accessibility/responsive review, operational runbooks, monitoring, backup/restore and rollback evidence. CI success alone is not product acceptance.

### 63.8 Owner review and change control
- Before implementation, resolve only decisions that materially block the current phase. Record later-phase decisions as deferred with a responsible owner and trigger date/event.
- When a requirement changes, update its canonical section, requirement ID/traceability, phase roadmap, manifest-approved paths, contracts, tests and current-state records together. Preserve history and explain the reason for change.

## 64. Useful features not yet clearly specified — candidate product expansion

The following features are useful candidates for Manticore but are not represented as fully specified, approved or implemented modules unless separately evidenced. Add them as target requirements with phase and legal/provider gates; do not make all of them mandatory for the first pilot. These requirements extend existing catalog, customer, seller, support, notification and security modules rather than creating duplicate foundations.

### 64.1 Product comparison
- Customers may select a bounded number of products within compatible comparison groups and compare price, seller/offer, delivery estimate, warranty, returns and category-specific specifications in a responsive, accessible table.
- Attribute definitions must identify unit, data type, normalization and comparability. Convert units only through validated conversion rules; mark missing/unknown values as unavailable, never as zero or equivalent.
- Comparison must preserve variant/offer distinction, market availability and current price/stock freshness. Revalidate before cart/checkout; comparison is informational and does not reserve inventory.
- Acceptance: keyboard/screen-reader operation, mobile layout, mixed units, missing attributes, variant mismatch, stale price/stock and unavailable-market cases.

### 64.2 Product questions and answers (Q&A)
- Product pages may support customer questions and seller/platform answers, with verified-purchase indicator only when supported by order evidence; it must not be confused with a product review.
- Include moderation/reporting, spam and personal-data detection, seller response notifications, edit history, helpfulness signals with abuse controls, unanswered-question queue and escalation for safety/legal claims.
- Answers must be scoped to product/variant and market when specifications differ. Seller cannot delete legitimate criticism or fabricate verified-purchase status. Admin moderation decisions require reason and audit.
- Acceptance: cross-tenant access denial, abuse/report workflow, notification preferences, deleted/restricted product handling and seller-account suspension behavior.

### 64.3 Product compatibility and fitment
- For eligible categories, support structured compatibility such as make/model/year/trim, device/model, part number, dimensions, connector, material or validated technical requirements.
- Compatibility data must have source/provenance, effective dates, market/category scope and review status. Sellers may submit evidence; platform-approved rules or authoritative datasets determine published fitment where safety/financial risk is material.
- AI may assist search or suggest candidate matches but cannot be the authoritative compatibility decision. Display uncertainty and ask customers to verify critical identifiers; support correction/report-mismatch workflow.
- Acceptance: false-match prevention, incomplete identifiers, overlapping model years, regional variants, seller edits, data-source updates and product/variant mismatch.

### 64.4 Customer account security center
- Customer account security page shows active sessions/devices, recent security events, session revoke and sign-out-all-devices; use only Section 72-approved authentication methods.
- Include safe account recovery, recovery-code lifecycle where applicable, verified contact changes, login/security notifications, step-up authentication for sensitive actions and protection against account enumeration.
- Never expose password, secret recovery token or full authentication credential. Session/device labels must not overclaim precise identification; allow customer to report an unfamiliar session.
- Acceptance: stolen/expired session, revoked session, contact-change takeover attempt, approved-method fallback/recovery, rate limiting and notification failure cases.

### 64.5 Warranty and after-sales service center
- Support product warranty terms, eligibility, duration, seller/manufacturer responsibility, proof of purchase, serial/lot validation where applicable and authorized manuals/service documents.
- Customer may register eligible product, submit a warranty/service claim, provide evidence, track status, respond to requests and escalate. Seller/manufacturer/service partner receives only authorized case and order data.
- Admin manages service partner eligibility, claim routing, SLA, inspection/repair/replacement decision, parts/repair tracking, disputes and audit. Warranty does not override statutory consumer rights.
- Acceptance: expired/invalid warranty, serial mismatch, transferred/resold product policy, seller closure, return/refund overlap, document access and cross-market warranty rules.

### 64.6 Loyalty, rewards and referral program
- Optional program may support points, tiers, eligible earn/redeem events, referral codes, campaign limits, expiry, customer-visible history and terms.
- Rewards must use a dedicated auditable rewards/liability ledger and must not be confused with cash, customer wallet funds or seller earnings. Redemption eligibility, transferability, tax/accounting treatment and expiry require market-specific approval.
- Refunds, cancellations, chargebacks, self-referral, duplicate accounts, collusion and promotional abuse must reverse or adjust rewards through linked entries and explainable policy.
- Acceptance: reward accrual/redemption concurrency, partial refund, referral abuse, expiry, account closure, campaign pause and ledger reconciliation. Phase: post-pilot/gated.

### 64.7 Seller plans and subscription billing
- If seller subscription monetization is enabled, define plan catalogue, included limits/features, billing period, trial, renewal, upgrade/downgrade, proration, cancellation, failed payment, grace period, suspension and reactivation.
- Separate subscription invoices/receivables from marketplace commissions, payment collection, seller proceeds and seller payout ledger. Seller must see plan price, taxes, renewal date, cancellation effect and billing history before consent.
- Admin may create versioned plans and eligibility rules with preview, approval, audit and migration behavior for existing sellers. No retroactive price change without required notice/consent.
- Acceptance: failed renewal, payment retry, plan change mid-cycle, cancellation, seller suspension, refund and subscription-provider webhook replay. Phase: post-pilot, only if approved business model.

### 64.8 Saved searches and search alerts
- Customers may save a search query and validated filters, rename/pause/delete it, and opt into alerts for relevant new or changed listings.
- Persist a normalized query/filter snapshot, locale/market, consent/channel, frequency cap and last-notified cursor. Alert generation must respect current visibility, seller/listing status, market eligibility and customer notification preferences.
- Avoid repeated alerts for the same listing/update; provide unsubscribe and clear saved-search management. Do not store sensitive search content longer than the approved retention policy.
- Acceptance: changed filters, deleted/restricted listing, duplicate events, notification opt-out, locale/market changes and alert-volume limits. Phase: post-pilot.

### 64.9 Additional future candidates (not launch blockers)
- **Native affiliate/partner attribution:** tracked links, attribution policy, disclosure, commission calculation, fraud detection, refund reversal, payout/tax reporting and partner access controls.
- **Gift cards:** purchase/issuance, code security, partial redemption, balance ledger, expiry/legal rules, loss/reissue, refunds, fraud controls and accounting liability; distinct from wallet stored value and gated by law/provider approval.
- **Public developer/partner portal:** API docs, sandbox, scoped API credentials, webhook subscription/testing, delivery logs, quotas, version/deprecation policy and credential revocation.
- **Marketing automation:** consent-based segments, campaign journeys, abandoned-cart communications, frequency caps, attribution, suppression and audit; transactional/security communications remain separate.
- **Product data quality and duplicate resolution:** candidate duplicate detection, GTIN/MPN/brand/variant identity matching, evidence/provenance, admin merge/split workflow, seller offer remapping and reversible audit. Extend Section 45 rather than creating a second product identity system.

### 64.10 Feature prioritization and release gates
- Recommended pilot priority: complete the existing Section 47.9 Phase 1 scope first; then consider product comparison, Q&A, compatibility (only for selected categories), customer security center and warranty/service workflow according to launch category and operational capacity.
- Loyalty, seller subscriptions, affiliate attribution, gift cards, public developer portal and marketing automation are post-pilot candidates.
- Core account/session protection, accessible complaint intake, required legal disclosures, safety reporting/appeals, consent enforcement and market-required consumer protection are launch foundations—not optional future enhancements. The full customer security-center experience may be phased, but baseline secure recovery, session protection and sensitive-action controls remain required. They require business-model, accounting, privacy, legal/provider and operational approval before implementation.
- Each feature must have a product owner, requirement IDs, phase, dependency, market scope, measurable acceptance criteria, support/abuse plan and release decision. A feature must not be added to the launch checklist solely because it appears in this candidate section.


## 65. Final offering completeness review — high-impact gaps and upcoming market obligations (2026-11-29)

This section records capabilities and compliance readiness that were not sufficiently explicit in the previous offering review. It supplements existing domains and does not assert that any capability is implemented. The market-specific requirements below must be activated only after the launch-market decision and legal review; requirements with a future effective date must be tracked before that date, not added after launch.

### 65.1 Marketplace grievance and consumer-protection case management
- Provide a public, accessible complaint/grievance entry point and a case-management workflow distinct from ordinary product Q&A and general support. Capture case ID, date/time, complainant, order/product/seller references, issue category, evidence, acknowledgement, assigned owner, status, response/resolution clock, escalation, outcome and appeal/reopen where applicable.
- Maintain a market-specific grievance officer/contact and legally required public disclosures, office/contact details, working hours, response/resolution deadlines and reporting obligations. Configure these as verified market policy, not universal hardcoded values.
- Where required by the launch market, support external consumer-complaint/helpline integration, complaint forwarding, status reconciliation and a customer copy of the complaint as recorded. Preserve proof of forwarding and response.
- Provide Admin queues for overdue cases, recurring seller/product issues, complaint trends and regulatory requests. Keep sensitive case data restricted and audited; do not expose internal investigation notes to sellers or other customers.
- Acceptance: complaint received through each supported channel, acknowledgement, deadline calculation, escalation, external referral failure/retry, duplicate complaint, seller suspension, privacy access and complete audit trail.

### 65.2 Buyer–seller communication and inquiry center
- Provide secure in-platform conversation threads for permitted pre-sale product/shop inquiries and post-sale order/service communication where enabled. Threads must be linked to product, offer, quote or order context and must preserve seller/customer tenant boundaries.
- Include message delivery/read state only when reliably supported, attachments with malware/type/size scanning and private access, report/block, moderation escalation, abuse/spam limits, notification preferences and retention rules.
- Prevent disclosure of another seller's/customer's records. Warn against sharing passwords, payment credentials or moving payment off-platform; do not automatically expose personal contact details. Admin/support access must be reason-coded, scoped and audited.
- Support business-hour/response-time display only from configured seller policy and actual data. Do not promise live chat or real-time availability unless staffed and operational.
- Acceptance: unauthorized thread access, seller staff role changes, blocked/report workflow, malicious attachment, notification opt-out, order cancellation/closure and seller account suspension.

### 65.3 Mobile web and installable experience decision
- The responsive website is the required baseline. Before public pilot, make an explicit product decision whether to provide an installable Progressive Web App (PWA); do not imply native iOS/Android apps are included by responsive design alone.
- If PWA is approved, define installability, manifest/icons, secure service worker update lifecycle, offline-safe read-only shell, network/connection states, cache exclusions for account/checkout/payment/private seller/admin data, push-notification permission and unsubscribe controls, and accessible mobile navigation.
- Never permit offline or stale cached data to confirm stock, price, payment, order, refund, payout or administrative actions. Sensitive portals and transactional actions require online server validation.
- Native mobile apps remain a separate future product decision with platform ownership, release/update, privacy, store-policy, deep-link and support requirements.
- Acceptance: small screens, slow/failed network, stale cache, service-worker rollback, installation/update, notification permission denial and private-data cache inspection.

### 65.4 Cookie, tracking and consent preference center
- Provide a market-aware consent/preference center for non-essential cookies, analytics, advertising pixels, personalization and other consent-controlled processing. Essential security/transactional processing must be separated from optional marketing/tracking.
- Record purpose, vendor, consent state, notice/policy version, timestamp, source and withdrawal/change event as required. Provide equally accessible accept/reject/customize choices where applicable, granular controls, withdrawal and re-consent when purposes/vendors materially change.
- Consent must gate relevant client/server tags and data transmission; do not load optional trackers before valid consent where required. Integrate with Sections 11, 41.12 and 49.2 rather than create a separate privacy data inventory.
- Acceptance: first visit, reject-all, granular selection, withdrawal, cross-device/account state where supported, region change, tag firing audit, vendor change and consent record export/deletion policy.

### 65.5 Product and seller transparency, price claims and marketplace disclosure
- On product/offer pages and checkout, present required seller identity/contact/status, product identifiers and category/market-specific safety information, price/discount basis, taxes/fees, delivery, payment, return/refund, warranty and applicable manufacturer/importer/responsible-person details before purchase.
- Maintain a versioned disclosure schema by market/category and seller type. Admin can mark a disclosure required, validate it at listing publication and block or warn according to approved law/policy; missing information must not be filled by AI guesses.
- Discount badges, reference/prior prices, “lowest price,” scarcity, bestseller, rankings and sponsored placement claims must be evidence-backed, timestamped and auditable. Maintain price history and ranking/ad disclosure policy for each market; prohibit deceptive interface patterns and forced/bundled unrelated charges where prohibited.
- Preserve the exact disclosure and offer terms shown at order time in the order snapshot or linked immutable version.
- Acceptance: missing seller/product disclosure, imported product details, stale price reference, promotion expiry, sponsored/organic distinction, market-specific required fields and changed terms at checkout.

### 65.6 Public notice, product-safety and illegal-product reporting/appeals
- Provide a clear public notice-and-action/reporting route for suspected illegal products, counterfeit/IP infringement, unsafe products, misleading listings, seller misconduct and other market-defined violations, with accessible reporting even for users who are not signed in where required.
- Capture notice content, reporter/contact when supplied, URL/product identifiers, evidence, legal/policy basis, timestamps, reviewer, decision, action, reasons, affected listings/orders and notice/appeal state. Protect against malicious false reports and disclose only appropriate information.
- Provide seller/user appeal or complaint workflow for moderation decisions, with independent or appropriately separated review, deadlines, outcome and reinstatement audit where required.
- Integrate product safety alerts/recalls with affected offer, lot/serial, inventory, past purchasers, customer notice, remedy/redress and public recall notice as applicable. Do not rely solely on seller notification.
- Acceptance: illegal-product report, anonymous/guest report, repeat abusive reporter, seller appeal, product recall after purchase, notice delivery failure and regulator request.

### 65.7 Seller performance, service quality and fair remediation
- Establish a seller-facing scorecard using defined, auditable metrics such as dispatch on time, valid tracking, cancellation, order defect/claim, response time, return/refund handling, product-data quality and customer complaints.
- Define eligible denominator, measurement window, exclusions, minimum sample size, data freshness, market/category context and appeal/correction process. Do not present unstable small-sample metrics as definitive ranking or punitive evidence.
- Admin may apply graduated, reason-coded interventions: education/warning, listing correction, temporary limits, review hold, suspension and offboarding, with due process, notice, appeal and audit. High-risk immediate restrictions may be applied under documented emergency policy and reviewed promptly.
- Acceptance: metric recomputation, seller data dispute, low-volume seller, event correction, policy threshold change and remediation/appeal lifecycle.

### 65.8 Market-specific India readiness register — 2026 Rules effective 1 January 2027

This subsection is a product/engineering compliance register, not legal advice. The Consumer Protection (E-Commerce) (Amendment) Rules, 2026 were notified as G.S.R. 789(E) in the Gazette of India on 9 September 2026 and state commencement from 1 January 2027. Official Gazette notification: https://egazette.gov.in/WriteReadData/2026/276125.pdf (G.S.R. 789(E), CG-DL-E-10092026-276125). The Gazette is the source of truth; legal counsel must confirm applicability to Manticore's entity, marketplace model, seller types and launch date.

Before any India-market public launch or continued operation on/after the effective date, create a dated rule-to-control matrix with the operative rule, applicable actor, UI/API/data control, owner, test/evidence, exception and review date. At minimum, assess and implement the following provisions where applicable:

1. **Marketplace identity and grievance contacts:** prominently and accessibly display the e-commerce entity's legal name, headquarters and branch geographic addresses, website details, and customer-care/grievance-officer contact details (including applicable email/telephone/mobile contacts).
2. **Complaint service levels:** grievance officer acknowledges consumer complaints within 48 hours, provides the complainant a copy of the complaint as recorded, and redresses it within one month from receipt. Configure separate acknowledgement and resolution clocks, escalation, evidence and reporting; do not reset the statutory clock by reassignment or duplicate handling.
3. **National Consumer Helpline:** support required participation/convergence with the Central Government's National Consumer Helpline, including approved integration/manual process, complaint forwarding, status handling and evidence. Confirm official onboarding/API/process with the authority; do not invent an endpoint.
4. **Search/ranking integrity and explanation:** prohibit misleading manipulation of search results or indexes having regard to the user's query. Provide a clear, publicly accessible, plain-language explanation of the main ranking parameters in descending order and their relative importance. Preserve versioned ranking policy, organic/sponsored distinction, change approval and evidence; do not disclose confidential fraud controls in a way that undermines safety.
5. **Sponsored listing disclosure:** products/services in sponsored listings must be distinctly identified with clear, prominent disclosure across search, category, shop, homepage, recommendation and mobile layouts; retain placement/campaign evidence.
6. **Prior-price and reduction claims:** when announcing a price reduction, display the reduced price and legally defined prior price. The amended rule defines prior price as the lowest price offered during the 30 days before the reduction announcement. Maintain reliable price history by product/offer/market, currency, seller and effective timestamp; handle new listings, availability, seller changes, overlapping promotions and data gaps through counsel-approved policy. Never fabricate a reference price or savings percentage.
7. **Invoice seller-name prominence:** invoices must clearly and prominently display the seller's name in the same font size as the e-commerce entity's name. Validate generated, downloaded and emailed invoices, including split seller orders.
8. **Dark-pattern prevention and annual self-audit:** comply with the applicable 2023 Dark Patterns Guidelines; establish an annual platform self-audit, remediation evidence and prominently displayed certificate as required. Include checkout, consent, cancellation, returns, subscriptions, ads, ranking, urgency/scarcity, defaults and fee presentation. Automated scans alone are not proof of a completed compliant audit.
9. **Seller disclosure and dispute contact:** provide required seller details for pre-purchase informed decision-making, including business name/registration status, geographic address, customer-care number, website and email where available, rating/aggregated feedback where applicable, and other required information. On a qualifying written post-purchase request, provide seller contact information necessary for effective dispute resolution in accordance with the rule.
10. **Seller/product identifiers and terms:** support applicable Government-issued identification numbers, including GSTIN or MSME registration number where relevant and legally required. Display accurate return/refund/exchange, warranty/guarantee, delivery/shipment, payment, grievance mechanism, return-shipping cost and other required purchase-decision information.
11. **Product and imported-goods information:** provide applicable country-of-origin and best-before/use-before information (with food-specific requirements governed by FSSAI law/rules); for imported goods/services, capture and disclose importer details and complete country-of-origin information as required. Use validated structured fields and evidence; do not infer origin/importer from seller location or AI output.
12. **Marketplace data-use restrictions and bundled fees:** assess amended restrictions on using information collected by a marketplace for specified own/common-brand product sales or seller promotion/association purposes without express and affirmative consumer consent. Implement purpose-specific consent, proof, withdrawal and access controls where required. Prevent bundled fees for unrelated services, subject to the rule's loyalty/membership-program exception; require legal review of proposed fee bundles.

Implementation notes:
- Build configuration and disclosures from a versioned India market compliance profile; keep them disabled for other markets unless separately applicable.
- Keep seller/customer consent separate from general terms acceptance; no preselected or ambiguous consent where affirmative consent is required.
- Store evidence and policy versions without retaining unnecessary personal data; apply access controls, retention and deletion rules.
- Add automated and manual acceptance tests for each applicable obligation, including effective-date checks and invoice/search/price/complaint UI verification.
- Re-check Gazette amendments, corrigenda, commencement notices, official guidance and counsel interpretation before launch and on a scheduled compliance review. Do not treat this requirements entry as a legal opinion or declaration of compliance.

### 65.9 Final pilot offering gap checklist and decision
- The following are baseline pilot controls when applicable to the selected market/category and operating model: accessible grievance/complaint intake and tracking; required public contacts and statutory response clocks; product-safety/illegal-listing report and appeal; required seller/product/offer/invoice disclosures; sponsored-label and evidence-backed price claims; privacy notices and applicable consent/withdrawal controls; secure account recovery/session management; and seller quality monitoring with a staffed, documented manual process if automated scorecards are deferred.
- Buyer–seller inquiry is included only if enabled, staffed and abuse-moderated; otherwise provide a safe support/contact route and clearly state the communication model. PWA/native apps, push notifications, offline caching, advanced seller scoring and real-time chat are explicit product-scope decisions and may be deferred without weakening responsive web, security, accessibility or statutory controls.
- For India, treat the Gazette-notified Consumer Protection (E-Commerce) (Amendment) Rules, 2026 as an effective-date release gate from 1 January 2027, subject to applicability confirmation by counsel. Track the exact requirements in Section 65.8 and test the complete user-facing and operational controls before that date.
- Keep PWA, native apps, real-time chat, advanced personalization and automated seller scoring gated until staffing, privacy, support, abuse controls and measurable acceptance are approved.
- Update the requirements traceability matrix and Section 47.9 phase boundary for any item selected for Phase 1. Section 65 is integrated into Phase 1/QA and decision control; it is not merely a detached candidate list. Section 65 is a requirements review, not implementation evidence or market/legal approval.


## 66. Second-pass current-domain closure audit (2026-11-29)

This audit checks the existing marketplace offering and its release gates. It does not expand the product into unrelated domains and does not claim implementation. Its corrections are authoritative over earlier stale wording.

### 66.1 Canonical scope and traceability correction
- All numbered sections of this document (currently 1–84) comprise the canonical requirements register, including explicitly gated candidates. Any earlier narrower scope statement or traceability range is stale and must be corrected in this document and synchronized project-control docs.
- All numbered sections must have stable requirement IDs, owner/domain, phase, dependency, decision state, acceptance test and evidence/status in the project traceability matrix. Section numbering alone is not a requirement ID.
- Section 47.9 remains the single phase authority. Section 65.9 clarifies the pilot minimum; Section 65.8 contains market-conditional India controls; optional PWA/native-app/advanced automation remains gated.

### 66.2 Pilot minimum versus unresolved owner decisions
- A statutory or safety control applicable to the selected market/category is a launch requirement, not an optional owner preference. Owner decisions determine the operating details (entity, contact, provider, procedure, thresholds and evidence), not whether applicable law or core safety is observed.
- Minimum pilot safeguards include accessible complaint/report intake, required grievance contacts and clocks, seller/product/offer disclosures, clear sponsored placements, defensible price claims, restricted-product screening, baseline account/session recovery, privacy/retention/request handling, consent enforcement where required, incident response and safe support escalation.
- Buyer–seller messaging, PWA/native apps, push notifications, offline capability, advanced automated seller scoring, loyalty, subscriptions and marketing automation may be deferred. If buyer–seller messaging is not staffed/moderated, do not expose an unmonitored messaging affordance.
- Basic seller quality oversight remains required for the pilot; a sophisticated automated scorecard may be post-pilot. A manual, auditable queue is acceptable only with named operational ownership and documented service expectations.

### 66.3 Market and category activation gate
- Do not activate a country, category, payment method, shipping lane or seller type until its compliance/eligibility profile is complete: legal role and disclosures; product restrictions/certifications; tax/invoice; payment and refund; shipping/returns; privacy/consent; support/grievance; risk screening; and required reporting.
- Unknown mandatory product attributes, uncertain sanctions/restricted-goods matches or missing required seller evidence must prevent the affected offer/lane from being published or purchased until reviewed. Do not substitute AI guesses or seller self-attestation for required evidence.
- Cross-border features remain inactive until export/import roles, HS/origin evidence, duties/Incoterms, importer-of-record, remittance, carrier restrictions and return/customs handling are approved and tested.

### 66.4 Remaining pending items are decision/implementation work, not missing product concepts
- The open decision register in Section 47.10 remains intentionally unresolved until the owner chooses the launch market/entity, auth/session and MFA policy, database/backup objectives, reservation/partial-order rules, commission/tax/payment/payout model, shipping/customs model, FX/locale, privacy/retention, media rights, seller/warehouse/staff permissions, returns/disputes, IP/recall, AI/provider budgets and pilot acceptance/support/incident ownership.
- Resolve only decisions that block the next implementation batch. Record later-stage decisions as deferred with a trigger; do not silently choose them or keep them as indefinite blockers to unrelated work.
- This second-pass audit has now synchronized the traceability ledger, manifest, master state, architecture decisions, API/data contracts, dependency map, QA/security/release checklists and batch log to the current Sections 1–66 scope. The next completion task is to inspect actual code and select the next dependency-safe, exact-path implementation batch. A documentation update alone does not implement the features.



## 67. International marketplace operating requirements — owner update 2026-11-29

This section integrates the owner's latest international, finance, compliance, seller, customer and failure-path requirements into the canonical product contract. It supplements Sections 47–66; where more specific, it governs. Requirements are targets, not implementation claims. Phase 1 must not expose unsupported flows; Phase 2 capabilities remain disabled until decisions and market/provider/legal/accounting approvals are complete.

### 67.1 Phase boundary and launch discipline

**Phase 1 pilot:** one approved launch market, one legal entity, one primary language/currency, durable transaction-capable database, authentication/session/RBAC, seller onboarding/approval, listing lifecycle, inventory ledger and concurrency-safe reservations, deterministic search, basic checkout/payment/refund/shipping/support, admin queues, audit and reconciliation visibility.

**Phase 2 / gated:** multi-country/locale/currency, DDP/customs lanes, regional payment rails, multi-warehouse, carrier automation, fleet/POD/live ETA, advanced IP/recall automation, customer stored-value wallet funding/transfers, advertising billing, B2B credit, ERP/PIM/WMS integrations, PWA/native apps. Pulling a capability into Phase 1 requires explicit owner approval, scope, legal/provider/accounting acceptance and tests. Unsupported routes, APIs, buttons and configuration must be disabled server-side, not merely hidden.

### 67.2 Market, consumer protection and legal operations (Admin)

Each market requires an activation checklist with evidence, owner, source/version, effective date, review cadence and sign-off. Maintain jurisdiction-specific legal register; grievance officer/contact and complaint SLA/deadline; applicable National Consumer Helpline/convergence process; seller/product disclosure requirements; invoice seller-name presentation; price-history source and prior-price calculation; public ranking-parameter explanation; conspicuous sponsored labels; annual dark-pattern self-audit/certificate responsibility; marketplace data-use/fee-bundling policy; and market-specific affirmative consent purposes/vendors.

Checkout/listing/order disclosures truthfully identify seller legal name/contact, Manticore's role, seller/platform/merchant-of-record arrangement, who sells/ships/collects tax/imports, total price and mandatory fees, cancellation/withdrawal/return rights, complaint/ADR channels, warranty and restrictions. Validate and version disclosures. Price-history/discount claims require source/calculation evidence; ranking and sponsored placement must be explainable and not deceptively blended with organic results. Complaints require privacy, deadlines, escalation, resolution, appeal and evidence retention.

### 67.3 Cross-border trade, landed cost and customs

For each market/lane/product maintain reviewed HS/commodity code, country of origin, customs description, declared-value method, export-control/restricted-market classification and required licenses/evidence. Select Incoterms using exact rule, edition and named place; never use generic ambiguous “DDU”. Explicitly allocate DAP/DDP duties, taxes and brokerage; identify importer/exporter of record.

Landed-cost quotes itemize goods, discounts, carriage, insurance, duty, import tax, brokerage/handling, currency and rounding. Mark each amount firm/estimated; record quote validity/expiry, source/rate timestamp and customer acknowledgement snapshot. Generate controlled commercial/pro-forma invoice, packing list, declarations, origin certificates and lane-required documents from immutable order/line snapshots with version and access audit.

Cross-border returns select and disclose local hub/consolidator, direct return or approved returnless refund; payer, label, customs declaration, destination, inspection, consolidation, restock/disposal, refund timing and claim evidence. RMA/reverse logistics track carrier, customs status, receipt, inspection, claims, owner and escalation.

### 67.4 Regional payments, identity and addresses

Maintain provider capability/contract matrix per merchant entity, market, currency and order type: authorization, capture/partial capture, refund/partial refund, recurring mandate, chargeback, settlement, fees, limits, currencies, webhook/signature/idempotency rules, required merchant entity and approval. Enable only approved country/order methods (UPI/net banking/cards, SEPA, iDEAL, approved BNPL, regional wallets, COD). Recurring mandates require compliant consent, token rules, renewal notice, cancellation and status lifecycle.

Age-restricted goods, local licensing, product/market restrictions and COD restrictions are checked before offer, cart and payment; AI is not authoritative. Address schemas are market-specific: required/optional fields, administrative divisions, postal/phone formats, country calling code and applicable GST/VAT/EORI or other tax IDs, with validator provider/version and correction flow. Never silently change country, currency or address. Record data-residency/transfer rules, processor locations and lawful transfer basis.

### 67.5 Financial period close and reconciliation

Financial periods follow open → close_requested → review → closed/locked. Reopen only with authorized reason, approval, audit and controlled adjustment/reversal. Closed periods prohibit backdated ledger, commission, tax or payout edits; correct through current-period compensating entries. No editable balances, deletion of posted financial history or unauthorized exports.

Import/reconcile gateway settlement batches, fees, refunds, chargebacks, bank transfers, seller payouts and internal ledger. Exception queues cover unmatched funds, duplicate/short/over settlement, stale payout, currency/fee variance and reconciliation failure, each with owner, age/SLA, evidence, resolution and audit. Chargeback representment tracks deadline, reason code, evidence packet, owner, submission receipt, outcome and escalation. Close/export permissions are role-scoped.

### 67.6 IP, counterfeit, brand authorization, recall and safety

Provide trademark/copyright/brand-authorization/counterfeit intake; claimant/rights verification; rights, territory and expiry; evidence, declaration and timestamps; brand registry scoped by brand, seller, market, product and validity. Workflow: received → evidence_review → action_pending → restricted/removed → notified → appeal/counter-notice → resolved/reinstated/escalated. Maintain repeat-infringer policy with substantiated outcomes, strike expiry, appeal and proportionate enforcement.

Recall/safety notice is scoped to SKU, variant, lot/batch and market; pause affected offers, notify sellers/buyers, track acknowledgement, refund/return/disposal and regulator evidence. Preserve traceability; unsafe/recalled/quarantined goods cannot be restocked absent authorized disposition.

### 67.7 Support access, WAF, bot and AI-cost controls

Support access is ticket-bound, reason-coded, least-privilege, read-only/masked by default. View-as/impersonation is disabled by default; if approved, require ticket/reason, target, narrow scope, just-in-time step-up, time limit, persistent session banner, restricted actions and immutable audit. Never expose passwords, full card data, bank credentials or unmasked sensitive documents.

Define WAF/bot and actor-aware rate policies for login/credential stuffing, checkout attempts, coupon enumeration, wallet funding/transfers, search/token/cost, API/webhook abuse and scraping. Use progressive challenge/lockout, safe account-existence responses and documented allowlist exceptions. AI search has request/token/cost budgets, schema validation, timeout, abuse detection and deterministic fallback. AI is not authoritative for legal, sanctions or product eligibility.

### 67.8 Export controls, sanctions and seller reporting

Screen seller/party/destination and market/lane/product against approved authoritative sanctions, embargo, restricted-destination, dual-use and export-control sources at defined transaction stages. Record source/version/time, match resolution, reviewer, evidence, appeal and refresh cadence. Do not rely on AI or unreviewed fuzzy matches as final disposition. Maintain seller/product liability evidence and market-specific platform seller/tax reporting: reportable transaction fields, corrections, filing evidence, retention and authorized access.

### 67.9 Seller warehouses, inventory and allocation

Seller configures owned warehouse/location with address, market, hours, pickup capability and carrier services. Maintain stock ledger per SKU/variant/location, safety stock, reservations and transfer events. Allocation policy is explicit/versioned (seller preference, proximity, delivery promise, stock, cost and split-shipment rules); expose selected origin where appropriate and never aggregate stock in a way that oversells a location.

Support location-specific low-stock thresholds, receiving, reconciliation, transfers, damaged/quarantined stock, returns and authorized restock. Reservations are concurrency-safe and transaction-backed. Inventory cannot be edited around reservations or sold quantity.

### 67.10 Seller carrier, staff, lifecycle and risk operations

Carrier workflow supports label/AWB or manual tracking, pickup booking, handover manifest and carrier scan/acceptance evidence; cancellation/void, exceptions, failed delivery, RTO, damage-in-transit claims and proof. Label creation is not pickup/delivery proof. RTO receipt and inspection determine disposition; never auto-restock on RTO initiation.

Least-privilege roles: owner, shop_admin, catalog_manager, inventory_manager, order_fulfillment, customer_support, finance_viewer, marketing_manager. Fulfillment cannot access payout/bank/tax secrets. Finance viewer cannot change bank details or approve own payout. Only owner/authorized admin invites/revokes staff; enforce server-side seller/shop scope and audit.

New-seller probation may apply listing/volume caps, quality review, delayed payout eligibility, rolling reserve/holdback and enhanced monitoring. Thresholds/duration/release criteria require owner/legal/provider/risk approval, not hardcoded values. Payout eligibility considers settled funds, delivery/return/chargeback exposure, reserve policy, verification and open risk/dispute cases. Hold only affected amount or policy-defined reserve; show reason, amount, review date and appeal. Vacation/pause has start/end/manual resume, buyer message and existing-order handling; it is not suspension and preserves fulfillment, support, returns and finance access. Offboarding unpublishes listings, resolves open orders/returns/disputes/settlements, revokes staff, handles export/retention and customer impact.

### 67.11 Seller bulk catalogue and concurrency

CSV/API import is staged: upload → schema/version and market/currency validation → row diagnostics → preview → explicit confirmation → idempotent job → progress → downloadable result. Invalid rows are rejected/quarantined; valid-row application follows documented atomic-per-row or all-or-nothing policy. Validate ownership, SKU/variant identity, required attributes, duplicate keys, price/currency/market consistency, stock bounds, media references and permissions. Price/stock updates use optimistic version checks. Checkout revalidates current offer, market, price, tax, stock and reservation. Order snapshots remain immutable; inventory respects reservations and sold stock.

### 67.12 Seller cross-border obligations and shipping eligibility

Track exporter/importer identities/registrations, export/import license or credential requirements, customs declaration, HS classification, origin evidence/certificate, export declaration/clearance references and document versions. For India-origin conditional exports validate IEC, LUT/GST export treatment and shipping bill with the seller's qualified tax/customs adviser; no blanket assumption. Reconcile order, invoice, shipment/export declaration, payment settlement, payout, FX/remittance evidence with expected/due and actual dates, currencies/amounts, bank/provider references, exception reason, owner and escalation.

Lane/category shipping eligibility is effective-dated and evidence-backed for batteries/chemistry/Wh, liquids/aerosols, ingredients, food/seed, medical/optical, precious metals/value and carrier restrictions. Unknown/missing mandatory attributes fail closed for that lane. Rules require source, owner, review cadence, exceptions/appeals and audit.

### 67.13 Customer documents, addresses, returns and disputes

Provide order receipt, tax invoice where legally issued, authorized warranty/manual/product documents; private, time-limited, order-bound links tied to order/listing version. Show seller-of-record/merchant-of-record snapshot consistently with checkout disclosure. Split shipments show per-package tracking/milestones; a delivered package cannot mark whole order delivered while another remains open. Completion, cancellation, return window and refund eligibility derive from line/package quantities and authoritative events.

Customers maintain multiple shipping/billing addresses, default address, verified contacts and persisted market/language/currency/unit preferences. Checkout performs market/carrier-aware validation; stale/incompatible addresses require explanation and correction. Never silently switch country, currency or address.

Return/replacement/dispute selects eligible line/quantity, reason, return vs replacement where permitted, validated evidence, RMA/label/instructions, carrier/inspection tracking, decision/refund/replacement status and escalation. Eligibility/deadlines are server-calculated from order, market, product and policy. Cross-border destination and payer are disclosed.

### 67.14 Notifications, guest cart, wishlist and alerts

Separate mandatory transactional/security alerts from optional marketing. Maintain per-channel email/SMS/WhatsApp/push consent, purpose, frequency, quiet hours, suppression, delivery/retry and audited consent changes. Critical fraud/security/order notices cannot be silently treated as marketing or suppressed where legally required.

Guest browsing/cart/checkout eligibility and verification/payment step-up require owner decision. Guest cart identifiers are high-entropy, scoped and expiring server-side; no sensitive personal/payment data in client storage or URLs. Merge deterministically by product/variant/offer and market; preserve valid quantities within limits, report unavailable/price-changed items, never overwrite account cart wholesale, and revalidate ownership/stock/price/reservations. Rotate session IDs at auth/privilege change, revoke guest tokens and prevent fixation/CSRF/cross-account leakage. Test concurrent tabs/devices and sign-out.

Wishlist, back-in-stock and price-drop alerts require opt-in, purpose/channel consent, frequency limits, unsubscribe, suppression and delivery audit. At send time recheck listing status, market eligibility, current price/stock and freshness; suppress discontinued, suspended, recalled or ineligible offers. Never promise stale price/availability.

### 67.15 Pricing waterfall, partial refunds and seller recovery

Use versioned deterministic pricing waterfall per market: offer/item price, item discounts, coupon/promotion allocation, shipping/handling, shipping promotions, taxes/fees, payable total and tender allocation. Store per-line seller/platform-funded discounts, coupon funding, shipping discount, tax, fees and rounding. Money uses integer minor units and documented currency rounding; never floating-point arithmetic.

Partial return/refund reverses original line allocations proportionally or by documented deterministic rule. Re-evaluate minimum-spend/free-shipping benefit only under approved policy; disclose retention/proration/recovery before purchase and in refund details. Refunds cannot exceed provider-permitted remaining refundable captured funds. Capture, provider settlement, seller payout and refund are distinct states. If seller funds have already been paid, valid refunds use ledger-managed seller recovery/offset or approved reserve policy; do not silently deny a legitimate refund solely because settlement occurred.

### 67.16 Cross-border and transaction failure invariants

Market/order policy defines re-shipping, RTO, return shipping, insurance/claim and customer/seller/platform responsibility; disclose fees before purchase or legally required point. Restock only after physical receipt, identity/quantity and condition inspection plus authorized disposition. Damaged, unsafe, recalled or quarantined stock cannot return to sale. Seller-managed vs platform/aggregator shipping distinguishes label-created from carrier-accepted/picked-up; tracks dispatch SLA, late/no tracking, cancellation and claims. Seller-performance calculations require correction/appeal.

Payment/checkout is a provider-aware idempotent state machine covering reservation success/payment failure, authorization/order persistence failure, capture/lost response, webhook before/after customer response, duplicate/out-of-order webhook, provider timeout with unknown outcome, cancellation/capture race and partial capture/refund. For ambiguous results, query/reconcile by provider reference/idempotency key before retry/final state. Never double-capture/refund, mark unpaid as paid or release committed stock incorrectly. Customer/seller views show truthful pending/failed/confirmed states and safe next steps; do not request repeat payment while outcome is unknown. Reconciliation queue records owner, age/SLA, evidence and audit. Provider settlement and seller payout are not order payment confirmation.

### 67.17 Migration compatibility and recovery

Use expand/contract migrations and backward-compatible schema/API changes. Backfills are idempotent, checkpointed, validated and observable; document read/write switch, safe window, old-field removal, migration version/checksum/status/actor/timestamps/evidence/recovery outcome. Test on sanitized staging at realistic scale. Destructive rollback after writes may be unsafe; document forward-fix/compensating recovery instead of promising rollback. Preserve data and audit evidence.

### 67.18 Traceability, approval and evidence

Every requirement maps to stable ID, source, market/phase, owner/decision, domain/journey, exact manifest paths, API/data contracts, acceptance test, status and evidence. Extend IDs to include GRV, MSG, TRU, DISC, CONS, SELLQ, MOB and REG alongside EXP, CAT, SHOP, ADM, INT, COM, FIN, ADV, MKT, SEC, OPS and QA. Complete the traceability matrix; prose does not prove implementation.

Before affected coding, record owner-approved decision, scope, effective date, config key, migration impact, tests, monitoring, rollback/recovery and sign-off in Section 47.10 and decision/manifest controls. Unresolved legal, entity, provider, tax, finance, market, residency, seller-liability or pilot-acceptance choices block dependent capability; do not guess or enable it.

## 68. Documentation reconciliation and version-control corrections (2026-11-29)

### 68.1 Section references

Section 51 exists in the current canonical document and contains recursive/unlimited taxonomy requirements; Section 22's “See Section 51” is valid in this repository revision. The note that the supplied draft ended at 48.16 refers to an older/different input snapshot and is not current repository fact. Keep Section 51 and its acceptance requirements.

### 68.2 QA gate count

Section 17 contains 16 numbered foundational gates plus item 17 consolidating expanded marketplace-integrity checks. The canonical suite is **17 gates**. Historical source material saying “16 mandatory gates” describes the original baseline; current QA and project controls must say 17 and include all gate-17 topics. Do not delete or treat gate 17 as optional.

### 68.3 Current-state snapshot

Section 39's snapshot rule remains mandatory: verify branch/commit, MASTER_STATE, actual files, tests and CI before any current-state claim. Requirements and traceability statuses do not prove implementation.

### 68.4 Cross-document integrity

Before coding, audit section links, gate counts, requirement IDs, exact manifest paths, phase boundaries and decision references across canonical requirements, traceability, manifest, master state, QA, security, architecture, data model, API contracts, dependency map, roadmap, release checklist, status and README. Correct broken links/counts/stale statements; distinguish historical provenance from current policy. Record audit and evidence in batch log.


### 68.5 Traceability ID registry requirement

For Section 67, assign stable individual IDs before implementation and expand each into a row with exact paths/tests/evidence. Minimum ID groups: EXP-01… (exporter/importer and evidence); CAT-01… (recursive taxonomy, schema and safety); SHOP-01… (seller/shop/warehouse); MKTADM-01… (new market/admin controls; distinct from existing ADM-01…ADM-31); PAYINT-01… (new regional payment/provider controls; distinct from existing INT-01…INT-11); COM-01… (payment/order state); FIN-01… (close/settlement/reconciliation); ADV-01… (ad disclosure/billing); MKT-01… (market activation/consumer disclosure); SEC-01… (support/WAF/AI budgets); OPS-01… (carrier/RTO/migration); QA-01…QA-17 (all 17 gates); GRV-01… (grievance); MSG-01… (thread/attachment safety); TRU-01… (IP/recall); DISC-01… (seller/product/order disclosure); CONS-01… (purpose/channel consent); SELLQ-01… (seller quality/probation/fair scorecards); MOB-01… (PWA/native decision); REG-01… (customs/sanctions/reporting). Avoid reusing IDs; keep source and status history.


### 68.6 Minimum individual requirement IDs for the Section 67 owner update

The following stable IDs are reserved for implementation planning; expand each into its own traceability row with exact manifest paths and tests. Keep historical IDs intact.

| Requirement ID | Scope |
|---|---|
| EXP-01 | Exporter/importer identities, registrations and liability evidence |
| EXP-02 | Export/import licenses, credentials and clearance references |
| EXP-03 | Origin, HS classification, customs declarations and document versions |
| EXP-04 | Order/invoice/shipment/export/payment/payout/FX/remittance reconciliation |
| CAT-01 | Recursive taxonomy with no fixed depth or sibling cap; cycle/resource safeguards |
| CAT-02 | Category attributes, eligibility and seller form/filter/SEO/sitemap inheritance |
| SHOP-01 | Seller warehouse/location identity, address, hours, pickup and carrier capability |
| SHOP-02 | Per-location SKU/variant stock ledger, safety stock, reservation and transfer |
| SHOP-03 | Allocation policy, split fulfillment and no location-level oversell |
| MKTADM-01 | Market activation evidence and legal register |
| MKTADM-02 | Consumer disclosure, grievance contact/SLA and market policy controls |
| PAYINT-01 | Provider capability/merchant entity matrix and payment adapter rules |
| PAYINT-02 | Regional payment rails, mandates, address/tax-ID validation and data transfer controls |
| COM-01 | Idempotent payment/order/reservation state machine and unknown-outcome reconciliation |
| COM-02 | Versioned pricing waterfall, integer minor units and line funding allocation |
| COM-03 | Partial refund, provider refundable limit and seller recovery/offset |
| FIN-01 | Financial period close, lock, reopen approval and no backdating |
| FIN-02 | Settlement batch import and gateway/bank/refund/payout reconciliation |
| FIN-03 | Exception queue ownership, SLA, evidence and resolution audit |
| FIN-04 | Chargeback representment deadlines, evidence, submission receipt and outcome |
| ADV-01 | Sponsored label, organic ranking separation, budget and billing transparency |
| MKT-01 | Market-specific consumer, seller/product, price-history and total-price disclosure |
| MKT-02 | Ranking explanation, dark-pattern review, data-use/fee bundling and annual obligations |
| SEC-01 | Ticket-bound masked support access and approved time-limited view-as controls |
| SEC-02 | WAF/bot/actor-aware rate limits, challenge/lockout and enumeration resistance |
| SEC-03 | AI request/token/cost budgets, schema validation, timeout and deterministic fallback |
| OPS-01 | Carrier label/void/pickup/manifest/acceptance and delivery evidence distinction |
| OPS-02 | RTO, claims, physical receipt/inspection and authorized inventory disposition |
| OPS-03 | Expand/contract migration, checkpointed backfill and forward recovery |
| QA-01…QA-17 | Individually numbered and independently evidenced gates; QA-17 includes expanded integrity topics |
| GRV-01 | Private grievance intake, deadline/SLA, escalation, resolution and applicable helpline process |
| MSG-01 | Buyer–seller thread and attachment tenant isolation, safety, reporting and retention |
| TRU-01 | IP/counterfeit/brand authorization claim, rights scope, evidence and counter-notice/appeal |
| TRU-02 | Repeat-infringer policy and proportionate substantiated enforcement |
| TRU-03 | SKU/variant/lot recall, sale pause, buyer notification and disposition evidence |
| DISC-01 | Seller/product legal disclosure and seller-of-record snapshot at checkout/order |
| DISC-02 | Order documents, private time-limited access and version binding |
| DISC-03 | Split-package milestones and line/quantity-based order completion/return |
| CONS-01 | Purpose/vendor/market affirmative consent and preference audit |
| CONS-02 | Transactional/security vs marketing channel preferences, suppression and delivery audit |
| SELLQ-01 | New-seller probation, risk thresholds, payout holds/reserves and appeal |
| SELLQ-02 | Seller scorecard minimum sample, fairness, correction and appeal |
| SELLQ-03 | Vacation/pause, existing-order access and offboarding obligations |
| MOB-01 | PWA/native app scope, rollout and explicit phase decision |
| REG-01 | Exact Incoterm rule/edition/named place, importer and landed-cost quote |
| REG-02 | Customs documents, cross-border return route/payer and quote validity/acknowledgement |
| REG-03 | Sanctions, embargo, dual-use and restricted-market screening source/review/appeal |
| REG-04 | Market-specific seller/platform tax/reporting obligations and filing evidence |
| REG-05 | Effective-dated category/lane/carrier eligibility; unknown mandatory attributes fail closed |


### 68.7 Global requirement ID collision correction (2026-11-29)
A follow-up traceability audit found that the initial Section 67 planning table reused `ADM-01/02` and `INT-01/02`, which already identify Admin Control Center modules and international readiness requirements in the earlier ledger. This violates the global uniqueness rule in 68.5. The new Section 67 IDs are corrected to `MKTADM-01/02` and `PAYINT-01/02`; existing `ADM-01…ADM-31` and `INT-01…INT-11` remain unchanged. Traceability and QA controls must use the corrected identifiers. QA-17 has one authoritative detailed traceability row; earlier Section 65–66 references are scope indexes, not duplicate ID assignments. No historical implementation evidence or feature status is changed.


## 69. Pilot operational readiness, reliability and release control

Section 69 defines the operational evidence required before a Phase 1 pilot is exposed to real customers, sellers or money. These are requirements, not proof that a service, runbook or production environment exists.

### 69.1 Service ownership and environment separation
- Every production service, scheduled job, queue, integration and critical data store has a named operational owner and backup owner, documented purpose, dependency map, escalation contact and supported hours.
- Keep development, test/staging and production environments separate. Production data, credentials, payment profiles, webhook secrets and customer documents must not be copied into development; use synthetic or properly sanitized data.
- Configuration is typed, validated, environment-scoped and auditable. Production secrets are stored in an approved secret manager, access is least-privilege, rotation/revocation is documented and no secret is committed, logged or exposed to client bundles.
- Define access review, staff offboarding, emergency access, break-glass reason/expiry and audit. Emergency access is reviewed after use.

### 69.2 Backup, restore and disaster recovery
- Identify authoritative data, backup scope, frequency, encryption, retention, storage/region, access roles, deletion policy and recovery dependencies for database, object/media storage, configuration, audit and required operational records.
- Owner and operations approve recovery point objective (RPO) and recovery time objective (RTO) for the pilot; do not invent universal values or claim them from a hosting provider's marketing.
- Backups are protected from ordinary application/admin deletion and tested for integrity. A successful backup job is not proof of recoverability.
- Perform a documented restore rehearsal into an isolated environment before pilot and at an owner-approved cadence. Record source backup/time, checksum or integrity result, restored version, elapsed recovery time, data-loss window, validation queries, failures and corrective actions.
- Test consistency across database records and associated media/files, indexes, queues and external provider references. Restore must not replay live payment/refund/payout side effects; reconcile external systems before resuming jobs.
- Define recovery order, decision authority, customer/seller communication, failover criteria and safe degraded mode. If approved RPO/RTO or restore evidence is absent, pilot launch is blocked.

### 69.3 Incident response and problem management
- Maintain incident severity definitions, detection/reporting channels, incident commander, technical/domain owners, legal/privacy/security escalation and customer/seller communication responsibilities.
- Runbooks cover at minimum: database unavailable/corrupt, payment/provider ambiguity, webhook backlog/signature failures, duplicate financial effect, data exposure, credential compromise, malware/unsafe upload, inventory oversell, seller payout failure, carrier outage and AI/search cost or abuse spike.
- Each runbook states detection signals, immediate containment, evidence preservation, safe disable/kill switch, recovery/reconciliation, communication, decision authority and post-incident validation.
- Security/privacy incidents include applicable notification assessment and deadlines owned by qualified counsel/privacy lead; do not hardcode a universal statutory clock.
- Record incident timeline, affected markets/tenants/orders, impact, actions, root cause, corrective/preventive actions, owner and due date. Conduct blameless post-incident review for material incidents and verify corrective actions.
- Exercise at least one tabletop or controlled recovery scenario before pilot; record participants, scenario, decisions, gaps and retest.

### 69.4 Observability, service objectives and alert hygiene
- Use correlation/trace IDs across browser/API, server action, database operation, queue/job, provider request/webhook, order, ledger and support case where applicable. IDs must not contain personal or payment secrets.
- Logs are structured, access-controlled, retention-limited and redacted. Never log passwords, OTP/PIN/CVV, full bank/card credentials, access tokens, secret webhook payloads or unmasked identity documents.
- Monitor service availability, latency/error rate, database/queue health, background-job lag, webhook age, payment unknown-outcome queue, inventory reservation failures, reconciliation age, backup freshness and security events.
- Each alert has severity, owner, actionable runbook, threshold rationale, test/heartbeat and suppression/escalation policy. Distinguish expected business declines from technical failures; prevent noisy alert floods.
- Define owner-approved service-level indicators/objectives (SLI/SLO), measurement window, error budget and alert thresholds for critical pilot journeys. Targets are explicit approved decisions, not arbitrary constants.
- Dashboards show source, timestamp/freshness, market/environment and denominator/sample size. Avoid unsupported success percentages from synthetic or incomplete data.

### 69.5 Release, rollback and feature-flag safety
- Releases identify exact commit, build artifact, environment, schema/config version, migrations, dependency changes, test results, approvers, release owner and known limitations.
- Use staged rollout/canary or a documented equivalent for risk-bearing changes when supported. Define smoke checks, health criteria, pause/abort triggers and post-deploy observation period.
- Feature flags are server-enforced and scoped by environment, market, seller cohort and capability as appropriate. A hidden UI alone is not a security or market gate.
- Define kill switches for new checkout/payment method, capture/refund/payout initiation, seller listing/market lane, AI search, upload and outbound notifications. Disable new activity without losing access to in-flight transactions, refund/dispute handling or audit.
- Database changes use expand/contract and compatible application versions; destructive rollback after writes requires forward-fix/compensating recovery. Never promise rollback that would erase valid financial or customer activity.
- Verify release artifact and configuration, run smoke tests, check monitoring/alerts and record release outcome. Failed release requires documented containment and recovery.

### 69.6 Pilot acceptance, stop conditions and exit review
- Define a pilot charter before activation: approved market/legal entity/role, category/lane scope, seller/customer cohort, order/volume limits, operating hours, support coverage, responsible owners, start/end/review dates and customer communication.
- Owner, product, engineering, operations, security/privacy, finance and legal/provider reviewers approve the acceptance plan appropriate to the market and capability.
- Define measurable acceptance criteria before pilot for critical journey completion, checkout/payment ambiguity, order/stock correctness, refund/return handling, seller onboarding/fulfillment, grievance response, reconciliation, availability/latency, accessibility, security findings and support capacity. Numeric thresholds require owner approval and recorded rationale.
- Define immediate stop/disable conditions, including unexplained financial variance, duplicate capture/refund, tenant/privacy breach, unsafe/recalled/restricted offer, inability to reconcile provider outcome, failed restore readiness, unstaffed critical queue or material security incident.
- During pilot, review daily/owner-approved cadence: incidents, customer/seller complaints, payment/reconciliation exceptions, failed/late shipments, inventory variance, support backlog, risk/fraud, service objectives and cost.
- Pilot exit requires evidence review, unresolved-risk disposition, corrective-action owners/dates, legal/provider/accounting sign-off, explicit go/no-go decision and approved scope for expansion. A successful demo or green CI is not pilot acceptance.

### 69.7 Accessibility, performance and customer journey evidence
- Critical pilot journeys receive keyboard-only, screen-reader, focus order, contrast, zoom/reflow, error recovery and mobile responsive review. Target WCAG 2.2 AA as the product accessibility baseline; record exceptions, impact, owner and remediation date, and obtain any required market/legal review.
- Establish owner-approved performance budgets for key pages and server journeys using representative low/mid-range devices, network conditions and realistic data. Record method, percentile, environment and results; do not claim performance from local development alone.
- Validate loading, empty, stale, denied, error, retry and offline/degraded states for customer, seller and admin journeys. Critical actions explain outcome and next safe step.
- Accessibility/performance defects affecting purchase, payment, privacy, complaint or seller fulfillment block pilot unless a documented, approved exception is lawful and safe.

### 69.8 Operational evidence register
- Store runbooks, restore reports, incident exercise results, alert tests, release records, pilot metrics and sign-offs in an access-controlled evidence location with version, owner, timestamp, environment/commit and retention.
- Link evidence to OPS-04…OPS-09, relevant QA gates, exact manifest paths and release record. Mark each requirement not implemented, implemented-unverified or verified using the status definitions in Section 63.1.
- Evidence must be reproducible and must not include unnecessary personal data or secrets. Missing evidence means the gate is pending, not implicitly passed.


## 70. Revision review: remaining high-impact requirements and acceptance precision (2026-11-29)

This section records additional requirements from the owner's latest revision that were not fully explicit in the earlier summaries. It does not replace Sections 39, 41.7, 43, 46.8, 47.9–47.12, 48.1–48.17, 67 or 69. Where behavior is already specified there, those sections remain authoritative; this section closes the remaining gaps below. Requirements are target-only until implemented and evidenced.

### 70.1 Revision disposition and source-of-truth rules
- Section 47.9 is the single Phase 1/Phase 2 boundary. Section 47.10/47.12 is the owner decision register; unresolved decisions block dependent coding or activation. Section 39 is a dated snapshot and requires a fresh branch/commit, MASTER_STATE, file and CI/test check before any current-state claim.
- The latest owner revision's detail is mapped to existing canonical sections rather than duplicated: recursive taxonomy §51; AI metric correction §41.7; seller finance vs customer stored-value wallet §43; module mapping §46.8; international/financial/seller/customer operations §§47–48 and 67; operational readiness §69.
- Section 17 and active project controls use 17 QA/security gates. Older 16-gate wording in source material is historical provenance only. Every gate and each composite QA-17 subtopic requires its own evidence; lint/build/CI is not marketplace acceptance.

### 70.2 Canonical product merge/split and identity integrity (CANON-01)
- Canonical catalogue products remain distinct from seller-owned offers/listings, SKUs, variants, inventory and immutable order-line snapshots. A canonical product merge or split must never transfer seller ownership or rewrite historical order, invoice, price, review, return or financial records.
- Admin merge/split requires permission, reason, duplicate/identity evidence, impact preview, affected offer/variant/reference counts, explicit confirmation, audit, canonical survivor/alias mapping and redirect/search-index/cache update plan. Preserve old identifiers and resolvable history.
- Split must assign existing offers/variants to the correct resulting canonical product without duplication, orphaning or silent attribute loss. Merge/split must be idempotent where retried and use optimistic version checks.
- Provide validation and a safe rollback before dependent writes; after irreversible downstream writes, use documented forward recovery/compensating changes. Acceptance covers preview, unauthorized actor, conflicting edits, duplicate retry, redirects, seller ownership, catalogue/search consistency and unchanged historical snapshots.

### 70.3 Bulk import/export spreadsheet and file safety (BULKSAFE-01)
- CSV/API bulk jobs retain the staged validation, preview, explicit confirmation, idempotency, row diagnostics and atomic-per-row/all-or-nothing policy in §48.5. Add file/parser limits, safe encoding, duplicate detection, resumable/checkpointed job status and auditable downloadable results.
- CSV exports must neutralize spreadsheet formula injection for untrusted cells (including values beginning with formula-triggering characters after leading whitespace/control characters). CSV quoting alone is not sufficient. XLSX exports, if supported, must write untrusted values as text cells, not formulas.
- Imports must not execute macros, formulas, external links or embedded content. Validate file type/content, size, encoding, headers, schema version and ownership; quarantine malformed/hostile files and protect export endpoints with role, scope, rate and audit controls.
- Acceptance covers formula-injection payloads, malformed/oversized files, duplicate/replayed jobs, partial row failure, cross-seller identifiers, permission denial, resume/retry and output integrity.

### 70.4 Versioned price rules and price-history evidence (PRICERULE-01)
- Price rules require immutable versions and effective-from/effective-to dates, market/currency eligibility, quantity tiers/MOQ where applicable, seller/platform funding, promotion stacking scope, status and audit. Historical orders use the rule/version and price allocation snapshot that applied at purchase.
- Price changes and prior-price/discount claims must use the approved market source and calculation window; preserve evidence and display eligibility. Do not retroactively rewrite historical price evidence or imply a discount without substantiation.
- Cache/index invalidation and checkout revalidation must respect rule version and effective time. If price, currency, market or mandatory fees change after cart review, require customer acknowledgement before payment.

### 70.5 B2B procurement and credit boundary (B2B-01)
- If approved for a later phase, support organization accounts with tenant-isolated membership/roles, RFQ, quote versions/expiry, purchase orders, MOQ/quantity tiers, negotiated price eligibility, approval history and order conversion.
- Credit terms, net payment, financing, credit limit, collections and seller financing remain separately gated by owner, legal, accounting and provider approval. Do not expose credit/PO menu actions unless their workflow is operational and authorized.
- Acceptance covers organization isolation, quote expiry/price change, PO approval, role separation, credit-disabled behavior and immutable order/financial snapshots.

### 70.6 Support SLA and case lifecycle (SUPPORT-SLA-01)
- Support cases require configurable priority, queue/assignee, market/business calendar, first-response and resolution clocks, applicable statutory/contract deadlines, pause reasons, escalation, reopen/close rules, breach reporting and customer-visible next-update expectations.
- Clock definitions, holidays, time zones and pause conditions are versioned and owner-approved. Statutory grievance deadlines override ordinary support targets; do not invent one global deadline.
- Acceptance covers deadline calculation, out-of-hours receipt, reassignment, escalation, reopen, breach, privacy/tenant isolation, audit and unresolved-case launch blocking where applicable.

### 70.7 Feature flags and API/integration lifecycle (PLATFORM-CTRL-01)
- Provide server-enforced, auditable feature flags/kill switches scoped by environment, market, provider, method, category and cohort where appropriate. Flags cannot bypass authorization, legal holds, financial invariants, retention or committed-order obligations. Emergency disable must preserve in-flight payment/refund/reconciliation and customer support paths.
- API/integration lifecycle includes versioning, compatibility/deprecation notice, owner, OAuth scope least privilege/revocation, provider sandbox fixtures, contract tests, webhook signature validation, idempotent delivery, dead-letter visibility, controlled replay and retirement handling for in-flight events.
- Acceptance covers flag propagation/failure, unauthorized flag changes, old/new API compatibility, token scope/revocation, duplicate/replay/dead-letter recovery, provider retirement and safe disable during in-flight transactions.

### 70.8 Event taxonomy and analytics governance (EVENT-01)
- Define event owner, stable name/version, schema, source/trigger, actor/tenant scope, purpose/legal basis, consent requirement, deduplication key, retention, lineage, quality checks and reconciliation source for each event used by analytics, ranking, advertising, operations or financial reporting.
- Consent withdrawal and market policy must suppress nonessential analytics/advertising events at collection and downstream use as applicable. Transactional/security events remain purpose-limited and must not be repurposed as marketing without lawful consent.
- Analytics totals must reconcile to authoritative source records; distinguish estimated, delayed and finalized metrics. Acceptance covers duplicate/missing events, schema evolution, consent withdrawal, tenant isolation, retention/deletion and lineage/reconciliation.

### 70.9 Explicit pilot acceptance package
- Before pilot go/no-go, assemble one evidence package linked to the approved market/entity and tested commit: signed applicable Section 47.10/47.12 decisions; Section 47.9 Phase 1 scope and disabled-path inventory; market/legal/provider/accounting approvals; critical customer/seller/admin journey results; all applicable QA-01…QA-17 evidence; security/privacy/accessibility/performance review; backup/restore and migration recovery; support/grievance and incident runbooks; monitoring/alert ownership; financial reconciliation/period-close evidence; and named stop/exit/recovery authority.
- Record test environment, dataset/workload, test version, result, defect/risk, owner, due date, approval and evidence location. A missing or failed critical item blocks launch or requires a documented authorized exception with scope, expiry and compensating control. Documentation, a demo or green CI alone cannot satisfy the package.



## 71. Dynamic, personalized and Admin-controlled storefront (owner request 2026-11-30)

This section records the owner's 30-feature dynamic storefront inventory. All 30 are accepted into target product requirements, but this requirements update does not claim implementation or authorize all-at-once development. Section 47.9, exact-path manifest approval and dependency readiness remain controlling.

### 71.1 Storefront Experience Manager and configuration contract
- The storefront must be data/configuration-driven so routine merchandising does not require code edits. A future Storefront Experience Manager in Admin Control Center must let authorized admins create, edit, preview, validate, schedule, publish, pause, duplicate and roll back configurations.
- Each homepage placement is independently configurable: stable section key; enabled state; title/description; order/placement; layout; audience/market/device; source mode (automatic, rule-based, curated); eligible categories/brands/products; item limit; schedule/time zone; campaign/UTM rules; fallback/empty state; and view-all label/destination.
- Lifecycle: draft → validated preview → approved/published version → scheduled/active → expired/paused/rolled back. Publishing requires server-side authorization, validation, optimistic versioning, audit trail and cache invalidation. Public rendering reads only validated published configuration.
- Server-enforced feature flags must be auditable and scoped by environment, market, currency, provider, method, category and cohort where applicable. Flags cannot bypass authorization, legal/consent, listing eligibility, price, stock, financial or transaction invariants. Emergency disable must preserve in-flight payments/refunds/reconciliation, committed orders and support paths.
- Invalid, stale, empty or unavailable sources must hide the section, use an approved fallback or show an honest empty state. Never fabricate products, stock, sales, ratings, reviews, savings, delivery dates, customer activity or popularity.

### 71.2 Header and navigation dynamics (features 1–6)
1. Geo-targeted announcement bar: choose shipping thresholds, currency and regional promotions from approved market configuration. Avoid precise location without permission; allow manual market/PIN selection.
2. Predictive search: debounced, validated suggestions for queries, categories, brands and eligible products, optionally including trending queries and instant previews. Ground results in current searchable catalogue and listing/market eligibility.
3. Personalized navigation: optionally rank top-level categories using consented, bounded affinity signals. Preserve a stable default order, user control and accessible navigation; personalization never changes authorization or hides essential categories.
4. Live cart/wishlist counters and mini-cart: use actual session/account state, reconcile guest/account merges safely and prevent stale or cross-account data.
5. Dynamic account/loyalty widget: show points/tier only from authoritative services. Guest sign-in offers must be tied to valid promotions and terms. Loyalty requires a separately approved rewards/ledger design.
6. Store locator/delivery estimator: use user-entered or consented PIN/ZIP and configured stores/warehouses. Show serviceability, stock and delivery estimates only from approved inventory/shipping data, with qualification/freshness and fallback.

### 71.3 Above-the-fold and promotional dynamics (features 7–11)
7. Audience-segmented hero for approved guest/new/returning or other non-sensitive segments, with frequency and consent controls.
8. UTM/ad-matched hero from validated campaign parameters and approved content; sanitize inputs, prevent reflected injection and use generic fallback.
9. Scheduled promotional carousel with explicit start/end instants, time zone, priority, market and eligibility; prevent expired or overlapping campaign errors.
10. Weather/season banner: calendar/market season rules may work without weather. Weather targeting requires approved provider, disclosed/consented location basis, freshness/cache policy and provider-failure fallback.
11. Dynamic category grid using approved taxonomy and documented performance/affinity windows, minimum-data thresholds and admin overrides.

### 71.4 Personalized product sections (features 12–17)
12. Recently viewed/continue shopping from first-party session/account history with retention, privacy and clear-history controls where required.
13. Recommended for you from approved catalogue/customer signals, market/listing eligibility and bounded model/rule policy; no fabricated products or unsupported AI claims.
14. Inspired by browsing: category/attribute-similar alternatives, excluding unavailable, blocked or ineligible listings.
15. Buy it again/replenishment from completed order lines; exclude cancelled/refunded/recalled/unsafe items and avoid unsupported consumption assumptions.
16. Complete the look/frequently bought together from curated or statistically supported complementary/co-purchase data; recalculate actual cart prices.
17. Abandoned-cart reminder from real persisted cart state, consented channel, frequency caps, expiry and valid discount eligibility; prevent account leakage and unsolicited messaging.

### 71.5 Real-time merchandising and inventory feeds (features 18–23)
18. Best sellers ranked from reconciled eligible completed-sale metrics over an explicit rolling window; define returns, cancellations, fraud and market scope.
19. Trending/most wishlisted from governed view/click/wishlist events with deduplication, bot/abuse filtering, time window and minimum sample size; distinguish trending from wishlisted.
20. New arrivals from authoritative publication timestamps and configured period.
21. Back in stock from real restock events; verify listing is purchasable before display or opted-in notification.
22. Low stock/selling fast from actual available-to-sell inventory or measured sales velocity and configured thresholds; no false scarcity.
23. Price-drop/clearance from versioned effective price rules and substantiated reference-price/discount policy (Section 70.4); record clearance eligibility and funding.

### 71.6 Urgency, gamification and engagement (features 24–26)
24. Flash deals/deal of the day from scheduled campaigns, eligible SKUs, authoritative price/stock and server-calculated end time. Expiry stops the offer; no reset or false urgency.
25. Spin-to-win/dynamic offer popup only with approved coupon rules, clear eligibility/terms, required odds disclosures, consent, accessible controls, frequency caps, abuse prevention and server-side redemption validation. Do not block essential content or manipulate users deceptively.
26. Bundle builder/tiered discount bar calculates bundle eligibility, quantity tiers, shipping/savings progress and final price server-side from current cart, market and promotion rules; disclose exclusions and revalidate at checkout.

### 71.7 Social proof and content dynamics (features 27–30)
27. Live purchase ticker uses genuine recent order events only; aggregate/anonymize location, obtain required consent, suppress small cohorts and never reveal names, precise location or order IDs. Disable if privacy-safe data is unavailable.
28. Shoppable UGC/social gallery requires approved platform integration, rights/consent, moderation, attribution, removal/expiry and safe media processing. No unauthorized scraping or republication.
29. Verified reviews/top-rated feed uses actual order linkage for verified status, defined eligible review counts/averages, moderation and anti-fraud. No synthetic review/rating claims on live storefront.
30. Dynamic blog/buying-guide feed uses published reviewed content mapped to categories/brands and approved audience/market, respecting editorial schedule, freshness, accessibility and SEO.

### 71.8 Admin operations and acceptance
- Admin independently configures each feature's source, section order, audience/market, schedule, eligibility, limits, fallback and activation. Categories and Browse by brands remain separate independently editable sections.
- Preview must identify market/audience/device and distinguish preview from live data. Publish validates links, media, campaign dates, product/listing status, price/inventory dependencies and accessibility; record actor, reason, old/new version and rollback.
- Personalization, analytics, advertising, weather and social integrations follow consent, purpose limitation, retention and vendor controls in Sections 48, 67 and 70.8. Provide a default non-personalized experience when consent/signals are absent.
- Acceptance includes independent feature toggles; role-protected versioned config; correct scheduling/expiry; safe stale-source fallback; server-enforced audience/market boundaries; authoritative products/prices/stock; customer isolation; accessibility/privacy/security; deduplicated/auditable events; no deceptive urgency or fabricated social proof; and safe kill switches for in-flight obligations.
- Feature inventory: 30/30 requirements recorded. Each remains not implemented unless separately evidenced in manifest, traceability, tests and current-state snapshot. Section 71 selects no vendors, approves no market/legal activation, adds no dependencies or application paths, and authorizes no code.

## 72. Admin-governed authentication methods (owner decision — 2026-11-30)

Manticore shall support a provider-adapter approach for multiple authentication methods. The platform owner has directed that Google sign-in, mobile/phone sign-in and other commonly used methods be supported as compatible options, while **only authorized administrators decide which methods are enabled and offered to customers**. A customer may select among the methods currently enabled by the administrator; a customer, seller or unprivileged staff member cannot enable a provider or change authentication policy.

### 72.1 Authentication method catalogue

Plan for provider-independent support of:
- Google OAuth sign-in.
- Phone/mobile number with SMS one-time code.
- Email one-time code (OTP).
- Apple OAuth sign-in.

The owner explicitly removed email magic link, email/password, passkeys, Microsoft and Facebook on 2026-11-30. Do not reintroduce these without a new owner decision.

The list is a capability target, not a statement that every provider is installed, configured or operational. Do not add unsupported/unsafe methods merely to claim “all methods.”

### 72.2 Admin-only method policy

Admin authentication settings must be permissioned and server-enforced. An authorized admin can enable/disable a method, control its customer-facing availability and ordering, and see readiness/status. Changes require re-authentication or step-up for sensitive security settings, validation, audit actor/time/reason, safe preview and rollback. No client-side role or hidden UI is authorization.

A method can be offered only when its provider credentials, callback/domain configuration, sender/OTP service, verification/recovery flow, rate limits, abuse protections, monitoring and required market/legal review are configured and tested. “Enabled” without readiness must fail closed and display a non-secret configuration status. Secret values must be stored in deployment secret management or a dedicated secure credential facility, never in ordinary admin settings, source control, browser storage, logs or chat.

### 72.3 Identity and privilege invariants

All methods resolve to one canonical UserAccount through verified provider subject/email/phone linking rules. Do not silently merge accounts based only on an unverified matching email or phone. Phone and email must be verified before being used for account recovery or sensitive notifications. Registration defaults to customer access. Seller access requires approved seller onboarding; administrator access requires controlled out-of-band grant/assignment. Authentication method selection never grants role, shop ownership or market permissions.

### 72.4 Security and rollout gates

Before any method is activated: define unique provider identity keys; CSRF/state/nonce and callback validation; session rotation/revocation; provider sign-in and OTP send/verify attempt limits and progressive backoff; account enumeration resistance; recovery and factor-change alerts; audit and incident response; privacy/consent/retention; provider outage and fallback behavior; automated tests for linking, takeover and privilege escalation; and owner browser/mobile accessibility acceptance. Deploy initially disabled, test in non-production, then enable only through admin policy after all readiness gates pass. This section records product direction; exact code paths, providers, credentials and production activation require separate manifest approval and evidence.


<!-- 2026-12-01: audit-derived additions; existing phase authority and owner decisions preserved. -->
## 73. Advanced Customer Shopping and Order Experience (2026-12-01)

### CX-EXT-01 — Guest checkout and order access
- Phase/decision: Candidate; decision required under §47.12, not a pilot default.
- Requirement and acceptance: If approved, guest orders use verified contact and expiring, purpose-bound access; conversion to an account requires verified ownership, explicit consent and conflict-safe linking. Prevent enumeration and cross-account access; test expired links, duplicate checkout and account collisions.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### CX-EXT-02 — Direct checkout and saved cart items
- Phase/decision: Phase 2 candidate.
- Requirement and acceptance: Buy Now uses the same authoritative quote, market, inventory, promotion and checkout validation as ordinary cart checkout; preserve existing cart unless explicitly changed. Save for later preserves selected variant and offer identity, revalidates eligibility and price on restoration. Test invalid stock, price change, duplicates and guest/account merge.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### CX-EXT-03 — Gift orders and shopping lists
- Phase/decision: Phase 2 candidate.
- Requirement and acceptance: Optional gifts include wrapping/message, itemized fees, gift receipt without inappropriate prices, recipient privacy and safe returns. Named private-by-default lists support organize/share/revoke; shared views expose only authorized public eligible data. Test consent, revocation, unavailable items and refunds.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### CX-EXT-04 — Order amendments
- Phase/decision: Pilot: specify allowed address corrections; other amendments candidate.
- Requirement and acceptance: Define per-state, per-line, per-actor allowed edits with preview, cutoff, carrier feasibility, fresh quote, stock reservation, financial delta and consent. Never rewrite original order/ledger snapshots; use versioned amendment/events. Test races with dispatch, price change, payment failure, tax recalculation and unauthorized changes.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### CX-EXT-05 — Sizing, custom items and advanced media
- Phase/decision: Category-dependent candidate.
- Requirement and acceptance: Provide validated measurement guides/units, seller-specific size charts, accessible captions/alternatives for optional product video/360-degree media. Custom orders require validated personalization, preview/proof acceptance, privacy, lead times and explicit cancellation/return policy; no arbitrary unsafe attachments. Test missing data, unsupported category, accessibility and media rights.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 74. Product Identification, Offer Selection and Catalogue Interoperability (2026-12-01)

### CAT-EXT-01 — Standard product identifiers
- Phase/decision: Pilot where applicable to activated categories; advanced external verification gated.
- Requirement and acceptance: Store type, normalized value, provenance, issuer and category-specific exemptions for GTIN/EAN/UPC/ISBN and MPN/brand where relevant. Validate format/check digits where applicable; never fabricate IDs or treat unverified identifiers as authoritative matches. Reuse CANON-01 merge/split and seller offer isolation. Test leading zeros, invalid codes, exemptions, collisions and conflicting evidence.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### CAT-EXT-02 — Offer selection and comparison
- Phase/decision: Pilot if multiple offers are displayed; enhanced comparison candidate.
- Requirement and acceptance: Separate canonical product, variant and eligible seller offers. Define explainable default offer selection, eligibility and sorting using price/total cost, condition, fulfillment and other approved policy; distinguish paid placement and avoid hidden favoritism. Show seller identity, other eligible offers, warranty and delivery differences. Test ties, stale stock, market changes, suspended seller and paid/organic separation.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### CAT-EXT-03 — Condition grading and bundles
- Phase/decision: Pilot where relevant; bundle composition gated.
- Requirement and acceptance: Define controlled condition grades and required evidence/disclosures by category, including refurbishment and open-box distinctions. For approved bundles model component quantities, inventory availability, reservations, pricing and partial returns without double-selling components. Test condition mismatch, component shortage, concurrent purchases and recall.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### CAT-EXT-04 — Product feeds and interoperability
- Phase/decision: Phase 2 candidate, or required for approved integration.
- Requirement and acceptance: Version mappings, identifiers, locale/market/currency, ownership and eligibility for export/import feeds; support validation, incremental/full sync, rejected rows, last-success freshness, safe removal and reconciliation. No secrets in feeds. Test stale/deleted offers, retries, duplicate external IDs, restricted listings and cross-tenant leakage.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 75. Advanced Seller Operations and Inventory Management (2026-12-01)

### SEL-EXT-01 — Resumable onboarding and agreements
- Phase/decision: Pilot baseline.
- Requirement and acceptance: Seller applicant sees required evidence by entity/market, progress and actionable non-sensitive missing-information feedback, save/resume, submission receipt, status and appeal path. Version seller agreements and fee terms with authorized signer, acceptance evidence and effective dates; material changes require applicable notice/acceptance. Preserve historic order and finance obligations. Test incomplete, stale, concurrent and foreign applications, rejection and resubmission.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### INV-EXT-01 — Physical stocktaking and discrepancies
- Phase/decision: Pilot minimum controlled reconciliation; automation Phase 2.
- Requirement and acceptance: Support authorized count sessions per SKU/location, expected versus counted quantity, reason, approval threshold and append-only adjustments. Respect outstanding reservations and custody; never directly overwrite stock around ledger. Test simultaneous sales, repeat counts, rejected adjustment and reconciliation.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### INV-EXT-02 — Expiry, serial/lot and allocation
- Phase/decision: Mandatory when activated category requires it; advanced allocation gated.
- Requirement and acceptance: Extend §49.4 and §67.9 with receiving/lot/serial, expiry date, quarantine, disposition, sale cutoff and affected order traceability. Select approved FIFO/FEFO only where appropriate; prevent unsafe/expired stock allocation. Test expired or recalled lots, returns, concurrent allocation, transfer and negative stock.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### SEL-EXT-02 — Seller procurement and profitability
- Phase/decision: Phase 2 candidate.
- Requirement and acceptance: Optional supplier purchase orders, receiving, replenishment and seller-private costs/margins; distinguish estimated and reconciled margin and exclude sensitive costs from public data/other sellers. Approval, currencies and correction policies versioned. Test partial receipt, duplicate import and tenant isolation.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### SEL-EXT-03 — Operating calendar and sales channels
- Phase/decision: Calendar pilot where used for promise; multichannel candidate.
- Requirement and acceptance: Configure timezone, holidays, handling time, order cutoffs and capacity. External sales-channel integration requires explicit inventory authority, idempotent updates, freshness limits, conflict handling and kill switch; never assume remote stock is current. Test DST, holiday cutoff, stale feed and oversell prevention.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 76. Extended Shipping, Collection and Fulfillment Experience (2026-12-01)

### SHIP-EXT-01 — Delivery promise and packaging
- Phase/decision: Pilot baseline for supported fulfillment.
- Requirement and acceptance: Calculate estimate from verified serviceability, seller handling/cutoff, holidays, shipment dimensions/weight and carrier capabilities; show freshness and uncertainty. Preserve quote and shipment snapshots; communicate delay and avoid fabricated ETA. Test split packages, oversize, unsupported lane and provider outage.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### SHIP-EXT-02 — Delivery appointments and collection
- Phase/decision: Phase 2 candidate; no own fleet implied.
- Requirement and acceptance: Optional capacity-checked time slots, click-and-collect, pickup points and lockers use approved seller/carrier capability, verified pickup authority, collection expiry, rescheduling and noncollection handling. Protect delivery instructions and access codes. Test expired slot, cancellation, wrong recipient, no-show and refunds.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### SHIP-EXT-03 — Shipment claims and special handling
- Phase/decision: Pilot safe manual exception handling; advanced automation gated.
- Requirement and acceptance: Define lost/damaged parcel evidence, custody, claim deadlines, carrier compensation/insurance, customer remedy independent of carrier reimbursement where required, and finance reconciliation. Special handling (temperature, fragile, hazardous, oversized) enabled only with verified carrier/category eligibility and legally approved controls. Test missing scans, duplicate claims, damage, RTO and blocked lane.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 77. Financial Documentation and Commercial Agreement Governance (2026-12-01)

### FIN-EXT-01 — Invoice and correction integrity
- Phase/decision: Pilot where legally applicable.
- Requirement and acceptance: Define document type, issuer, entity/market-specific sequence, uniqueness, timestamps, tax identity, currency/rounding, issue/void/correction rules, immutable source snapshots and access. E-invoice registration/submission, acknowledgments, credit/debit notes and tax exemptions only under applicable approved law/provider rules. Test duplicates, failed submission, partial refund, period lock, export and document isolation.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### FIN-EXT-02 — Contract and refund exceptions
- Phase/decision: Pilot baseline; market/provider decisions required.
- Requirement and acceptance: Version commission/fee agreements and approval limits; enforce finance separation of duties, reason/evidence and immutable audit. When original refund instrument unavailable, resolve via approved provider/legal procedure with beneficiary verification, anti-fraud review, reconciliation and customer notice; no discretionary redirection or double refund. Test stale contract, unauthorized approval and duplicate recovery.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### ADS-EXT-01 — Additional advertising charge formats
- Phase/decision: Phase 2 candidate; no billing authorization.
- Requirement and acceptance: Cost-per-view or performance charging requires approved creative format, qualifying view/conversion definition, viewability/attribution, deduplication, invalid traffic controls, budgets, advertiser terms, accounting and refund/credit policy. Preserve §41.5; do not enable until tested and approved. Test bots, duplicates, budget exhaustion, attribution corrections and spend-stop.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 78. AI Governance, Personalization and Model Lifecycle (2026-12-01)

### AI-EXT-01 — Model and prompt change control
- Phase/decision: Required before relevant AI activation.
- Requirement and acceptance: Maintain approved model/provider/prompt/config registry, allowed input/output, owner, intended use, data and cost limits, evaluation set and versioned acceptance. Assess provider changes/retirement, regression, multilingual/transliteration/mixed-language input, latency, unsafe output and deterministic fallback. No model may invent facts or perform purchases/privileged mutations. Test model swap, outage and injection.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### AI-EXT-02 — AI data and feedback lifecycle
- Phase/decision: Required before relevant AI activation.
- Requirement and acceptance: Minimize/redact input; prohibit unnecessary personal data, secrets or private tenant records. Document vendor retention, processing locations and training-use policy; disallow unapproved secondary training use. Collect optional privacy-safe relevance feedback with deletion/retention and abuse controls; monitor drift and recurring errors. Test redaction, revoked consent, cross-tenant queries and degraded provider.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### AI-EXT-03 — Personalization and human oversight
- Phase/decision: Required for activated personalization/AI suggestion flows.
- Requirement and acceptance: Provide understandable personalization controls, clear/reset where applicable, stable nonpersonalized fallback and explanation without revealing sensitive inference. Distinguish AI-generated suggestions from approved records; human confirmation for consequential publication/config changes. Test opt-out propagation, insufficient data, stale recommendations and unauthorized edits. Preserve §1 exclusions and §71 eligibility.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 79. International Regulatory and Category Compliance (2026-12-01)

### REG-EXT-01 — Market regulatory register
- Phase/decision: Pilot for selected market; every later market before activation.
- Requirement and acceptance: Maintain dated jurisdiction/category/entity/actor applicability, authoritative source, effective date, responsible owner, UI/API/data controls, evidence, review cadence and change impact. Assess consumer/platform obligations, product safety, accessibility, privacy/transfer, tax reporting and applicable environmental/packaging/producer responsibilities. No universal law or assumed legal conclusion; qualified review required. Test changed rule, missing mandatory disclosure, expired evidence and disabled market/category.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### REG-EXT-02 — Minor and age-restricted eligibility
- Phase/decision: Mandatory where applicable; no unsupported categories.
- Requirement and acceptance: Define approved account eligibility and child/minor privacy policy, age verification proportionate to law/category, minimal evidence, privacy-preserving provider and review/appeal. Prevent restricted access/purchase where verification missing or expired; no sensitive inference or unnecessary identity retention. Test unknown age, failed verification, consent and access/deletion.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### REG-EXT-03 — Agreement, accessibility and product responsibility
- Phase/decision: Pilot where applicable.
- Requirement and acceptance: Version localized customer/seller terms and policy notices; preserve acceptance and effective version, separate marketing consent, provide accessible legal/support and accessibility feedback. Require applicable responsible-party/importer/safety evidence, environmental claim substantiation and reporting/filing correction process. Test changed terms, revoked evidence, inaccessible notice and missing required product data.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 80. Enterprise Security and Identity Lifecycle (2026-12-01)

### SEC-EXT-01 — Security standards and browser controls
- Phase/decision: Pilot risk-based baseline.
- Requirement and acceptance: Map applicable OWASP ASVS and NIST SSDF controls to evidence and accountable owners; choose versions at implementation. Define CSP, transport security/HSTS where appropriate, framing, secure cookies, CSRF, redirect and cache isolation; test configured origin, injection, secret leakage and browser behavior. No compliance claim based on mapping alone.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### SEC-EXT-02 — Supply chain, infrastructure and disclosure
- Phase/decision: Pilot baseline proportional to risk.
- Requirement and acceptance: Extend §49.1 with dependency provenance/integrity, SBOM or equivalent, risk-based static/dynamic analysis, verified build artifacts, scoped deployment identities and auditable infrastructure changes. Provide monitored vulnerability reporting and remediation workflow. Non-waivable authorization, secret, privacy and financial integrity controls cannot be exception-bypassed. Test tampered artifacts, vulnerable dependency, emergency patch/rollback and unauthorized deployment.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### SEC-EXT-03 — Identity and session lifecycle
- Phase/decision: Pilot prerequisite; §72 four methods only.
- Requirement and acceptance: Verified link/unlink and conflict resolution require recent authentication, identity proof, notifications and recovery; never silently merge accounts or remove last verified recovery path. Define session inventory, expiry, rotation, server-side revocation, sign-out-all, and ordering of revocation vs sensitive/tenant mutations including in-flight operations. Test race, replay, stolen session, suspended account and cross-provider takeover.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### SEC-EXT-04 — Administrator lockout prevention
- Phase/decision: Required before auth activation.
- Requirement and acceptance: Prevent unsafe removal of last effective administrator authentication/recovery path; require independent recovery plan, approved controlled out-of-band bootstrap and safe disabled-state transitions. Validate recovery, outage, policy rollback and monitoring; don't use bootstrap as recurring bypass or self-grant. Test last admin/method, revoked grants, provider outage, stale revision and break-glass audit.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 81. Automated Quality Assurance and Regression Protection (2026-12-01)

### QA-EXT-01 — Visual, navigation and accessibility regression
- Phase/decision: Pilot critical flows; expand per milestone.
- Requirement and acceptance: Maintain approved browser/device and responsive matrix, deterministic visual baselines, accessible keyboard/screen reader/manual checks, route/deep-link and broken-link testing. Review intentional changes rather than blindly update snapshots. Test customer/seller/admin and loading/error/empty states; respect §33/49.6.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### QA-EXT-02 — Performance, resilience and synthetic journeys
- Phase/decision: Pilot critical flows.
- Requirement and acceptance: Define measured performance budgets and regressions for key pages/APIs/search; exercise load, provider/network failure, retries, transaction rollback and restore. Synthetic monitoring uses isolated authorized test records, never triggers live money or notifications; alert with owner and runbook. Test degraded flows and recovery without false success.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### QA-EXT-03 — Architecture, data and coverage verification
- Phase/decision: Continuous from development.
- Requirement and acceptance: Automate feasible checks for forbidden imports, tenant/ownership boundaries, orphaned/inconsistent records, schema migrations, machine-readable API compatibility and stable requirement-to-test/commit mapping. Record missing checks and follow-up; no fabricated percentage. Test negative access, stale data and dependency violation; preserve all existing 17 QA gates.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 82. Marketplace Experimentation and Experience Optimization (2026-12-01)

### EXP-EXT-01 — Controlled experiments
- Phase/decision: Phase 2 candidate; guardrails mandatory if enabled.
- Requirement and acceptance: Version hypothesis, experiment owner, eligible cohort, stable assignment, consent, exposure events, metrics, sample-size/stop criteria and rollback. Exclude sensitive targeting, essential access, legal disclosures and safety controls; no manipulation or fake urgency. Test opt-out, inconsistent assignment, insufficient sample, fairness and kill switch.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### EXP-EXT-02 — Experience measurement and SEO consistency
- Phase/decision: Pilot baseline for active experience; advanced analytics gated.
- Requirement and acceptance: Use §70.8 event taxonomy for authorized funnels, search/no-result and experience quality; reconcile source, distinguish estimates, apply consent. Verify canonical URLs, structured data, redirects, sitemap and market/locale consistency on changes. Test consent withdrawal, stale publication, mismatched canonical URL and duplicate events.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 83. Advanced Commerce Models and Optional Business Expansion (2026-12-01)

### COM-EXT-01 — Preorders, backorders and made-to-order
- Phase/decision: Candidate only; no activation by this section.
- Requirement and acceptance: Define separate availability, allocation priority, expected date and uncertainty, payment timing/authorization expiry, partial fulfillment, delay notification, cancellation/refund and seller obligations. Never present unavailable goods as immediately shippable. Test delays, insufficient allocation, partial fulfillment and refund.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### COM-EXT-02 — Digital products, recurring delivery and rentals
- Phase/decision: Candidate only; separate legal, provider and commercial decisions.
- Requirement and acceptance: If approved, define digital entitlement/licensing, secure delivery/revocation and refund; subscriptions require consent, renewal/notice, skip/pause/cancel and failed payment handling; rentals require availability calendar, custody, deposits, return inspection and liability. Separate service/local booking model already gated. Test duplicate entitlement, cancellation, failed renewals, overlapping rentals and privacy.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### COM-EXT-03 — Brand, B2B and partner ecosystems
- Phase/decision: Candidate only; extend existing §64/70.5.
- Requirement and acceptance: Optional brand-owner representation with verified authority, authorized reseller evidence and rights dispute process; advanced B2B approval hierarchies and procurement integrations; developer/partner portal, scoped machine credentials and omnichannel integration only with approved contracts. No new financing or credit authorization. Test role/tenant scope, revoked authorization and stale external data.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

## 84. Permanent Development Continuity and Requirements Verification (2026-12-01)

### GOV-EXT-01 — Canonical continuity and evidence
- Phase/decision: Continuous; existing AGENTS.md and project controls.
- Requirement and acceptance: Read live branch/head, canonical requirements, manifest, master state, traceability and affected architecture/QA records each session. Use single active implementation branch and exact authorized batches; maintain stable requirement IDs, decision status, phase, dependencies, paths, tests, evidence, gaps and next task. Preserve historical entries and correct stale claims; never depend on owner memory of chat. Test duplicate IDs, stale pointers and missing evidence.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

### GOV-EXT-02 — Progress and controlled improvements
- Phase/decision: Continuous.
- Requirement and acceptance: Treat requirements as minimum quality target; proactively record missing edge cases and acceptance gaps, choose dependency-ready work, keep candidates distinct from authorized product scope. Report implementation, automated tests and actual operational acceptance separately. Do not silently choose commercial/legal/provider policy, merge main, activate providers or run live bootstrap. Verify each handoff against actual GitHub evidence; use concise owner requests only for necessary actions.
- Status: target only; implementation and acceptance evidence must be recorded in REQUIREMENTS_TRACEABILITY.md.

The additions above supplement, not replace, Sections 1–72. Section 47.9 remains the authoritative release phase boundary; Section 72 remains the exclusive authentication catalogue. Candidate requirements are recorded for future decisions and are not approved for implementation or live activation merely by inclusion. No launch readiness or legal compliance is claimed.
