# Manticore — Requirements Traceability & Readiness Ledger

Last reassessed: 2026-11-30 (brand directory and wishlist follow-up)  
Source of truth: `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 1–68 (canonical owner requirements), `docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md`, exact-path `docs/PROJECT_MANIFEST.md`, and verified live `main` repository/test evidence.  
Purpose: connect owner requirements to implementation dependencies and verifiable acceptance evidence.

## Status semantics

- **Requirement recorded** — present in the source specification; not a claim of implementation.
- **Not implemented** — no production workflow exists in the current application.
- **Partial demo only** — limited synthetic storefront behavior exists; never treat it as live marketplace functionality.
- **Verified** — only when the named acceptance tests/checks have actually run and evidence is recorded in the batch log.

## Current repository baseline (rechecked on 2026-11-29)

- Current app remains a Next.js synthetic storefront: demo catalogue, product detail, homepage discovery and synthetic shop directory.
- Demo fixture counts and routes are recorded in `docs/MASTER_STATE.md`; they are not live sellers, products, inventory, ratings or business metrics.
- Production database, authentication/RBAC, tenant isolation, seller/admin/customer workflows, live commerce, wallet, advertising, provider integrations and international market activation are **not implemented**.
- No production feature is marked verified by this ledger. Existing CI evidence applies only to the specific earlier code commits and checks named in the batch log.
- Requirements in Sections 41–68 are the target acceptance contract. A documentation cross-reference is not a completed feature.

## Admin Control Center — Section 46.2

All 31 modules below are **Requirement recorded / Not implemented** unless a future batch adds code and evidence. Each module requires a real route and domain action, server-side permission checks, state handling, audit where sensitive, and relevant acceptance tests.

| ID | Module | Source | Prerequisite / evidence |
|---|---|---|---|
| ADM-01 | Overview & Command Center | §46.2 #1 | Instrumented metrics and filtered report links; exception queues/health tests |
| ADM-02 | Homepage & Website Experience | §46.2 #2 | Content source rules, preview/validation, atomic publish, version/rollback |
| ADM-03 | Design, Theme & Branding | §46.2 #3 | Typed design tokens, font licensing/validation, contrast, version/rollback |
| ADM-04 | Navigation & Menus | §46.2 #4 | Valid route/action registry, destination/security validation, no permission grant |
| ADM-05 | Categories & Product Taxonomy | §46.2 #5 | Persisted hierarchy, attributes/facets, market rules, slug history, impact preview |
| ADM-06 | Products & Catalogue | §46.2 #6 | Canonical product/variant/listing, moderation, bulk validation, duplicate review |
| ADM-07 | Shops, Brands & Businesses | §46.2 #7 | Complete public directory and visibility rules; no fabricated trust labels |
| ADM-08 | Sellers & Verification | §46.2 #8 | KYC cases, protected docs, ownership/staff/appeals, step-up auth |
| ADM-09 | Customers & Customer Groups | §46.2 #9 | Masked support, consent/privacy workflows, controlled exports |
| ADM-10 | Orders & Fulfillment | §46.2 #10 | Separate lifecycle records, seller suborders, actor/precondition/event/audit |
| ADM-11 | Inventory & Stock | §46.2 #11 | Append-only movement ledger, reservation, reconciliation, no oversell |
| ADM-12 | Cart, Checkout & Commerce Rules | §46.2 #12 | Server quote/validation, market/payment/shipping eligibility, expiry |
| ADM-13 | Payments & Gateways | §46.2 #13 | Provider state, signed webhook, reconciliation, sandbox/live gate |
| ADM-14 | Commissions, Fees & Payouts | §46.2 #14 | Effective-dated rules, immutable snapshots, ledger, holds/failure queue |
| ADM-15 | Shipping, Delivery & Returns | §46.2 #15 | Zones/rates/coverage, tracking, exception handling, line/quantity returns |
| ADM-16 | Promotions, Coupons & Campaigns | §46.2 #16 | Eligibility/stacking/budget/schedule/rounding/refund and funding ledgers |
| ADM-17 | Advertising & Sponsored Listings | §46.2 #17 | Placement/budget/pacing/billing, conspicuous label, organic-rank separation |
| ADM-18 | Search & AI Search | §46.2 #18 | Deterministic search first, validated AI intent, metrics/cost/fallback/evaluation |
| ADM-19 | Reviews, Ratings & Moderation | §46.2 #19 | Authentic eligibility, reports/evidence/outcome/appeals, grounded aggregation |
| ADM-20 | Content, SEO & Media | §46.2 #20 | Versioned publication, metadata/sitemap/redirects, rights/alt text |
| ADM-21 | Google, Meta & Marketing Integrations | §46.2 #21 | Consent-aware analytics/ads, OAuth least privilege, documented attribution |
| ADM-22 | Other Integrations & API Connections | §46.2 #22 | Connect/scopes/test/status/log/sync/revoke/rotate/health lifecycle |
| ADM-23 | Analytics, Reports & Exports | §46.2 #23 | Defined metrics/freshness, permissioned audited exports |
| ADM-24 | Support, Tickets & Communication | §46.2 #24 | Queues/assignment/escalation/SLA/localized templates/retry/suppression |
| ADM-25 | Countries, Languages & Currencies | §46.2 #25 | Market profile and enforced 10-step activation gate |
| ADM-26 | Tax, Legal & Marketplace Policies | §46.2 #26 | Jurisdiction/product/transaction facts and approved engine; no global rate |
| ADM-27 | Trust, Safety, Risk & Fraud | §46.2 #27 | Risk/report/appeal queues, evidence and audit |
| ADM-28 | Notifications & Templates | §46.2 #28 | Rules/localization/retry/suppression and delivery status |
| ADM-29 | Users, Roles & Permissions | §46.2 #29 | Permission matrix, MFA/session/step-up, server authorization and audit |
| ADM-30 | System Settings & Platform Health | §46.2 #30 | Typed/versioned scoped config registry, health/backup/incident controls |
| ADM-31 | Audit Logs, Security & Compliance | §46.2 #31 | Append-only actor/target/time/reason/result records; no ordinary edit/delete |

### Admin shell common acceptance — §46.1, §46.7

**Requirement recorded / Not implemented:** searchable grouped navigation; configurable real widgets/time/market; breadcrumbs/help/saved filters/recent actions; reusable table/detail patterns; pagination/sort/filter/column preferences; permissioned bulk actions; all loading/empty/validation/denied/conflict/partial/error states. Every menu item must resolve to an implemented route/action. Menu visibility is never authorization. Bulk actions require preview, per-row validation, idempotency and partial-result reporting.

## Seller portal — Section 46.3

| ID | Capability | Acceptance evidence required |
|---|---|---|
| SEL-01 | Onboarding/KYC | Verified application, protected/validated documents, per-market case states, eligibility and appeals |
| SEL-02 | Dashboard | Metrics from instrumented events only; approval/stock/order/return/payout queues |
| SEL-03 | Shop/profile/staff | Public approved fields, policies/service areas, least-privilege staff, suspension visibility/purchase gate |
| SEL-04 | Listings/bulk | Listing lifecycle, variants/SKU/attributes/media/MOQ/markets, row-level import/export outcomes |
| SEL-05 | Inventory | Reasoned append-only adjustments, reservation concurrency, reconciliation, no negative stock |
| SEL-06 | Orders/fulfillment | Seller-specific fulfillment groups, allowed transitions, tracking/exceptions; seller cannot mark payment paid |
| SEL-07 | Promotions/analytics | Seller-funded rules/budgets and real event analytics |
| SEL-08 | Settlements | Commission breakdown, ledger-derived states/statements, payout failure reconciliation; no self-approval |
| SEL-09 | Support/security/preferences | Disputes/returns/appeals, notifications, payout/tax/security settings |
| SEL-10 | Tenant isolation | Seller A cannot access or mutate Seller B private data; mandatory cross-tenant negative tests |

All SEL items: **Requirement recorded / Not implemented**. Dependency: authentication, ownership/RBAC, seller/shop identity and domain services.

## Customer/storefront — Section 46.4

| ID | Capability | Acceptance evidence required |
|---|---|---|
| CUS-01 | Discover/browse | Complete eligible taxonomy/catalogue/shop/brand/campaign access; URL/state/heading/breadcrumb/results consistency |
| CUS-02 | Category mega-menu | Accessible selected rail + subcategory grid; real route targets; mobile/keyboard/focus/alt text |
| CUS-03 | Product/listing detail | Canonical product separate from seller offer; real seller/variant/price/stock/policy data; no fabricated claims |
| CUS-04 | Shop/business profile | Public approved identity/catalogue/policies/status; directory search/pagination; suspended exclusion |
| CUS-05 | Account/post-purchase | Own-record access only, sessions/privacy/preferences/orders/returns/reviews/notifications |
| CUS-06 | Cart/checkout | Out-of-stock/deep-link/zero-result/price-change/stock-drop/expired-hold/market and partial-outcome handling |
| CUS-07 | Customer wallet | Ledger-backed balance/history/split tender/refund; provider-confirmed funding and legal/provider gates |

All CUS items: **Requirement recorded / Not implemented**. Current catalogue/product/shop pages are synthetic demo-only partial behavior, not completion evidence.

## International readiness — Section 46.5

| ID | Capability | Acceptance evidence required |
|---|---|---|
| INT-01 | Market profile | Country/region, locale, currency/format, timezone/units, tax/payment/shipping/returns/KYC/restrictions/policies |
| INT-02 | Activation gate | All 10 owner-defined checks complete with named approval before activation |
| INT-03 | Money/FX | Integer minor units or approved decimal-safe math; ISO currency; immutable snapshots; FX provenance/fees/rounding |
| INT-04 | Tax/invoices | Approved jurisdiction/product/transaction engine and invoice mapping; no global hardcoded rate |
| INT-05 | Payments | Market/order eligibility, provider evidence, signed webhooks, reconciliation, sandbox/live approval |
| INT-06 | Shipping/returns | Market coverage/rates/carrier/customs/labels/tracking/return rules and exceptions |
| INT-07 | Localization | Stable IDs, versioned translations, fallback chain, RTL/collation/plural/date/slug/completeness tests |
| INT-08 | Privacy/legal | Purpose/market consent, data inventory, reviewed retention, verified request workflow, deletion propagation and backup-expiry policy |
| INT-09 | Optional B2B | Only after approval: org roles, price lists/MOQ/quotes/POs; strict private price/cache isolation |
| INT-10 | Optional local services | Separate approved booking/contact/provider/liability model |
| INT-11 | Wallet gate | Market legal/tax/accounting/provider approval; no live funds/transfer/payout before authorization |

All INT items: **Requirement recorded / Not implemented**. A currency selector is not international readiness.

## Cross-cutting foundations — Section 46.6

| ID | Foundation | Acceptance evidence required |
|---|---|---|
| FND-01 | Database/server | Connection/pooling/index/migration/deployment decision; one access pattern; repositories/services; transaction-capable reservations |
| FND-02 | Auth/RBAC | Auth/session decision, server role/ownership checks, MFA/session/step-up for sensitive actions |
| FND-03 | APIs/events/jobs | Versioned schema/auth/ownership/rate/error/idempotency/audit; signed replay-safe webhooks; outbox; durable retry/dead-letter/replay |
| FND-04 | Media | Upload intent, magic-byte/type/size/dimension/pixel/ownership validation; quarantine; approved types; private access; cleanup/rights |
| FND-05 | Reliability/observability | Env isolation, readiness/liveness, structured logs/metrics/traces/alerts, backups/restore drills, RPO/RTO and incident runbook |
| FND-06 | CI/QA | Lockfile, lint/typecheck/tests/build/migrations/security scans/browser smoke; applicable branch protection and evidence |
| FND-07 | Accessibility/responsive/performance | WCAG 2.2 AA audit goal, keyboard/focus/semantics, mobile/tablet/desktop, measured performance budgets |
| FND-08 | Documentation/traceability | Synchronized control docs, requirement→route/API/data/path/test/status/evidence matrix, decision register |

All FND items: **Requirement recorded / Not implemented** unless an individual existing baseline check is specifically evidenced in the batch log.

## Mandatory 17 QA/security gates (16 foundational + expanded gate 17)

Each gate is **required; not yet proven for production**. Add exact test IDs and evidence when the test suite is implemented/run.

1. Seller tenant isolation.
2. Customer privacy/own-record isolation.
3. Moderation/visibility enforcement.
4. AI output schema enforcement.
5. No AI hallucinated catalogue facts.
6. Search fallback and prompt-injection resilience.
7. Live database truth for product/price/stock/eligibility.
8. Upload/media security.
9. XSS and NoSQL injection protection.
10. Oversell prevention under concurrency.
11. Reservation timeout/release correctness.
12. Webhook idempotency/replay protection.
13. Immutable order/financial snapshots.
14. Secret hygiene.
15. Rate limits and schema validation.
16. Immutable audit logging plus clean applicable lint/typecheck/build.

## Dependency order and change-control gate

Follow Section 44 priority and Section 46 acceptance, with actual manifest and repository state controlling exact implementation:

1. Requirements/traceability/manifest reconciliation.
2. Database/server and migration foundation.
3. Auth/session/RBAC/ownership.
4. Taxonomy, product/variant/listing and media.
5. Seller onboarding/shop/verification.
6. Listings and inventory ledger/reservations.
7. Deterministic search/filter/sort/pagination.
8. AI search as validated intent over deterministic search.
9. Customer account/cart.
10. Checkout/order snapshots/reservations/payments/webhooks.
11. Admin moderation/finance/reporting/audit modules alongside domain readiness.
12. Shipping/returns/support/notifications.
13. Security, accessibility, performance, backup/restore, legal review and limited pilot.
14. Wallet, ads, integrations, B2B and market activation only after core/legal/provider gates.

Every future batch must name exact manifest-approved paths, dependencies, acceptance tests and evidence. At most 1–3 code files per batch. No empty routes, decorative actions, broad code generation, direct balance mutation, client-authoritative totals, or claims of test success without observed results.


## Live application source recheck — 2026-11-29

Fetched the current `main` versions of `src/lib/sample-products.ts`, `src/app/page.tsx`, `src/app/products/page.tsx`, `src/app/products/[slug]/page.tsx`, `src/app/shops/page.tsx`, `src/components/site-header.tsx`, `src/app/globals.css` and `package.json`.

Observed: storefront routes use synthetic fixtures and contain no database-backed catalogue or real checkout/payment flow; package scripts provide dev/build/lint/typecheck. The category-browser page `src/app/categories/page.tsx` is **absent** from current main; header Categories still points to the homepage anchor, and the category-browser styles are absent. This remains a known repository reconciliation issue, not a Section 46 implementation. Do not mark category navigation complete or claim all menu destinations are implemented. Restore/reconcile the prior approved category-browser change in a separate exact-path, small code batch, then run CI/browser checks.


## Full repository and focused branch audit — 2026-11-29
Main head observed: 045c4a36b92d67edf7bf434aede762377467e52d. Main routes are /, /products, /products/[slug], /shops; /categories is absent. PR #1 is open, not merged; earlier merge claims were incorrect. Main footer has dead links to unavailable routes. CI comment was stale because package-lock.json is committed. Focused branch audit-current-focus-2026-11-29 restores the approved category browser, routes Categories to /categories, removes unavailable footer links and switches CI to npm ci with cache. CI/browser evidence pending; not production completion. Admin/Seller/Customer/International requirements remain recorded/not implemented.


## Post-merge focused implementation status — 2026-11-29
PR #2 merged to main at 464b365e87e4869ab3fb7aac8b87fa3064b19ec5. Main now contains /categories; header links to it; footer no longer links to unavailable seller/help/contact/shipping/privacy/terms pages; CI uses npm ci and cache. Final-head GitHub Actions run 46261452354 passed install, lint, typecheck and production build. This is a verified synthetic-demo UI improvement only. Browser/visual checks remain pending, and all production Admin/Seller/Customer/International foundations remain not implemented.


## Current main superseding snapshot — after PR #2 merge
Main now contains the category-browser demo route and header navigation; footer links to unavailable seller/help/contact/shipping/privacy/terms routes were removed; CI uses npm ci with cache. PR #2 merge commit 464b365e87e4869ab3fb7aac8b87fa3064b19ec5. CI run 46261452354 passed install, lint, typecheck and build for the final focused head. The prior audit paragraphs above describe the pre-merge snapshot and are historical. Browser/visual testing is still pending. No production domain feature or security gate is marked complete.


## Section 47 traceability — 2026-11-29
Section 47 requirements in WEBSITE_REQUIREMENTS_AND_PROCESS.md are requirements-only; map each to exact manifest path/API/data contract/test before coding. ID families to allocate: INT-CUSTOMS (HS/origin/Incoterm/DDP vs recipient-paid charges/customs docs/return lane), FIN-CLOSE (period lock, settlement batches, exception queue), SEC-IP (rights claims/brand authorization/recall), SEC-SUPPORT (masked/scoped time-limited support session), SEC-ABUSE (WAF/rate/bot/AI cost), SELL-LOC (warehouse allocation/stock ledger/carrier label-manifest/RTO/tax documents/staff roles), COM-DOC (invoice/warranty/tracking/address/return/dispute/notifications), DEL-OPS (conditional fleet/zone/POD/event ingestion/RTO/ETA), PHASE (pilot/gated target), DEC (owner decision register). Status: specified; not implemented unless evidenced separately.


## Section 47 traceability — 2026-11-29
Section 47 requirements in WEBSITE_REQUIREMENTS_AND_PROCESS.md are requirements-only; map each to exact manifest path/API/data contract/test before coding. ID families to allocate: INT-CUSTOMS (HS/origin/Incoterm/DDP vs recipient-paid charges/customs docs/return lane), FIN-CLOSE (period lock, settlement batches, exception queue), SEC-IP (rights claims/brand authorization/recall), SEC-SUPPORT (masked/scoped time-limited support session), SEC-ABUSE (WAF/rate/bot/AI cost), SELL-LOC (warehouse allocation/stock ledger/carrier label-manifest/RTO/tax documents/staff roles), COM-DOC (invoice/warranty/tracking/address/return/dispute/notifications), DEL-OPS (conditional fleet/zone/POD/event ingestion/RTO/ETA), PHASE (pilot/gated target), DEC (owner decision register). Status: specified; not implemented unless evidenced separately.


## Section 47.11 traceability
Allocate requirement IDs for export/sanctions screening (INT-COMPLY), safety certification/lot recall (TRUST-SAFETY), marketplace disclosures/consumer rights (COM-DISCLOSE), chargeback representment (FIN-CHARGEBACK), and seller liability/statutory reporting (SELL-COMPLY). Section 47.11 status: specified; not implemented unless separate evidence exists.


## Section 48 traceability
| Scope | Required evidence | Status |
|---|---|---|
| Export/remittance and order-level MoR | Order snapshots and order/shipment/settlement document reconciliation | Target; not implemented |
| Lane/category eligibility; seller probation/reserves; vacation mode | Versioned lane tests, payout hold/release audit, pause distinct from suspension | Target; not implemented |
| Bulk imports, stale prices/stock, guest-cart merge | Staged row reports, concurrency/reservation tests, session/cart isolation | Target; not implemented |
| Promotions, partial refunds, optional alerts | Line-level financial reconciliation, consent/unsubscribe/suppression tests | Target; not implemented |
| Split shipment, address/RTO/damage, shipping models | Package-level partial delivery, claims and inspection-before-restock tests | Target; not implemented |
| Scoped support, abuse/AI controls, migrations | Masking/access audit, quotas/fallback, migration rehearsal/restore evidence | Target; not implemented |


## Section 48 review refinement traceability
| Scope | Required evidence | Status |
|---|---|---|
| Delivery term and landed-cost quote | Versioned rule/named place, payer split, itemized quote, FX provenance, expiry and buyer re-acceptance tests | Target; not implemented |
| Checkout partial failure and refund after payout | Idempotent state machine, provider event deduplication, unknown-outcome reconciliation, ledger recovery and replay/race tests | Target; not implemented |


## Section 48.17 governance traceability
| Requirement | Evidence | Status |
|---|---|---|
| Canonical source and supporting-document consistency | Section 48 remains the requirements source; supporting docs are aligned without changing scope | Governance requirement; not a product feature |
| Implementation authorization and truthful status | Approved phase/market, owner, exact manifest paths, decision records and verification evidence for each implemented claim | Required before implementation; not yet demonstrated by documentation-only changes |
| Acceptance completeness | Actor/authorization, state transition, idempotency, audit, security/privacy, failure/recovery and user feedback checks as applicable | Required per feature; evidence tracked in future implementation batches |

## Section 49 operational assurance traceability
Section 49 of docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md is canonical. Trace selected work to evidence:
- §49.1 security assurance → threat model, test reports, remediation ledger, incident exercise.
- §49.2 privacy operations → rights/processor/transfer matrix, request propagation and retention tests.
- §49.3 seller due diligence → market/provider policy, verification/screening evidence and escalation.
- §49.4 product compliance → certificate lifecycle, expiry/revalidation and recall trace.
- §49.5 AI/search quality → versioned evaluation set, metric results, index freshness and recovery tests.
- §49.6 accessibility/release → manual audit, defect/retest and commit-specific release evidence.
- §49.7 ownership → dated accountable decisions and runbooks.
These are target requirements; this documentation change does not mark them implemented.


## Sections 50–66 current-domain traceability update — 2026-11-29

The canonical requirements now extend through Section 66. The tables and baseline above are historical/previously recorded scope; this section supersedes earlier source-range statements and records the newly reviewed domain. All items below are **Requirement recorded / Not implemented** unless a later commit and test evidence is explicitly linked. Section number is not a stable requirement ID; allocate IDs in the project matrix before implementation.

| Domain / suggested ID family | Source | Required acceptance evidence | Current status |
|---|---|---|---|
| SEO, sitemap, robots, redirects, metadata, canonical URLs | §§50, 55–56 | Generated sitemap reflects eligible published entities; no private/draft/suspended records; redirect/slug history and market/locale coverage | Specified; not implemented |
| Recursive category tree, category attributes and SEO governance | §§51, 56 | Arbitrary valid depth, cycle/abuse safeguards without business depth cap; CRUD/validation/migration; category-specific filters/forms; accessibility | Specified; demo taxonomy only |
| General settings and scoped configuration | §52 | Typed/versioned setting, scope/permission, validation, audit, secret separation, cache invalidation and rollback | Specified; not implemented |
| Email/SMS providers and notification operations | §§53–54 | Provider lifecycle, templates/localization, consent/suppression, retry/deduplication, delivery status, cost/rate limits and test evidence | Specified; not implemented |
| Content, merchandising and campaign management | §55 | Draft/preview/validation/publish/version/rollback; schedule/market/device scope; eligibility and no dead actions | Specified; not implemented |
| Admin payments center and payment governance | §§59–62 | Provider state, signed/idempotent events, reconciliation, ledger, refund/payout controls, access segregation and financial-close evidence | Specified; not implemented |
| Requirements corrections and phase governance | §63 | Canonical source 1–66, status labels, decision register, stable IDs, release evidence and no conflicting phase roadmap | Requirements and supporting project-control docs synchronized; implementation not implemented |
| Product comparison, Q&A, compatibility, security center, warranty, loyalty, subscriptions, alerts and candidates | §64 | Feature-specific acceptance, safety/abuse/legal gates, phase decision and no false catalogue facts | Candidate/target; not implemented |
| Grievance, buyer-seller communication, mobile/PWA decision, consent, transparency, notice/appeal, seller quality and India compliance | §65 | Market-specific legal review; complaint clock/record, reporting/appeal, disclosures/price evidence, consent gating, seller fairness and effective-date tests | Specified; not implemented; India obligations conditional on applicability |
| Current-domain closure audit, Phase 1 baseline, restricted-goods screening, privacy/account security and activation gate | §66 | Applicable market/category profile complete; unresolved owner decisions recorded; traceability/manifest/master state/QA synced | Requirements and supporting-doc synchronization complete; implementation not implemented |

### Current Phase 1 launch blockers (requirements and decisions)
1. Owner decision: launch market/entity/marketplace role and seller eligibility.
2. Legal/operational: grievance officer/contact, applicable complaint service levels and NCH convergence process; consumer disclosures; market-specific product restrictions and reporting.
3. Technical: database/migration/deployment, authentication/session/RBAC/tenant isolation, canonical catalogue/offer/media, inventory reservation, deterministic search, cart/checkout/order/payment reconciliation, seller/admin/customer workflows.
4. Operations: support ownership/hours/escalation, privacy request and retention process, security incident/vulnerability handling, backup/restore, monitoring and release rollback.
5. Acceptance: applicable 17 base QA gates plus Section 17/65/66 additional marketplace-integrity checks, accessibility and browser-level critical journeys.

These are not all simultaneous blockers to every code batch. Resolve decisions that block the next dependency; later-phase choices must have a defer trigger and must not be silently treated as approved.

### Superseding current application status
Current `main` remains a synthetic demo storefront. Existing homepage/category/product/shop directory behavior uses fixture data; no production database, real seller/shop profiles, auth/RBAC, Admin/Seller/Customer operational portals, live catalogue, checkout/payment, inventory, fulfillment, grievance workflow, consumer consent center, compliance screening, support case operations or market activation is verified. CI on prior UI commits does not verify these production domains. Browser/visual review remains pending unless a later evidence entry says otherwise.



## Supporting documentation synchronization status — completed 2026-11-29
Historical ledger entry: at that earlier snapshot, Sections 1–66 were synchronized (commit 688362490fd8e1f89f7c7dd4e6a1feb2bbdc5905). The current canonical scope is Sections 1–68; see the Section 67–68 international traceability addendum below. This remains documentation coverage only, not implementation or browser/visual acceptance.


## Section 67–68 international, financial and integrity traceability

All rows begin as **Requirement recorded / Not implemented** unless implementation and acceptance evidence explicitly changes status. Map each requirement to exact manifest-approved paths and tests before coding.

| ID family | Requirement coverage | Source | Acceptance evidence |
|---|---|---|---|
| MKT | Market activation, legal register, consumer disclosures, price history, ranking/sponsored transparency, dark-pattern review, affirmative consent and reporting | §67.2 | Per-market signed checklist, legal source/version, tests and audit |
| REG | HS/origin/customs, exact Incoterm edition/place, importer/exporter, landed-cost quote, customs docs, cross-border returns, data residency, sanctions/export screening | §67.3, §67.8, §67.12 | Lane fixtures, quote snapshots, document access, screening evidence/appeal |
| FIN | Period close/lock/reopen, settlement import, reconciliation exceptions, chargeback representment, protected exports, immutable ledger | §67.5, §67.15–16 | Close/reopen tests, reconciled batches, exception aging and audit |
| TRU | IP/counterfeit intake, claimant/rights verification, brand registry, notice/appeal/counter-notice, repeat-infringer, recall/lot safety | §67.6 | Transition tests, rights scope/expiry, notifications and disposition evidence |
| SEC | Scoped support access, masked read-only default, approved view-as, WAF/bot/rate controls, AI cost budgets/fallback, safe account-existence behavior | §67.7 | Negative permission tests, audit, abuse/rate/budget/fallback tests |
| SELLQ | Multi-location inventory, allocation, carrier/RTO, staff role matrix, probation/reserves/appeal, vacation/pause, offboarding, bulk import/concurrency | §67.9–12 | Tenant/location isolation, reservation stress, carrier lifecycle, import idempotency/row diagnostics |
| DISC | Seller/product disclosures, invoices/documents, seller-of-record snapshot, split shipment, per-package state, line/quantity completion/return/refund | §67.2, §67.13, §67.16 | Checkout disclosure snapshot, split-package and document privacy tests |
| CUS | Multiple addresses/preferences, market-aware validation, returns/replacements/disputes, consented notifications, guest cart/session safety, wishlist/back-in-stock/price alerts | §67.13–14 | Account isolation, concurrent merge, suppression, freshness and eligibility tests |
| COM | Integer-minor-unit pricing waterfall, line funding allocations, deterministic partial refund, provider refundable limit, seller recovery, capture/settlement/payout separation, unknown-outcome reconciliation | §67.15–16 | Rounding/property tests, refund reconciliation, provider failure matrix, duplicate-event tests |
| OPS | Seller export obligations, lane/category eligibility, RTO/inspection/restock, expand/contract migration, checkpointed backfill, forward recovery and approvals | §67.12, §67.16–18 | Effective-date tests, quarantine/restock proof, migration rehearsal and recovery evidence |
| Gate 17 scope index (details in the authoritative QA-17 row below) | Grievance/privacy deadlines; notice/report/appeal; message isolation/attachments; consent; disclosures; price evidence; ranking/sponsored labels; dark patterns; seller-score fairness/minimum sample/appeal; market acceptance | §17, §65, §67 | Test IDs and market sign-off; never infer from lint/build |
| MOB | PWA/native app decision and rollout scope | §65.3, §67.1 | Owner decision; Phase 2 unless explicitly approved |
| MSG | Buyer–seller thread tenant isolation, attachment scanning/access, reporting/moderation and retention | §65.2, §67.7, §67.18 | Cross-tenant/hostile attachment tests, report/appeal audit |
| GRV | Grievance intake, privacy, deadline/SLA, escalation/resolution and applicable consumer-helpline convergence | §65.1, §67.2 | Deadline/escalation test, private access and signed market procedure |
| CONS | Purpose/vendor/channel consent, affirmative market consent, transactional/security vs marketing, suppression and audit | §65.4, §67.2, §67.14 | Consent lifecycle and send-suppression tests |

**Traceability completeness rule:** exact IDs must be expanded into individual requirement rows during batch planning; family labels above are an index, not permission to omit requirements. Each final row names exact manifest path(s), API/data contract, test ID, status, commit/CI evidence and owner decision. No row is Verified without evidence.


## Section 67 detailed stable IDs — reserved, not implemented

| ID | Requirement | Source / evidence |
|---|---|---|
| EXP-01 | Exporter/importer identity, registration and liability evidence | §67.12; seller verification/export file |
| EXP-02 | License/credential and export clearance references | §67.12; permissioned document and status tests |
| EXP-03 | HS/origin/customs declarations and versioned documents | §67.3, §67.12; customs lane fixtures |
| EXP-04 | Order-to-invoice/shipment/settlement/payout/FX/remittance reconciliation | §67.12; reconciliation report |
| CAT-01 | Unlimited recursive category depth, cycle prevention and resource safeguards | §7, §22, §51; deep-tree tests |
| CAT-02 | Recursive attributes, eligibility, seller forms, filters, SEO and sitemap | §51, §56; deep route and inheritance tests |
| SHOP-01 | Seller-owned warehouse/location metadata and pickup/carrier capability | §67.9; ownership/validation tests |
| SHOP-02 | Per-location inventory ledger, reservation, safety stock and transfers | §67.9; concurrency/reconciliation tests |
| SHOP-03 | Allocation/split fulfillment and no location oversell | §67.9; allocation and stress tests |
| MKTADM-01 | Market activation checklist and legal evidence register | §67.2; signed market evidence |
| MKTADM-02 | Grievance, consumer disclosure, price-history and ranking controls | §67.2; market acceptance tests |
| PAYINT-01 | Provider capability, merchant entity, fee/limit/webhook matrix | §67.4; provider contract/capability tests |
| PAYINT-02 | Regional rails, mandate lifecycle, address/tax-ID and data-transfer controls | §67.4; country test suite |
| COM-01 | Payment/order/reservation idempotency and unknown-outcome recovery | §67.16; provider failure matrix |
| COM-02 | Deterministic pricing waterfall and integer-minor-unit allocation | §67.15; currency rounding/property tests |
| COM-03 | Partial refund, captured-refundable ceiling and seller recovery | §67.15; partial refund ledger reconciliation |
| FIN-01 | Financial close/lock/reopen and prohibition on backdated edits | §67.5; period close audit |
| FIN-02 | Settlement imports, reconciliation exception queue and chargeback evidence | §67.5; settlement batch tests |
| ADV-01 | Sponsored labeling, organic separation, budget/billing and transparency | §67.2; ranking/label audit |
| MKT-01 | Consumer, seller/product, price-history, total price and grievance disclosure | §67.2; market sign-off |
| MKT-02 | Ranking explanation, consent/data-use, fee bundling and dark-pattern review | §67.2; audit and consent tests |
| SEC-01 | Ticket-bound masked support access and controlled view-as | §67.7; negative RBAC/audit tests |
| SEC-02 | WAF, bot, actor-aware rate limits and account enumeration resistance | §67.7; abuse simulations |
| SEC-03 | AI budgets, schema/timeout/fallback and cost abuse controls | §67.7; latency/cost/prompt-injection tests |
| OPS-01 | Carrier label vs acceptance/pickup/delivery evidence | §67.10, §67.16; carrier event tests |
| OPS-02 | RTO receipt/inspection, claims and authorized restock/quarantine | §67.10, §67.16; physical disposition workflow |
| OPS-03 | Expand/contract migrations, checkpointed backfill and forward recovery | §67.17; staging rehearsal |
| QA-01 | Tenant isolation: seller/shop/organization objects cannot cross tenant boundaries | §17; negative cross-tenant API and repository tests |
| QA-02 | Customer privacy isolation: private account, order, address and document records are owner-scoped | §17; cross-account denial and private-link expiry tests |
| QA-03 | Moderation/public visibility: unapproved, suspended, recalled or restricted offers are excluded from public surfaces | §17; status/market/recall visibility tests |
| QA-04 | AI schema allowlist: natural-language interpretation produces only validated permitted filters | §17; schema rejection and injection tests |
| QA-05 | No AI catalogue hallucinations: catalogue facts originate from authoritative records | §17; grounded-result and no-invention tests |
| QA-06 | Safe AI fallback and prompt-injection resilience: malformed/uncertain/unavailable AI falls back deterministically | §17; prompt-injection, timeout and fallback tests |
| QA-07 | Live database accuracy: public search/detail reflects current persisted eligibility, price and stock | §17; stale-index and authoritative-read tests |
| QA-08 | Secure uploads: content/type/size/pixel/quarantine/access validation and orphan cleanup | §17; hostile file and private media tests |
| QA-09 | XSS and NoSQL injection: inputs/queries are validated, escaped/parameterized and bounded | §17; security regression tests |
| QA-10 | Oversell/concurrency: concurrent purchases cannot commit beyond available inventory | §17; transaction/load tests |
| QA-11 | Reservation release: failed, expired or cancelled holds release only when safe and idempotently | §17; lifecycle and race tests |
| QA-12 | Webhook idempotency: signed/replayed/duplicate/out-of-order events cannot duplicate financial effects | §17; provider event replay tests |
| QA-13 | Immutable order snapshots: price, seller, tax, discount and item facts remain historical snapshots | §17; mutation and partial-refund tests |
| QA-14 | Secret/bundle hygiene: secrets are not committed or exposed to client bundles/logs | §17; secret scan and bundle inspection |
| QA-15 | Rate limiting and input validation: sensitive endpoints enforce actor-aware limits and bounded schemas | §17; abuse, enumeration and recovery tests |
| QA-16 | Immutable audit logs and baseline quality: privileged events are append-only; lint/typecheck/build pass for the exact commit | §17; audit tamper tests plus recorded CI results |
| QA-17 | Expanded marketplace integrity: grievance/privacy deadlines; notice/report/appeal; messaging/attachment isolation; consent; disclosures/price evidence; ranking/sponsored transparency; dark-pattern review; seller scorecard fairness/minimum sample/appeal; market regulatory acceptance | §17, §§65–67; separate evidence per subtopic and signed market acceptance |
| GRV-01 | Complaint privacy, deadline/SLA, escalation and helpline process | §67.2; deadline tests |
| MSG-01 | Thread/attachment tenant isolation, safety, report/appeal and retention | §65.2, §67.7; hostile attachment tests |
| TRU-01 | IP/counterfeit/brand rights intake, evidence, notice and appeal | §67.6; rights-scope lifecycle tests |
| TRU-02 | Repeat-infringer policy, strike expiry and proportionate enforcement | §67.6; appeal/outcome tests |
| TRU-03 | Lot/batch recall, sale pause, buyer notice and disposition | §67.6; recall drill |
| DISC-01 | Seller/product and seller-of-record disclosure snapshot | §67.2, §67.13; checkout snapshot test |
| DISC-02 | Private time-limited order documents bound to version | §67.13; authorization/expiry test |
| DISC-03 | Split-package status and line/quantity completion/return | §67.13; partial delivery test |
| CONS-01 | Purpose/vendor/market consent and audit | §67.2, §67.14; consent lifecycle tests |
| CONS-02 | Channel preferences, transactional/security separation and suppression | §67.14; notification test matrix |
| SELLQ-01 | Seller probation, reserve/hold eligibility, review and appeal | §67.10; fairness/threshold decision tests |
| SELLQ-02 | Seller scorecard minimum sample, fairness, correction and appeal | §17, §65.7; sample and bias tests |
| SELLQ-03 | Vacation/pause, existing-order access and offboarding | §67.10; lifecycle tests |
| MOB-01 | PWA/native app scope and phase decision | §65.3, §67.1; owner decision |
| REG-01 | Incoterm edition/place, importer responsibility and landed cost | §67.3; quote acknowledgement test |
| REG-02 | Customs docs, cross-border return lane/payer and validity | §67.3; return-lane tests |
| REG-03 | Sanctions/embargo/dual-use screening, review and appeal | §67.8; approved-source screening tests |
| REG-04 | Seller/platform reporting and filing evidence | §67.8, §67.12; correction/retention tests |
| REG-05 | Shipping/category eligibility and fail-closed missing attributes | §67.12; effective-date lane tests |

These IDs are reserved and must be tied to exact manifest paths, API/data contracts, acceptance tests, status and evidence in the next relevant implementation planning batch. They are not completed features.


### QA-17 identifier uniqueness correction — 2026-11-29
A duplicate QA-17 row existed in the earlier Section 65–66 summary and the Section 67 detailed gate register. The earlier summary is now a non-ID scope index; the detailed Section 67 QA-17 row is the sole authoritative QA-17 identifier. Gate 17 remains one of 17 mandatory gates, and each of its subtopics still requires separate evidence.

| OPS-04 | Service ownership, environment separation, secret lifecycle and access review | §69.1; environment/access audit |
| OPS-05 | Backup integrity, isolated restore rehearsal and approved RPO/RTO evidence | §69.2; restore report with elapsed time and data validation |
| OPS-06 | Incident response/runbooks, escalation, tabletop and post-incident corrective action | §69.3; exercise report and runbook drill |
| OPS-07 | Correlation, redacted observability, actionable alerts and owner-approved SLI/SLO | §69.4; alert tests and dashboard freshness checks |
| OPS-08 | Staged release, server-enforced feature gates, kill switches and compatible recovery | §69.5; release/abort/forward-recovery rehearsal |
| OPS-09 | Pilot charter, measurable acceptance/stop conditions, exit sign-off, accessibility and performance evidence | §§69.6–69.8; approved pilot report and journey test evidence |


## Section 70 revision delta traceability — 2026-11-29

| Requirement ID | Requirement | Source / acceptance evidence | Status |
|---|---|---|---|
| REV70-CANON-01 | Canonical product merge/split preview, identity/ownership checks, alias/redirect, audit and safe recovery; immutable offers and order snapshots | §70.2; merge/split integration, authorization, retry, redirect and history-preservation tests | specified; not implemented |
| REV70-BULK-01 | Spreadsheet formula-injection neutralization, safe text exports, hostile file/parser bounds and resumable idempotent bulk jobs | §70.3; formula payload, malformed file, permission, retry and output-integrity tests | specified; not implemented |
| REV70-PRICE-01 | Effective-dated versioned price rules, market/currency/quantity eligibility and evidence-backed prior-price claims | §70.4; version/time-bound price, cart acknowledgement and price-history tests | specified; not implemented |
| REV70-B2B-01 | Tenant-isolated RFQ/quote/PO/MOQ/tier-price scope; credit remains separately gated | §70.5; org isolation, expiry, approval and disabled-credit tests | gated; not implemented |
| REV70-SLA-01 | Support business calendar, first-response/resolution clocks, statutory deadlines, escalation, reopen and breach reporting | §70.6; clock/calendar/escalation/privacy tests and market sign-off | specified; not implemented |
| REV70-CTRL-01 | Server-side market/provider/capability kill switches; API version/deprecation, OAuth scopes, webhook DLQ/replay and contract fixtures | §70.7; flag propagation, scope/revoke, compatibility, replay and in-flight recovery tests | specified; not implemented |
| REV70-EVENT-01 | Owned/versioned event taxonomy with purpose/consent, dedup, retention, lineage and reconciliation | §70.8; schema evolution, consent withdrawal, duplicate/missing event and source reconciliation tests | specified; not implemented |
| REV70-PILOT-01 | Signed Phase 1 evidence package and go/no-go/stop/exit authority; missing critical evidence blocks launch | §70.9, §§47.9, 69; release evidence register and pilot approval | owner/evidence gated; not implemented |

The revision's other details are mapped to existing authoritative requirements: §39 snapshot discipline; §41.7 AI metrics; §43 wallet scope; §46.8 mapping; §§47.9–47.12 decisions and phase boundary; §§48.1–48.17 transaction/operational edges; §51 recursive taxonomy; §§67–69 international and operational readiness. Do not duplicate these as new IDs. Current status must be refreshed from branch/commit, actual files and CI/test evidence before any implementation claim.


## CAT-01 / CAT-02 implementation evidence — DB-3A (2026-11-29)

| Requirement | Implemented slice | Exact paths | Status / remaining acceptance |
|---|---|---|---|
| CAT-01 | Initial server-only Mongoose Category schema: parent reference, globally unique slug, indexes for parent/order and active navigation, inactive-by-default; direct self-parent validation | `src/lib/server/models/category.ts`, `src/lib/server/models/category.test.ts`, `package.json` | Partial foundation only. Indirect cycle prevention, recursive tree service, resource/depth safeguards, persistence/integration tests and migrations remain not implemented. |
| CAT-02 | No recursive attribute or eligibility implementation in this batch | None beyond the category foundation above | Not implemented: attribute sets, inheritance, seller forms, filters, SEO and sitemap behavior. |

The isolated model tests are wired into CI through `.github/workflows/ci.yml`. Do not mark CAT-01 or CAT-02 complete based on this schema slice. Public category routes still use synthetic demo data.


## CAT-01 implementation evidence — DB-3B category tree utility (2026-11-29)

- Added `buildCategoryTree` as a server-only, pure utility over a complete bounded flat category snapshot. It uses iterative linking and cycle detection, deterministic code-point ordering, an explicit caller-supplied node budget, and no fixed depth or sibling limit.
- Exact paths: `src/lib/server/services/category-tree.ts`, `src/lib/server/services/category-tree.test.ts`, `package.json`; CI executes the tests through the existing `test:models` step in `.github/workflows/ci.yml`.
- Tests cover multi-level trees, a 3,000-node chain, duplicate IDs, missing parents, self-parenting, ancestor cycles, node budget and sorting.
- Status remains partial: utility only; no DB query/repository, paginated/lazy-loading API, move operation, transaction/concurrency protection, migration, public route or admin taxonomy UI. CAT-02 remains not implemented.


## CAT-01 implementation evidence — DB-3C bounded category read service (2026-11-29)

- Added `getPublicCategoryTree({ maxNodes })`, a server-only read service using the existing Mongoose Category model and DB-3B graph validator. It fetches at most `maxNodes + 1` records, rejects overflow and invalid parent graphs, and returns only active categories whose complete ancestor chain is active.
- Exact paths: `src/lib/server/services/category-service.ts`, `src/lib/server/services/category-service.test.ts`, `package.json`. The existing CI `test:models` step includes the service test.
- Isolated tests stub the Mongoose query chain; they verify query projection/order/limit, hidden inactive branches and node-budget failure. This is not a live MongoDB persistence/integration test.
- Status: CAT-01 remains partial. No API/route, migration, category writes/admin, category attributes/eligibility, SEO/sitemap or synthetic storefront replacement is implemented. A separate MongoDB integration/CI batch is required before public route integration. CAT-02 remains not implemented.


## CAT-01 implementation evidence — DB-3D MongoDB integration (2026-11-29)

- Added a dedicated integration test that persists a root/child/leaf hierarchy and an inactive branch, then verifies the DB-3C service returns the active hierarchy and excludes inactive nodes and their descendants.
- Exact paths: `src/lib/server/services/category-service.integration.test.ts`, `package.json`, `.github/workflows/ci.yml`. CI uses an ephemeral MongoDB 8.0 service and a CI-only URI targeting loopback `manticore_test`; the test rejects any other host/database.
- CI run `46292255872` for workflow commit `33a700c6315ae63dad115d982d14487961fccb39`: install, lint, model/service tests, MongoDB integration, type-check and production build all passed; container teardown was completing when recorded.
- CAT-01 is still partial: this verifies model persistence and the read service in a test database only. No migration, seed, public API/route, admin taxonomy, production database or storefront replacement is implemented. CAT-02 remains not implemented.


## CAT-01 implementation evidence — DB-4A guarded local synthetic seed (2026-11-29)

- Added an explicit local demo category seed command in `src/lib/server/scripts/seed-demo-categories.ts`, using the existing 30 synthetic category fixtures. It upserts only matching demo slugs and labels each description as a local synthetic fixture.
- Safety: requires the explicit `--confirm-demo-seed` flag, `MONGODB_URI`, protocol `mongodb://`, a loopback host, and the exact `manticore` database. Remote hosts, SRV URIs and other database names are rejected before database/connection modules load.
- Added isolated guard/data tests in `src/lib/server/scripts/seed-demo-categories.test.ts`; `npm run test:models` includes them. Added `npm run seed:demo-categories` for the command.
- CAT-01 remains partial. This is a local synthetic fixture initializer only; it does not publish real taxonomy, add category admin, create API/routes, seed listings or change the synthetic public category page. CI verifies the fixture and target guard, not an owner-run upsert against the local development database.


