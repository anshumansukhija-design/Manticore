# Manticore — Dependency Map

This map defines logical build order. `docs/PROJECT_MANIFEST.md` remains the exact file-path and batch authority. Read `docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md` before storefront, catalogue, shop/business discovery, admin, integrations, advertising or internationalization work.

## Product-to-technical dependency sequence

1. **Product direction and control documents** — specification, operating blueprint, manifest, master state, architecture, decision log, dependency map and self-review protocol.
2. **Storefront experience planning** — homepage-led discovery; responsive global navigation; homepage modules; truthful demo disclosure; no redundant Discover/Products top-level destinations. Preserve existing route/component paths unless a migration is justified.
3. **Server foundation** — approved database/provider decision; environment validation; connection lifecycle; typed errors; structured logging; validation; testing utilities; security baseline.
4. **Catalogue and taxonomy** — category tree and attributes; product and seller listing/offer model; indexes; repository/service/API; moderation and visibility.
5. **Seller, shop, brand and business identity** — account/auth boundary; seller approval; shop profile; public visibility; ownership/tenant isolation; complete shop directory requirements.
6. **Conventional product/shop search** — typed query contract, filters/facets, sorting, pagination, synonyms, indexes and full catalogue/shop directory.
7. **AI search** — typed natural-language parser layered over conventional search; strict schema, allowlisted filters, normalization, fallback, cost/rate controls and adversarial tests.
8. **Customer and seller access** — authentication, profile, seller portal, role/permission checks, customer address and account features.
9. **Inventory and commerce** — stock movement/reservation, cart validation, order snapshots, checkout state machine and concurrency/idempotency.
10. **Payments and fulfillment** — sandbox payment adapter, verified/idempotent webhooks, refunds, shipping, returns and order exception workflows.
11. **Admin foundation and domain operations** — RBAC, audit log, admin shell, configuration patterns, then catalogue/seller/shop/order/finance workflows alongside their domains.
12. **Homepage/CMS/theme configuration** — validated content blocks, draft/preview/publish/version/rollback, safe design tokens and media library.
13. **Integrations and market configuration** — provider adapters, secure credentials, connection tests/logs, localization, tax/payment/shipping and market readiness gates.
14. **Advertising and monetization** — seller campaigns, ad inventory/placements, disclosure, budgets, attribution, billing and abuse controls.
15. **Analytics, support and trust/safety** — defined metrics, exports, tickets, moderation, fraud/risk and policy workflows.
16. **Hardening and pilot** — unit/integration/e2e tests, accessibility, security, performance, backups/restore, observability and market readiness review.

## Architecture layer rules
- UI routes/components do not query database repositories directly.
- Route handlers/server actions authenticate, authorize and validate before calling feature services.
- Services enforce business rules; repositories encapsulate persistence.
- Seller-owned data queries include authenticated seller scope server-side.
- Admin configuration writes use validated schemas, permission checks, audit events and controlled publication.
- Provider-specific APIs stay behind adapters.
- AI output is never a source of catalogue facts and cannot bypass access rules.
- Payment/webhook handlers verify signatures and idempotency before state mutation.
- Product, seller offer, shop, brand and business profile remain distinct concepts unless a documented model decision proves otherwise.

## Required batch planning
Before each batch list exact paths, acceptance criteria, dependencies/imports, new dependencies, affected routes, tests and owner decision (if any). If a dependency or decision is missing, update the manifest and stop. Batch size remains 1–3 code files.## Additional dependency groups from owner supplement

