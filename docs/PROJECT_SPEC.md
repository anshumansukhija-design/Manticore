# Manticore — Project Specification

## Identity
- Product: Manticore
- Description: AI-powered multi-vendor marketplace
- Tagline: One Marketplace. Endless Possibilities.
- Repository: https://github.com/anshumansukhija-design/Manticore
- Initial market: India pilot; architecture should support international expansion without claiming launch readiness.

## Product goal
Build a reliable marketplace where customers discover products and shops, sellers manage their shops, listings and inventory, and administrators oversee marketplace quality and operations. Delivery workflows may be added later if the business operates delivery.

## Core roles
- Visitor/customer: browse and search public approved listings and shops; later manage account, wishlist, cart, checkout and orders.
- Seller: manage only their own shop, listings, stock and seller orders after appropriate approval.
- Admin: review sellers/listings, manage categories and marketplace settings, moderate activity, inspect reports and audit logs.
- Delivery operator: future role only if operationally required.

## Search and AI requirements
- Product and shop search must search actual stored, public, approved, currently available records.
- AI interprets typed natural-language product requests into a validated, constrained search query/filter structure.
- AI is not a product database and must never invent products, shops, prices, stock, reviews, ratings, delivery estimates or locations.
- Validate and normalize AI output; execute only allowlisted filters through the search service.
- Provide conventional search fallback when AI is unavailable, invalid or uncertain.
- No OCR and no text-to-speech. Product images are for display; do not build image text extraction or spoken output unless the owner explicitly changes this requirement.

## Technical principles
- Next.js App Router, TypeScript and Tailwind CSS v4 are the current installed foundation.
- Use a modular monolith first; do not start with microservices.
- Initial database/ODM default: MongoDB with Mongoose, accepted in ADR-004 following the supplied roadmap and the owner's instruction to clear project prerequisites. Local development uses MongoDB 8.0 Compose. Production managed host, region, cost and backup policy remain deployment-owner decisions.
- Use Zod for validation when introduced.
- Choose authentication, object storage, email, payment and shipping providers only after requirements and costs are reviewed.
- Keep large media in object storage, not database documents.
- Pin dependencies and consult current official documentation before provider/version-sensitive implementation.
- Keep server-only secrets out of client bundles and Git.

## Quality and safety requirements
- Enforce authorization server-side for every private resource and mutation.
- Validate external and user input.
- Add rate limits to sensitive endpoints.
- Use consistent error, logging and audit patterns.
- Prevent overselling with documented stock reservation and concurrency rules.
- Verify payment webhooks, make them idempotent, and use provider sandbox before live transactions.
- Preserve immutable order-item snapshots.
- Add unit, integration and browser tests appropriate to each stage.
- Include loading, empty, error and success states; maintain accessibility and responsive behavior.
- Never claim tests pass unless a user supplies the result or a tool actually runs them.

## Delivery strategy
Build in staged, small batches. The manifest is the authority for exact paths and batch order. No application code should be generated for a path that is not approved in the manifest. Review and approve the manifest before beginning the next implementation batch.

## Out of scope until explicitly approved
- OCR or speech features
- Unverified AI-generated listing content
- Live payment or payout actions before legal/business/provider review
- Microservices before proven scaling need
- International launch before currency, tax, shipping, seller verification and legal requirements are reviewed

## Marketplace product operating direction (owner-confirmed)
The comprehensive product and operations requirements are defined in [MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md](./MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md). It is the companion product source of truth and must be read before planning storefront, taxonomy, shop/business discovery, admin, integrations, advertising or internationalization work.

Key requirements:
- The homepage is the primary discovery experience; avoid redundant top-level Discover/Products destinations.
- Homepage modules must expose product categories, products, shops, brands and supported business profiles, while complete eligible catalogues and all approved active shops remain searchable/directory-accessible.
- Categories and category-specific attributes are admin-managed and expandable, not hardcoded as a fixed complete taxonomy.
- Admin is the marketplace control center, including homepage/content, theme/font tokens, navigation, catalogue, shops/sellers, orders, finance, advertising, Google/Meta/other integrations, markets, security and platform operations.
- Routine admin changes must be safe, permissioned, validated, auditable and reversible where appropriate.
- International readiness is implemented market by market; a country/currency selector alone is not international readiness.
- Every menu/action must have a defined, tested functional workflow.
## Additional owner-approved product and engineering requirements (2026-11-29)

See `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` for the complete consolidated supplement derived from the newly supplied roadmap Markdown, 18-page technical playbook PDF, owner marketplace blueprint and category-page screenshot.

