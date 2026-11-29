# Manticore — Owner Product & Engineering Requirements Supplement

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

Meta candidates: Pixel, Conversions API, catalogue sync, advertising attribution, and Facebook/Instagram sign-in if supported.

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

## 17. Mandatory QA/security gates (16)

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

These are acceptance requirements, not claims that current code already passes them. Each is implemented/tested at the relevant stage.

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

## 20. Source inventory and provenance

- `MARKETPLACE_BUILD_ROADMAP_AND_PROMPTS(3).md`: beginner-oriented incremental build guide, recommended stack, target route/module/server trees, stages and copy-paste prompts.
- `Beginner's Master Build Roadmap - Multi-Vendor AI Marketplace(1).pdf`: complete 18-page technical playbook; includes layer-boundary table (page 3), target tree/routes (pages 4–6), feature/server modules (pages 7–9), staged file batches (pages 10–13), prompts (pages 14–16), and 16 mandatory acceptance gates (pages 17–18).
- `Pasted text(2).txt`: owner direction for international marketplace, full category taxonomy, complete shop/business discovery, Admin Control Center, homepage builder, theme/fonts, Google/Meta and other integrations, ads, payments, finance, AI search, localization, trust/safety and analytics.
- `Screenshot_20261129-160206.png`: category browse layout reference described in Section 6 and 18.

The source documents are incorporated as requirements and guidance; they are not evidence that the corresponding features are implemented.