The full target module/route dependency map is in `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 4–16. Keep these dependency chains explicit:
- taxonomy schema/attribute definitions → category admin/service → category navigation/listing forms → category search filters → homepage category sections;
- seller/shop/brand/business identity + approval/visibility → complete directory/search → shop storefront → featured-shop homepage selection;
- homepage/menu/theme configuration schemas + permissions + preview/publish/versioning → admin experience manager → public rendering;
- integration registry/secrets/consent/audit foundations → provider-specific Google/Meta/payment/shipping/etc adapters;
- campaign/ad eligibility + placement + budget/billing/attribution → sponsored rendering and reports;
- market configuration + legal/tax/payment/shipping/seller readiness → market activation gate;
- auth/RBAC/ownership + audit + validation → all seller/admin/finance/support mutations.

Do not implement downstream UI before its data/service/permission contract exists. The supplied PDF and Markdown differ in stage numbering; use capability dependencies and current manifest statuses.

## Section 41 dependency additions — 2026-11-29

Order/payment state machine + idempotent provider events + reservation ledger → safe checkout and fulfillment; inventory TTL/late-payment reconciliation → no oversell; immutable order/commission/tax snapshots + finance ledger → refunds/settlements/reconciliation; campaign eligibility + event filtering + billing ledger → ads; taxonomy/market validation + AI intent schema → grounded search; upload intent + scanning/processing + asset lifecycle → safe media; stable IDs/localized versions/fallback → market-ready content; data inventory/retention/consent → privacy export/deletion; Stage 0 source reconciliation + exact manifest approval → every implementation batch. These prerequisites must precede dependent UI or live activation.


## Wallet feature dependency chain — 2026-11-29

Approved market/legal/accounting/provider model + auth/RBAC/audit → wallet ownership/currency/limits and immutable ledger contracts → provider funding intents/webhook verification + reconciliation → customer wallet history/summary → atomic wallet reservation and split-tender checkout → tender-aware refund/chargeback flows → seller earnings/holds/settlement → payout provider and reconciliation → finance/admin wallet controls and reporting. Promotional credits require separate liability and policy rules. Do not build wallet UI as a standalone balance mock before its ledger/service contract; live funding/transfers/payouts are last and market-gated.


## Section 44 full platform dependency map

Use capability prerequisites rather than implementing isolated dashboards:

- Database/migrations/transaction model + auth/session + RBAC/tenant/market guards + audit → all protected modules.
- Taxonomy/product type/attributes + canonical product/variant/SKU + media pipeline + moderation → seller listing creation and category browse.
- Seller identity/KYC/organization/shop/staff + approval/appeals → seller portal, seller-owned catalogue and fulfilment.
- Inventory ledger/reservations + order/fulfillment-group model + idempotent events/jobs → reliable stock, seller order processing and cancellation/returns.
- Search index/query contract + deterministic facets/filter/sort/pagination → storefront search; validated AI interpretation is layered on the same search service.
- Customer identity/address/consent + cart/wishlist/order ownership → account and checkout experiences.
- Price/tax/currency/market snapshots + payment orchestration/provider webhooks + order state machine → checkout and immutable orders.
- Commission policy versions + settlement ledger + payout provider/reconciliation → seller finance and admin finance center.
- Shipping zones/rates/carrier adapters + tracking/delivery evidence + return policy → fulfillment, tracking and returns.
- Promotion eligibility/stacking/budget ledger + fraud/valid-event controls → coupons and campaigns; ads additionally require placement, billing, sponsored labeling and invalid-click controls.
- Content/media/SEO/redirect publication + admin experience/theme/menu configuration → public merchandising and navigation.
- Integration registry/OAuth scope/secret vault/health/sync/revoke → Google/Meta/provider integration center.
- Instrumented events + privacy/consent + metric definitions → analytics/reporting.
- Market/legal/tax/payment/shipping/privacy/locale readiness + routing/translation/RTL → international market activation.
- Wallet ledger/funding/refund/payout/reconciliation from Section 43; live activation follows core commerce and legal/provider approval.
- CI/monitoring/logging/backup/restore/security/accessibility/performance gates → pilot and production release.

Section 44's owner priority is the planning baseline; reconcile current code and manifest before each batch. Do not build dashboard shells disconnected from the underlying service and permission contracts.



## Section 45 dependency additions

- Catalogue governance/recall depends on canonical product–variant–seller offer identity, provenance, moderation, immutable order snapshots and search/index reconciliation.
- Price integrity and B2B quotes depend on versioned price rules, currency precision, market/tax/shipping validation and immutable accepted quote/order snapshots.
- Trust/risk and support operations depend on case records, evidence permissions, actor/tenant guards, event history and audited domain actions.
- Bulk operations depend on storage quarantine, validation, job/outbox infrastructure, idempotency, authorization and safe export handling.
- Feature/release/API governance depends on environment configuration, secrets management, compatibility contracts, deployment/rollback and CI gates.
- Reliability/analytics depend on observability, versioned events, authoritative financial/order records, backups, restore drills and owner-approved SLO/RPO/RTO.
- Seller offboarding depends on order/return/dispute/settlement obligations, staff access revocation, retention policy and customer communication.

These dependencies refine planning only; exact implementation paths remain manifest-controlled.



## Section 46 detailed dependency refinements
- Admin shell and typed configuration precede module menus/actions; routes and server authorization precede exposing each control.
- Homepage/theme/menu publish/rollback depends on versioned content/config, validation and audit.
- Taxonomy depends on product attributes, market rules, redirect history and catalogue impact analysis.
- Seller KYC depends on protected media, identity/provider decision, market eligibility and case/audit workflow; seller portal depends on ownership/tenant guards.
- Orders require separate payment/fulfillment/return/settlement state domains; checkout depends on server pricing, stock reservation and payment verification.
- Inventory depends on transaction-safe ledger/reservations; payout/commission depends on immutable snapshots, finance ledger and reconciliation.
- Ads/promotions depend on eligibility, funding attribution, billing and fraud/invalid-traffic controls.
- Integrations depend on consent, OAuth scope/secret management, provider sandbox, signed webhook and durable job/outbox infrastructure.
- Wallet and international markets depend on core commerce, money integrity, legal/accounting/provider approval, localization, tax and market activation checklist.
- Customer/seller experience depends on instrumented events, authoritative states, accessible shared UI and privacy/tenant isolation.
- Restore/SLO/incident readiness and traceability evidence are prerequisites for production pilot, not post-launch optional chores.


## Repository-wide acceptance traceability — 2026-11-29

`docs/REQUIREMENTS_TRACEABILITY.md` is the acceptance evidence index for canonical Sections 1–66. It does not replace this dependency map or the exact-path manifest. Admin routes/actions depend on domain services and server RBAC; seller workflows depend on identity/ownership; customer checkout depends on deterministic catalogue, stock reservations and immutable snapshots; AI search depends on deterministic search; wallet/ads/international activation remain behind accounting/legal/provider gates. Do not implement menu shells or route placeholders ahead of their dependencies.



## Current focused sequence correction
Current main already includes the focused category/navigation/footer/CI work. Begin with the approved local database/server foundation (DB-1, DB-2), then auth/session/RBAC/ownership → taxonomy/product/variant/offer/media → seller/shop/verification → listing/inventory ledger → deterministic search → AI validated intent → customer account/cart → checkout/order/payment/webhook. Browser/visual review remains pending but does not block backend foundation. Admin workflows are implemented alongside their domain services. Wallet, ads, integrations, B2B and market activation remain behind accounting/legal/provider gates.


## Section 47 dependency and phase sequencing
- Phase 1 pilot is a single approved market/currency/legal model, with country-aware address/tax/policy config, server/data/auth/ownership foundations, seller/listing/inventory, deterministic search then validated-intent AI, customer/cart/order/payment/webhook, basic shipping/returns/support, Admin moderation/audit/reconciliation and seller/customer essentials.
- Customs/DDP, multiple regional rails, multi-market localization/residency, cross-border returns, multi-warehouse allocation, carrier label/manifest automation, fleet/dispatch/POD/live ETA, advanced IP registry, scoped support elevation and WAF control console are post-pilot or provider/legal/operational gated as applicable.
- Financial period lock/reconciliation exception ownership is a prerequisite for production financial operations; immutable ledger and compensating entries precede close/reopen.
- IP/recall workflow depends on listing identity, order/lot/variant snapshots, evidence storage, notification and moderation/audit.
- Support view-as depends on RBAC, step-up/MFA, session scope, audit and privacy policy; disabled by default.
- Delivery event ingestion depends on trusted carrier/fleet adapter, signature/source validation, replay/idempotency, event normalization and custody state machine. Browser/client status is never proof.
- Country-specific address/tax ID validation, payment mandates and data-residency checks are market activation prerequisites, not optional polish.
- Section 47 Open Decisions Checklist must be resolved before dependent implementation; no default values inferred by coding.


## Section 47 dependency and phase sequencing
- Phase 1 pilot is a single approved market/currency/legal model, with country-aware address/tax/policy config, server/data/auth/ownership foundations, seller/listing/inventory, deterministic search then validated-intent AI, customer/cart/order/payment/webhook, basic shipping/returns/support, Admin moderation/audit/reconciliation and seller/customer essentials.
- Customs/DDP, multiple regional rails, multi-market localization/residency, cross-border returns, multi-warehouse allocation, carrier label/manifest automation, fleet/dispatch/POD/live ETA, advanced IP registry, scoped support elevation and WAF control console are post-pilot or provider/legal/operational gated as applicable.
- Financial period lock/reconciliation exception ownership is a prerequisite for production financial operations; immutable ledger and compensating entries precede close/reopen.
- IP/recall workflow depends on listing identity, order/lot/variant snapshots, evidence storage, notification and moderation/audit.
- Support view-as depends on RBAC, step-up/MFA, session scope, audit and privacy policy; disabled by default.
- Delivery event ingestion depends on trusted carrier/fleet adapter, signature/source validation, replay/idempotency, event normalization and custody state machine. Browser/client status is never proof.
- Country-specific address/tax ID validation, payment mandates and data-residency checks are market activation prerequisites, not optional polish.
- Section 47 Open Decisions Checklist must be resolved before dependent implementation; no default values inferred by coding.


## Section 47.11 dependency gates
- Export/sanctions screening depends on approved authoritative source, market/product classification, seller eligibility and transaction review; AI cannot decide sanctions or legal classification.
- Product safety certification/recall depends on product/variant/lot identity, protected evidence, listing moderation, order snapshots and notification/return workflows.
- Consumer disclosures depend on market legal review, seller legal profile, platform role, price/fee/tax calculation, sponsored-placement labeling and localized policy versions; required disclosures must be server-selected.
- Chargeback representment depends on verified payment, order/fulfillment/return communications, deadline calendar, protected evidence and ledger-linked outcome.
- Seller statutory reporting/liability depends on market legal entity, tax/transaction snapshots, reportable seller data, retention and correction/audit workflow.


## Section 48 dependency additions
- Order/MoR snapshots, seller tax/export profile and remittance evidence depend on approved market/legal entity/marketplace-role decisions, seller verification, order snapshots, finance ledger and reconciliation.
- Lane/category eligibility depends on authoritative versioned rules, product attributes, seller declarations, carrier/service and market configuration; unknown required data fails closed.
- Seller probation/reserves depend on risk policy, settlement ledger, chargeback/return exposure and payout state machine. Vacation mode depends on shop/listing availability and existing-order lifecycle.
- Bulk imports and concurrent price/stock edits depend on canonical SKU/variant/offer identity, authorization, version checks, inventory reservations and staged job infrastructure.
- Guest cart merge depends on secure session/auth rotation, cart identity, market context, stock/price revalidation and conflict resolution.
- Promotion/refund math depends on versioned pricing waterfall, line allocations, integer minor units, order snapshots, tax rules and balanced ledger/provider reconciliation.
- Split shipment/RTO depends on fulfillment package model, item-quantity allocation, carrier event validation, return inspection and inventory disposition.
- Scoped support depends on ticketing, least-privilege RBAC, masking, audit/export controls and break-glass workflow.
- Abuse controls depend on identity/session, gateway/API quotas, WAF/bot controls, provider budget and deterministic search fallback.
- Migration safety depends on versioned migrations, compatibility policy, backups, observability, staging fixtures and tested restore/forward-recovery runbooks.


## Section 48 review refinement dependencies
- Cross-border checkout depends on approved market/lane delivery-term rules, importer-of-record capability, duty/tax data source, FX source, quote validity policy and buyer disclosure before price/checkout can be activated.
- Payment/order activation depends on provider-specific state machine, inventory reservation, durable idempotency/event processing, reconciliation queue and balanced ledger; seller payout recovery depends on the refund policy and finance ledger.

## Section 49 operational assurance dependencies
- Threat model + asset/trust-boundary inventory + security owner → risk-based tests/remediation/incident runbooks → production release gate.
- Data inventory + market rights matrix + processor register + transfer assessment → privacy request, deletion propagation and retention/legal-hold controls.
- Seller identity/organization/payout verification + approved market/provider policy/source → due diligence, applicable screening, revalidation and escalation before seller/payout activation.
- Product/variant/lot identity + category/market rules + evidence versioning → certificate expiry/revalidation → listing eligibility and recall tracing to inventory/orders/shipments/customers.
- Authoritative catalogue/search + versioned evaluation set + approved metrics → AI/parser and retrieval regression + index freshness/rebuild/fallback → search release.
- Accessible shared components + critical journeys + manual audit → remediation/retest → release accessibility evidence.
- Accountable owners + decision register/runbooks + exact manifest approval → capability activation; missing decision/owner blocks or defers.


## Sections 65–66 dependency updates (2026-11-29)
- Market/entity/legal role and category eligibility profile → grievance/disclosure/privacy/screening controls → market activation gate.
- Complaint case model + public contact/SLA + assigned grievance owner + external NCH process where applicable → customer complaint journey, Admin queues and release acceptance.
- Product/offer/seller disclosure schema + price history/ranking/sponsored policy → listing validation, search/category/product/checkout/invoice UI and immutable order display snapshot.
- Consent-purpose/vendor registry + tag/data-flow inventory → consent UI/state enforcement and privacy audit.
- Product/lot/order identity + safety report/appeal + seller operations → listing pause/recall and affected-customer notification.
- Buyer-seller messaging (only if approved) → identity/tenant isolation, moderation, abuse, notifications, retention and staffed support.
- Approved screening source + category attributes + human review queue → seller/listing/order/lane checks; unknown mandatory data blocks affected activation.
- Requirements 1–66 + owner decisions + stable IDs + manifest exact paths + acceptance tests → safe next implementation batch; later-stage decisions remain deferred with trigger.


## Updated dependency order for Sections 67–68

1. Owner decision register and approved single-market pilot scope (legal entity, seller/platform role, grievance/consumer disclosures, privacy/consent, tax, payments, shipping, return rules, data residency and acceptance owner).
2. Database transaction/replica-set deployment, schema/migration framework, immutable audit and financial ledger foundations.
3. Authentication/session/MFA decision, server RBAC, seller/customer tenant isolation and scoped support access.
4. Market configuration registry, legal/disclosure/consent versions, country address schemas, product/lane eligibility and evidence register.
5. Recursive taxonomy + product/variant/offer + seller/shop/brand, category attributes, seller/product disclosure and moderation.
6. Seller verification, staff roles, warehouse/location, inventory ledger/reservations/transfers and allocation policy.
7. Deterministic search and listing eligibility; AI parser only after budgets, schema, fallback and evaluation are ready.
8. Customer account/address/preferences, guest cart/session, cart quote and immutable pricing allocation snapshot.
9. Order/package/suborder model, payment state machine, provider capability adapter, unknown-outcome reconciliation, refund and seller recovery.
10. Shipping/carrier acceptance, customs/Incoterm/landed-cost and documents only for approved market/lane; RTO/inspection/return disposition.
11. Finance settlement import, reconciliation exceptions, chargebacks, period close/lock and authorized reports.
12. Grievance, support, messages, IP/recall, notifications/consent, alerts, seller lifecycle/offboarding and operational queues.
13. Market-specific pilot QA: all 17 gates, legal/provider/accounting sign-off, migration/restore drills, accessibility/security/performance evidence.
14. Phase 2 integrations/markets/features only by explicit gate; expand/contract migrations and forward recovery are required.

No step implies all target features are approved or implemented. Manifest remains exact-path authority; batch size 1–3 code files.



## Section 71 — dynamic storefront dependency map (requirements only)
- Secure Admin identity/RBAC + persistent configuration/version/audit + preview/publish/rollback → Storefront Experience Manager and independently configurable homepage placements.
- Market/currency/shipping rules + approved location/PIN basis + inventory/shipping serviceability → announcement bar, delivery estimator and store locator.
- Catalogue/listing eligibility + deterministic search/index + governed event taxonomy/consent → predictive search, dynamic categories, best-seller/trending/new-arrival/price-drop feeds.
- Customer/session/cart/wishlist/order history + privacy/retention/consent → counters, recently viewed, recommendations, buy-again, cart reminders and loyalty display (loyalty ledger separately gated).
- Effective-dated pricing/promotion engine + stock validation + campaign scheduler/time-zone policy → scheduled campaigns, flash deals, bundles, tiered discounts and offer popups.
- Approved weather/social providers + data rights/consent/moderation → weather banners and shoppable UGC; absent provider or lawful basis means disabled.
- Verified order/review linkage + privacy-safe event aggregation → purchase ticker and verified-review feed; never use fabricated social proof.
- Editorial CMS + category/brand mapping → dynamic blog/buying-guide feed.
- All features depend on server-side flags, safe fallbacks, audit, cache invalidation, accessibility/privacy/security review and Section 47.9 phase gates. Section 71 authorizes no app paths, dependencies or activation.


## CATALOGUE-IDENTITY-1 dependency closure (2026-11-30)

Canonical Product and seller Listing schema/model validation is now present. Continue in dependency order:
1. SellerProfile/Shop identity, ownership/cardinality and approval model (auth provider remains undecided; no seller write access).
2. Listing application/service with server-side ownership, category/product eligibility, validation, moderation and safe index/migration plan.
3. Variant/SKU and category-attribute model decisions; keep inventory ledger/reservation separate from listing metadata.
4. Deterministic public catalogue query service over approved, eligible listings; then API/route integration only after market and authorization boundaries are defined.
5. Inventory movement/reservation, cart and checkout remain downstream; do not add stock or purchase controls to the current model slice.

No new provider, auth choice, migration or market activation is approved by this dependency note.


## SELLER-SHOP-IDENTITY-1 dependency closure (2026-11-30)

SellerProfile and Shop schema/model validation is implemented and exact-head CI passed. Next dependency sequence:
1. Resolve authentication/session provider and Account/User model before binding seller ownership; add server RBAC and tenant isolation before any seller write route.
2. Implement seller/shop domain service with ownership, SellerProfile approval, Shop lifecycle, slug conflict handling and audited state transitions.
3. Implement listing service that verifies Shop belongs to SellerProfile and both match Listing sellerId/shopId; enforce product/category/market eligibility and moderation server-side.
4. Plan versioned migration/index creation and duplicate/conflict preflight; schema index declarations alone do not deploy indexes.
5. Only after these controls, add seller portal/API and deterministic public catalogue reads; inventory, cart and checkout remain downstream.


## PRODUCT-VARIANT-IDENTITY-1 dependency closure (2026-11-30)

Canonical ProductVariant schema/model validation is implemented and exact-head CI passed. Continue in dependency order:
1. Reconcile canonical category attributes and product option definitions only after the attribute/variant domain contract is approved; do not generate combinatorial variants automatically.
2. Resolve auth/session and seller ownership before listing write service; the service must validate Product, SellerProfile, Shop and optional ProductVariant cross-references.
3. Design controlled migration/index preflight and duplicate-conflict handling before deploying unique indexes.
4. Add listing service/moderation and deterministic eligible catalogue reads only after authorization and publication rules are in place.
5. Inventory ledger/reservation, cart and checkout remain separate downstream systems; ProductVariant carries no stock or purchase state.


## BRAND-IDENTITY-1 dependency closure (2026-11-30)

Canonical Brand model and optional Product.brandId are implemented and exact-head CI passed. Continue in dependency order:
1. Define brand aliases/duplicate review and verification evidence only after an owner-approved trust/brand-authenticity policy; do not infer "official" or "verified" from Brand status.
2. Resolve auth/session and product ownership before product write/moderation service; service validates Product category and Brand approval/category association.
3. Plan unique slug index preflight/migration and conflict handling before deployment.
4. Add brand directory, brand-to-category/product discovery and public routes only after database-backed eligible catalogue reads, visibility rules and pagination are implemented.
5. Keep seller/shop identity and sponsored placement separate from canonical Brand.


## CATEGORY-ATTRIBUTE-SET-1 dependency closure (2026-11-30)

Versioned category attribute schema model is implemented and exact-head CI passed. Continue in dependency order:
1. Add canonical Product attribute values linked to an explicit approved CategoryAttributeSet version; future product service must enforce required keys, data types, enum membership and category consistency.
2. Resolve auth/session and product ownership before product editing/moderation service or admin attribute-set editor.
3. Add controlled attribute-set version creation, approval, immutable publication and rollback service; schema status alone is not a publication workflow.
4. Only after product values and deterministic catalogue query exist, implement attribute filters/facets and product listing forms.
5. Plan unique category/version index preflight and migration before deploying indexes; no current database index was created.


## PRODUCT-ATTRIBUTE-VALUE-1 dependency closure (2026-11-30)

Typed Product attribute-value snapshot is implemented and exact-head CI passed. Continue in dependency order:
1. Add a reusable listing/product eligibility validator for cross-model consistency: Product↔Category/Brand/AttributeSet; Listing↔Product/SellerProfile/Shop; optional Listing.variantId↔ProductVariant. Enforce approved/active status and ownership/cardinality rules.
2. Resolve auth/session before seller product/listing write service and enforce seller tenant scope server-side.
3. Add deterministic public catalogue query service only after eligibility rules and integration tests cover hidden/unapproved records, shop/seller mismatch, variant/product mismatch and brand/category constraints.
4. Build product edit/admin forms and attribute filters only after service/API and published attribute-set version workflows exist.
5. Plan index preflight and migrations before deploying schema indexes; no DB indexes or records were created by these model batches.


## LISTING-ELIGIBILITY-1 dependency closure (2026-11-30)

Pure cross-model listing eligibility validator is implemented and exact-head CI passed. Next safe dependency sequence:
1. Build a read-only public catalogue query service that loads exact related snapshots and applies this validator; integration tests must prove unapproved/mismatched records are excluded.
2. Keep public query limited to active Listings, approved Products/Sellers/Brands/AttributeSets/Variants and active Categories/Shops; ensure Shop seller ownership and optional variant/Product identity.
3. Resolve auth/session before any seller write service or seller portal; eligibility is not permission.
4. Add routes/UI only after query service, pagination/filter contract and database/index/migration plan are tested.
5. No real public DB catalogue, data seed or schema index deployment is active yet.


## PUBLIC-LISTING-READ-1 dependency closure (2026-11-30)

Read-only listing detail service and MongoDB integration test are implemented; exact-head CI passed. Next dependency sequence:
1. Add a read-only public product/listing collection query with bounded pagination and deterministic sort, reusing the same eligibility validator and excluding incomplete related graphs.
2. Define product-detail offer aggregation (multiple seller listings) and canonical product slug routing only after pagination/offer ordering rules are tested.
3. Resolve auth/session before seller write service; this read service is not seller authorization.
4. Add route/UI integration only after public query and database/index migration plan are reviewed; no routes are added by this batch.
5. Keep production database empty until approved migration, data import and moderation gates are complete.


## PUBLIC-PRODUCT-OFFERS-1 dependency closure (2026-11-30)

Eligible product-offer aggregation is implemented and exact-head CI passed. Next dependency sequence:
1. Add a paginated public listing collection query with deterministic cursor semantics and explicit handling of filtered/ineligible candidates.
2. Define product detail page contract that uses canonical Product data plus eligible seller offers; keep synthetic storefront fallback until real data and route acceptance are approved.
3. Resolve auth/session before seller write service, inventory changes, cart or checkout.
4. Add route/UI integration only after public query pagination, API boundaries, index/migration plan and responsive/accessibility acceptance.
5. No production seed/import, public market activation or DB index deployment is included.


## PUBLIC-LISTING-PAGE-1 dependency closure (2026-11-30)

Bounded cursor listing service and integration coverage are implemented; exact-head CI passed. Next:
1. Wire the public product/detail and shop pages to the verified query services with explicit demo fallback/disclosure until real database records exist.
2. Perform owner browser acceptance for route behavior, responsive layout, keyboard/touch, screen-reader labels and empty/error states.
3. Resolve auth/session before seller edit, listing creation, inventory, cart or checkout.
4. Plan database index preflight/migrations and controlled import/moderation before any real assortment is activated.
5. Do not claim a complete production assortment or public market from model/service foundations alone.


## PUBLIC-PRODUCT-DETAIL-UI-1 dependency update (2026-11-30)

The existing product detail route now consumes the verified read-only public offer service when `MONGODB_URI` is present. Eligible DB offers render in a dedicated responsive component. If no eligible offer is returned, the synthetic fallback is separately labeled; database errors have a distinct fallback notice.

Completed: `/products` now consumes `listPublicListings` with cursor pagination and a separately disclosed synthetic fallback (exact-head CI 46346971880 passed). Owner browser acceptance is still required.

Completed: added `getPublicShopBySlug` for active Shop + approved SellerProfile; exact-head CI 46347605614 passed. Completed: `/shops/[slug]` now uses `getPublicShopBySlug` and shop-scoped `listPublicListings({ shopId })`; exact-head CI 46348253866 passed. Completed: `listPublicShops` now returns active Shops linked to approved SellerProfiles with bounded ObjectId cursor pagination; exact-head CI 46348727016 passed. Completed: `/shops` now uses `listPublicShops` with sanitized public cards and cursor pagination; exact-head CI 46349184537 passed. Next: add backward-compatible browser wishlist source metadata so public listing snapshots can be saved and accurately labeled. Account sync, seller auth/write, inventory and checkout remain blocked.


## PUBLIC-CATALOGUE-UI-1 dependency closure (2026-11-30)
The public catalogue route now consumes the verified bounded cursor service. Exact code head `ee734c5dc6d3ecb547604f86d18a08fc309f5491` passed CI [46346971880](https://github.com/anshumansukhija-design/Manticore/actions/runs/46346971880), including lint, MongoDB integration, type-check and build.

Next dependency sequence:
1. Resolve persisted Shop by public slug and SellerProfile display identity through a read-only service, reusing eligibility checks.
2. Show shop-scoped public listings using `listPublicListings({ shopId })`; never trust a URL-supplied shop ID without resolving it from an approved public Shop record.
3. Keep synthetic shop fixtures separately labeled when no DB shop exists or lookup fails.
4. Owner browser acceptance for catalogue/shop navigation, pagination, responsive behavior, keyboard/touch and screen-reader status.
5. Seller edit/write, auth/RBAC, inventory, checkout, production seed/import and migration/index deployment remain blocked.


## PUBLIC-SHOP-READ-1 dependency closure (2026-11-30)
Public shop identity resolver is implemented and exact-head CI [46347605614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46347605614) passed. Next route/UI batch is approved in `docs/PROJECT_MANIFEST.md` as `PUBLIC-SHOP-UI-1`.


## PUBLIC-SHOP-UI-1 dependency closure (2026-11-30)
Persisted public shop profile route is implemented and exact-head CI [46348253866](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348253866) passed. Shop-scoped cursor navigation preserves the resolved shop ID. Next approved dependency is the public shop directory query service (`PUBLIC-SHOP-DIRECTORY-READ-1` in the manifest).


## PUBLIC-SHOP-DIRECTORY-READ-1 dependency closure (2026-11-30)
The bounded public shop directory service is implemented and exact-head CI [46348727016](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348727016) passed. Next route/UI batch `PUBLIC-SHOP-DIRECTORY-UI-1` is approved in the manifest.


## PUBLIC-SHOP-DIRECTORY-UI-1 dependency closure (2026-11-30)
Persisted public shop directory route is implemented and exact-head CI [46349184537](https://github.com/anshumansukhija-design/Manticore/actions/runs/46349184537) passed. The next approved dependency is wishlist source metadata (`WISHLIST-SOURCE-METADATA-1`) before attaching wishlist controls to DB listing cards.


## Authentication framework scaffold dependency closure — 2026-11-30
- Owner approval of Auth.js framework → npm-installed Auth.js dependency and generated lockfile → provider-free framework config + App Router handler + configuration tests.
- Provider-free scaffold → explicitly selected sign-in method and verification/recovery/rate-limit/abuse controls → trusted account/session model and server-side RBAC/ownership → private customer/seller/admin workflows.
- Do not advance from scaffold to account creation, credentials, OAuth/email providers, seller onboarding or private dashboards until their exact paths, trust boundaries, data model and acceptance tests are approved in the manifest.

## AUTHORIZATION-POLICY-1 — exact-head CI verified (2026-11-30)
- Added a pure, deny-by-default authorization policy for active account checks, exact resource-owner identity, seller grants scoped to the requested Shop ID, and explicit platform-wide support/admin grants.
- Policy requires trusted server-loaded grant data; it does not read client-supplied roles, create grants, load Auth.js sessions, or protect routes by itself. Malformed grant entries fail closed.
- Exact-head CI [46370119546](https://github.com/anshumansukhija-design/Manticore/actions/runs/46370119546) passed on `720806568f3c3c1ebae74ffd51562521aab67670`: Compose validation, install, lint, server-side model/policy tests, isolated MongoDB integration, type-check and production build.
- Status: policy foundation verified; live session-to-account resolution, route/API guards, resource-specific ownership checks, seller onboarding, login provider, and owner browser/accessibility acceptance remain incomplete.
- Next dependency: choose/configure an actual sign-in method and verification/recovery controls, then integrate trusted Auth.js identity with persisted UserAccount/AccessGrant and server route guards. No private marketplace route is considered protected yet.


## SELLER-ACCOUNT-LINK-1 — exact-head CI verified (2026-11-30)
- Added optional trusted `SellerProfile.ownerUserId` reference to `UserAccount` and a unique partial index for bound accounts. Existing public seller profiles remain valid with null ownership; no legacy records were assigned automatically.
- Exact-head CI [46370531857](https://github.com/anshumansukhija-design/Manticore/actions/runs/46370531857) passed on `1c61f0eb9e0661663684198a59ba8412bc7a6c1f`: Compose validation, install, lint, model tests, isolated MongoDB integration, type-check and production build.
- Status: account-to-seller identity model verified; no seller application, KYC/document upload, owner assignment workflow, grant creation, migration, seller write service or protected portal. Owner IDs must be set only by trusted server-side approval workflow.
- Next dependency: design and test a seller application lifecycle bound to UserAccount, then implement authenticated application submission and controlled review/approval before seller portal operations.


## SELLER-APPLICATION-MODEL-1 — exact-head CI verified (2026-11-30)
- Added a strict SellerApplication model linked to UserAccount with versioned application history, one-active-application index, business display identity, submission/review lifecycle and optional SellerProfile linkage only after approval.
- Lifecycle validation requires submission timestamps, trusted reviewer/timestamp for reviewed decisions, internal reasons for rejection/needs-information, and a SellerProfile reference for approved status. Internal decision notes are rejected in unreviewed states; raw KYC/document payloads and client role/grant fields are rejected.
- Model test is included in `test:models`. Exact-head CI [46371184619](https://github.com/anshumansukhija-design/Manticore/actions/runs/46371184619) passed on `c1a6e61e3528d4f1262a1fb81817c1cf4be17182`: Compose validation, install, lint, model tests, isolated MongoDB integration, type-check and production build.
- Status: seller application data model verified only. No authenticated application API, state-transition service, KYC/document storage, review UI, appeal, seller grant creation, migration or private seller portal exists.
- Next dependency-safe work: pure seller-application transition policy and tests; then trusted authenticated application service after a real sign-in method/session-to-UserAccount mapping is configured.


## SELLER-APPLICATION-TRANSITIONS-1 — exact-head CI verified (2026-11-30)
- Added pure transition policy for applicant submission/withdrawal and admin review: applicant identity must match the application owner; only active platform-admin grants can review; support cannot approve/reject; review decisions require a reason where applicable; approval requires a trusted SellerProfile ID whose owner matches the applicant.
- Applicant and admin decision fields are separated; no database mutation, Auth.js session parsing, API/route, reviewer assignment, application submission, seller grant or private portal is implemented.
- Exact-head CI [46371655644](https://github.com/anshumansukhija-design/Manticore/actions/runs/46371655644) passed on `d396c9485e2e0093f4252c5c93814d0d31962642`: Compose validation, install, lint, all model/policy tests, isolated MongoDB integration, type-check and production build.
- Status: identity/access-grant models, pure authorization policy, SellerProfile account binding, SellerApplication model and transition policy are CI-verified foundations. Live authentication/session-to-account mapping, route guards, application API/review workflow, KYC storage, seller onboarding and owner browser acceptance remain incomplete.
- Owner-approved catalogue is Google OAuth, phone/SMS OTP, email OTP and Apple OAuth. Readiness diagnostic and pure revision-checked admin settings command are CI-verified. All methods remain not enableable until provider/delivery integrations and trusted identity mapping are implemented; see the auth-method readiness and settings-command verification records.


## Auth method settings command — verified foundation (2026-11-30)
- Owner-approved method catalogue remains Google OAuth, phone/SMS OTP, email OTP and Apple OAuth; owner-removed options remain excluded.
- Readiness diagnostic and pure revision-checked admin command builder are exact-head CI verified ([46382522120](https://github.com/anshumansukhija-design/Manticore/actions/runs/46382522120), [46383373614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383373614)). The command rejects enablement unless trusted readiness says credentials/configuration and integration are complete.
- Next dependency: implement a trusted Auth.js session-to-canonical-UserAccount resolver and secure sign-in provider flow. For OAuth, use verified stable provider subject and safe account linking; for OTP, choose and implement delivery/verification adapters plus rate/abuse controls. Then connect admin settings compare-and-set and audit under server RBAC. No private route is protected or auth method active.


## OAuth identity model — verified foundation (2026-11-30)
- `AuthIdentity` model maps provider + stable opaque subject to canonical UserAccount and declares unique provider-subject and account-provider indexes; exact-head CI [46383830621](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383830621) passed.
- Identity mapping must be created only after a validated Google/Apple callback. Existing email matches are not auto-linked; explicit authenticated linking policy is required.
- Next dependency: pure trusted provider identity resolution/linking policy and tests, then an isolated DB service with unique-index race handling and audit. Provider callbacks and private routes remain disabled until full session/RBAC/security acceptance.


## OAuth identity decision policy — verified (2026-11-30)
- Pure policy is CI-verified [46384315892](https://github.com/anshumansukhija-design/Manticore/actions/runs/46384315892): active identity resolution; verified-email new account gate; explicit email conflict denial; method-enabled and lookup fail-closed behavior.
- Next: implement provider callback boundary and race-safe canonical UserAccount/AuthIdentity persistence with duplicate-key recovery and scoped cleanup; never auto-link by email. Then integrate Auth.js JWT/session canonical account ID and server RBAC. Provider secrets and OTP delivery provider remain environment/provider setup gates; no auth is active.


## OAuth account resolution service — verified foundation (2026-11-30)
- `resolveOAuthAccount` is exact-head CI verified [46385754452](https://github.com/anshumansukhija-design/Manticore/actions/runs/46385754452). It uses trusted enabled-method/readiness, resolves stable provider subjects, refuses email auto-linking, and handles identity insert races with scoped cleanup.
- Next dependency: wire a provider callback only after provider config and method readiness are complete; map callback to canonical UserAccount ID in JWT/session and enforce server RBAC. Provider credentials/delivery, DB unique-index rollout, audit/recovery/rate limits and private-route acceptance remain gates.


## Google/Apple Auth.js provider wiring — verified but gated (2026-11-30)
- Conditional providers and canonical callback/JWT/session mapping are CI-verified [46386833941](https://github.com/anshumansukhija-design/Manticore/actions/runs/46386833941).
- Current readiness remains deliberately false for OAuth, so callback service denies sign-in. Next: update readiness integration status after provider/account mapping tests, then build the admin-controlled settings persistence + audit service under trusted RBAC. Provider credentials and initial admin bootstrap remain environment/owner gates; no private route is live.


## OAuth readiness gate — verified (2026-11-30)
- Google/Apple provider wiring, canonical identity resolution and readiness diagnostic are CI-verified ([46386833941](https://github.com/anshumansukhija-design/Manticore/actions/runs/46386833941), [46387479942](https://github.com/anshumansukhija-design/Manticore/actions/runs/46387479942)). OAuth can become eligible only with credentials; method setting remains disabled by default.
- Next blocking dependency: secure initial admin bootstrap + audited, revision-checked method settings persistence; then admin UI can enable a configured provider. Phone/email require separate delivery provider selection and OTP verification/security implementation. No live login/private route yet.


## Local MongoDB transaction environment — verified (2026-11-30)
- Local/CI MongoDB uses authenticated single-node rs0 with internal keyfile generated in a named Docker volume. Exact-head CI [46389567526](https://github.com/anshumansukhija-design/Manticore/actions/runs/46389567526) passed full checks on `80e9b011f170c4daff6f3d24a3fd4c1f15ddbc36`.
- Transaction-backed service batches can use MongoDB session transactions in CI. Production transaction/replica topology still requires deployment validation.
- This supersedes older references to the local database being a standalone MongoDB instance.


## Current account and server RBAC foundation — verified (2026-11-30)
- Current-account loader exact-head CI [46390366050](https://github.com/anshumansukhija-design/Manticore/actions/runs/46390366050) passed. It resolves Auth.js session ID to active canonical UserAccount and trusted active AccessGrant records; role claims are not accepted from session/request.
- Next dependency: transaction-backed, revision-checked admin auth-method settings persistence with audit; then controlled initial-admin bootstrap and admin UI. No protected marketplace workflow is live.


## Auth method settings transaction test — verified (2026-11-30)
- Real local/CI rs0 integration verifies transactional settings + audit rollback/commit and stale-revision handling. Exact-head CI [46392189389](https://github.com/anshumansukhija-design/Manticore/actions/runs/46392189389) passed on `c61d985d6cde93e216230aa635f8fa11577fe754`.
- This closes the local/CI transaction-test dependency for the settings service. Production MongoDB transaction topology must still be validated before deployment.
- Next auth blocker is a safe owner-controlled initial-admin bootstrap, followed by protected admin settings route/UI and explicit provider credential configuration. Do not expose public admin controls before bootstrap and RBAC are complete.


## First-admin bootstrap policy — verified foundation (2026-11-30)
- Pure policy and tests are exact-head CI verified [46394903746](https://github.com/anshumansukhija-design/Manticore/actions/runs/46394903746). It only allows configured, provider-verified Google/Apple email before any active platform admin; no role is granted.
- Next: integrate this exception into the OAuth account resolver using a trusted active-admin query; then add a one-time owner-run bootstrap command that verifies the linked canonical account and atomically grants the first admin, enables one readiness-approved OAuth method, and audits the action. No public bootstrap endpoint.


## Current dependency reconciliation — 2026-11-30

This snapshot supersedes stale “next dependency” notes above where they describe already completed foundations. The canonical requirements are Sections 1–72 of `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`; the manifest remains the exact-path approval authority.

### Verified foundations now present
- MongoDB/Mongoose lifecycle, environment validation and local/CI authenticated replica-set transaction environment.
- Canonical UserAccount/AuthIdentity/AccessGrant, current-account loading and server-side platform-role checks.
- Google/Apple OAuth provider wiring and canonical account resolution; auth-method readiness/settings/revision/audit services.
- Transaction-safe first-admin bootstrap service and guarded owner CLI with unit and MongoDB integration coverage.
- AuditEvent protections/writer; seller application/profile/shop foundations; product/variant/SKU/listing/brand/category/attribute models; public eligibility/catalogue/category/shop services and deterministic search suggestions.
- Protected `/admin` landing shell only; not a functional Admin Control Center.

### Dependency order from the current state
1. Complete the approved supporting-document reconciliation and verify the exact PR head/CI; do not merge without owner approval.
2. Resolve owner launch market/entity/marketplace-role decisions and provider setup when the owner is ready. Provider secrets stay private; the first-admin CLI is owner-run and must not be automated.
3. Continue authentication UX and protected customer/seller/admin workflows only after trusted session/account mapping, authorization, ownership and tenant-isolation requirements are manifest-approved and tested. Admin operations depend on the owner-controlled first-admin activation.
4. Complete real seller/shop approval, catalogue/offers/media moderation and deterministic database-backed discovery; keep synthetic fixtures separate from real marketplace data.
5. Implement inventory ledger/reservation integrity, customer account/cart, checkout and immutable order snapshots; then one owner-approved payment integration and authenticated webhook reconciliation.
6. Add refunds/financial ledger/settlement, shipping/returns/support/notifications and operational admin controls with state machines, audit and idempotency.
7. Establish production deployment/migrations, privacy/tenant-isolation, accessibility/performance, backup/restore, monitoring, rollback and limited-pilot evidence before launch.
8. Keep wallet/live funds, international market activation, ad billing, B2B credit, fleet and other phase-gated capabilities disabled until their legal/provider/owner gates are satisfied.

### Scope and verification guardrails
- No endpoint, code path, dependency, provider activation or live-money operation is authorized by this documentation update.
- Each implementation batch must cite exact manifest-approved paths, stay within the project batch limit, inspect the current branch and user changes, and record exact-head tests/CI. A passing build is not production or browser acceptance.


## CURRENT EXECUTION ORDER — 2026-12-01
Supersedes outdated parallel-account sequencing and any assertion that the entire catalogue is synthetic-only. Scope and phase authority: §§1–72, §47.9, §63, §69; use the current traceability baseline. Continue in coherent milestones, each decomposed into manifest-approved small batches, not a new branch per file.
1. Auth/security integration review of consolidated PR #9; address demonstrable code defects within approved scope; track live acceptance, recovery/session controls and provider gates separately. Never enable providers to unblock unrelated development.
2. Seller application submission/review, canonical account ownership and seller/tenant isolation; transactional audit, permissioned decisions, safe media/KYC boundary; admin review queue and seller-facing operations. Start from existing commands/models, not a replacement.
3. Seller/shop/category/brand/product/variant/offer management, media/moderation, deterministic catalogue discovery, role-protected admin tools and demo/live separation.
4. Inventory ledger, reservations and concurrency; customer account/address/privacy; cart/quote and order lifecycle/snapshots; safe handling of guest/account state and inventory expiry.
5. Approved pilot market/legal/entity/payment rail; sandbox first, provider-confirmed payment, authenticated idempotent webhooks, reconciliation, refunds, immutable ledger and settlement/payout controls. Do not infer authorization to process funds.
6. Shipping/returns/customer support/grievances/notifications, customer and seller dashboards and essential admin operations. Verify critical journeys, disclosure/consent, security/accessibility/performance, migration/restore, monitoring/incident runbooks, release/rollback and market-specific compliance evidence before pilot.
7. Continue complete approved scope in dependency order: admin-managed storefront, all §71 features, grounded AI, CMS, marketing/analytics, advanced seller/admin tools; release gates according to §47.9, not a blanket deferral of core functions.
8. Post-pilot/enterprise international activation, wallet funding/transfers, advertising billing, B2B credit and other gated capabilities only after their own approvals. Track §64 candidates distinctly. No feature silently removed.
This is sequencing, not new code authorization; exact manifest scope and approval boundaries remain in effect.


## Seller onboarding next dependency delta (2026-12-01)
Internal transactional submit/resubmit is implemented, new CI not observed. Next verify/fix exact head, then implement safe owned draft creation/read and version allocation under the single-active-application constraint. Subsequent reviewer start/decision/approved-profile-and-shop grant lifecycle must preserve ownership, monotonic CAS, same-transaction audit and explicit approved KYC/eligibility boundaries. All public/private routes require separate approved scope, canonical sessions and fail-closed authorization; actual provider acceptance and revocation ordering remain release gates, not prerequisites for isolated service tests.


## Requirements expansion dependency delta — 2026-12-01
§§73–84 supplement §§1–72; §47.9 remains phase authority. Before seller onboarding live acceptance, incorporate SEL-EXT-01 resumable evidence/agreements and SEC-EXT-03 revocation ordering; next internal draft/read may proceed without credentials. Before catalogue/stock/checkout acceptance, apply relevant CAT-EXT, INV-EXT, CX-EXT-04, SHIP-EXT-01/03, FIN-EXT and applicable REG-EXT gates. Security and QA extensions are cross-cutting; AI-EXT gates precede AI activation. EXP-EXT-01, optional guest checkout/advanced convenience, new ads charging, special fulfillment and COM-EXT candidates stay decision-gated; no commercial or legal policy silently selected. GOV-EXT applies each session. Maintain the existing single active branch and exact-path process.


## Seller onboarding dependency delta — draft/read (2026-12-01)
Draft creation/latest-owned retrieval implemented; verify CI. Next add save/edit and withdrawal in the existing service with server-derived actor, active owned record, strict expectedUpdatedAt monotonic CAS and atomic audit; no direct status setters. Then admin review lifecycle with separate approved applicant-safe feedback and evidence/agreements, scoped grants/profile and protected UI/API. SEL-EXT-01 and SEC-EXT-03 remain full acceptance gates. Reject reapplication until governed policy; no additional commercial feature authorization.

## MANTICORE-CODEX-001 seller administration

The read-only admin queue and details depend on canonical sessions and transaction-local authorization. The workspace exposes no seller-application writes. SEC-EXT-03 requires sensitive writers and account, session and grant revokers to share a transactional authorization fence or equivalent ordering mechanism. Snapshot reads of authorization records alone do not create a conflict with a concurrent revocation when the writer updates only the application and audit rows. Design and verify the shared ordering across all relevant writers before exposing review mutations.

Before pilot access, verify query plans, index rollout and workload, and exercise authorized keyboard/mobile flows. Applicant feedback codes are status-only. Actionable evidence requests and provider-independent agreement workflows need approved evidence categories, template/version scope, acceptance and retention rules, and exact implementation paths.

## MANTICORE-CODEX-002 authorization ordering

Existing seller application writes and authentication-settings mutations now write an internal token on the active account and, for administrator writes, the exact active platform grant before changing business records. A suspension, closure, deletion or revocation on those same documents conflicts with a stale transaction. MongoDB retries the whole transaction, including authorization; command denials and audit failures roll back the touch. Scoped seller grant support is tested as a primitive. There is no live seller mutation using it.

Remaining SEC-EXT-03 dependencies: stateless Auth.js sessions have no durable revocation/inventory record. Define per-session invalidation and account-wide invalidation, ensure reactivation cannot revive stale sessions, and put session authorization and revokers in the same ordering contract. Apply that contract to provider callbacks and proof issuance/consumption as appropriate, audit revocation and lifecycle writes, and test all exposed mutation paths before activation.

## MANTICORE-CODEX-003 session authority coverage

| Path | Persisted authority and ordering | Remaining gate |
| --- | --- | --- |
| Internal authenticated issuance, rotation, individual and account-wide revocation | The active account write serializes with issuance; session and audit records commit together. Rotation retires the old binding, preserves absolute expiry and rejects reuse through the unique digest index. | Provider/cookie lifecycle and authenticated revocation entry points are not wired. Establish retention for retired digests. |
| Administrator authentication settings mutation | Account, session and grant writes occur before proof consumption, settings CAS and audit in the transaction. | Live readiness and scoped step-up issuance still gated. |
| Applicant workspace read | Verified Auth.js session, matching persisted authority, active account and owner-only projection. | Existing applicant mutation commands still require a transactional session check before exposure. |
| Seller write and administrator seller reads | Existing account/grant protection and explicit read/write repositories. | Session fence in every seller writer, and durable session checks for existing administrator read surfaces, remain open. |
| Provider callbacks, recovery, credential change, suspension/reactivation workflows, step-up issuance | Existing gates and proof binding remain in place. | Wire trusted issuance after authentication acceptance, coordinate account-wide revocation in the same transaction as lifecycle changes, and deny stale session bindings before proof issuance. |

Legacy JWTs have no authority record. Participating paths deny them. No migration may create records from legacy JWTs alone. Current Auth.js session callbacks still expose the existing binding identifier to the session consumer. It is not a bearer credential and never replaces verification of the encrypted JWT. Review removing it from client-visible responses when integrating issuance. Session revival after a status-only suspension/reactivation is still possible wherever a lifecycle writer skips account-wide invalidation.

## MANTICORE-CODEX-004 session coverage

| Operation | Participating boundary | Remaining prerequisite |
| --- | --- | --- |
| Authentication settings write | Account, session and grant fences precede command-bound proof consumption, settings CAS and audit. All denials abort. | Live providers and readiness remain gated. |
| Applicant draft, edit, submit/resubmit and withdrawal | Existing internal transactions now fence account and matching persisted session before ownership and state changes. | Provider issuance, public route activation and approved lifecycle evidence remain gated. |
| Seller review start and decision | Account, session and administrator grant fences precede review CAS and audit. | Public review write routes remain gated. |
| Applicant status/history and administrator seller queue/detail | Snapshot-authorize account and persisted session before owner or administrator data access. Applicant history selects only allowlisted successful event types and dates. | Full cross-version workflow, cursor stability and search URL/log privacy. |
| Shared current-account administrator surfaces and Google step-up | Snapshot-authorize account/session and grants; challenge and proof creation transaction fences account, session and administrator grant. | Trusted live issuance and provider identity lifecycle controls. |
| Internal revocation and account lifecycle | Authenticated self/admin or explicit trusted system actor is recorded separately from the affected account. Internal lifecycle CAS invalidates sessions and appends immutable audit in the same transaction. | Connect trusted recovery, credential changes and provider callbacks; define secure inventory, retirement and digest retention. |

No authority is issued from old JWTs. Existing Auth.js client-visible binding remains an identifier, not a standalone credential; remove it from client-visible responses when provider integration can verify the separate server-only path. No live provider, account-lifecycle endpoint, applicant mutation endpoint, seller approval or grant activation was introduced.

### MANTICORE-CODEX-005 dependencies

Verification and agreement commands depend on a trusted market assignment, immutable validated policy versions, a single current head, and exact immutable agreement version records. Tests use synthetic fixtures. The applicant page reports unavailable configuration when these inputs do not exist. Add approved policy publication, artifact verification/storage, retention and delegated-signer decisions before allowing live collection or agreement acceptance. Approval, seller grants and shop activation remain downstream.

For linked authentication, begin an attempt before verification and finish only with matching, trusted provider claims. The process-local attempt handle is a foundation for the same-process flow only. The provider callback, persistent redirect attempt transport, identity unlink/recovery entry points, binding privacy and inventory/retirement remain open. Any future unlink/recovery writer must advance the same account generation and revoke authority atomically; step-up is already gated by active authority.

SellerProfile, Shop and shop-scoped grants already exist. The next shop-management batch can build owner/scoped read and edit boundaries on those models after separately approving profile creation, shop lifecycle transitions and activation rules. It must not derive grants from the structural eligibility result.