Key requirements added:
- Four connected areas: customer storefront/account, seller portal, admin console and optional later delivery operations.
- Typed natural-language AI search only; validated filters execute against actual catalogue/shop records. No OCR, voice/TTS or AI-created catalogue facts.
- Modular monolith, strict layer boundaries, exact manifest paths, 1–3 file code batches, evidence-based verification and required self-review.
- Customer taxonomy/category browsing, complete public shop directory and task-based navigation.
- Admin-managed homepage, theme/fonts, navigation, catalogue, shops/sellers, finance, ads, integrations, markets, trust/safety, analytics and support.
- Secure, consent-aware Google/Meta and other integration center; clear sponsored labels and organic ranking separation.
- International market activation gated by country-specific legal, tax, payments, shipping, seller verification, privacy and support readiness.
- The screenshot's category navigation is a visual requirement: selected left rail, image-led subcategory grid, responsive and accessible behavior. It is a reference, not permission to copy third-party assets.

These are target requirements; current implementation status remains in `MASTER_STATE.md` and must not be inferred from this specification.

## Detailed acceptance and status index

Use `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 1–70 for the complete owner requirements and `docs/REQUIREMENTS_TRACEABILITY.md` for domain IDs, dependencies and acceptance evidence. This index distinguishes target scope from current implementation. Do not describe a feature as implemented or launch-ready without repository code and recorded acceptance evidence.



## Historical implementation snapshot (superseded by current-main status)
Main currently contains a synthetic demo homepage/catalogue/detail/shop directory and the category browser. Current-main CI is green; owner-side browser/visual acceptance remains pending. Production database, auth/RBAC/tenant isolation, seller/customer/admin workflows, live commerce, AI provider integration, wallet, ads and international activation remain target scope. See root PROJECT_STATUS.md, docs/MASTER_STATE.md and docs/REQUIREMENTS_TRACEABILITY.md for evidence.


## Phase scope and current requirements
The product requirements separate Phase 1 Core Marketplace Pilot from gated Phase 2 and enterprise/international target. The canonical requirements extend through Sections 1–70. Applicable legal/safety requirements remain launch foundations; provider, market, accounting and high-risk activation choices remain gated. Requirements are not implementation evidence.


## International operating scope and release boundary (2026-11-29)
The canonical requirements now extend through Sections 1–70. Section 67 adds operational international, financial, consumer-protection, seller, customer and transaction-failure requirements; Section 68 resolves document reference/gate-count conflicts. Treat this specification as target product scope, not proof of implementation.

Phase 1 is a single owner-approved market, legal entity, primary language and currency pilot with durable DB, authentication/RBAC, seller onboarding/listings/inventory, deterministic search, basic checkout/payment/refund/shipping/support, admin queues, audit and reconciliation visibility. Multi-market/locale/currency, customs/DDP, regional payment rails, multi-warehouse, carrier automation/fleet/POD/live ETA, advanced IP/recall, customer stored-value funding/transfers, advertising billing, B2B credit, ERP/PIM/WMS and PWA/native apps remain Phase 2/gated unless approved. Unsupported paths must be disabled server-side. Owner/legal/provider/accounting decisions in Section 47.10 block dependent coding/activation.


## Owner revision integration — Section 70 (2026-11-29)
The canonical requirements now extend through Sections 1–70. Section 70 supplements, and does not replace, Sections 39, 41.7, 43, 46.8, 47.9–47.12, 48.1–48.17, 51 and 67–69. It adds target requirements for canonical product merge/split; safe bulk spreadsheet/file processing; immutable effective-dated price rules and prior-price evidence; tenant-isolated B2B procurement with credit separately gated; support SLA clocks and statutory deadlines; server-enforced feature flags and API/integration lifecycle; event taxonomy/consent/analytics reconciliation; and a signed pilot evidence package.

The current mandatory QA/security suite is 17 gates. The original 16-gate count in older source material is historical provenance only; each gate and every QA-17 subtopic requires separate evidence. The project remains requirements-first: Section 47.9 defines Phase 1/Phase 2, Section 47.10 and 47.12 decisions require owner sign-off where applicable, and unsupported capabilities must be disabled server-side. Section 70 is not implementation evidence.

Use `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/QA_CHECKLIST.md` and `docs/RELEASE_CHECKLIST.md` for the acceptance and evidence mapping. Current-state claims must follow Section 39 and be refreshed against the actual branch/commit, MASTER_STATE, files and CI/test results.



## Dynamic storefront requirements — Section 71 (2026-11-30)
The canonical target requirements now extend through Section 71. All 30 owner-requested dynamic storefront features are included: geo-aware announcements, predictive/personalized navigation, cart/account/delivery widgets, segmented and scheduled campaigns, weather/season/category merchandising, customer-history recommendations, inventory/sales feeds, genuine promotions, engagement and moderated social/content feeds. Admin must manage each placement independently through secure, versioned draft/preview/validate/publish/rollback with server-enforced feature controls, audit and safe fallbacks. Categories and Browse by brands remain independently editable. Section 71 is requirements-only: no feature is marked implemented, no provider is selected, and no code/dependency/live activation is authorized. Section 47.9 and the exact-path manifest remain controlling.