## CAT-01 implementation evidence — DB-4B local category browser (2026-11-29)

- The category page now uses a server-side data helper that can read the DB-3C category tree only when `MANTICORE_CATEGORY_DB_READS=true` and the URI is a loopback `manticore` development database. Otherwise it uses the existing synthetic category fixture.
- Empty or unavailable local category data falls back to synthetic navigation. The page discloses when category names come from local DB; product-type tiles and product listings remain synthetic.
- Exact paths: `src/lib/server/services/category-page-data.ts`, `src/app/categories/page.tsx`, and the existing `src/lib/server/services/category-service.test.ts`.
- CAT-01 remains partial. No production/remote database read, public API, category admin, migration, listing seed or live taxonomy publication is implemented. CI run `46293189374` for corrected commit `7cf394e4d9cfbebcea46def5f8a5042d91587e19` passed lint, server-side tests, MongoDB category integration, type-check and production build. Owner-run local seed and browser verification remain outstanding.



## DYNAMIC-STOREFRONT-REQ-1 — Section 71 feature traceability (2026-11-30)

Status clarification: Section 71 feature #12 (Recently viewed / Continue shopping) has a demo-only browser-local implementation under RECENTLY-VIEWED-1. This is partial evidence only: no authenticated account history, real catalogue lookup, consented cross-device sync or production personalization. The remainder of STOREFRONT-03 and all other Section 71 features remain not implemented. CI and owner browser acceptance are pending for the current implementation.
All rows below are requirements recorded / implementation not evidenced. Detailed behavior and acceptance criteria are in docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md Section 71.

| IDs | Owner feature numbers | Requirement / evidence to collect | Status |
|---|---:|---|---|
| STOREFRONT-01 | 1–6 | Geo announcement, predictive search, affinity navigation, live cart/wishlist, account/loyalty, store/delivery estimate; market, session, inventory and serviceability tests | requirements recorded; not implemented |
| STOREFRONT-02 | 7–11 | Segmented/UTM-matched hero, scheduled carousel, weather/season banner, dynamic category grid; targeting, sanitization, time-zone, provider and fallback tests | requirements recorded; not implemented |
| STOREFRONT-03 | 12–17 | Recently viewed, recommendations, browsing alternatives, buy again, complementary items, abandoned cart; privacy, order eligibility, consent, leakage and relevance tests | requirements recorded; not implemented |
| STOREFRONT-04 | 18–23 | Best sellers, trending/wishlist, new arrivals, back in stock, low stock/selling fast, price drop/clearance; reconciled event, inventory, price and anti-fabrication tests | requirements recorded; not implemented |
| STOREFRONT-05 | 24–26 | Flash deals, spin/offer popup, bundle/tiered discount; server price/stock validation, honest expiry, coupon abuse, accessible interaction and stacking tests | requirements recorded; not implemented |
| STOREFRONT-06 | 27–30 | Purchase ticker, licensed/moderated UGC, verified reviews, dynamic buying guides; privacy, provenance, rights, moderation and editorial tests | requirements recorded; not implemented |
| STOREFRONT-ADMIN-01 | All | Secure Admin Experience Manager; independently configurable sections; draft/preview/validate/publish/schedule/rollback; audit/versioning and server-enforced kill switches | requirements recorded; blocked by auth/RBAC/config foundation |

Section 71 requires safe fallback and independently administered configuration for each applicable placement. Feature implementation is gated by Section 47.9, exact manifest paths, dependencies, privacy/legal/provider/accounting decisions and 1–3 code-file batches. CI alone does not satisfy feature acceptance.


## Current Section 71 implementation evidence — 2026-11-30
- `STOREFRONT-03`, feature #12 (Recently viewed / Continue shopping): **demo-only partial**. Browser-local history and tests are present on main commit `1e61ce1b49bd54d9c8611066e6599ec7ed06f676`; CI run 46314339422 passed lint, server tests, MongoDB integration, type-check and build. No account sync, real catalogue personalization, purchase or cross-device tracking.
- `STOREFRONT-01`, predictive search: **synthetic demo implementation exists** in `src/components/site-header.tsx`, `src/app/api/search/suggest/route.ts` and `src/lib/server/services/search-suggestion-data.ts`; typed suggestions are backed by demo categories, listings, shops and brands. This is not production/live search.
- Owner-side browser/accessibility acceptance remains pending. All other Section 71 items remain not implemented or dependency-gated; Admin Experience Manager is blocked by auth/RBAC and persistent config/audit.


## Section 71 demo category exploration evidence — 2026-11-30
- Related demo category browsing is a limited storefront demonstration for feature #13, not the production recommendation engine. `getRelatedDemoListings` selects up to four published synthetic listings within the current category, excludes the current listing, and deterministically prefers same-brand records.
- Exact code: `src/lib/related-demo-listings.ts`, `src/lib/related-demo-listings.test.ts`, `src/app/products/[slug]/page.tsx`; test registered in `package.json`.
- Application commit `2709932861596edc916d30022ede85d32b57af70`, CI run 46314783888 passed all workflow checks. Owner browser/accessibility acceptance remains pending.
- No authenticated/customer personalization, live product data, Admin configuration or production recommendation claim.

## RELATED-DEMO-LISTINGS-1 — 2026-11-30
- Product-detail “Explore more in this category”: demo navigation implemented. Exact helper, test and detail-page integration committed at `2709932861596edc916d30022ede85d32b57af70`; CI run 46314783888 passed. Scope is published synthetic listings within the same category; deterministic ordering, current-item exclusion and bounded results tested.
- This does not satisfy personalized recommendation features, live listing recommendations, merchandising ranking or Admin configuration. Owner-side visual and accessibility acceptance is pending.


## DEMO-VARIANT-SELECT-1 — 2026-11-30
- Synthetic product option selector implemented as display-only. Pure option validation/default helpers and tests; accessible client selector; product detail integration.
- Follow-up UX fixes: adequate touch target and reset selected state across listing changes. Latest head `d21ee93ab5e841b55c9ad705c173dba1a4672f7a`; CI run 46315088885 passed lint, type-check and production build.
- Owner browser/responsive/keyboard/screen-reader acceptance pending. No price, stock, SKU, cart or checkout impact; production variant support remains unimplemented.

## DEMO-WISHLIST-1 — limited storefront evidence (2026-11-30)
- A browser-local saved-list UI exists on code head `01fe6be38caa18511ae846865e8a5301d0507755`; GitHub Actions run [46315910093](https://github.com/anshumansukhija-design/Manticore/actions/runs/46315910093) passed exact-head lint, server/model tests, MongoDB integration, type-check and production build.
- This is only a synthetic demo convenience feature: bounded validated localStorage snapshots and product-detail add/remove + homepage list/clear. It does not establish authenticated wishlist ownership, cross-device sync, consented alerts, or production personalization.
- Do not mark STOREFRONT-01 live cart/wishlist (#4) or STOREFRONT-04 trending/wishlist merchandising (#19) implemented. Those requirements remain unimplemented/gated; owner browser/accessibility acceptance is also pending.


## NAV-DISPLAY-1–4 implementation evidence — 2026-11-30
- Navigation registry/menu renderer, customer mobile drawer and five-item bottom navigation, complete footer menu columns, and mobile Market entry are implemented as status-aware presentation. Implemented destinations remain links; unfinished entries are disabled/Coming soon; Offers is conditional. Cart and Account are still nonfunctional.
- Full GitHub Actions run [46316237438](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316237438) passed on exact main head `0b7d4ca41270898094310adadc9a297400cc0007` (install, lint, server tests, MongoDB integration, type-check, build).
- Owner browser/accessibility acceptance remains pending. No seller/admin routes, auth, RBAC, cart, account or market workflow is implemented by these navigation batches.


## DEMO-WISHLIST-HEADER-COUNT-1 — final CI verification (2026-11-30)
- Implementation is on exact code head `303e2c865b44f9855975f5d2eafa20d21eecf253`; the six commits from `99e344c9dbf964ba15f8ac544b6a878d900a57c8` touched only the three manifest-approved paths: `src/lib/demo-wishlist.ts`, `src/components/demo-wishlist.tsx`, and `src/components/site-header.tsx`.
- GitHub Actions run [46316898514](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316898514) passed on exact head `303e2c865b44f9855975f5d2eafa20d21eecf253`: Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Header count uses validated browser-local wishlist snapshots; same-tab custom event and cross-tab storage event update the count. Invalid event payloads fall back to storage; homepage anchor scrolls after hydration. No fake cart count or account sync.
- Static self-review completed. Owner browser/mobile/keyboard/screen-reader acceptance remains pending; no browser test is claimed.


## DEMO-CONTINUE-SHOPPING-HEADER-1 evidence — 2026-11-30
- This is a navigation/count enhancement to the existing demo-only browser-local recently viewed feature. It does not change the scope of STOREFRONT-03 feature #12 beyond the already recorded partial demo implementation.
- Exact approved code paths: `src/lib/recently-viewed-history.ts`, `src/components/recently-viewed-products.tsx`, `src/components/site-header.tsx`.
- Exact code head `d16ee81ad446e17f183cb5f67f59de9827fea892`; GitHub Actions run 46317459112 passed. Header count is based on validated local history and is not account-synced or personalized.
- Browser/mobile/accessibility acceptance remains pending; production customer history and all other Section 71 feature requirements remain unimplemented or gated.


## WISHLIST-PAGE-1 — traceability update (2026-11-30)
- Customer-facing demo discovery requirement: users can save synthetic product cards and access the saved list at \`/wishlist\`.
- Traceable implementation: existing validated \`manticore:demo-wishlist:v1\` browser-local model; shared product-card toggle; standalone wishlist page; header count shortcut; public mobile drawer and footer navigation.
- Verification: Batch A run [46318438033](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318438033) passed exact code head \`66b0017717fc914f7c460455ae89e2c22fb93879\`; Batch B run [46318601618](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318601618) passed exact code head \`f7c9bf5adf443928f8da333dcc75836abc070395\`.
- Scope limitation: this does not satisfy production account wishlist, seller/customer auth, live alerts, inventory reservation, cart/checkout or complete real product assortment.
- Manual acceptance remains owner-pending.


## WISHLIST-CARD-VISIBILITY-1 — implementation verification (2026-11-30)
- Corrected the low-discoverability product-card save control: a 46px circular heart button now overlays the top-right of the product image; unsaved/saved states are visually distinct, with accessible name, pressed state, title, keyboard focus ring and disabled/loading behavior.
- Product-card image navigation remains a separate Link; exactly one wishlist toggle is rendered per shared card. Existing browser-local validation/storage/event behavior is unchanged.
- Exact approved code paths only: \`src/components/product-card.tsx\`, \`src/components/demo-wishlist.tsx\`, \`src/app/globals.css\`.
- Final code head \`23eda921e336c58cd69d8c02a3720d8e30c3aa32\` passed GitHub Actions run [46319528239](https://github.com/anshumansukhija-design/Manticore/actions/runs/46319528239): install, lint, server/model tests, MongoDB integration, type-check and production build.
- Static review verified the button is a sibling of the product Link, overlay is outside the image's clipping area, and the save action appears once. Owner visual/mobile/touch/keyboard/screen-reader confirmation remains pending; no browser acceptance is claimed.


## WISHLIST-HEART-REFINEMENT-1 — implementation and CI verification (2026-11-30)
- Updated the product-card wishlist control from a circular button with text heart glyphs to a compact 46px softly rounded square overlay with translucent white surface, subtle shadow/blur and a clean inline SVG heart. Saved state uses a filled heart; unsaved state uses a crisp outline. Hover, focus, pressed and disabled states remain distinct.
- Exact code paths: `src/components/demo-wishlist.tsx`, `src/app/globals.css`; exact approved scope only. Product card placement, separate navigation link, browser-local storage model, events, route and failure behavior are unchanged.
- Code commit `9ef32a3d520b0ab13043cf4fa5d10b50b83a9dcb` passed GitHub Actions run [46320430429](https://github.com/anshumansukhija-design/Manticore/actions/runs/46320430429) on the exact SHA: install, lint, server/model tests, MongoDB integration, type-check and production build.
- Static self-review: no circle border; 46px target exceeds 44px minimum; SVG is decorative and the button retains dynamic accessible name, `aria-pressed`, keyboard focus, and screen-reader status; control remains a sibling of product link and does not trigger navigation. Owner visual/mobile/touch/keyboard/screen-reader acceptance remains pending; no browser acceptance is claimed.


## WISHLIST-AND-MOBILE-SEARCH-UX-2 — limited UX implementation evidence (2026-11-30)
- `DEMO-WISH-UX-02`: product-card save affordance is visually simplified (no enclosing circle) and product-detail Save/Saved control is promoted beside price. This is a UI improvement to the browser-local demo wishlist only; it does not satisfy authenticated wishlist, cross-device sync, alerts or live merchandising requirements.
- `MOBILE-SEARCH-UX-02`: mobile header search is placed in a dedicated full-width row below brand/actions while retaining the existing deterministic suggestion interaction and `/products` fallback.
- Exact code head `a6e95138de7f1bbd44c9c2a9000b899d51153549` passed run [46321102498](https://github.com/anshumansukhija-design/Manticore/actions/runs/46321102498) for Compose validation, install, lint, server/model tests, MongoDB integration, type-check and production build.
- Manual owner visual/mobile/keyboard/screen-reader acceptance remains pending. Do not mark production storefront wishlist/search requirements fully implemented.


## PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-1 — placement-only verification (2026-11-30)
- Product-card wishlist affordance is inset 1px from the top/right of the image. Product detail wishlist is an icon-only accessible heart aligned immediately beside the displayed price; disabled “Add to cart — Coming soon” sits beneath. Cart/checkout remains not implemented.
- This is only UI placement for the browser-local demo wishlist, not production customer wishlist or purchase capability.
- Exact code head `bcf25a76b779e15216a967ce40bd352966afaf01` passed run [46321925033](https://github.com/anshumansukhija-design/Manticore/actions/runs/46321925033) for lint, model/server tests, MongoDB integration, type-check and build. Owner manual visual/accessibility check remains pending.


## PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-2 — far-right heart alignment (2026-11-30)
- Owner clarified that the product-detail wishlist heart should sit at the far-right edge of the price row, not immediately beside the amount.
- Updated only `src/app/globals.css`: `.product-price-wishlist-row` now uses `justify-content: space-between` and `width: 100%`; price remains left-aligned, the icon-only heart is flush right within the purchase-summary row, and the disabled “Add to cart — Coming soon” remains below.
- Exact code commit `27c9c5aa9b618eacb4bacf4607ff362e0b3175ac` passed GitHub Actions run [46322572313](https://github.com/anshumansukhija-design/Manticore/actions/runs/46322572313) on the exact head. No wishlist behavior, cart functionality, data, or local browser state was changed.
- Owner visual/responsive/touch/keyboard/screen-reader confirmation remains pending; no local browser update or visual test is claimed.


## CATALOGUE-IDENTITY-1 — schema foundation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| CAT-IDENTITY-01 | Canonical Product identity is independent of seller/shop/offer price; category reference, slug, moderation state and strict schema | `src/lib/server/models/catalogue.ts`; model tests in `catalogue.test.ts`; exact-head CI run 46323305787 | implemented at model-validation scope; no records or public catalogue |
| LISTING-IDENTITY-01 | Seller Listing references Product and owns seller/shop/SKU/price/currency/condition/status; shop-scoped SKU uniqueness and integer minor-unit money | `src/lib/server/models/catalogue.ts`; model tests in `catalogue.test.ts`; exact-head CI run 46323305787 | implemented at model-validation scope; ownership, service, stock and publication not implemented |

These partial model rows do not complete CUS-03, seller onboarding, listing moderation, inventory, search, database migration/index deployment or production catalogue requirements.


## SELLER-SHOP-IDENTITY-1 — model implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| SELLER-IDENTITY-01 | SellerProfile public identity with normalized unique slug, display name and draft-first lifecycle; strict model validation | `src/lib/server/models/seller-shop.ts`, `seller-shop.test.ts`; exact-head CI 46323703189 | implemented at schema/model scope; account ownership and authorization not implemented |
| SHOP-IDENTITY-01 | Shop references one SellerProfile, has unique public slug and draft-first lifecycle; SellerProfile may have multiple Shops | same model/tests; exact-head CI 46323703189 | implemented at schema/model scope; service/public route not implemented |

These rows do not complete seller onboarding, auth/session/RBAC, tenant isolation, listing ownership consistency, KYC, seller portal, database migration/index deployment or public marketplace activation.


## PRODUCT-VARIANT-IDENTITY-1 — model implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PRODUCT-VARIANT-01 | Canonical Product child with normalized stable key, unique product/key index declaration, draft-first lifecycle and strict separation from seller offer data | `src/lib/server/models/catalogue.ts`, model tests in `catalogue.test.ts`; exact-head CI 46324125819 | implemented at schema/model validation scope; no records or migration |
| LISTING-VARIANT-01 | Optional Listing.variantId reference preserves simple products and leaves SKU/price/currency on seller Listing | same model/tests; exact-head CI 46324125819 | reference shape implemented; cross-document consistency and eligibility are future service rules |

These rows do not complete variant option administration, listing service, seller authorization, inventory, public catalogue, migration/index deployment or buyer selection.


## BRAND-IDENTITY-1 — model implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| BRAND-IDENTITY-01 | Canonical Brand with normalized unique slug, draft-first lifecycle, optional category associations and strict separation from seller/verification data | `src/lib/server/models/brand.ts`, model tests in `catalogue.test.ts`; exact-head CI 46324566201 | implemented at schema/model validation scope; no records or verification workflow |
| PRODUCT-BRAND-01 | Product may optionally reference Brand while unbranded products remain valid | `src/lib/server/models/catalogue.ts`, `catalogue.test.ts`; exact-head CI 46324566201 | reference shape implemented; product service/eligibility not implemented |

These rows do not complete brand verification, moderation, seller authorization, public brand directory, catalogue search, migration/index deployment or production assortment.


## CATEGORY-ATTRIBUTE-SET-1 — model implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| CATEGORY-ATTRIBUTES-01 | Versioned category-specific attribute schema with typed definitions, flags, enum/unit validation and unique category/version index | `src/lib/server/models/category-attributes.ts`, tests in `category.test.ts`; exact-head CI 46324953802 | implemented at schema/model validation scope; no publication workflow |

This row does not complete Product attribute values, admin taxonomy, service-level versioning/immutability, search facets, product forms, migration/index deployment or public category activation.


## PRODUCT-ATTRIBUTE-VALUE-1 — model implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PRODUCT-ATTRIBUTES-01 | Product optionally stores typed attribute values tied to explicit CategoryAttributeSet ID/version; unique keys and single type-matched value | `src/lib/server/models/catalogue.ts`, tests in `catalogue.test.ts`; exact-head CI 46325355429 | implemented at schema/model validation scope; cross-model eligibility not implemented |

This row does not complete product editing, attribute-set lookup/approval validation, seller authorization, catalogue filters, admin taxonomy, migration/index deployment or public product publication.


## LISTING-ELIGIBILITY-1 — implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| LISTING-ELIGIBILITY-01 | Pure fail-closed cross-model lifecycle/reference validator for Listing, Product, Category, SellerProfile, Shop and optional Brand/AttributeSet/Variant | `src/lib/server/services/listing-eligibility.ts`, unit tests; exact-head CI 46325827594 | implemented as pure validation; no DB loader, auth or public query |

This row does not complete seller RBAC, listing write service, database-backed public catalogue, pagination/search, migrations/index deployment or public product publication.


## PUBLIC-LISTING-READ-1 — implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PUBLIC-LISTING-READ-01 | Read active Listing by ID; load exact related graph; apply eligibility; return sanitized public DTO or null | `src/lib/server/services/public-catalogue.ts`, MongoDB integration test; exact-head CI 46326714635 | implemented for one listing detail; no collection query or route |

Integration coverage includes a valid linked graph, draft Product, Shop/Seller mismatch, missing Brand, wrong ProductVariant and invalid ID. No production records or index deployment are included.


## PUBLIC-PRODUCT-OFFERS-1 — implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PUBLIC-PRODUCT-OFFERS-01 | Return eligible active seller offers for an approved Product slug, deterministically sorted and bounded | `src/lib/server/services/public-catalogue.ts`, MongoDB integration; exact-head CI 46327363243 | implemented as read-only offer service; no route or marketplace pagination |

Integration verifies two eligible offers sorted by price, plus exclusion of mismatched Shop/Seller and ProductVariant/Product graph. Bounded candidate scan may be incomplete and is surfaced through `hasMoreCandidates`.


## PUBLIC-LISTING-PAGE-1 — implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PUBLIC-LISTING-PAGE-01 | Cursor-paginated active listing query with optional shop filter, eligibility enforcement and bounded scan | `src/lib/server/services/public-catalogue.ts`, MongoDB integration; exact-head CI 46327862583 | implemented as read-only query service; no route/UI |

Integration verifies two eligible shop listings across successive pages, excludes draft/variant mismatch, preserves unique IDs and fails closed on invalid cursor/shop ID. No total count or production migration is included.


## PUBLIC-PRODUCT-DETAIL-UI-1 — implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PUBLIC-PRODUCT-DETAIL-UI-01 | Prefer eligible database-backed offers on product detail; safely disclose synthetic fallback | `src/app/products/[slug]/page.tsx`, `src/components/public-product-offers.tsx`; exact-head CI 46328757042 | implemented read-only; no seller write/checkout |

The component uses sanitized public DTO fields and labels offer condition, shop/seller profile names, price/currency and optional variant. It does not show stock, seller SKU or checkout affordance.


## PUBLIC-CATALOGUE-UI-1 — implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PUBLIC-CATALOGUE-UI-01 | Public `/products` route consumes eligible DB listings, sanitized responsive cards, cursor pagination and explicit synthetic fallback | `src/app/products/page.tsx`, `src/components/public-listing-grid.tsx`; exact-head CI 46346971880 | implemented read-only; DB search/filter/sort and total count not implemented |

Database mode does not mix synthetic listings, displays only public DTO fields and makes no stock, review, wishlist-sync or checkout claims. Empty/error fallback is disclosed. Owner browser acceptance and production data activation remain pending.


## PUBLIC-SHOP-READ-1 — implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PUBLIC-SHOP-READ-01 | Resolve active Shop by normalized public slug only when its linked SellerProfile is approved; return sanitized public identity DTO | `src/lib/server/services/public-catalogue.ts`, integration test; exact-head CI 46347605614 | implemented read-only; no shop route/UI yet |

Integration covers uppercase slug normalization, unknown slug, seller suspension and omission of sellerId/private fields.


## PUBLIC-SHOP-UI-1 — implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PUBLIC-SHOP-UI-01 | Public shop profile route resolves persisted shop identity and renders only its eligible cursor-paginated listings | `src/app/shops/[slug]/page.tsx`, `src/components/public-shop-profile.tsx`, shared listing grid; exact-head CI 46348253866 | implemented read-only; directory UI remains synthetic |

DB listing query uses the resolved Shop ID, never an arbitrary URL-supplied ID. Persisted shop listing failure does not mix demo records; missing DB shop has disclosed synthetic fallback.


## PUBLIC-SHOP-DIRECTORY-READ-1 — implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PUBLIC-SHOP-DIRECTORY-READ-01 | Bounded cursor query of active Shops with approved linked SellerProfiles and sanitized public DTO | `src/lib/server/services/public-catalogue.ts`, integration test; exact-head CI 46348727016 | implemented read-only; directory route/UI remains synthetic |

Integration verifies page cursor progression, unique shop IDs, invalid cursor fail-closed and suspended seller exclusion. No listing counts/search or migration/index deployment.


## PUBLIC-SHOP-DIRECTORY-UI-1 — implementation evidence (2026-11-30)

| Requirement ID | Requirement / bounded implementation | Evidence | Status |
|---|---|---|---|
| PUBLIC-SHOP-DIRECTORY-UI-01 | Public `/shops` route consumes approved-seller directory service, renders public cards and cursor navigation with synthetic fallback disclosure | `src/app/shops/page.tsx`, `src/components/public-shop-directory.tsx`; exact-head CI 46349184537 | implemented read-only; DB search/address search unavailable |

DB mode excludes synthetic addresses, listing counts and demo category focus. No public/private shop data is mixed.


## PUBLIC-CATALOGUE-PRICE-FILTER-1 and PUBLIC-CATALOGUE-BRAND-FILTER-1 — partial read-only discovery evidence (2026-11-30)
- **Price filter:** `src/lib/server/services/public-catalogue.ts`, integration tests and `src/app/products/page.tsx`; exact-head CI 46355385963. Inclusive price range is persisted-listing based and combines with existing query/category/shop filters; no price sort in that batch.
- **Brand filter:** `src/lib/server/services/public-catalogue.ts`, integration tests and `src/app/products/page.tsx`; exact-head CI 46355900490. Approved Brand ID filtering and a bounded (max 100) approved brand selector are implemented read-only.
- These are public-discovery service/UI capabilities only. They do not complete brand moderation, full brand directory, seller listing write, inventory, stock accuracy guarantees, sorting, checkout, migration/index deployment or production market activation. Owner browser acceptance remains pending.


## PUBLIC-CATALOGUE-SORT-1 — partial read-only sorting evidence (2026-11-30)
- `src/lib/server/services/public-catalogue.ts`, integration tests and `src/app/products/page.tsx`; exact-head CI 46356805977.
- Persisted public listings support newest, price ascending and descending with stable compound keyset pagination, deterministic listing-ID tie-breaks and fail-closed malformed/mismatched cursors. Existing shop-profile ObjectId pagination remains unchanged.
- This does not implement AI relevance, total counts, stock indicators, seller write/auth, inventory, checkout or production index deployment. Owner browser acceptance remains pending.


## PUBLIC-CATALOGUE-SHOP-FILTER-1 — partial public discovery evidence (2026-11-30)
- `src/lib/server/services/public-catalogue.ts`, integration tests and `src/app/products/page.tsx`; exact-head CI 46357272286.
- Public catalogue shop slug resolves to an active Shop with an approved seller; bounded selector exposes only public shop/seller display names. Shop filter combines with existing public catalogue filters and cursor.
- This does not implement seller shop management, verification, seller auth, private business data, inventory, checkout or market activation. Owner browser acceptance remains pending.


## PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1 — partial hierarchical discovery evidence (2026-11-30)
- `src/lib/server/services/public-catalogue.ts`, integration tests and `src/app/products/page.tsx`; exact-head CI 46358255116.
- Public parent category filter includes active descendants from the public category tree; child and inactive category behavior is tested. Traversal is iterative and cycle-safe under existing tree bounds.
- This does not implement category administration/activation, seller forms, attribute inheritance, taxonomy migration, inventory, checkout or production index deployment. Owner browser acceptance remains pending.

- Final verification for `PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1`: exact-head CI 46358810168 on `dfeb6de6b1067cb90e41640cb235fc1a01050fb0` passed full CI. Parent/child/inactive category behavior and cursor pagination are covered by MongoDB integration tests.


## PUBLIC-CATALOGUE-CONDITION-FILTER-1 — read-only condition filtering evidence (2026-11-30)
- **Evidence:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, and `src/app/products/page.tsx`; exact-head CI [46359329210](https://github.com/anshumansukhija-design/Manticore/actions/runs/46359329210) on code head `3888b7a79c365395b862b77d790832f9069def61`.
- Persisted public listing queries filter `new`, `refurbished`, or `used` condition values through direct Listing and Product/Listing aggregation; combined filters and cursor continuation are covered by MongoDB integration. Unsupported demo `used` requests show an unavailable state rather than unrelated fixture data.
- **Status:** implemented at read-only public-discovery scope; seller listing write/edit, auth/RBAC, inventory, checkout, migration/index deployment, production assortment and owner browser acceptance remain incomplete.


## PUBLIC-BRAND-DIRECTORY-READ-1 — approved brand identity pagination evidence (2026-11-30)
- **Evidence:** `src/lib/server/services/public-catalogue.ts` and `src/lib/server/services/public-catalogue.integration.test.ts`; exact-head CI [46360706765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46360706765) on `308299fcb54f6543c490fc8f0664ba5a12ae26c3`.
- The read-only directory returns approved Brand name/slug/description with bounded ObjectId cursor pagination; draft/suspended records are excluded and internal ID/status are omitted from DTOs.
- **Status:** implemented as a public identity directory query only. It does not prove brand authenticity or current eligible product availability; brand route/UI, moderation, seller writes/auth, inventory, checkout and production index deployment remain incomplete.


## PUBLIC-BRAND-DIRECTORY-FILTERS-1 — read-only discovery implementation evidence (2026-11-30)
- Code: src/lib/server/services/public-catalogue.ts and src/lib/server/services/public-catalogue.integration.test.ts; final code head 20ab79f6b3d16c05a09d9227394a542c67ac1b0e.
- Brand identity directory query supports safe case-insensitive name matching and active public category subtree filtering with approved-only records and stable cursor continuation. Integration coverage added for literal regex characters, inactive categories and filtered pagination.
- Status: implementation committed; exact-head CI has not been observed and must be recorded before marking verified. This remains read-only directory filtering, not brand moderation/authenticity, product counts/availability, seller write/auth, inventory, checkout or market activation.


## PUBLIC-BRAND-DIRECTORY-FILTERS-1 — final verified discovery evidence (2026-11-30)
- **Evidence:** `src/lib/server/services/public-catalogue.ts` and `src/lib/server/services/public-catalogue.integration.test.ts`; exact-head CI [46361644353](https://github.com/anshumansukhija-design/Manticore/actions/runs/46361644353) on `bc508e37cbfb4da276a35e2f232114c7e17cfab5`.
- Approved Brand directory query supports case-insensitive literal-safe name matching, active category subtree filtering and stable cursor continuation; inactive/unknown category and invalid/overlong input fail closed.
- **Status:** implemented at read-only discovery scope. Brand UI, moderation/authenticity, product counts/availability, seller write/auth, inventory, checkout and market activation remain incomplete.


## PUBLIC-BRAND-PROFILE-READ-1 — approved brand identity resolver evidence (2026-11-30)
- **Evidence:** `src/lib/server/services/public-catalogue.ts` and `src/lib/server/services/public-catalogue.integration.test.ts`; exact-head CI [46361932078](https://github.com/anshumansukhija-design/Manticore/actions/runs/46361932078) on `0960008700c55d11d7d112b669f2b1d021028923`.
- Resolver returns sanitized name/slug/description only for approved normalized brand slugs; draft, suspended, unknown and malformed slugs return null.
- **Status:** implemented at read-only identity scope; no authenticity verification, CRUD/moderation, product counts, seller write/auth, inventory, checkout or market activation.


## PUBLIC-BRAND-PROFILE-UI-1 — database brand profile evidence (2026-11-30)
- **Evidence:** `src/app/brands/[slug]/page.tsx` with approved brand resolver and public listing service; exact-head CI [46362550265](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362550265) on `11aac2913b1b8af1ac2bb4ecb73638727817d2da`.
- Database mode displays only approved brand identity and eligible public listings, preserves supported filters/cursor, and does not fall back to synthetic products on DB errors. No database URI retains synthetic demo route.
- **Status:** implemented at public read-only discovery scope. Owner browser/mobile/accessibility acceptance and brand authenticity, inventory, review, seller writes/auth, wishlist sync and checkout remain incomplete.

## CI-INTEGRATION-ENV-FILE-1 — integration environment evidence (2026-11-30)
- **Evidence:** `.github/workflows/ci.yml`; exact-head CI [46362550265](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362550265) on `11aac2913b1b8af1ac2bb4ecb73638727817d2da`.
- Workflow copies `.env.example` to ignored `.env` before the test command that uses Node `--env-file=.env`; the explicit CI MongoDB URI remains authoritative. Integration, type-check and production build passed.


## PUBLIC-BRAND-DIRECTORY-UI-1 — public brand directory evidence (2026-11-30)
- **Evidence:** `src/app/brands/page.tsx` with `listPublicBrands` and active public category tree; exact-head CI [46362840612](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362840612) on `3e9945caff24a53745516f0de3c95e3f80b3bca8`.
- DB mode displays approved brand identities with bounded search/category/cursor; brand cards link to DB-backed profiles. No synthetic brand mixing or counts in DB mode.
- **Status:** implemented at public read-only discovery scope. Owner browser/accessibility acceptance, authenticity verification, product counts, seller write/auth, inventory, checkout and market activation remain incomplete.


## Public brand discovery / wishlist trace — 2026-11-30

- Approved brand directory and profile read paths: implemented and exact-head CI verified at `3e9945caff24a53745516f0de3c95e3f80b3bca8` (run [46362840612](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362840612)). Public identities are approved-only; profile listings pass existing public eligibility; DB errors do not mix synthetic products.
- Homepage brand discovery: implemented using active public category tree in DB mode; synthetic featured products/shops/prices remain explicitly disclosed.
- Public listing/product wishlist controls and source-neutral disclosure: implemented as browser-local snapshots, not account persistence or reservation.
- DB predictive brand suggestions: implementation committed at `8c8fb15d798e3f1dd108218adec40625d42ff6d1`; exact-head CI run [46363278765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363278765) was pending at this ledger update. Keep status pending until CI passes.
- UI acceptance remains owner-pending for responsive/mobile, keyboard and screen-reader review. This trace does not mark seller/admin/auth, inventory, cart, checkout, payment or market activation as implemented.


## PUBLIC-DB-BRAND-SUGGESTIONS-1 — final verification correction

The pending note above is superseded. Exact-head CI [46363278765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363278765) passed on `8c8fb15d798e3f1dd108218adec40625d42ff6d1`. Database-mode predictive search now includes approved public brand suggestions using the existing public brand directory query and brand-filter destination. Owner browser/accessibility acceptance remains pending.


## HOME-BRAND-DISCOVERY-DATABASE-1 — homepage brand links evidence (2026-11-30)
- **Evidence:** `src/app/page.tsx`; CI [46363278765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363278765) on code head `8c8fb15d798e3f1dd108218adec40625d42ff6d1`.
- Database-backed category names supply brand discovery links without synthetic brand counts; synthetic mode retains labeled demo counts. Featured product/shop/wishlist behavior unchanged.
- **Status:** implemented at homepage brand discovery scope; browser/accessibility acceptance remains pending.


## HOME-PUBLIC-LISTINGS-1 — final verification correction

Exact-head CI [46363680392](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363680392) passed on `3f3b5fe42072e40868b788c37719f2b29468d953`. Homepage database mode renders bounded newest-first eligible public listings and preserves cursor navigation; database errors do not mix synthetic product cards. Owner browser/responsive/accessibility acceptance remains pending.


## LINT-UNUSED-DECLARATIONS-1 / CI-LINT-CORRECTION-1 — verified (2026-11-30)

Full CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed on review head `9a76486c13e543e86f6117bced3217fc52b349b7`. Removed unused declarations/imports, fixed category breadcrumb JSX and source-union narrowing, and confirmed lint/model/integration/typecheck/build pass. ESLint emitted no warnings. Category UI browser/accessibility acceptance remains owner-pending.


## PUBLIC-CATEGORY-CATALOGUE-UI-1 — verified (2026-11-30)

Final full CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed on review head `9a76486c13e543e86f6117bced3217fc52b349b7`. DB category pages render eligible public listings with active descendant filtering and cursor continuity; no synthetic listing mix in DB mode. Owner browser/accessibility acceptance remains pending.


## PUBLIC-CATEGORY-CATALOGUE-UI-1 — category public listings evidence (2026-11-30)
- **Evidence:** `src/app/categories/page.tsx` and `listPublicListings`; exact-head CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) on review head `9a76486c13e543e86f6117bced3217fc52b349b7`.
- DB mode shows eligible persisted public listings for active category subtrees with query/sort/cursor and subcategory navigation; synthetic product types/demo listings are not mixed. Invalid filters and DB failures fail closed.
- **Status:** implemented at public read-only catalogue scope. Owner browser/accessibility acceptance, seller write/auth, inventory, cart, checkout, payment and market activation remain incomplete.


## HOME-PUBLIC-SHOPS-1 — verified (2026-11-30)

Exact-head CI [46364713889](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364713889) passed on `139a5a90d485a2b54eed2aa0f6ce2fdc84606a19`. Homepage database mode shows a bounded set of active public shops linked to approved SellerProfiles; failures/empty results do not mix synthetic shop cards. Owner browser/accessibility acceptance remains pending.


## AUTH-PROVIDER-DECISION-1 — roadmap gate (2026-11-30)
- **Evidence:** `docs/ARCHITECTURE_DECISIONS.md` ADR-006 and `docs/PROJECT_SPEC.md` provider-selection and staged implementation rules.
- Public discovery/catalogue requirements are implemented at read-only scope with CI evidence in the preceding entries. Authentication, RBAC, private dashboards and seller onboarding are not implemented.
- **Status:** blocked pending owner selection of authentication provider. No auth dependency, route, session/account model or private workflow is authorized until the decision is recorded.


## HOME-PUBLIC-BRANDS-1 — verified (2026-11-30)

Exact-head CI [46365046972](https://github.com/anshumansukhija-design/Manticore/actions/runs/46365046972) passed on `6344b8335a66b671726681adc7d03e8746cd5641`. Homepage database mode shows approved public brand identities and links to existing profiles; no authenticity or product-total claim. Owner browser/accessibility acceptance remains pending.


## PUBLIC-CATEGORY-BRAND-DISCOVERY-1 — verified (2026-11-30)

Exact-head CI [46365381804](https://github.com/anshumansukhija-design/Manticore/actions/runs/46365381804) passed on `b60368aba146000e501f60215d130156041e2220`. Category pages in DB mode show approved brands associated with the active category subtree and link to existing brand profiles; brand lookup failure does not hide listings or mix demo brands. Owner browser/accessibility acceptance remains pending.


## PUBLIC-SHOP-DIRECTORY-SEARCH-1 — verified (2026-11-30)

Exact-head CI [46366285976](https://github.com/anshumansukhija-design/Manticore/actions/runs/46366285976) passed on `91b14f61cc32bd7c80606d311681c294de46a00d`. Database shop directory search applies bounded literal-safe shop/seller query, preserves it through cursor pagination, and remains DB-only for empty/error results. Owner browser/accessibility acceptance remains pending.
## ACCOUNT-IDENTITY-MODEL-1 — exact-head CI verified (2026-11-30)
- Added strict Mongoose `UserAccount` identity/lifecycle model and validation/index tests. Email is trimmed/lowercased; account status is active/suspended/closed; public account fields cannot set admin/seller roles, passwordHash or sellerId.
- Added the model test to the explicit `test:models` script so it is included in CI.
- Corrected the email pattern after reviewing the submitted diff.
- Exact-head CI [46369174906](https://github.com/anshumansukhija-design/Manticore/actions/runs/46369174906) passed on `5f757cd9fdfd1ad3519864c16c70fb1652e99f2f`: install, lint, model tests, isolated MongoDB integration, type-check and production build.
- Status: account data foundation verified; no registration/sign-in, Auth.js adapter, role assignment, route protection, migration or production index deployment. Email uniqueness is declared in schema; database index deployment still requires an explicit migration/ops step.
- Next dependency-safe batch: a separate controlled access-grant model and tests. Login method/provider and production session behavior remain owner/provider gates.

## ACCESS-GRANT-MODEL-1 — approved; implementation pending (2026-11-30)
- Scope: controlled seller/support/admin grants in a separate strict model; no route or role assignment flow.
- Status: approved by user's request to continue building missing important requirements; implementation and CI evidence pending.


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
- Added a strict SellerApplication model linked to UserAccount with applicationVersion field (not immutable revision history), one-active-application index, business display identity, submission/review lifecycle and optional SellerProfile linkage only after approval.
- Lifecycle validation requires submission timestamps, trusted reviewer/timestamp for reviewed decisions, internal reasons for rejection/needs-information, and a SellerProfile reference for approved status. Internal decision notes are rejected in unreviewed states; raw KYC/document payloads and client role/grant fields are rejected.
- Model test is included in `test:models`. Exact-head CI [46371184619](https://github.com/anshumansukhija-design/Manticore/actions/runs/46371184619) passed on `c1a6e61e3528d4f1262a1fb81817c1cf4be17182`: Compose validation, install, lint, model tests, isolated MongoDB integration, type-check and production build.
- Status: seller application data model verified only. No authenticated application API, state-transition service, KYC/document storage, review UI, appeal, seller grant creation, migration or private seller portal exists.
- Next dependency-safe work: pure seller-application transition policy and tests; then trusted authenticated application service after a real sign-in method/session-to-UserAccount mapping is configured.


## SELLER-APPLICATION-TRANSITIONS-1 — exact-head CI verified (2026-11-30)
- Added pure transition policy for applicant submission/withdrawal and admin review: applicant identity must match the application owner; only active platform-admin grants can review; support cannot approve/reject; review decisions require a reason where applicable; approval requires a trusted SellerProfile ID whose owner matches the applicant.
- Applicant and admin decision fields are separated; no database mutation, Auth.js session parsing, API/route, reviewer assignment, application submission, seller grant or private portal is implemented.
- Exact-head CI [46371655644](https://github.com/anshumansukhija-design/Manticore/actions/runs/46371655644) passed on `d396c9485e2e0093f4252c5c93814d0d31962642`: Compose validation, install, lint, all model/policy tests, isolated MongoDB integration, type-check and production build.
- Status: identity/access-grant models, pure authorization policy, SellerProfile account binding, SellerApplication model and transition policy are CI-verified foundations. Live authentication/session-to-account mapping, route guards, application API/review workflow, KYC storage, seller onboarding and owner browser acceptance remain incomplete.
- Owner input is now required before enabling a real sign-in flow: select a sign-in method/provider and supply its credentials securely in the Codespace/secret settings; do not paste secrets into chat. Recommended options are Google OAuth, email magic link, or email/password with verification/recovery. Auth.js framework alone does not enable login.


## SELLER-APPLICATION-LIFECYCLE-AUDIT-1 — corrected status (2026-11-30)
- `applicationVersion` is not an immutable revision-history system; it is a numeric field on each application record. No revision/archive model or history service exists.
- `needsInformation → submitted` is policy-allowed but not implemented as a database mutation. A future trusted resubmission operation must clear old reviewer/time/decision-note metadata and apply version/timestamp/concurrency rules before the transition is enabled.
- Seller application remains a foundation only; no authenticated endpoint, session binding, route guard, review UI, seller profile creation or seller grant workflow is live.
- Strict applicant input validation exact-head CI [46372970464](https://github.com/anshumansukhija-design/Manticore/actions/runs/46372970464) passed through production build on `a724dc75e17d8d0feabd8cacd057506a96e78868`.

## Seller application submission foundation — 2026-11-30
- **Verified foundation:** strict applicant input parser, pure transition policy, and pure submission-command builder. Exact-head CI [46374383376](https://github.com/anshumansukhija-design/Manticore/actions/runs/46374383376) passed on `183b70024145d757df3fd6fe49f418003337d594`.
- The command builder creates only the safe update shape and expectedStatus compare-and-set value; it does not perform a mutation or authorize an actor.
- **Not implemented:** Auth.js identity-to-UserAccount resolution for a selected verified login method, authenticated application API, ownership-aware atomic update service, admin review endpoint/UI, SellerProfile creation/binding, grant issuance, KYC document handling or seller portal. Keep SEL-01 and SEL-10 not implemented until those acceptance tests exist.

## SELLER-APPLICATION-REVIEW-COMMAND-1 — verified command foundation (2026-11-30)
- Pure review-command builder and unit tests are implemented at manifest-approved paths; exact-head CI [46376421667](https://github.com/anshumansukhija-design/Manticore/actions/runs/46376421667) passed on `9a14a670445de0fb7e069f3ad1f62d601be4232e`.
- Verified scope: admin-only policy decision from trusted inputs, owner-matched SellerProfile for approval, server-provided reviewer/time, decision-reason rules, narrow update and expected-status compare-and-set contract.
- Not implemented: authenticated route, session-to-UserAccount mapping, DB reads/writes, atomic mutation/matchedCount handling, admin review UI, seller profile creation/grant issuance, KYC or seller portal. Treat seller onboarding/admin review as not live.

## AUTH-METHODS-ADMIN-POLICY-1 — owner decision and updated catalogue (2026-11-30)
- Requirement: only authorized admins control offered methods. Planned catalogue: Google OAuth, phone/SMS OTP, email OTP and Apple OAuth.
- Owner removed email magic link, email/password, passkeys, Microsoft and Facebook; do not reintroduce without new approval.
- Evidence: Section 72, ADR-006 and the auth-method-settings model/tests.
- Status: model implementation under CI verification; no provider active, admin mutation service/UI, account linking or secure admin enforcement exists. Private workflows remain blocked until auth and RBAC acceptance evidence is complete.


## Auth method catalogue — verification record (2026-11-30)
- Model/test evidence: `src/lib/server/models/auth-method-settings.ts` and `src/lib/server/models/auth-method-settings.test.ts`.
- Current allowlist: Google OAuth, phone/SMS OTP, email OTP, Apple OAuth. Email magic link, email/password, passkeys, Microsoft and Facebook remain removed per owner decision. All methods default disabled.
- Exact-head CI [46379979863](https://github.com/anshumansukhija-design/Manticore/actions/runs/46379979863) passed on `fc957d04abf86056546053cbe0d42c13ea69f06d` including model tests, MongoDB integration, lint, type-check and production build.
- Coverage is only policy-model storage and validation. Admin-only mutation, readiness checks, immutable audit write, runtime provider wiring, account linking and sign-in acceptance remain not implemented.


## Audit-event model — verification record (2026-11-30)
- Evidence: `src/lib/server/models/audit-event.ts` and `src/lib/server/models/audit-event.test.ts`; included in `test:models`.
- Tested: actor type/account consistency; bounded action, target and request identifiers; scope type/ID pairing; outcomes; reason and changed-field limits; strict rejection of secret, PII and privilege payload fields; immutable core field declarations and lookup indexes.
- Exact-head CI [46380759203](https://github.com/anshumansukhija-design/Manticore/actions/runs/46380759203) passed on `71b2e7028742ea19438557e5d2380eb0b58bfcee`.
- Not covered/implemented: append-only mutation guard, audit writer, database write-only permissions, atomic privileged-action audit, admin RBAC or admin UI.


## Audit-event mutation guard — verification record (2026-11-30)
- Evidence: `src/lib/server/models/audit-event.ts`, `src/lib/server/models/audit-event.integration.test.ts`, and `package.json` integration script.
- Verified with isolated MongoDB: insert succeeds; Mongoose update, query delete, bulkWrite, existing-document save and document delete reject; persisted event remains unchanged.
- Exact-head CI [46381339594](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381339594) passed on `f1b4287854f39c81d0fa29039abcac5b78c3ce02`.
- Still required: native/database permission enforcement, append service, atomic audit recording for privileged mutations, admin RBAC and admin workflow tests.


## Audit append service — verification record (2026-11-30)
- Evidence: `src/lib/server/services/audit-event.ts` and the extended `src/lib/server/models/audit-event.integration.test.ts`.
- Verified: strict Zod allowlist; unknown credential field rejection; user/system actor consistency; scope pair validation; append-only model insert; returned ID and readback of only approved fields.
- Exact-head CI [46381809607](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381809607) passed on `e7e0a8d0e61c5ffb74e5b0a253d749f34fecddbe`.
- Not implemented: auth/admin caller, role enforcement, transactional coupling to privileged mutations, production write-only DB role or admin UI.


## Auth method readiness — verification record (2026-11-30)
- Evidence: `src/lib/server/auth/auth-method-readiness.ts` and `.test.ts`; included in `test:models`.
- Verified: owner-approved catalogue order; Google/Apple environment-name diagnostics; generic phone/email delivery configuration; no credential/URL value leakage; all methods remain not enableable until integration is available.
- Exact-head CI [46382522120](https://github.com/anshumansukhija-design/Manticore/actions/runs/46382522120) passed on `51d458ea1bc5c37f01bdd4a2d409b4106d6a3743`.
- Not implemented: OAuth providers, verified account linking, OTP sender/provider, OTP challenge/recovery, admin method settings or login UI.


## Admin-controlled auth method settings command — verification record (2026-11-30)
- Evidence: `src/lib/server/auth/auth-method-settings-command.ts`, its test and `package.json` `test:models` registration.
- Verified: trusted active admin grant policy; active account; exact revision match; strict complete owner-approved catalogue; unique bounded positions; reason validation; readiness catalogue consistency; enabling requires credentials, integration and no missing environment values.
- Exact-head CI [46383373614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383373614) passed on `df6a42b4238776099c41837f7fd4bbcbf7c6fd9d`.
- Not implemented: trusted Auth.js identity loader, database compare-and-set mutation, audit/state transaction, route/UI, provider activation or browser acceptance.


## Canonical OAuth identity mapping — verification record (2026-11-30)
- Evidence: `src/lib/server/models/auth-identity.ts`, `src/lib/server/models/auth-identity.test.ts`, and `package.json` model-test registration.
- Verified: Google/Apple provider allowlist; case-sensitive opaque provider subject; canonical UserAccount ObjectId; strict rejection of email, tokens, scopes and privilege fields; unique provider+subject and account+provider indexes.
- Exact-head CI [46383830621](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383830621) passed on `2889616f1edefcab571f6514abb2ca829402fea9`.
- Not implemented: trusted callback validation, account creation/linking, identity resolution, session strategy, index deployment or operational login.


## OAuth account resolution/linking policy — verification record (2026-11-30)
- Evidence: `src/lib/server/auth/oauth-identity-policy.ts` and `.test.ts`; registered in `test:models`.
- Verified: admin-enabled method input gate; active canonical account for known identity; new account only with provider-verified email and confirmed email non-conflict; no email-based auto-link; fail-closed missing lookups and invalid subject.
- Exact-head CI [46384315892](https://github.com/anshumansukhija-design/Manticore/actions/runs/46384315892) passed on `1597ba9bcb8c35c6df759231742ad7769dbed34b`.
- Not implemented: trusted provider callback, DB identity/account writes, race handling, session resolution, linking/unlinking UI or provider activation.


## OAuth canonical account resolution service — verification record (2026-11-30)
- Evidence: `src/lib/server/services/oauth-account.ts`, `.test.ts`, and `package.json` model-test registration.
- Verified: trusted method setting/readiness gate; active identity account resolution; new verified-email account creation only when email is unused; no email auto-link; duplicate provider-subject race handling; scoped cleanup of newly created unlinked account; fail-closed errors.
- Exact-head CI [46385754452](https://github.com/anshumansukhija-design/Manticore/actions/runs/46385754452) passed on `c3fe32e1fc69e06a60e1b36335766e4bdb281c28`.
- Not implemented: provider callback validation/wiring, Auth.js session, DB index rollout, account linking/unlinking, audit strategy, admin UI or operational login.


## Google/Apple Auth.js provider callback wiring — verification record (2026-11-30)
- Evidence: `src/lib/server/auth/auth-config.ts` and `.test.ts`.
- Verified: provider conditional on server credentials; only approved providers accepted; canonical account resolver used; provider email verification claim forwarded; canonical account ID assigned to user/JWT/session; resolver denial fails sign-in; no dangerous email linking.
- Exact-head CI [46386833941](https://github.com/anshumansukhija-design/Manticore/actions/runs/46386833941) passed on `65f4dc036432561cfb2ceabd1a0fca091a64aca0`.
- Not enabled: readiness gate, admin method setting, actual provider secrets, login UI, OTP, recovery/abuse controls, session revocation and private route guards.


## OAuth readiness and admin enablement gate — verification record (2026-11-30)
- Evidence: `src/lib/server/auth/auth-method-readiness.ts` and `.test.ts`.
- Verified: Google/Apple integration available only with provider wiring in place; required server env names checked; no secret values returned; complete credentials make OAuth eligible for admin enablement; OTP remains blocked.
- Exact-head CI [46387479942](https://github.com/anshumansukhija-design/Manticore/actions/runs/46387479942) passed on `debb4248f25a345d17c99f8ea4557b2cefad1888`.
- Not implemented: admin settings persistence/route, initial admin bootstrap, configured provider credentials, OTP adapters, actual method activation or browser login.


## Canonical current-account/RBAC loader — verification record (2026-11-30)
- Evidence: `src/lib/server/auth/current-account.ts`, `.test.ts`, and `package.json` model-test registration.
- Verified: validated Auth.js account ID pointer, active canonical UserAccount recheck, trusted active AccessGrant query, account/scope filtering, platform role helper and fail-closed DB errors. No request/session role is trusted.
- Exact-head CI [46390366050](https://github.com/anshumansukhija-design/Manticore/actions/runs/46390366050) passed on `2b303b70b16576505b95df5b2ab3682c1d96bc3a`.
- Not implemented: first-admin bootstrap, grant mutation, protected routes or browser account/admin flows.


## Admin auth-method settings mutation service — unit verification (2026-11-30)
- Evidence: `src/lib/server/services/auth-method-settings-service.ts`, `.test.ts`, and `package.json` test registration.
- Verified: strict input; session-derived actor; active admin recheck; revision compare-and-set; trusted readiness; audit appended in transaction; fake-repository rollback when audit fails; no credential data accepted/returned.
- Exact-head CI [46391477075](https://github.com/anshumansukhija-design/Manticore/actions/runs/46391477075) passed on `ea37defa6c5129470bc9bd8e9710a2e54368aef5`.
- Database transaction integration, bootstrap, route/UI and actual admin enablement remain unverified/pending.


## Auth-method settings transaction/audit integration — verification record (2026-11-30)
- Evidence: `src/lib/server/services/auth-method-settings-service.integration.test.ts` and the service repository factory.
- Verified against actual local/CI MongoDB rs0: audit failure rolls back settings; successful revision update commits exactly one audit event; stale revision returns conflict and does not duplicate audit. Test restricts database to loopback `manticore_test` and restores/cleans records.
- Exact-head CI [46392189389](https://github.com/anshumansukhija-design/Manticore/actions/runs/46392189389) passed on `c61d985d6cde93e216230aa635f8fa11577fe754`.
- Production transaction topology, first-admin bootstrap, settings route/UI and method activation remain pending.


## First-admin OAuth bootstrap policy — verification record (2026-11-30)
- Evidence: `src/lib/server/auth/first-admin-oauth-bootstrap-policy.ts` and `.test.ts`.
- Verified: only Google/Apple; configured valid email must match provider-verified email; trusted admin state must be exactly absent; unknown state fails closed; no role grant occurs.
- Exact-head CI [46394903746](https://github.com/anshumansukhija-design/Manticore/actions/runs/46394903746) passed on `f8e8bc03e23aaf37267326bbcc9d7d94332557bf`.
- Not implemented: callback integration, admin-state database query, initial admin grant/bootstrap command, settings enablement, route/UI.


## First-admin OAuth callback exception — verification update (2026-11-30)
- Evidence: `src/lib/server/auth/first-admin-oauth-bootstrap-policy.ts`, `src/lib/server/services/oauth-account.ts`, `src/lib/server/auth/auth-config.ts`, and their tests.
- Verified: callback passes provider-verified email to the canonical resolver; resolver checks active platform-admin state from persisted grants and active canonical accounts; the narrow exception allows only configured verified Google/Apple owner identity while no active admin exists; no role grant or method enablement occurs in the callback.
- Exact-head CI [46395383970](https://github.com/anshumansukhija-design/Manticore/actions/runs/46395383970) passed on `3ea02f55ba14c0aaae3b92d82968f368f361194b`.
- Not implemented: initial AccessGrant, atomic owner bootstrap + auth-method activation + audit, owner-run CLI, login UI, private route guards or owner-side provider credentials.

## First platform administrator bootstrap — implementation verification (2026-11-30)
- Evidence: src/lib/server/services/first-admin-bootstrap-service.ts, its unit and MongoDB integration tests, src/lib/server/scripts/bootstrap-first-admin.ts, CLI argument test, and package scripts.
- Verified: server-configured owner email only; active canonical account with verified email and persisted Google/Apple identity; active-admin absence; provider readiness/credentials; default-disabled settings validation; singleton revision CAS; one transaction for selected method enablement, first unscoped admin grant and immutable audit.
- MongoDB integration verifies success, audit-failure rollback, repeat-call denial and concurrent double invocation resulting in exactly one grant and one audit event. CLI tests reject missing confirmation, invalid provider and extra arguments without DB access.
- Exact-head CI [46399965213](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399965213) passed on 6d6894de26282cf53ad9ed9098a2d6dc7677670d.
- Not verified/implemented: owner-side provider credentials and callback-console setup, actual first OAuth sign-in, execution of the owner CLI, public login UI, recovery/OTP, protected admin/customer/seller routes, production DB transaction topology and production least-privilege audit database permissions.


## Sections 1–72 reconciliation — current snapshot (2026-11-30)

Source of truth: `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`, Sections 1–72. Older entries in this traceability file that cite Sections 1–40, 1–66, 1–68 or 1–70 are historical snapshots, not the current range. This update does not alter the canonical requirements file or promote a requirement to implemented.

### Status rule
A requirement is implemented only when exact source paths and acceptance evidence support it. CI verifies only the checks included in the named run/commit. A passing build does not establish production deployment, browser acceptance, legal readiness, provider activation or real marketplace operation. The current implementation is a synthetic demo storefront plus partial server/backend foundations.

### Sections 1–72 high-level map
- §§1–5: architecture, platform scope, governance and operating principles.
- §§6–8: seller/shop/business, brand, product/variant/offer and taxonomy foundations.
- §§9–15: admin/CMS/integrations/ads, finance and market operations.
- §§16–20: dependencies, security, QA and source/change governance.
- §§21–30: customer, seller, admin, search and commerce journeys.
- §§31–38: API/event/data contracts, accessibility, reliability, internationalization and acceptance.
- §§39–49: current-state provenance, domain/state contracts, finance/wallet boundaries, capability inventory, phase and operational assurance.
- §§50–58: SEO, recursive taxonomy, configuration, notification providers, CMS/merchandising, dashboards and supporting operations.
- §§59–63: payment governance, ledger/reconciliation and normalization/requirements corrections.
- §§64–66: future candidates, consumer protection/India market readiness, closure and activation gates.
- §§67–70: international operating requirements, documentation reconciliation, pilot readiness and identity/bulk/pricing/B2B/support/feature governance.
- §71: 30 dynamic storefront features backed by versioned/auditable configuration; requirement recorded, not complete.
- §72: admin-governed authentication methods and readiness/privilege rules; policy/backend foundations exist, but owner provider setup and activation are pending.

### Evidence-backed current areas
- Auth identity/current-account/RBAC and OAuth resolver: source and tests documented in the corresponding exact-head records; CI [46390366050](https://github.com/anshumansukhija-design/Manticore/actions/runs/46390366050) and [46395383970](https://github.com/anshumansukhija-design/Manticore/actions/runs/46395383970).
- Auth-method settings transaction/audit: CI [46392189389](https://github.com/anshumansukhija-design/Manticore/actions/runs/46392189389).
- First-admin bootstrap service and owner CLI: CI [46399771365](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399771365) and [46399965213](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399965213); owner activation remains pending.
- Admin route: protected landing shell only; no full admin operations.
- Public routes/catalogue/shop/brand/category: synthetic/demo content; no production inventory or checkout.

### Not implemented / not production-verified
Customer and seller operational account flows; complete admin modules; SMS/email OTP; seller tenant isolation and customer own-record privacy across all domains; live inventory/reservation; cart/checkout/order; payment/webhook/refund/settlement/payout; shipping/returns/support/grievance; production AI search; dynamic storefront feature settings; international activation; wallet/live money; ad billing; B2B credit; fleet operations; production migrations/deployment/restore and complete security/accessibility/performance/pilot evidence.

### Phase and market gates
Section 47.9 governs phase boundaries; Section 65.8 governs the market-readiness register. Resolve owner/legal/provider/operational decisions only when they block the next batch, record deferred features with triggers, and do not silently treat deferred scope as approved. Phase 1 launch requires a defined market/entity/marketplace role, secure identity/authorization/tenant boundaries, real seller/catalogue moderation, inventory and reservation integrity, deterministic search, customer/cart/checkout/order/payment reconciliation, support/compliance processes and operational/security/recovery/release evidence.

### Documentation follow-up
The next documentation batches should reconcile `docs/BUILD_START_CHECKLIST.md`, `docs/API_CONTRACTS.md`, `docs/DEPENDENCY_MAP.md`, then `docs/BATCH_LOG.md` and QA/release docs. The first Account B contract should describe only existing Auth.js and search-suggest behavior until a public auth-method endpoint or customer-account API is separately approved, implemented and tested. Do not invent endpoints or expose roles in client/session claims.


## CURRENT WHOLE-SITE BASELINE — 2026-12-01
Supersedes historical snapshots where inconsistent. Canonical scope is §§1–72; §47.9 controls pilot/post-pilot/enterprise phases, not deletion of scope. Audit anchor: `136452029bccc3f22ecf63664bb9d8f4dca88682`, recursive tree (220 entries, not truncated), CI run [46652779743](https://github.com/anshumansukhija-design/Manticore/actions/runs/46652779743) success. Combined auth implementation `1a258a049135346a174948b768c3a0b543b14a8b`, CI [46647519535](https://github.com/anshumansukhija-design/Manticore/actions/runs/46647519535). Single active branch `feature/account-a-platform`, PR #9 draft/unmerged; #10 and #11 closed unmerged. Main not changed. Evidence is module-level tree, selected source, existing ledger and CI, not full line-by-line acceptance verification.

| Domain / existing requirement references | Current development status | Outstanding evidence / work |
|---|---|---|
| FND-01, FND-06, FND-08; §§2–3, 19, 31, 37, 63, 68 | Database/transaction, CI, manifest, continuity foundation implemented and automated checks passed | Production migrations, deployment and restore; stable requirement-level IDs, test mapping and current status across all remaining criteria; no measured completion percentage yet |
| CUS-01–04; §§6–8, 21–23, 25–26, 50–51, 56 | Demo plus partial database-backed public read routes/services for category, product/offer, shop and brand; basic text/filter/sort/suggestions | Seller-managed authoritative catalogue, complete filters and counts, media, moderation and visibility, recursive taxonomy admin, accessibility/browser acceptance; isolate demo from live mode and do not use demo fallback in live commerce |
| FND-02, ADM-29/31; §72 | Partial consolidated account/identity/RBAC and admin authentication policy UI/API, step-up, preview, immutable history/rollback, one-time controlled bootstrap implementation and automated evidence | All methods remain non-enableable; actual Google fresh verification and signed acceptance, Apple step-up, phone/email OTP adapters, recovery, session revocation, abuse and monitoring, provider/domain configuration, live acceptance; no bootstrap or activation |
| SEL-01, SEL-03, ADM-07/08; §§8, 24, 46.3 | Model and seller application submission/review command foundations | Authenticated transactional submission/review and tenant-safe ownership/grants; protected KYC/media, eligibility and appeals, shop editing, staff and seller operational pages |
| ADM-01–31; §§9–15, 27–28, 46.1–2, 52–62 | Protected landing shell and auth settings only; some underlying auth, audit, catalogue models | Real operational queues/actions, dashboards, roles, taxonomy, CMS, menu/theme, configuration, integrations, finances, trust/safety and all remaining admin modules; each with permission, audit, state and acceptance |
| SEL-02, SEL-04–10; §§24, 46.3, 47–48, 57–58, 67, 70 | Seller portal missing operational workflows | Listings, media/bulk import, inventory/reservations, orders/fulfillment, promotions, analytics, statements/payouts, disputes, staff, tenant isolation negative tests |
| CUS-05–07; §§21, 29, 41–43, 46.4 | Browser-local demo wishlist/history/variant interactions only; no complete transactional journey | Account/address/privacy/security; persistent cart, pricing/stock validation, checkout/order snapshots, payments, tracking, returns/refunds, reviews, invoices; wallet funding and live funds gated |
| ADM-10–16/24/28; §§29, 31, 41–43, 47–49, 59–62, 67, 70 | No complete commerce/financial/logistics/communications service | Inventory ledger, idempotent reservations, order transitions, payment/webhook/reconciliation, balanced ledger, refunds/settlement/payout, carrier/return/support/notification operations; legal/provider gates |
| ADM-18; §§14, 30, 63.5 | Deterministic partial catalogue search/suggestions; no production AI | Search quality, attribute/facet/index/ranking, validated AI intent, fallback, evaluation, cost/security and no invented facts |
| §71 features 1–30; ADM-02–04/16–20 | Partial search, local wishlist counter, category browsing, recently viewed, demo related items; not full dynamic storefront | All 30 must individually meet §71 acceptance; versioned admin experience manager, consent, eligibility, genuine events, personalization and campaigns; no fabricated social proof |
| INT-01–11; §§35, 46.5, 47.9, 65, 67 | International operational modules not complete | Single approved pilot market first; localization/market configuration/tax/FX/addresses/policies; gated cross-border and additional market activation; legal/financial decisions |
| FND-03–07, QA-01–17; §§17, 32–34, 49, 65, 69–70 | Partial validation, audit and test foundations | Jobs/outbox, media security, monitoring, retention, backup/restore, incident and release controls, browser/accessibility/performance, tenant isolation, supply-chain and end-to-end evidence; no production QA certification |
| §64 and gated extensions | Candidate scope, not all pilot blockers | Comparison/Q&A/fitment/warranty/loyalty/subscriptions/alerts etc. retain phase/decision gates; do not reintroduce authentication methods removed in §72 |

Next audit method: use existing stable IDs and add subcriteria IDs only where missing; map source section/actor/preconditions/action/failure/permission, phase, exact paths and test evidence, status, dependency and owner decision. Reconcile domain-by-domain alongside implementation rather than pause all product work for a giant duplicate register. Never mark a feature verified just because a route exists, a model is present, or CI is green. Production/demo separation and full user journeys are acceptance requirements, not cosmetic polish.


## §72 / SEL-01 focused review delta — 2026-12-01
- §72.2–4: new callback cookie ambiguity regression correction `09a1443c9ed018baf1f0bdae21ce48d9f691f478` (CI pending at first check); no promotion of live readiness. Credentials-only default Auth.js provider discovery is not compliant customer method-selection UX. Required before rollout: effective allowed-method selector, verified fresh authentication, recovery/lockout safety and session revocation, provider-specific acceptance and all other current gates.
- SEL-01 / SEL-10: existing strict input, status model and pure submit/review policies confirmed. No authenticated transactional persistence or operational seller portal. Proposed SELLER-APPLICATION-TRANSACTION-1 advances owned draft/resubmission with atomic audit, negative ownership and concurrency/rollback tests; later separate milestone for review/approval, seller access grant/profile and protected UI/API. No KYC/live readiness claim.


## SEL-01 / SEL-10 — transactional submission delta (2026-12-01)
Internal provider-independent owned draft/resubmission mutation and tests implemented at `5b6c949762f7d9605bb235c5d2a5cade065397f9`, registered at `990347d6bb3f1ef202ef4af317028be4b9fae144`; CI pending observation. Reuses strict input/transition/command, active-account snapshot, owner-scoped CAS with monotonic updatedAt, full lifecycle validation and atomic immutable audit. Existing model applicationVersion is not incremented or claimed as history. Not an operational onboarding journey: draft creation/read, review/approval, profile/shop grants, KYC evidence and protected UI/API, concurrent revocation serialization and live auth remain outstanding. No promotion to fully verified SEL-01 or SEL-10.


## CURRENT SCOPE — §§1–84 expansion (2026-12-01)
Canonical requirements revision `58cfb3bcb010364b51e35c5d5957361b6af087af` adds 12 sections and 40 unique extension requirement IDs, with 16 targeted wording corrections. Supersedes earlier fixed scope counts; historical observations remain intact. §47.9 remains release authority; §72 excludes email/password, magic link, passkeys, Microsoft and Facebook. Candidate slices remain gated, and applicable legal/safety controls remain mandatory. No existing requirement is retired by this register. Each row maps to the canonical requirement and acceptance clause; implementation paths, tests and exact evidence are to be appended when work occurs. No overall completion percentage.

| ID | Canonical reference | Owning domain | Phase / decision | Dependencies | Status / acceptance reference |
|---|---|---|---|---|---|
| CX-EXT-01 | §73 Guest checkout and order access | Customer/commerce | Candidate; decision required under §47.12, not a pilot default. | §§21,41,47,48 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §73/CX-EXT-01 |
| CX-EXT-02 | §73 Direct checkout and saved cart items | Customer/commerce | Phase 2 candidate. | §§21,41,47,48 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §73/CX-EXT-02 |
| CX-EXT-03 | §73 Gift orders and shopping lists | Customer/commerce | Phase 2 candidate. | §§21,41,47,48 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §73/CX-EXT-03 |
| CX-EXT-04 | §73 Order amendments | Customer/commerce | Pilot: specify allowed address corrections; other amendments candidate. | §§21,41,47,48 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §73/CX-EXT-04 |
| CX-EXT-05 | §73 Sizing, custom items and advanced media | Customer/commerce | Category-dependent candidate. | §§21,41,47,48 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §73/CX-EXT-05 |
| CAT-EXT-01 | §74 Standard product identifiers | Catalogue/search | Pilot where applicable to activated categories; advanced external verification gated. | §§22–24,30,49,70 | Target; new criteria not yet evidenced; acceptance: canonical §74/CAT-EXT-01 |
| CAT-EXT-02 | §74 Offer selection and comparison | Catalogue/search | Pilot if multiple offers are displayed; enhanced comparison candidate. | §§22–24,30,49,70 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §74/CAT-EXT-02 |
| CAT-EXT-03 | §74 Condition grading and bundles | Catalogue/search | Pilot where relevant; bundle composition gated. | §§22–24,30,49,70 | Target; new criteria not yet evidenced; acceptance: canonical §74/CAT-EXT-03 |
| CAT-EXT-04 | §74 Product feeds and interoperability | Catalogue/search | Phase 2 candidate, or required for approved integration. | §§22–24,30,49,70 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §74/CAT-EXT-04 |
| SEL-EXT-01 | §75 Resumable onboarding and agreements | Seller/onboarding | Pilot baseline. | §§24,45–49,57,67 | Target; new criteria not yet evidenced; acceptance: canonical §75/SEL-EXT-01 |
| INV-EXT-01 | §75 Physical stocktaking and discrepancies | Inventory | Pilot minimum controlled reconciliation; automation Phase 2. | §§23–24,41,47–49,67 | Target; new criteria not yet evidenced; acceptance: canonical §75/INV-EXT-01 |
| INV-EXT-02 | §75 Expiry, serial/lot and allocation | Inventory | Mandatory when activated category requires it; advanced allocation gated. | §§23–24,41,47–49,67 | Target; new criteria not yet evidenced; acceptance: canonical §75/INV-EXT-02 |
| SEL-EXT-02 | §75 Seller procurement and profitability | Seller/onboarding | Phase 2 candidate. | §§24,45–49,57,67 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §75/SEL-EXT-02 |
| SEL-EXT-03 | §75 Operating calendar and sales channels | Seller/onboarding | Calendar pilot where used for promise; multichannel candidate. | §§24,45–49,57,67 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §75/SEL-EXT-03 |
| SHIP-EXT-01 | §76 Delivery promise and packaging | Fulfillment | Pilot baseline for supported fulfillment. | §§41,47–48,67 | Target; new criteria not yet evidenced; acceptance: canonical §76/SHIP-EXT-01 |
| SHIP-EXT-02 | §76 Delivery appointments and collection | Fulfillment | Phase 2 candidate; no own fleet implied. | §§41,47–48,67 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §76/SHIP-EXT-02 |
| SHIP-EXT-03 | §76 Shipment claims and special handling | Fulfillment | Pilot safe manual exception handling; advanced automation gated. | §§41,47–48,67 | Target; new criteria not yet evidenced; acceptance: canonical §76/SHIP-EXT-03 |
| FIN-EXT-01 | §77 Invoice and correction integrity | Finance | Pilot where legally applicable. | §§29,41,43,59–62,67 | Target; new criteria not yet evidenced; acceptance: canonical §77/FIN-EXT-01 |
| FIN-EXT-02 | §77 Contract and refund exceptions | Finance | Pilot baseline; market/provider decisions required. | §§29,41,43,59–62,67 | Target; new criteria not yet evidenced; acceptance: canonical §77/FIN-EXT-02 |
| ADS-EXT-01 | §77 Additional advertising charge formats | Advertising/finance | Phase 2 candidate; no billing authorization. | §§12,41.5,55,70.8 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §77/ADS-EXT-01 |
| AI-EXT-01 | §78 Model and prompt change control | AI/search/privacy | Required before relevant AI activation. | §§1,14,30,41.7,49.5,56,71 | Target; new criteria not yet evidenced; acceptance: canonical §78/AI-EXT-01 |
| AI-EXT-02 | §78 AI data and feedback lifecycle | AI/search/privacy | Required before relevant AI activation. | §§1,14,30,41.7,49.5,56,71 | Target; new criteria not yet evidenced; acceptance: canonical §78/AI-EXT-02 |
| AI-EXT-03 | §78 Personalization and human oversight | AI/search/privacy | Required for activated personalization/AI suggestion flows. | §§1,14,30,41.7,49.5,56,71 | Target; new criteria not yet evidenced; acceptance: canonical §78/AI-EXT-03 |
| REG-EXT-01 | §79 Market regulatory register | Market/legal/compliance | Pilot for selected market; every later market before activation. | §§35,47,49,65,67 | Target; new criteria not yet evidenced; acceptance: canonical §79/REG-EXT-01 |
| REG-EXT-02 | §79 Minor and age-restricted eligibility | Market/legal/compliance | Mandatory where applicable; no unsupported categories. | §§35,47,49,65,67 | Target; new criteria not yet evidenced; acceptance: canonical §79/REG-EXT-02 |
| REG-EXT-03 | §79 Agreement, accessibility and product responsibility | Market/legal/compliance | Pilot where applicable. | §§35,47,49,65,67 | Target; new criteria not yet evidenced; acceptance: canonical §79/REG-EXT-03 |
| SEC-EXT-01 | §80 Security standards and browser controls | Security/identity/platform | Pilot risk-based baseline. | §§17,32,49,69,72 | Target; new criteria not yet evidenced; acceptance: canonical §80/SEC-EXT-01 |
| SEC-EXT-02 | §80 Supply chain, infrastructure and disclosure | Security/identity/platform | Pilot baseline proportional to risk. | §§17,32,49,69,72 | Target; new criteria not yet evidenced; acceptance: canonical §80/SEC-EXT-02 |
| SEC-EXT-03 | §80 Identity and session lifecycle | Security/identity/platform | Pilot prerequisite; §72 four methods only. | §§17,32,49,69,72 | Target; new criteria not yet evidenced; acceptance: canonical §80/SEC-EXT-03 |
| SEC-EXT-04 | §80 Administrator lockout prevention | Security/identity/platform | Required before auth activation. | §§17,32,49,69,72 | Target; new criteria not yet evidenced; acceptance: canonical §80/SEC-EXT-04 |
| QA-EXT-01 | §81 Visual, navigation and accessibility regression | Engineering/QA | Pilot critical flows; expand per milestone. | §§17,33,36–37,49,69 | Target; new criteria not yet evidenced; acceptance: canonical §81/QA-EXT-01 |
| QA-EXT-02 | §81 Performance, resilience and synthetic journeys | Engineering/QA | Pilot critical flows. | §§17,33,36–37,49,69 | Target; new criteria not yet evidenced; acceptance: canonical §81/QA-EXT-02 |
| QA-EXT-03 | §81 Architecture, data and coverage verification | Engineering/QA | Continuous from development. | §§17,33,36–37,49,69 | Target; new criteria not yet evidenced; acceptance: canonical §81/QA-EXT-03 |
| EXP-EXT-01 | §82 Controlled experiments | Experience/analytics | Phase 2 candidate; guardrails mandatory if enabled. | §§10,30,55,70.8,71 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §82/EXP-EXT-01 |
| EXP-EXT-02 | §82 Experience measurement and SEO consistency | Experience/analytics | Pilot baseline for active experience; advanced analytics gated. | §§10,30,55,70.8,71 | Target; new criteria not yet evidenced; acceptance: canonical §82/EXP-EXT-02 |
| COM-EXT-01 | §83 Preorders, backorders and made-to-order | Product/commerce | Candidate only; no activation by this section. | §§22,35,41,47.9,64,70 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §83/COM-EXT-01 |
| COM-EXT-02 | §83 Digital products, recurring delivery and rentals | Product/commerce | Candidate only; separate legal, provider and commercial decisions. | §§22,35,41,47.9,64,70 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §83/COM-EXT-02 |
| COM-EXT-03 | §83 Brand, B2B and partner ecosystems | Product/commerce | Candidate only; extend existing §64/70.5. | §§22,35,41,47.9,64,70 | Target; candidate slices decision-gated; no new implementation claimed; acceptance: canonical §83/COM-EXT-03 |
| GOV-EXT-01 | §84 Canonical continuity and evidence | Project governance | Continuous; existing AGENTS.md and project controls. | §§3,19–20,36–37,63,68,AGENTS.md | Target; new criteria not yet evidenced; acceptance: canonical §84/GOV-EXT-01 |
| GOV-EXT-02 | §84 Progress and controlled improvements | Project governance | Continuous. | §§3,19–20,36–37,63,68,AGENTS.md | Target; new criteria not yet evidenced; acceptance: canonical §84/GOV-EXT-02 |

### Seller submission verification update
Exact registered implementation head `990347d6bb3f1ef202ef4af317028be4b9fae144` CI [46657778726](https://github.com/anshumansukhija-design/Manticore/actions/runs/46657778726) completed success; documentation baseline `1e35648cc066c23dd4abda53d400deff15899e2f` CI [46658003665](https://github.com/anshumansukhija-design/Manticore/actions/runs/46658003665) completed success. SEL-01/SEL-10 internal submit/resubmit slice automated-test verified, not full seller onboarding or live acceptance. Draft creation/read, reviewer decisions, KYC, ownership/grants, revocation ordering and protected UI/API remain open. SEL-EXT-01 and SEC-EXT-03 supplement this milestone, not replacements.


## SEL-01 / SEL-EXT-01 draft/read delta (2026-12-01)
Internal create and latest-owned retrieval implemented at `bb24a6469a932c2c964d4d064ce782d344295ba1`; automated verification pending observation. Existing submit/resubmit remains automated verified on prior head. Unique version/active indexes and transaction audit protect duplicate creation; only first/withdrawn-new-version drafts, rejection reapplication and approval changes remain gated. Read returns applicant-safe summary, not reviewer note, profile or identity internals. Remaining: saved draft edits and withdrawal, review/decision, evidence and agreements, applicant-safe feedback, grants, protected routes/UI, index deployment evidence and SEC-EXT-03 revocation serialization. No full seller onboarding or live acceptance.


### SEL-01 / SEL-EXT-01 edit and withdrawal delta
Draft create/read verified at bb24a6469a932c2c964d4d064ce782d344295ba1 (CI 46662072889); subsequent docs CI 46662294201 success. Internal draft edit and submitted withdrawal implemented through a8881340181e246e9b672960ac3af2c36f7b5634; automated verification pending. Remaining: reviewer decisions, KYC/agreements, applicant-safe feedback, grant/profile linkage, revocation serialization, protected UI/API and live acceptance.


### SEL-01 / SEL-EXT-01 — review-start increment (2026-12-01)
Partial, implemented/unverified for new review-start code at `2a92d52a1ae488db6cfecfdbe7fbff0ce21edb86` in existing seller-application-service.ts and both test files. Prior edit/withdraw automated evidence: CI 46663035872 passed. Existing review policy enforced with active platform administrator, submitted state, timestamp CAS and attributed audit. New tests cover invalid/injected actor, stale state, withdrawal race and audit rollback; exact-head CI pending. No live acceptance. Review decisions, durable reason history, applicant-safe feedback, agreements/KYC, approved profile/grant linkage, protected routes/UI, conflict-of-interest/assignment policy and SEC-EXT-03 revocation ordering remain unmet. No additional requirement or commercial-policy change.


### SEL-01 / SEL-EXT-01 — non-approval review decision increment (2026-12-01)
Prior review start automated CI 46663728939 passed. New decision service/test head `dcfec5dfa2d7b9669b6f37b1a3cf9d26adceb731`: partial, implemented/unverified. Admin needs-information/rejection only, self-review denied, private reason retained in immutable attributed audit, no private reviewer data in applicant DTO. Existing resubmission behavior and rejection reapplication restriction preserved. Evidence: exact approved source paths and tests written; new CI pending. Actionable applicant-facing feedback remains unmet; separate controlled feedback/evidence contract required. Other pre-live dependencies: queue/read, assignment/conflict policy, evidence/agreements, approved seller profile/grants, revocation ordering SEC-EXT-03, audit access/retention, appeal/reapplication and protected UI/API. No live acceptance.


## SELLER-APPLICATION-ADMIN-READ-1 — verified

- Code head: c4fd8ae8124a842262bf89a781bf8e665f6510d3.
- CI 46698866216 completed successfully.
- Evidence: https://github.com/anshumansukhija-design/Manticore/actions/runs/46698866216
- Administrator-only internal queue and detail reads verified.
- Strict projection, bounded cursor pagination, authorization
  and private-draft exclusion.
- Local unit tests: 21 passed, zero failed.
- Production query-plan, privacy and live acceptance remain open.
- SEL-01 and SEL-EXT-01 remain partially implemented.
- Next: controlled applicant feedback, verification evidence
  and versioned agreements before approval.


## SELLER-APPLICATION-FEEDBACK-1 — automated verification

- Feedback foundation CI: 46699788892, success.
- Feedback workflow head:
  ee0d804bb5c45ab593b064d356a0f80bc3f2cd69.
- Workflow CI: 46700670830, success.
- 46 targeted local tests passed.
- Controlled correction requests, applicant-owned retrieval,
  atomic resubmission clearing and historical audit implemented.
- Existing private reviewer rationale remains restricted.
- Current feedback supports existing application fields only.
- Evidence requirements, protected UI/API, reviewer assignment,
  revocation ordering and operational acceptance remain open.
- SEL-01 and SEL-EXT-01 remain partially implemented.
- Next: SELLER-VERIFICATION-EVIDENCE-1.


## SELLER-VERIFICATION-EVIDENCE-1 — verified evaluator

- Source: 1f07cc9a0083c7080017e1b92101ed41b21bb1c8.
- CI 46701389534 completed successfully.
- Nine targeted evaluator tests passed locally.
- Market/entity scope, version binding, duplicate prevention,
  missing evidence, expiry and reverification implemented.
- Evaluator is not seller approval authorization.
- No authoritative policies or evidence providers activated.
- SEL-EXT-01 and §49.3 remain partial.
- Next: immutable policy identity and revision persistence.


## SELLER-VERIFICATION-POLICY-PERSISTENCE-1 — verified

- Code head: 15da6b750bcc39739cc30b27546b458623edf316.
- CI 46702292160 completed successfully.
- 18 targeted model/evaluator tests passed.
- Immutable candidate policy identities and revisions implemented.
- Unique market/entity and policy/revision indexes declared.
- Shared evaluator validation and append-only model safeguards.
- No effective or published policy exists by default.
- Database-level permissions and integration coverage remain open.
- SEL-EXT-01 and §49.3 remain partially implemented.
- Next: authorized transactional candidate policy management.


## SELLER-VERIFICATION-POLICY-MANAGEMENT-1 — verified

- Code head: 8a7b35260180b8aab862db35c9693efb08ad124f.
- CI 46702920384 completed successfully.
- 26 combined targeted local tests passed.
- Administrator-only candidate creation and revision service.
- Strict command, active-account and unscoped admin checks.
- Expected revision, immutable history and atomic audit.
- Candidate policies remain unpublished.
- Actual database concurrency and rollback verification
  remain outstanding until the integration batch passes.
- SEL-EXT-01 and §49.3 remain partially implemented.
- Next: SELLER-VERIFICATION-POLICY-INTEGRATION-1.


## SELLER-VERIFICATION-POLICY-INTEGRATION-1 — verified

- Head: 68a8bbb6364982a8c4b645a4be50cae5f177e555.
- CI 46703500337 completed successfully.
- 26 targeted local regression tests passed.
- Registered MongoDB integration coverage verifies candidate
  creation, concurrent revisions, authorization, rollback,
  immutable history and audit attribution.
- All policies remain unpublished.
- Database-level access restrictions, step-up and concurrent
  authorization revocation ordering remain pre-live gates.
- SEL-EXT-01 and §49.3 remain partial.
- Next: publication records and structural revision selection.


## SELLER-VERIFICATION-POLICY-PUBLICATION-1 — verified

- Head: f504c6d87a4c5e1f42c434774688b63d5cdb95d7.
- CI 46704190271 completed successfully.
- 37 combined targeted local tests passed.
- Append-only publication and withdrawal records implemented.
- Exact published revision selection and no withdrawal fallback.
- Approval reference alone does not establish authorization.
- No active publication writer exists.
- SEL-EXT-01 and §49.3 remain partially implemented.
- Next: approval evidence and revocation safeguards.


## SELLER-VERIFICATION-POLICY-APPROVAL-1 — verified

- Head: 8dbc2390978d8cc56491d9f56581a48496e8e908.
- CI 46704894415 completed successfully.
- 52 combined targeted local tests passed.
- Immutable approval and revocation evidence models.
- Exact revision binding, chronology, expiry, revocation
  and author/approver separation checks.
- Genuine governance approval remains unestablished.
- No live publication service or activation.
- SEL-EXT-01 and §49.3 remain partial.
- Next: transactional publication orchestration with a
  mandatory trusted authorization boundary.


## SELLER-VERIFICATION-POLICY-PUBLICATION-SERVICE-1 — verified

- Head: ee76db3ca54104fd3a73c0fc6ab13c27b16051a5.
- CI 46705691174 completed successfully.
- 63 combined targeted local tests passed.
- Transactional publication and withdrawal orchestration.
- Trusted authorization adapter is mandatory.
- Exact revision, approval, revocation and sequence checks.
- Publication and attributed audit share a transaction.
- Production authorization adapter remains unavailable.
- Genuine governance, action-specific step-up and concurrent
  revocation ordering remain outstanding.
- Publication-specific MongoDB integration coverage pending.
- SEL-EXT-01 and §49.3 remain partial.
- Next: effective-policy retrieval.


## SELLER-VERIFICATION-EFFECTIVE-POLICY-1 — verified

- Head: ca93579b838714fa500c1f8ec6d45fee0713ce2f.
- CI 46706486246 completed successfully.
- 74 combined targeted local tests passed.
- Database-backed exact published revision retrieval.
- Missing, withdrawn, expired and revoked policy denial.
- Mandatory trusted governance validator.
- Restricted policy snapshot without internal approval details.
- Production governance validator remains unavailable.
- Snapshot resolution is not seller approval authority.
- Concurrent revocation ordering remains outstanding.
- SEL-EXT-01 and §49.3 remain partially implemented.
- Next: publication and effective-policy integration testing.

Maintenance observation:
CI 46705691174 reported Node.js 20 deprecation warnings
for actions/checkout@v4 and actions/setup-node@v4.
Schedule workflow modernization as a separate verified batch.


## SELLER-VERIFICATION-PUBLICATION-INTEGRATION-1 — verified

- Head: 4006355ab1b8db58cf10d0a4b4c9c7bc02ec8c65.
- CI 46707174846 completed successfully.
- 74 combined targeted local regression tests passed.
- Publication and effective-policy MongoDB integration
  coverage registered and included in successful CI.
- Competing publication sequence protection.
- Publication and audit rollback coverage.
- Withdrawal, expiry, revocation and exact revision
  retrieval coverage using synthetic governance fixtures.
- Production authorization/governance adapters remain absent.
- Step-up and concurrent authorization revocation ordering
  remain mandatory pre-live acceptance gates.
- SEL-EXT-01 and §49.3 remain partially implemented.
- Next: seller verification subject and evidence lifecycle.


## SELLER-VERIFICATION-SUBJECT-1 — verified

- Head: 55da5ef1005efd23ed6071383fa03f247f9f0420.
- CI 46707923121 completed successfully.
- 87 combined targeted local tests passed.
- Immutable subject revisions with application/account
  linkage and market/entity scope.
- Restricted evaluator projection and stale evidence denial.
- Material identity revision lifecycle and transactional
  ownership enforcement remain outstanding.
- No live subject writer or seller approval.
- SEL-EXT-01 and §49.3 remain partial.
- Next: SELLER-VERIFICATION-EVIDENCE-PERSISTENCE-1.
- Prior evaluator batch identifier retained unchanged.


## SELLER-VERIFICATION-EVIDENCE-PERSISTENCE-1 — verified

- Head: 4823f2b2c94e8a422ebf00ba09f7c005bcb6230b.
- CI 46709187727 completed successfully.
- 105 combined targeted local tests passed.
- Immutable evidence submission and review records.
- Exact revision binding, controlled review decisions,
  replacement isolation, expiry and revocation checks.
- Protected asset/source/rationale references are opaque.
- Actual protected storage and authoritative evidence
  selection remain outstanding.
- SEL-EXT-01 and §49.3 remain partial.
- Next: transactional verification subject management.


## SELLER-VERIFICATION-SUBJECT-SERVICE-1 — verified

- Head: 586fcc5c5979d13bf31dd74175ac0a46c3587afb.
- CI 46710333302 completed successfully.
- Complete registered local model/server unit suite:
  437 passed, zero failures.
- Server-controlled application identity revisions.
- Transactional verification subject pointer advancement.
- Ownership and market authorization checks.
- Material identity changes invalidate prior subject context.
- Ordinary workflow changes preserve identity revision.
- Attributed subject creation audit.
- Production market authorization adapter remains absent.
- Subject-specific MongoDB integration coverage pending.
- Concurrent account revocation ordering remains outstanding.
- SEL-EXT-01 and §49.3 remain partial.

Maintenance observation:
Mongoose validateSync() deprecation warnings were
observed in the complete local model suite.
Modernize affected tests separately without changing
runtime validation behavior.

Next: subject lifecycle database integration.


## SELLER-VERIFICATION-SUBJECT-INTEGRATION-1 — verified

- Head: 811a481e8122bacf363fa04d8dce40a5eba3b491.
- CI 46711082383 completed successfully.
- 79 targeted local regression tests passed.
- Subject-specific MongoDB integration coverage passed.
- Pointer, subject and audit transaction rollback.
- Competing subject creation and ownership isolation.
- Material identity revision tracking through real services.
- Subject reuse after ordinary workflow changes.
- Market replacement and legacy initialization.
- Production market authorization and concurrent account
  revocation ordering remain outstanding.
- SEL-EXT-01 and §49.3 remain partial.
- Next: transactional evidence submission.


## SELLER-VERIFICATION-EVIDENCE-SUBMISSION-1 — verified

- Head: 63a81937cc56f2d1216a24787ed4a94e2e49271b.
- CI 46712099947 completed successfully.
- Complete registered model/server unit suite:
  453 passed, zero failures.
- 16 new evidence submission tests passed.
- Current subject and effective policy validation.
- Transaction-bound asset and governance adapters.
- Consecutive evidence revisions and pending replacement.
- Parent application concurrency and attributed audit.
- Production adapters and protected storage remain absent.
- Evidence-specific MongoDB integration remains pending.
- Concurrent authorization revocation ordering remains open.
- SEL-EXT-01 and §49.3 remain partial.
- Next: transactional evidence review and revocation.


## SELLER-VERIFICATION-EVIDENCE-REVIEW-1 — verified

- Head: 045dfbb92640984eeef076c8a26724b052eb0c12.
- CI 46713174719 completed successfully.
- Complete registered local model/server unit suite:
  473 passed, zero failures.
- 20 additional evidence review tests.
- Independent administrator authorization.
- Controlled acceptance, rejection and revocation.
- Current-record and expiry checks.
- Attributed transactional review history and audit.
- Protected storage and source validation adapters absent.
- Historical/post-approval revocation remains outstanding.
- Evidence workflow MongoDB integration remains pending.
- Concurrent authorization revocation ordering remains open.
- SEL-EXT-01 and §49.3 remain partial.
- Next: unified verification assessment.


## SELLER-VERIFICATION-ASSESSMENT-1 — verified

- Head: d7f5abc7248e18c6b0b4c06527c035bde91c0d89.
- CI 46714130739 completed successfully.
- Complete registered local model/server unit suite:
  491 passed, zero failures.
- 18 additional verification assessment tests.
- Current identity, subject, policy, evidence and review
  selection through trusted server repositories.
- Restricted applicant/admin assessment projection.
- Mandatory governance and evidence validity adapters.
- Time-sensitive policy and evidence expiry evaluation.
- Assessment is not seller approval authority.
- Actual protected storage, production authorization,
  historical review integrity and concurrent revocation
  ordering remain outstanding.
- SEL-EXT-01 and §49.3 remain partial.
- Next: connected evidence workflow database integration.


## SELLER-VERIFICATION-WORKFLOW-INTEGRATION-1 — verified

- Head: 41dbe57597054e0965e02ab5dee3e00622380012.
- CI 46714877707 completed successfully.
- 122 targeted local regression tests passed.
- Connected MongoDB verification workflow integration
  passed through full CI.
- Submission and review concurrency, rollback,
  replacement, assessment, withdrawal and revocation
  exercised with synthetic fixtures.
- No seller approval or access grant created.
- Production adapters, protected storage, historical
  verification integrity and concurrent authorization
  revocation ordering remain outstanding.
- SEL-EXT-01 and §49.3 remain partial.
- Next: versioned agreement and acceptance foundations.


## SELLER-AGREEMENTS-FOUNDATION-1 — verified

- Head: d072d4a66cb6ca705ea0cb2702cabd629f1c679d.
- CI 46715847354 completed successfully.
- Complete registered local model/server unit suite:
  504 passed, zero failures.
- 13 additional agreement foundation tests.
- Immutable versioned seller and fee-term bundles.
- Exact-version, identity and signer acceptance records.
- Structural acceptance matching and historical retention.
- Publication, actual content storage, genuine legal
  authority, notice delivery and acceptance services
  remain outstanding.
- No live agreement or fee rates approved.
- SEL-EXT-01 and FIN-EXT-02 remain partial.
- Next: governed agreement publication.


## SELLER-AGREEMENTS-PUBLICATION-1 — verified

- Head: bf132bd662b0865d1e1eb4f6b2cdc690f9edde40.
- CI 46717026747 completed successfully.
- Complete registered local model/server unit suite:
  528 passed, zero failures.
- 24 additional publication and resolution tests.
- Exact-version publication, increasing versions,
  independent administrator and withdrawal safeguards.
- Mandatory trusted governance validation.
- No live legal/commercial agreement or fee rate approved.
- Actual content storage, candidate management,
  acceptance, notice delivery, scheduling and production
  authorization remain outstanding.
- Concurrent revocation ordering remains a release gate.
- SEL-EXT-01 and FIN-EXT-02 remain partial.
- Next: candidate creation and bounded admin history.


## SELLER-AGREEMENTS-MANAGEMENT-1 — verified

- Head: 36a033ba5402e6214b6b06830957eae56c5dd55b.
- CI 46719223773 completed successfully.
- Complete registered model/server unit suite:
  545 passed, zero failures.
- Targeted agreement suite: 54 passed.
- 17 additional agreement management tests.
- Candidate creation, verified content fingerprints,
  consecutive versions and bounded admin history.
- Initial test fixture substring collision corrected
  using exact value and field allowlists.
- No security rule weakened.
- Production content storage, legal governance,
  acceptance, notice delivery and concurrent
  revocation safeguards remain outstanding.
- SEL-EXT-01 and FIN-EXT-02 remain partial.
- Next: secure agreement preparation and acceptance.


## SELLER-AGREEMENTS-ACCEPTANCE-1 — verified

- Head: 718c0c5cbb260f856726018f23dc786884cd2648.
- CI 46720664401 completed successfully.
- Complete registered model/server unit suite:
  560 passed, zero failures.
- Targeted agreement suite: 69 passed.
- 15 additional agreement preparation/acceptance tests.
- Exact effective agreement selection and independent
  content digest verification.
- Mandatory trusted presentation and signer adapters.
- Transactional acceptance, parent concurrency token
  and attributable audit.
- Bounded acceptance receipt.
- Production presentation storage, legal governance,
  notice delivery and concurrent revocation ordering
  remain outstanding.
- SEL-EXT-01 and FIN-EXT-02 remain partial.
- Next: connected agreement database integration.


## SELLER-AGREEMENTS-WORKFLOW-INTEGRATION-1 — verified

- Head: 62057182d07018abdb4f7c821c55f46d79aeca07.
- CI 46721568712 completed successfully.
- 69 targeted agreement regression tests passed locally.
- Previous full registered unit suite: 560 passed.
- Connected MongoDB agreement workflow CI passed.
- Candidate creation, publication, acceptance,
  rollback, concurrency, withdrawal and historical
  preservation tested with synthetic fixtures.
- No seller profile or access grant created.
- Genuine legal authority, protected storage,
  presentation evidence and concurrent revocation
  ordering remain release blockers.
- SEL-EXT-01 and FIN-EXT-02 remain partial.
- Next: visible seller application interface.

### ADMIN-SELLER-REVIEW-INTERFACE-1 — SEL-EXT-01 / ADM-07/08 / SEC-EXT-03

Partial. The admin review interface connects the existing server-authorized cursor queue and actions under isolated development gating. Applicant guidance uses only owner-authorized correction codes. Approval, actual seller resubmission, verification/agreements display beyond an unavailable status, and live authorization/activation acceptance remain open.

### SELLER-ONBOARDING-CONNECTED-WORKFLOW-1 — SEL-EXT-01 / ADM-07/08 / SEC-EXT-03

Partial. Isolated test applicant draft, submit, correction/resubmit, withdrawal/new-version and review/rejection are connected using existing services. Explicit platform scope and test database/origin gates remain enforced. Operational verification, agreement presentation/signing, genuine authorization, concurrent revocation ordering, production document storage and seller approval are still release prerequisites.

### SELLER-VERIFICATION-AGREEMENTS-CONNECTED-1 — SEL-EXT-01 / FIN-EXT-02 / ADM-07/08 / SEC-EXT-03

Partial. The isolated workspace connects policy-backed subject creation, synthetic evidence and reassessment, scoped evidence decisions, independently published test agreement revisions, fingerprint-verified presentation, affirmative acceptance and bounded history. The acceptance history preserves prior versions. Production protected storage, governed eligibility and authority, material-change notice delivery, revocation ordering, seller approval and profile/access activation remain open. The batch log and QA identify the verification evidence.

### SELLER-APPROVAL-GOVERNANCE-1 — SEL-EXT-01 / FIN-EXT-02 / ADM-07/08 / SEC-EXT-03

Partial. The protected test workspaces expose readiness and correct exact-match acceptance and history. The shared authority fence orders enrolled publication changes. Evidence changes retain application-level contention. Approval, profile binding, action-bound approval step-up and unconnected governing revokers remain blocked. The existing SellerProfile and Shop models remain the next dashboard and shop dependencies.

### SELLER-APPROVAL-AUTHORITY-COMPLETION-1 — SEC-EXT-03 / SEC-EXT-04 / SEL-EXT-01 / ADM-07/08

Partial. Auth.js now enforces persisted owner/session and epoch binding. Isolated, action-bound governed writers cover session invalidation, account suspension, eligible platform grant revocation and verification approval revocation. The verified platform and market contention boundaries cover the enrolled writers and the demonstrated dependent writes. A production issuer, proven administrator recovery, complete in-flight platform ordering for existing synthetic seller routes and actual signer/notice/storage governance are still required for activation. Seller approval and profile issuance remain blocked.


## SELLER-APPROVAL-AUTHORITY-COMPLETION-1 — verified

- Head: e1b4b20421abdfed741ed77c6a81464dcdb4d45e.
- CI 46898814170: both jobs successful.
- 572 model/unit, 16 UI, 23 MongoDB integration
  and two positive isolated integration cases passed.
- Persistent session authority, governed revocation,
  action-bound proof consumption and transactional
  contention implemented.
- Production proof issuance, recovery acceptance,
  genuine signer authority, protected storage,
  governance and remaining in-flight authority
  enrollment are still release blockers.
- Seller approval and real role issuance remain blocked.
- Codex development credit exhausted; resume through
  ChatGPT and Codespaces on the same branch.
- Existing stash preserved.
- Earlier divergent branch is reference material only.
- Next: isolated seller dashboard and draft shops.


## SELLER-DASHBOARD-SHOP-MANAGEMENT-1A — locally verified

Baseline d27539d450a46ec6425faee55fbbfc2687eb0cf1.

Implementation commit ffd6034e76b747dfa04599071c00f173997c2878:
573 unit/model tests, 16 UI tests, lint, TypeScript
and production build passed in Codespaces.

At d27539d, the isolated Docker verification used
committed source and fresh disposable MongoDB replica
sets without the private development environment.

Standard integration: 24/24 passed.
Dedicated positive seller integration: 3/3 passed.
Total registered test executions: 616 passing.

The new private seller workspace positive case
verified actual fixture provisioning, owner isolation,
concurrent creation, multiple shops, stale updates,
search and session invalidation.

GitHub Actions remains unverified at this head.
Manual dispatch was denied with HTTP 403.
The development-branch push trigger is configured,
but a new workflow execution has not been observed.

Startup connection warnings recovered successfully.
Mongoose deprecation warnings remain technical debt.

No production database or external service used.
Working directory clean; prior stash preserved.

Next: SELLER-DASHBOARD-SHOP-MANAGEMENT-1B.


## SELLER-DASHBOARD-SHOP-MANAGEMENT-1B — locally verified

Implemented:
- Individual owner-scoped shop detail and editing.
- Connected private seller workspace navigation.
- Basic shop completion guidance.
- Compound ownership/status/pagination index.
- Foreign shop access denial.
- Transactional audit failure rollback regression.
- Bounded pagination regression.
- Public fixture exclusion despite corrupted status.
- Governed session revocation racing shop creation.

Verification:
- 573/573 registered unit and model tests passed.
- 16/16 registered UI tests passed.
- TypeScript and ESLint passed.
- Production build passed.
- Standard isolated MongoDB integration passed.
- Positive isolated seller workspace integration passed.

The first two database verification attempts failed
before test execution because of Docker snapshot
storage errors, including with caching disabled.

The reusable verification runner now bypasses
Docker image construction entirely. Archived staged
source and clean npm dependencies are placed in a
unique temporary Docker volume. Tests execute
against independent disposable loopback replicas
without access to the existing development database
or private environment.

Only temporary verification resources are removed.

The governed concurrency regression accepts either
valid serialized ordering. Deterministically forcing
both orderings remains additional test coverage.

Outstanding:
- Exact-head GitHub Actions verification.
- Authenticated browser acceptance.
- Full shop business information and protected media.
- Seller staff and scoped permissions.
- Genuine seller approval and lifecycle governance.
- Session metadata minimization.

No main merge, production database access, actual
seller approval, provider activation, role issuance
or public shop publication occurred.

Next:
SELLER-CATALOGUE-LISTING-MANAGEMENT-1.
