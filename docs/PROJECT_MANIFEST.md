# Manticore — Project Manifest

Status: exact-path authority. This manifest is the current approval gate. Owner instruction on 2026-11-29 authorizes repository readiness work and dependency-safe implementation in small batches; each batch below lists exact paths. Live-money, legal, market activation and external-provider decisions remain gated.

## Status meanings
- proposed: suggested exact path/batch; not yet approved for code generation.
- approved: exact path and batch approved by owner.
- in-progress: current approved batch.
- complete: file exists and was reviewed.
- verified: relevant checks actually ran successfully.
- blocked: dependency or owner decision is missing.

## Existing foundation — preserve
| Path | Purpose | Status |
|---|---|---|
| package.json, package-lock.json | dependencies/scripts and reproducible install | lockfile committed; latest CI install passed |
| next.config.ts, tsconfig.json, eslint.config.mjs, postcss.config.mjs, next-env.d.ts | framework/tool configuration | existing foundation |
| src/app/layout.tsx, src/app/page.tsx, src/app/globals.css | app shell, homepage and styles | existing; user previously verified homepage HTTP 200 |
| src/components/site-header.tsx, site-footer.tsx, product-card.tsx | shared storefront components | current synthetic storefront; navigation corrections merged and CI verified |
| src/lib/sample-products.ts | deterministic synthetic test fixture | complete; must remain clearly labeled as synthetic |
| public/manticore-mark.svg | brand mark | existing |
| .github/workflows/ci.yml | CI workflow | latest inspected CI run passed |
| README.md, PROJECT_STATUS.md | project overview/status | reconciled 2026-11-29 |
| .gitignore | ignored files/secrets protection | preserve |

## Stage 0 — Project control documents
Existing-path inventory was checked against the recursive `main` tree on 2026-11-29. This does not mean every planned path exists; each status below is explicit. The comprehensive product blueprint is linked into the specification and architecture.
| Exact path | Purpose | Status |
|---|---|---|
| docs/BUILD_ROADMAP_AND_PROMPTS.md | owner-provided roadmap copied verbatim | complete |
| docs/PROJECT_SPEC.md | product requirements | updated to reference operating blueprint |
| docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md | product, navigation, homepage, taxonomy, shops, admin, integrations, international operations | complete; owner-directed |
| docs/PROJECT_MANIFEST.md | exact path and batch authority | active |
| docs/BUILD_START_CHECKLIST.md | verified local setup and next batch guide | current build-start guide |
| docs/MASTER_STATE.md | verified state and next action | reconciled |
| docs/ARCHITECTURE.md | technical boundaries | updated |
| docs/ARCHITECTURE_DECISIONS.md | accepted/proposed decisions | updated with homepage/admin/market decisions |
| docs/DEPENDENCY_MAP.md | staged dependency order | updated |
| docs/BATCH_LOG.md | change and verification history | updated |
| docs/API_CONTRACTS.md | API conventions | existing |
| docs/DATA_MODEL.md | conceptual entities/relationships | draft; must be aligned to seller/shop/brand/product-offer distinctions before schema implementation |
| docs/AI_SEARCH_SPEC.md | grounded AI search | existing |
| docs/SECURITY_CHECKLIST.md | security requirements | existing |
| docs/QA_CHECKLIST.md | quality and acceptance | updated with current CI and product acceptance |
| docs/SELF_REVIEW_PROTOCOL.md | mandatory assistant self-review | active |
| docs/RELEASE_CHECKLIST.md | pilot/release readiness | existing |

## Current implemented application
- src/app/page.tsx — homepage discovery foundation with all 30 synthetic categories and selected demo products/shops/brands; all content remains synthetic.
- src/app/products/page.tsx and src/app/products/[slug]/page.tsx — searchable/filterable demo catalogue and published synthetic listing detail.
- src/app/shops/page.tsx — searchable/paginated directory of all 45 synthetic shops; cards currently lead to filtered catalogue results, not dedicated storefront profiles.
- src/app/categories/page.tsx — present on current `main`; category browser is synthetic and browser/visual acceptance remains pending.
- src/components/site-header.tsx — current `main` Categories links to `/#categories`; `/categories` is not yet available. The full customer menu is not implemented; all current links must be audited.
- Database-backed catalogue, shop storefront/business profiles, seller/customer/admin workflows, production AI search and commerce are not implemented.

## Historical UX-1 batch — implemented and verified
| Batch | Exact path | Purpose | Dependencies | Status |
|---|---|---|---|---|
| UX-1 | src/components/site-header.tsx | Task-based marketplace header; header search submits to /products; no dead account/cart destinations | product blueprint; existing catalogue route | complete; CI verified (run 46251963051) |
| UX-1 | src/app/page.tsx | Homepage prominently exposes categories, product discovery, demo shops and brands with honest synthetic-data disclosures | existing synthetic sample data and styles | complete; CI verified (run 46251963051) |
| UX-1 | src/app/globals.css | Responsive layout for new marketplace discovery sections and header search | existing design tokens | complete; CI verified (run 46251963051) |\n| UX-1 | docs/PROJECT_MANIFEST.md | Record approved paths and acceptance status | owner instruction 2026-11-29 | documentation |

UX-1 was directly authorized by the owner's 2026-11-29 instruction to make the actual frontend marketplace discovery experience visible. The implementation uses only existing synthetic fixtures and discloses their demo status. Full shop directory/profile and business profile workflows remain future work.

## Later implementation stages (not yet approved)
1. Server/database foundation and environment/validation/logging/test utilities.
2. Dynamic taxonomy, category attributes, product/catalogue and seller-specific offers.
3. Seller/shop/business identity, approval and complete public directory.
4. Conventional product/shop search, filters, sorting, pagination and indexes.
5. AI search over conventional search with validated parser/fallback.
6. Authentication, customer account and seller portal with ownership/RBAC.
7. Inventory, cart, checkout, order lifecycle and stock reservation.
8. Payment sandbox, shipping, returns, refunds, settlement and payouts.
9. Admin foundation: roles, audit, configuration framework; then admin modules alongside domains.
10. Homepage builder, CMS, theme/font tokens, integrations center and market settings.
11. Advertising, sponsored placements, billing, analytics and seller monetization.
12. Security, accessibility, performance, backup/restore and pilot readiness.

## Supporting verification
- DEMO-1 GitHub Actions CI: run 46250986602, success on code commit 39ec1b8649f9a22fe4239cc289b140efc9d97abd (install, lint, typecheck, build).
- package-lock.json is committed.
- Assistant did not run a local browser test; owner-side Codespace checks remain pending.
- Mandatory self-review: docs/SELF_REVIEW_PROTOCOL.md.

## Required batch protocol
- At most 1–3 code files per batch.
- List exact paths, acceptance criteria, dependencies, commands, tests and limitations.
- Preserve existing behavior; explain migrations/renames before making them.
- Owner runs only Codespace/browser/account checks; assistant reviews code and diagnoses errors.
- Never mark a test verified without observed evidence.
- Keep secrets out of source control.

## Documentation alignment update — 2026-11-29
| Exact path | Purpose | Status |
|---|---|---|
| docs/DATA_MODEL.md | Extend conceptual domain model for market, admin configuration, content, integrations, ads, finance and distinct product/listing/shop/seller identities | complete; conceptual only |
| docs/API_CONTRACTS.md | Add future public discovery, customer/seller and admin API families | complete; no endpoints implemented |
| docs/SECURITY_CHECKLIST.md | Add admin configuration, integrations, credentials, content publication and ad-safety controls | complete |
| docs/QA_CHECKLIST.md | Record current CI/lockfile evidence and marketplace acceptance criteria | complete |
| README.md | Align setup, product direction and current stage | complete |
| PROJECT_STATUS.md | Reconcile current route and CI status | complete |
| docs/MASTER_STATE.md | Reconcile current repository state | complete |
| docs/BATCH_LOG.md | Record documentation changes and verification evidence | complete |

These are documentation-only updates. They do not authorize generation of application code for the future modules. UX-1 is implemented and CI-verified; see the current build-start authorization section below for the next approved work.

## DEMO-1 — Synthetic catalogue and testable product flow (owner-authorized 2026-11-29)
Purpose: populate the existing demo storefront with a large, explicitly synthetic catalogue and make the existing catalogue route useful for testing search/filter/sort/pagination and product detail navigation. This is test content only, not real offers.

| Exact path | Purpose | Status |
|---|---|---|
| src/lib/sample-products.ts | Replace four samples with deterministic synthetic fixtures: 30 categories, 45 shops, 30 sellers, 24 demo brands, 600 published listings plus 60 draft and 60 suspended records; category-specific attributes, variants, SKU, price, stock, condition, and dataset integrity checks | complete; CI verified (run 46250986602) |
| src/app/products/page.tsx | Implement GET-based search, category/shop/brand/stock/condition/price filters, sorting, pagination, result counts and truthful demo disclosure | complete; CI verified (run 46250986602) |
| src/app/products/[slug]/page.tsx | Add functional detail route for each published synthetic listing; show generated attributes/variants/stock and no fake purchase action | complete; CI verified (run 46250986602) |
| docs/PROJECT_MANIFEST.md | Record exact approved paths and acceptance criteria | complete |
| docs/QA_CHECKLIST.md | Add synthetic catalogue acceptance and validation coverage | complete; CI evidence recorded |
| docs/BATCH_LOG.md | Record review and verification evidence | complete |
| docs/MASTER_STATE.md | Record current implementation and test limitations | complete |

### DEMO-1 acceptance criteria
- Dataset is deterministic and contains exactly 600 published synthetic listings, 60 draft and 60 suspended listings (720 total), 30 categories, 45 synthetic shops, 30 synthetic sellers and 24 synthetic brands.
- Every listing has unique ID/slug/SKU, valid category/shop/seller/brand references, nonnegative integer price/stock, status and category-related attributes.
- Draft and suspended listings are never returned in the public catalogue or detail route.
- Published listings support query, category, shop, brand, stock state, condition, price range, sorting and stable pagination.
- Search/filter controls are labeled, keyboard accessible and submit through URL query parameters.
- Product cards link to an implemented detail route; detail pages have a clear synthetic-data warning and no purchase/cart action.
- No fake ratings/reviews, verified badges, real-shop claims or real availability claims are displayed.
- Homepage featured demo products are selected from published synthetic listings with positive demo stock.
- Run lint, typecheck and build in CI; review changed files/diffs and all edge cases. Browser interactions remain owner-side Codespace verification unless an actual browser tool is available.

UX-1 homepage/header correction is implemented and CI verified in run 46251963051 (install, lint, typecheck, build); full shop directory/profile and seller onboarding remain unimplemented.

### DEMO-1 verification record
- Code commit: `39ec1b8649f9a22fe4239cc289b140efc9d97abd`.
- GitHub Actions run `46250986602`: install, lint, typecheck and build all succeeded. Build output includes `/products` and `/products/[slug]`.
- Dataset self-checks are included in the module and the successful CI build completed without throwing.
- Browser-level checks in the owner's Codespace remain pending; CI does not prove every user interaction works in a real browser.

## UX-2 — Complete synthetic shop directory (owner-authorized 2026-11-29)
| Exact path | Purpose | Status |
|---|---|---|
| src/app/shops/page.tsx | Search all 45 synthetic shops by shop/seller, paginate 15 per page, show listing counts, empty state and filtered catalogue links | complete; CI verified (run 46252128856) |
| src/components/site-header.tsx | Route Shops navigation to /shops | complete; CI verified (run 46252128856) |
| src/app/page.tsx | Add a visible Browse all shops link from homepage shop discovery | complete; CI verified (run 46252128856) |

Shop cards link to the existing catalogue filtered by shop. Individual shop profile pages, verified business profiles and seller onboarding are not implemented. The directory must not be represented as real business data. GitHub Actions run 46252128856 passed install, lint, typecheck and production build for shop directory commit 78333ca813e807f8151b9bdb121cfb19bba5820d. The homepage category expansion commit 6539beb8e7a0457a8dd18a856c032790f46945b8 passed all four checks in run 46252224262.

## UX-3 — Category browser restoration (PR #2 merged; PR #1 closed as superseded)
| Exact path | Purpose | Status |
|---|---|---|
| src/app/categories/page.tsx | Category sidebar and product-type browse grid for current synthetic taxonomy | present on main; CI verified; browser/visual acceptance pending |
| src/components/site-header.tsx | Route Categories to category browser | main now routes Categories to `/categories` through PR #2 |
| src/app/globals.css | Category browser responsive styling | present in PR #1 PR branch; current main CSS does not contain the category-browser styles |
| docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md | Record menu registry, navigation admin, homepage discovery and acceptance requirements | updated; owner-directed |
| docs/PROJECT_MANIFEST.md | Record merged category code and next menu audit | updated |
| docs/MASTER_STATE.md | Correct current routes, limitations and next step | updated |
| docs/BATCH_LOG.md | Record evidence and limitations for merged category browser and blueprint update | updated |

The category browser currently uses symbolic marks rather than the reference product imagery. Do not describe it as visually complete. Next UI work must audit and implement menus as a coherent system against Blueprint sections 3, 4, 9, 24 and 25; every visible item needs a valid destination/action and the full eligible category/shop directories must remain accessible.

## Current-main reconciliation — historical finding superseded (2026-11-29)

The earlier audit correctly found that main did not contain the category page and that PR #1 was open. PR #2 subsequently restored the owner-approved category-browser code on the current main base and merged it at 464b365e87e4869ab3fb7aac8b87fa3064b19ec5. Main now includes the category page, header route, responsive styles, truthful footer and npm ci CI update. Final focused-head CI run 46261452354 passed install, lint, typecheck and production build. Browser/visual acceptance remains pending.

## Owner requirements supplement — documentation path

| Exact path | Purpose | Status |
|---|---|---|
| docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md | Expanded 40-section owner requirements and process reference: journeys, taxonomy, product/listing model, seller operations, homepage/menu/admin workflows, finance, search, APIs/jobs, data governance, accessibility, reliability, markets, traceability and readiness | expanded and committed; target requirements only, not feature implementation |

The owner supplement is required reading before planning any future Manticore implementation. Related docs updated with references: PROJECT_SPEC, ARCHITECTURE, ARCHITECTURE_DECISIONS, DATA_MODEL, API_CONTRACTS, DEPENDENCY_MAP, QA_CHECKLIST, SECURITY_CHECKLIST, RELEASE_CHECKLIST and BUILD_ROADMAP_AND_PROMPTS. This is documentation scope only; no application code paths or dependencies were added.


## Expanded owner requirements document — 2026-11-29

`docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` was expanded from the initial 20-section consolidation to 40 sections after owner review. It incorporates the supplied roadmap Markdown, 18-page PDF, international marketplace/Admin Control Center brief, category screenshot and `ROBUST_MARKETPLACE_ARCHITECTURE_V2.md`. The expanded content adds detailed customer journeys, product/variant/listing separation, seller portal operations, broader category examples, homepage completeness, navigation registry and validation, admin workflows, money/promotion integrity, search/location, API/event/job reliability, data governance, accessibility, operations, B2B/market activation, definition of done, traceability and glossary. It remains a target requirements document; no application path or feature status is promoted by this documentation change.


## Operational addendum 41 registered — 2026-11-29

`docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Section 41 is a required specification before implementation of stateful commerce, inventory reservation, payments/webhooks, finance/settlement, ads billing, AI search, media, localization, privacy or production CI. No application paths are authorized by this documentation update. Proposed defaults (including reservation TTL and performance targets) require explicit owner/provider/market approval before production; manifest remains the exact-path gate.


## Lifecycle actor matrix registered — 2026-11-29

Section 42 of `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` defines baseline order, cancellation, fulfillment, delivery, return/refund and payout transitions with permitted actors and invariant checks. It is a target contract; no app implementation is authorized by this documentation update.


## Wallet feature requirements registered — 2026-11-29

Owner explicitly requested a wallet feature for Manticore. The wallet is now included in the target product requirements and supporting domain/API/security/QA documents. Customer wallet, seller earnings/payout wallet, promotional-credit separation, ledger, wallet checkout/refunds, finance reconciliation and admin controls are planned. This is documentation scope only; no wallet code path or dependency is authorized by this entry. Exact implementation paths must be proposed and approved in a later manifest batch, after legal/provider/accounting decisions and ledger contracts.


## Full platform capability inventory registered — 2026-11-29

Owner supplied a detailed target inventory for Admin Control Center, Seller Portal, Customer Storefront, international marketplace and cross-cutting technical foundations. It is now registered in Section 44 of `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` and cross-referenced in domain/API/security/QA/dependency controls.

This is a requirements-only update. It does not authorize broad implementation or alter existing exact-path rules. Current code remains a synthetic storefront foundation. The next code batch must reconcile the live repository, current manifest and roadmap, then propose a small exact-path scope (1–3 files) with tests and self-review. All features in the inventory remain target scope unless explicitly marked implemented with evidence.



## Additional platform completeness requirements — Section 45

The owner-requested Section 45 in `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` supplements Section 44 with product identity/offer governance, pricing integrity, trust/risk operations, B2B procurement, support SLAs, safe bulk data jobs, feature/release governance, API lifecycle, disaster recovery/service objectives, event/analytics governance, seller offboarding and launch readiness. These are target requirements only. They do not authorize application paths, dependencies, integrations or live activation; exact-path scope and the 1–3 file implementation batch rule remain in force.



## Detailed acceptance checklist — Section 46
Section 46 of docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md refines Sections 44–45 into the 31 Admin module acceptance inventory, admin shell states/authorization, Seller/Customer/International acceptance details, and cross-cutting acceptance evidence. It is requirements-only and does not authorize app paths, dependencies, provider activation or live operations. Exact manifest path approval remains required.


## Repository-wide acceptance traceability — 2026-11-29
| Exact path | Purpose | Status |
|---|---|---|
| docs/REQUIREMENTS_TRACEABILITY.md | Trace the canonical Sections 1–66 requirements to domain groups, dependencies, acceptance evidence and implementation status | current ledger; requirements are not implementation evidence |

The owner requested a repository-wide reassessment against the detailed Admin/Seller/Customer/International/Cross-cutting checklist. Section 46 already records the detailed requirements. This traceability ledger makes their implementation status and evidence explicit across the repository. It does not approve app-code paths, database migrations, dependencies, provider credentials, live payments/wallet, tax/legal decisions or market activation. Every feature remains unimplemented unless code and acceptance evidence are explicitly recorded.


## Current focused work — post-merge status (2026-11-29)

PR #2 from audit-current-focus-2026-11-29 merged to main at 464b365e87e4869ab3fb7aac8b87fa3064b19ec5. Main includes the category page, responsive styles, header Categories route, footer dead-link removal and CI npm ci/cache change. Final focused-head CI run 46261452354 passed install, lint, typecheck and production build. Exact paths are approved and merged; browser/visual testing in Codespaces remains pending. The category browser is synthetic demo functionality, not production taxonomy or shop/product data.

Next application focus: database/server foundation; then auth/session/RBAC/ownership, taxonomy/product/variant/offer/media, seller/shop verification, listing/inventory, deterministic search and AI validated intent. Continue 1–3 code files per batch. Wallet, ads, integrations, B2B and international activation remain gated.


## Section 47 requirements and phase gate update (2026-11-29)
Section 47 in WEBSITE_REQUIREMENTS_AND_PROCESS.md is approved requirements-only scope: cross-border DDP vs recipient-paid import charges/Incoterm and customs data/docs; reverse logistics; regional payment rails/mandates and country-specific address/tax-ID validation; period close/locks and settlement exception queues; IP/brand/recall; scoped support access and WAF/bot/rate controls; seller warehouses/carrier labels/manifests/tax documents/role templates; customer invoices/documents/address continuity/returns/notification controls; optional fleet/POD/RTO/tracking ingestion; explicit Phase 1 pilot vs Phase 2 gated vs enterprise target; and owner open decisions. No app path, schema migration, provider, dependency, or live feature is authorized by Section 47. Before implementation, add exact paths and tests to this manifest and reconcile with current tree. Phase 1 may use documented/audited manual operations; gated modules stay disabled until approvals.


Section 47.11 additionally specifies market/lane export-control and sanctions screening, product safety certification and lot/recall traceability, marketplace consumer disclosures (seller/platform roles, ranking/sponsored placement, total price and rights), chargeback representment evidence/deadlines, seller risk/liability and market-specific statutory reporting. Requirements only; exact implementation paths/tests need future manifest approval.


## Section 48 owner requirements and documentation sync (2026-11-29)
- Requirements source: `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` §48. No new application paths are authorized by this requirements batch; no schema, dependency, credential, provider or live market/payment capability is approved.
- Follow-up implementation must add exact paths to this manifest before coding and remain within the small, reviewed code-batch protocol. Section 48 Phase 1 acceptance is limited to the approved pilot market and owner decisions; later cross-border/advanced capabilities remain gated.


## Section 48 review refinement — 2026-11-29
The Section 48 review adds 48.15 (cross-border delivery-term/landed-cost quote snapshot and expiry) and 48.16 (provider-aware checkout partial-failure/reconciliation). It also clarifies refund eligibility against captured/provider-permitted funds separately from provider settlement and seller payout. Requirements-only; no implementation paths or capabilities authorized.


## Section 48.17 governance addition
Section 48.17 is requirements/process guidance only. It does not authorize application paths, schema, dependencies, providers, credentials or live market/payment capabilities. Future code must first receive exact manifest path approval and pass the existing reviewed-batch protocol.

## Section 49 operational hardening — documentation-only (2026-11-29)
Canonical source: docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md §49.1–49.7. Supporting controls synchronized in MASTER_STATE, BATCH_LOG, QA_CHECKLIST, SECURITY_CHECKLIST, ARCHITECTURE_DECISIONS, DEPENDENCY_MAP, RELEASE_CHECKLIST and REQUIREMENTS_TRACEABILITY. No application source, schema, dependency, provider, credential, live-money or market-activation paths are approved or changed. Requirements remain target/market-gated until exact paths, decisions and acceptance evidence are approved.


## Superseding current-main and requirements audit snapshot — 2026-11-29

This is the latest reconciliation record and supersedes earlier statements in this manifest that describe the category browser as absent/open or the canonical requirements as ending at an earlier section. Older entries are retained as historical audit records.

- Current application baseline: synthetic storefront demo only. Existing routes and fixture-backed behavior are documented in `docs/MASTER_STATE.md`; production marketplace domains remain not implemented.
- The category-browser route and responsive styles are present on `main` following focused merge commit `464b365e87e4869ab3fb7aac8b87fa3064b19ec5`; CI run `46261452354` passed install, lint, typecheck and build. Browser/visual acceptance remains pending.
- Canonical owner requirements: `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 1–66. Current-domain closure audit Section 66 is requirements/governance only; it does not approve application paths.
- Traceability ledger now covers Sections 50–66 and records those capabilities as specified/not implemented unless later code/test evidence exists. Final traceability sync commit: `e0df5dba72c27e949edb92d331df2822925b4bc9`.
- The requirements/traceability updates did not authorize live-money or market activation. The current owner instruction separately authorizes the exact DB-1/DB-2 foundation paths listed above; no other application paths are implicitly approved.
- Before the next code batch, reconcile the exact next 1–3 manifest-approved paths, dependencies, acceptance tests, rollback and current branch/CI; update statuses only from observed repository/test evidence.



## Current-domain audit documentation sync completed — 2026-11-29

Latest canonical requirements closure commit: `688362490fd8e1f89f7c7dd4e6a1feb2bbdc5905`. Supporting documentation has been synchronized: `REQUIREMENTS_TRACEABILITY.md`, `MASTER_STATE.md`, `QA_CHECKLIST.md`, `SECURITY_CHECKLIST.md`, `RELEASE_CHECKLIST.md`, `DEPENDENCY_MAP.md`, `ARCHITECTURE_DECISIONS.md`, `API_CONTRACTS.md`, `DATA_MODEL.md` and `BATCH_LOG.md`. This is documentation-only. No new application-code paths or live services are approved. The next batch still requires fresh repository/branch/test inspection and exact path approval.


## Current build-start authorization and exact-path batches — 2026-11-29

This section supersedes earlier manifest statements that said no next batch was authorized or that the category browser was absent/open. Closed unmerged PRs are not pending merge work; inspect their requirements/code for content already incorporated on `main` before reopening or duplicating anything.

### DEV-ENV-1 — local development bootstrap (owner-authorized)
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `.nvmrc` | Pin the supported development Node.js major to Node 24 LTS | Codespaces and CI use the same major; Node 24 is an LTS release | complete |
| `.env.example` | Document local-only MongoDB connection and container variables without secrets | Copyable; no production credentials; `.env` remains ignored | complete |
| `compose.yaml` | Reproducible local MongoDB 8.0 service | localhost-only port binding, healthcheck, persistent named volume, clearly development-only credentials | complete; Compose config verified in CI |

### CI-ENV-1 — verify the new local environment and runtime
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `.github/workflows/ci.yml` | Use `.nvmrc` and validate Compose configuration before existing install/lint/typecheck/build checks | CI run 46275994101 passed on Node 24 and Compose config | verified |

### DB-1 — first server foundation batch (approved after DEV-ENV-1/CI-ENV-1)
| Exact path | Purpose | Dependencies | Acceptance | Status |
|---|---|---|---|---|
| `package.json` | Add Mongoose, Zod and test scripts/dependencies when installed | current lockfile and Node 24 | scripts resolve and no unused dependency | approved; dependency install/lock update required |
| `package-lock.json` | Record exact dependency graph | `npm install` in Codespaces | `npm ci` succeeds with committed lock | approved; generated by npm, not hand-edited |
| `src/lib/server/env.ts` | Server-only typed environment validation for MongoDB and app configuration | Zod, server-only boundary | missing/invalid configuration fails clearly; secrets never enter client bundle | approved |

### DB-2 — database connection batch (after DB-1)
| Exact path | Purpose | Dependencies | Acceptance | Status |
|---|---|---|---|
| `src/lib/server/db.ts` | Mongoose connection lifecycle/singleton for development and server runtime | DB-1 env module, Mongoose | no duplicate hot-reload connections; safe errors; connection tested against local Compose | approved |

No seller/customer/admin, payment, wallet, payout, advertising, external integration, legal compliance or live-market feature is authorized by these bootstrap batches. Those remain staged behind their domain dependencies and owner/provider/legal/accounting gates. Keep code batches to 1–3 files and update actual evidence after CI/test results.


## Owner requirements update — 2026-11-29 (Sections 67–68)
- Canonical requirements now extend through Sections 1–68. Section 67 integrates international market/consumer protection, customs/landed cost, regional payments/address schemas, financial close, IP/recalls, support/WAF/AI budgets, export controls/reporting, seller warehouse/carrier/staff/risk/bulk operations, customer documents/returns/consent/guest carts/alerts, deterministic pricing/refunds, payment failure invariants and migration recovery.
- Section 68 reconciles the current taxonomy reference and QA count: Section 51 exists on current canonical main; Section 17 has 17 gates (16 foundational + expanded gate 17). Historical 16-gate source wording is provenance only.
- Requirements/QA/traceability documentation updates do not authorize implementation paths or activate Phase 2. Existing exact-path manifest rules and 1–3-file code batches remain in force.
- Before next code batch: re-read Section 47.10 owner decision checklist; audit exact paths/dependencies/acceptance tests; update traceability with specific IDs and manifest paths. Unresolved decisions block affected capability.
- Current code remains synthetic demo. No Section 67 feature is implemented by this documentation update.


## DOC-INTL-TRACE-2 — international requirement ID and QA evidence correction (2026-11-29)
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` | Correct overlapping new IDs and preserve unique global ID namespace | Existing ADM/INT module IDs retained; new market/payment identifiers are unique and documented | complete |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Replace colliding IDs and expand all 17 QA gates into individual rows | No duplicate table IDs; each QA gate has a distinct acceptance criterion and evidence state | complete |
| `docs/QA_CHECKLIST.md` | Add gate-by-gate execution/evidence tracking | All 17 gates independently marked pending until tests run | complete |
| `docs/PROJECT_MANIFEST.md` | Record exact paths and this documentation-only batch | This batch authorizes only the listed documentation paths | complete |
| `docs/MASTER_STATE.md` | Record correction and current implementation/test limitations | No feature or test marked implemented without evidence | complete |
| `docs/BATCH_LOG.md` | Record change, self-audit and verification limits | Exact commit and no-app-test limitation recorded | complete |

This batch does not authorize application source, schemas, migrations, provider integrations, live payments or market activation.

Self-review status: documentation edits and ID uniqueness checks are complete; latest CI status must be checked separately. No production feature status changes.


## DOC-OPS-READINESS-1 — pilot reliability, operations and release evidence (2026-11-29)
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` | Add Section 69: operational readiness, backup/restore, incident response, observability, release safety and pilot exit criteria | Owner-approved RPO/RTO/SLO/thresholds; clear test evidence and stop conditions | complete |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Add unique OPS-04…OPS-09 rows mapping operational readiness to evidence | IDs unique; exact test/runbook/approval evidence defined | complete |
| `docs/QA_CHECKLIST.md` | Add Section 69 supplemental operational acceptance checklist | Each item remains pending until executed and recorded | complete |
| `docs/RELEASE_CHECKLIST.md` | Add release evidence gate for Section 69 | No launch without restore/incident/release/monitoring/pilot sign-off | complete |
| `docs/BUILD_ROADMAP_AND_PROMPTS.md` | Place operational readiness and pilot exit evidence before launch/market activation | Roadmap reflects dependencies and phase-safe gates | complete |
| `docs/PROJECT_MANIFEST.md` | Record exact-path authorization for this documentation batch | Only listed documentation paths changed | complete |
| `docs/MASTER_STATE.md` | Record current requirement scope and implementation/test limits | No production readiness claimed | complete |
| `docs/BATCH_LOG.md` | Record edits, self-audit, CI and evidence limitations | Exact commits and checks recorded | complete |

This batch authorizes documentation only. It does not authorize source-code changes, market activation, live provider configuration, or production release.

Self-review: Section 69, OPS-04…OPS-09, QA, release checklist and roadmap references were verified; no duplicate traceability IDs were found. Latest CI is still pending at this point. Documentation-only; no operational capability is implemented by this batch.


## DOC-REVISION-2 — owner revision review, pilot detail and active gate reconciliation (2026-11-29)
Owner explicitly requested review and integration of the latest detailed requirements revision. Approved exact documentation paths only; no application code, provider, market activation or live-money capability is authorized by this batch.
| Exact path | Purpose | Acceptance / scope | Status |
|---|---|---|---|
| `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` | Integrate only verified deltas from the latest owner revision; preserve existing Sections 39, 41.7, 43, 46.8, 47.9–47.12, 48.1–48.17, 67 and 69; add explicit pilot/evidence clarifications where missing | No duplicate section or contradictory policy; requirements-only; all owner decisions remain gated | approved |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Correct active gate count; map pilot-critical evidence and revision clarifications to existing unique IDs or approved new IDs | No duplicate IDs; requirements status is not implementation status | approved |
| `docs/QA_CHECKLIST.md` | Reconcile 17-gate wording and add explicit Phase 1 pilot acceptance checks from the revision | Each applicable check remains pending until evidence is recorded | approved |
| `docs/RELEASE_CHECKLIST.md` | Correct stale 16-gate release wording and require the Phase 1 pilot evidence package | No launch readiness inferred from CI or documentation | approved |
| `docs/BUILD_ROADMAP_AND_PROMPTS.md` | Correct active references to 16 gates; retain source PDF's older count only as historical provenance | Phase boundary references Section 47.9; current controls govern | approved |
| `docs/MASTER_STATE.md` | Record verified latest-main snapshot and this documentation-only batch | Current branch/commit/CI verified separately; no feature implementation claim | approved |
| `docs/BATCH_LOG.md` | Record actual paths, commits, self-audit and CI limitations | Documentation-only, no app tests claimed | approved |
| `docs/PROJECT_MANIFEST.md` | Authorize this exact documentation batch | No other paths authorized | complete |

Batch limit: documentation files are updated sequentially in small commits; each update is inspected before the next dependent update. No code paths are approved.


## DOC-REVISION-2 closure — 2026-11-29
| Exact path | Completion record | Status |
|---|---|---|
| `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` | Section 70 added; existing owner revision details mapped to Sections 39, 41.7, 43, 46.8, 47.9–47.12, 48.1–48.17, 51 and 67–69 | complete; requirements-only |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Corrected active gate heading to 17; added eight unique `REV70-*` rows | complete; no duplicate IDs in the new rows |
| `docs/QA_CHECKLIST.md` | Added Section 70 acceptance checks; all remain pending execution | complete; tests not executed |
| `docs/RELEASE_CHECKLIST.md` | Corrected stale 16-gate wording; added pilot evidence conditions | complete; release not approved |
| `docs/BUILD_ROADMAP_AND_PROMPTS.md` | Updated current gate count and Sections 1–70; source PDF 16-gate count retained as historical | complete |
| `docs/MASTER_STATE.md` | Recorded audit snapshot and honest CI status | complete; snapshot is dated context |
| `docs/BATCH_LOG.md` | Recorded exact commit sequence and self-audit | complete |

Self-review: exact approved paths were updated only. No application path, package/dependency, provider, schema, migration or live-market activation was authorized. Final-head CI must be checked after this manifest commit.


## DB-3A — minimal category persistence model (2026-11-29)

This batch authorizes only a server-side category schema and isolated schema-validation tests. It does not implement recursive category services, cycle detection beyond direct self-parent validation, category APIs/pages, public database reads, migrations, attribute inheritance, market/locale rules or taxonomy administration. Categories default inactive so this foundation cannot publish records by accident.

| Exact path | Purpose | Dependencies | Acceptance | Status |
|---|---|---|---|---|
| `src/lib/server/models/category.ts` | Define the initial Mongoose Category model with name, globally unique slug, optional parent reference, description, non-negative display order and inactive-by-default status | Existing Mongoose/server-only foundation; no new dependency | Strict server-only schema; required/format/range validation; parent reference; index declarations; no client import | complete |
| `src/lib/server/models/category.test.ts` | Unit-test schema validation without connecting to MongoDB | Node test runner, tsx, Mongoose already installed | Valid category passes; missing name, malformed slug, negative order and direct self-parent fail; no network/database needed | complete |
| `package.json` | Add a dedicated schema-test script without changing the existing DB runtime test | Existing Node 24/tsx scripts | `npm run test:models` runs category tests without requiring `.env` or MongoDB | complete |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Map CAT-01/CAT-02 to this limited schema foundation and explicitly mark remaining recursive/service capabilities unimplemented | CAT-01/CAT-02 registry | No full CAT requirement marked complete; exact paths and pending deeper tests recorded | complete |
| `docs/MASTER_STATE.md` | Record the approved category-model scope and limitations | Current main and manifest | No production taxonomy or public category data claimed | complete |
| `docs/BATCH_LOG.md` | Record implementation, self-review and observed checks for DB-3A | Actual code/test/CI evidence | Only verified results recorded | complete |

Acceptance is limited to model-level validation and static checks. CAT-01 cycle/resource safeguards and CAT-02 recursive attributes, eligibility, seller forms, filters, SEO and sitemap remain blocked for later service/API batches with their own exact-path approval and acceptance tests.


## CI-DB-3A — execute isolated category model tests in CI (2026-11-29)
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `.github/workflows/ci.yml` | Run the isolated `test:models` command during CI before type-check/build | CI executes category schema tests without a local `.env` or MongoDB service; failures block the workflow | verified |

This CI change verifies only the category schema's model-level tests. It does not verify database persistence, recursive category service behavior, migrations, public routes or production taxonomy readiness.


DB-3A verification evidence: CI run `46291305569` passed install, lint, isolated model tests, type-check and production build for code commit `72cb733d104e8cccdc1f7b2301294576b3f4806a3`. This does not verify DB persistence, migrations, recursive taxonomy services or public route integration.


## DB-3B — safe depth-independent category tree utility (2026-11-29)

This batch adds a pure server-side utility for constructing and validating a tree from a bounded flat category snapshot. It does not query MongoDB, expose APIs, publish categories or replace the synthetic storefront.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/server/services/category-tree.ts` | Build a category tree from stable IDs and parent IDs using iterative linking/cycle detection; sort roots/children deterministically; require an explicit node budget | No fixed depth or sibling cap; reject duplicate IDs, missing parents, self/ancestor cycles and node-budget overflow; iterative traversal avoids recursion-stack depth failure | complete |
| `src/lib/server/services/category-tree.test.ts` | Test tree correctness, invalid graph rejection, deterministic ordering, large depth and node-budget behavior without MongoDB | All tests are isolated and run in CI; test depth is evidence, not a product maximum | complete |
| `package.json` | Include category-tree tests in the existing `test:models` script | Existing CI test step runs both schema and tree tests | complete |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Record CAT-01 tree utility as a partial implementation with exact paths and limitations | CAT-01/CAT-02 remain incomplete; no persistence/API claim | complete |
| `docs/MASTER_STATE.md` | Record DB-3B scope and current synthetic storefront boundary | No production category browsing claimed | complete |
| `docs/BATCH_LOG.md` | Record exact changes, self-review and actual CI evidence | No unobserved test result claimed | complete |

No category API, DB repository, migration, admin taxonomy UI, category attribute inheritance, eligibility rules, locale/market scope or SEO/sitemap behavior is authorized by DB-3B.


DB-3B verification evidence: CI run `46291581808` passed install, lint, category model/tree tests, type-check and production build for final code commit `cb28ec07c7ba25a8900e078145415935783dae30`. This validates the pure tree utility only; it does not establish database/API or storefront integration.


## DB-3C — bounded read-only public category tree service (2026-11-29)

This batch authorizes a server-only read service over the existing Category model. It reads a bounded category snapshot, validates the parent graph with the DB-3B utility, and returns only active categories whose entire ancestor chain is active. It does not write records, seed data, expose an API/route, change the synthetic storefront, or implement category administration/attributes/market eligibility.

| Exact path | Purpose | Dependencies | Acceptance | Status |
|---|---|---|---|---|
| `src/lib/server/services/category-service.ts` | Query a bounded category snapshot and build the active public tree | Existing Category model, DB-3B tree utility and DB connection foundation | Server-only; explicit positive node budget; fetch at most budget + 1; reject overflow/invalid graph; inactive nodes and their descendants are omitted; deterministic tree | complete |
| `src/lib/server/services/category-service.test.ts` | Isolated service/query tests using a stubbed Mongoose query chain | Node test runner and existing test infrastructure | Verify query fields/limit, active ancestor visibility, deterministic output and node-budget rejection without requiring .env/MongoDB | complete |
| `package.json` | Include category-service tests in `npm run test:models` | Existing `test:models` CI step | CI executes the service tests; no new dependency | complete |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Record CAT-01 service scope as partial and state integration limits | CAT-01/CAT-02 registry | No CAT requirement marked complete; no DB persistence/route claim without integration evidence | complete |
| `docs/MASTER_STATE.md` | Record DB-3C scope and next integration dependency | Current main and actual CI evidence | Synthetic category page remains unchanged; limitations explicit | complete |
| `docs/BATCH_LOG.md` | Record exact implementation, self-review and observed checks | Actual code/test/CI evidence | No unobserved test result claimed | complete |

Batch limit: two new service/test files plus one package-script update. No workflow, route, schema, migration, seed, admin or storefront file is authorized. The isolated test stubs the query chain and is not proof of live MongoDB persistence; a separate DB integration/CI batch is required before route integration.

DB-3C code verification: CI run `46291972210` passed install, lint, category model/tree/service tests, type-check and production build for commit `2f177484499f9f57918806bed319990607bbd2b3`. This verifies the isolated service/query tests, not a live MongoDB integration or public route.


## DB-3D — MongoDB category service integration test (2026-11-29)

This batch authorizes an isolated integration test against a disposable MongoDB 8.0 service in GitHub Actions. It proves that the Category model persists records and the DB-3C service reads and filters them through Mongoose. The test must fail closed unless its URI targets loopback and the dedicated `manticore_test` database. No local/production database is touched by CI; no public route is connected.

| Exact path | Purpose | Dependencies | Acceptance | Status |
|---|---|---|---|---|
| `src/lib/server/services/category-service.integration.test.ts` | Persist a small fixture set in an isolated test database and verify the service result | Existing Mongoose model, DB connection helper, DB-3C service | Loopback + dedicated test DB guard; unique test slugs; cleanup; verifies active ancestor visibility and real query execution | complete |
| `package.json` | Add a separate `test:integration` script | Existing Node 24/tsx | Script runs integration test only when `MONGODB_URI` is explicitly supplied | complete |
| `.github/workflows/ci.yml` | Add ephemeral MongoDB 8.0 CI service and run integration test with CI-only credentials/database | GitHub Actions service container | Health-checked service; no repository secrets; integration tests run before type-check/build; all workflow steps pass | complete |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Record CAT-01 persistence/service integration evidence | CAT-01 | Still partial; no route or production readiness claim | complete |
| `docs/MASTER_STATE.md` | Record DB-3D scope and verification limits | CI and actual changed files | Dedicated test DB only; synthetic public route unchanged | complete |
| `docs/BATCH_LOG.md` | Record exact implementation, review and CI evidence | Actual CI result | No unobserved result claimed | complete |

Batch limit: one new integration test plus package-script and CI-workflow updates (three code/config files). No migration, seed, API, route, production connection or public category-page replacement is authorized.

DB-3D verification: CI run `46292255872` passed all workflow steps, including MongoDB 8.0 integration, lint, model tests, type-check, production build and container teardown for commit `33a700c6315ae63dad115d982d14487961fccb39`. This proves the dedicated CI test database integration only; production persistence and route acceptance remain unverified.


## DB-4A — guarded local synthetic category seed (2026-11-29)

This batch adds an explicit opt-in seed command for the existing synthetic demo categories only. It is restricted to a loopback MongoDB host and the exact local development database name `manticore`; the operator must also pass an explicit confirmation flag. The seed is idempotent and upserts the existing demo category names/slugs/order, marking them active only in this local synthetic dataset. It does not seed products, sellers, shops, orders or offers, and does not change the public category page.

| Exact path | Purpose | Dependencies | Acceptance | Status |
|---|---|---|---|---|
| `src/lib/server/scripts/seed-demo-categories.ts` | Guarded idempotent seed command and seed operation builder | Existing synthetic `demoCategories`, Category model and DB connection | Require explicit `--confirm-demo-seed`; allow only `mongodb://` loopback host and database `manticore`; reject remote/SRV/wrong database; upsert only known demo slugs; label seeded descriptions synthetic | complete |
| `src/lib/server/scripts/seed-demo-categories.test.ts` | Test seed data integrity and target guard | Node test runner | Unique valid slugs; deterministic order; confirmation/host/database guard cases | complete |
| `package.json` | Add `seed:demo-categories` command and run seed tests in `test:models` | Existing Node/tsx test setup | Command still requires the explicit confirmation argument; tests run in CI without MongoDB | complete |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Record local demo seed as development-only evidence | CAT-01 partial status | No production taxonomy, route or CAT-01 completion claim | complete |
| `docs/MASTER_STATE.md` | Record DB-4A scope and safe usage boundary | Exact implementation and CI evidence | Local synthetic data only; public route remains unchanged | complete |
| `docs/BATCH_LOG.md` | Record implementation, self-review and actual CI result | Actual tests and CI | No unverified outcome claimed | complete |

Batch limit: two new script/test files plus one package-script update (three code/config files). No public route, API, migration, admin UI, production seed, category deletion or product/listing seed is authorized. Existing local records sharing one of the demo slugs will be updated to the approved synthetic demo values when the command is explicitly run.

DB-4A CI verification: run `46292695682` completed successfully for package-script commit `c10f0ee2abf75076a0df982e5317f234cea83436`; install, lint, model/seed tests, MongoDB category integration, type-check, production build and service teardown passed. Seed tests validate fixture shape and target guard. The command's actual upsert against a local development database has not been run by the owner; no local data change is claimed.


## DB-4B — local database category browser integration (2026-11-29)

This batch connects the existing category browser to the guarded local development category tree only. Database reads are opt-in through `MANTICORE_CATEGORY_DB_READS=true` and must target a loopback MongoDB host and exact `manticore` database. Without the flag, with an empty category tree, or when the local DB is unavailable, the page keeps the existing clearly labeled synthetic category navigation. Product-type tiles and catalogue results remain synthetic.

| Exact path | Purpose | Dependencies | Acceptance | Status |
|---|---|---|---|---|
| `src/lib/server/services/category-page-data.ts` | Provide safe category-page navigation data from local DB or synthetic fallback | DB-3C read service, DB-4A local seed, existing demo fixture | Opt-in flag; local-loopback + `manticore` URI guard before DB imports; bounded read; flatten valid active tree; fallback on empty/error; return source indicator; no remote/production read | complete |
| `src/app/categories/page.tsx` | Render category navigation using page-data helper while preserving synthetic product-type tiles | Existing category page, helper and styles | DB category names/slugs appear only when local read is enabled and populated; disclose local DB categories and synthetic product types; fallback remains labeled; unknown DB category does not falsely show another category's product types | complete |
| `src/lib/server/services/category-service.test.ts` | Test DB-read feature flag/URI guard and fallback behavior | Existing `test:models` script | Disabled flag never reads DB; only loopback `manticore` is accepted; remote/SRV/wrong DB rejected; synthetic fallback deterministic | complete |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Record limited local category browser integration | CAT-01 remains partial | No live taxonomy/publication/admin/production claim | complete |
| `docs/MASTER_STATE.md` | Record local-only route behavior and run instructions | Exact implementation and CI | Synthetic products remain unchanged; production read flag stays off | complete |
| `docs/BATCH_LOG.md` | Record exact changes, review and CI evidence | Actual checks | No unverified local database/browser result claimed | complete |

Batch limit: two new/modified application files plus one existing test file (three code files). No `.env`, migration, API, admin route, public production DB connection, product/listing seed or live category publication is authorized.


## NAV-1 — align customer header menu with approved navigation blueprint (2026-11-29)

This correction updates the existing customer header navigation to follow the homepage-led marketplace blueprint and removes the redundant top-level Products destination. It keeps only destinations that currently work in the synthetic demo: Categories, All Shops, Brands, catalogue search and the seller-interest section. Offers are omitted until real active campaigns exist; Account, Orders and Cart are omitted until their workflows exist. No dead links or false menu capabilities are added.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/components/site-header.tsx` | Update desktop and mobile header navigation labels/destinations and search/menu behavior | Homepage-led nav; All Categories points to `/categories`; All Shops to `/shops`; Brands to homepage brand section; catalogue remains accessible through search and mobile menu; mobile bottom bar provides Home/Categories/Search/Shops/Sell; Search focuses the header input; unsupported offers/account/orders/cart are not shown; keyboard-accessible menu closes after navigation | in-progress |
| `src/app/globals.css` | Update responsive header/menu presentation only as needed | Desktop/tablet/mobile layouts, visible focus, no horizontal overflow, menu toggle accessible; preserve existing visual system | in-progress |
| `docs/MASTER_STATE.md` | Record menu correction and scope boundary | No unsupported workflow claimed | approved |
| `docs/BATCH_LOG.md` | Record changes, self-review and CI evidence | Actual results only | approved |

Batch limit: two application files. No new route, account/cart/order workflow, live offers, market selector or backend capability is included. Those destinations remain gated until their real workflows and owner/provider decisions are ready.


## SHOP-DISCOVERY-2 — richer public shop directory cards (owner-authorized 2026-11-29)

Re-read the owner roadmap, marketplace operating blueprint (shop/business discovery §7), customer storefront requirements (CUS-01/CUS-04), current shop page and synthetic fixture. The current directory only shows shop/seller names and listing counts. This batch improves shop discovery using the existing synthetic fixture; it does not implement real business profiles or seller onboarding.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/sample-products.ts` | Add clearly synthetic public-facing demo shop description, test address/location and category-focus metadata to the existing 45 fixture shops | Each fixture is explicitly fictional; addresses are visibly test/demo addresses (not real businesses); category focus is derived from assigned published demo listings or clearly synthetic; no real phone, opening hours, verification, rating or business claim is fabricated | verified; CI run 46294883207 passed |
| `src/app/shops/page.tsx` | Enrich searchable shop directory cards with public demo address/location, description, seller identity, category focus and published synthetic listing count | Search covers shop/seller/address/location; pagination and URL search remain correct; empty state remains; shop card links remain valid; all content clearly marked synthetic; responsive/keyboard-accessible layout; no private seller data | verified; CI run 46294883207 passed |
| `src/app/page.tsx` | Show a concise location/detail snippet on homepage shop discovery cards and preserve Browse all shops access | Home cards use the same fixture fields; clearly disclose synthetic address/content; no unsupported action or trust signal | verified; CI run 46294883207 passed |
| `docs/MASTER_STATE.md` | Record exact scope, synthetic-data boundary and observed CI/browser state | No real shop profiles, seller onboarding or production directory claimed | in-progress |
| `docs/BATCH_LOG.md` | Record requirement review, self-review, changed paths and actual verification evidence | Only observed checks/results recorded | in-progress |

Batch limit: three application files. No new route, database shop model, migration, API, real seller contact data, shop verification, ratings/reviews, ordering, seller onboarding or production business-directory behavior is included. Future real shop address/contact/policy fields must come from owner-verified public shop records and be filtered by visibility/approval rules.


## SHOP-DISCOVERY-3 — readable responsive shop detail cards (2026-11-29)

The first shop-detail batch adds longer address, description and category-focus fields. The existing shared shop-tile styles were designed for a single-line teaser and would make the newly exposed information cramped. This follow-up is a separate one-file styling batch.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/globals.css` | Style enriched shop directory cards and homepage shop snippets with readable type, wrapping, alignment and responsive spacing | Address/description text wraps without truncation; directory card remains a clear clickable row/card; avatar and arrow do not compress; desktop/tablet/mobile grids remain usable; no horizontal overflow; existing theme and focus styles preserved | verified; CI run 46295013923 passed |

Batch limit: one application file. No data, route, backend, dependency or behavior change is included.


## SHOP-DISCOVERY-4 — compact shop directory cards (owner feedback 2026-11-29)

Owner reviewed the shop directory screenshot and reported the cards had become too large/tall. The previous cards displayed a repeated multi-sentence demo description and verbose synthetic address on every card. Keep useful public details while restoring a compact marketplace-card density.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/sample-products.ts` | Shorten fictional demo address text while retaining unit, test street/district, demo city and country | Addresses remain explicitly test/demo and cannot be mistaken for real addresses | verified; CI run 46295400348 passed |
| `src/app/shops/page.tsx` | Condense card content to shop name, seller, location/address, category focus and listing count/action; remove repeated long description from card body | Key address and shop details remain visible; demo disclosure remains prominent on page; search still indexes description; links/search/pagination/empty state preserved | verified; CI run 46295400348 passed |
| `src/app/globals.css` | Restore compact card sizing, tighter spacing and controlled line lengths; preserve responsive layout | Cards no longer grow from a long generic description; no text clipping of shop address; grid remains responsive; no horizontal overflow; avatar/arrow stable | verified; CI run 46295400348 passed |

Batch limit: three application files. No change to real-business data, database, routes, seller workflows or dependencies.


## A11Y-SHELL-1 — storefront shell accessibility foundation (owner frontend specification)

Implement a small Phase 0 shell baseline before expanding storefront functionality. Scope is limited to skip navigation, valid main landmark structure on homepage, visible keyboard focus, and minimum touch sizing for the existing mobile quick navigation. This does not claim full Phase 0 acceptance or full WCAG audit.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/layout.tsx` | Add keyboard skip link and stable main-content focus target without creating nested `<main>` landmarks | Skip link is first focusable page control; target receives focus; shared shell remains intact | approved |
| `src/app/page.tsx` | Wrap homepage sections in a semantic main landmark | Exactly one homepage main landmark; existing section IDs/links/content unchanged | approved |
| `src/app/globals.css` | Provide global visible focus indicators, skip-link presentation, and ≥44px mobile quick-nav targets | Keyboard focus is visible for links/buttons/form controls; skip link becomes visible on focus; mobile bottom-nav controls meet 44px target; reduced-motion behavior retained | approved |

Batch limit: three application files. No new routes, dependencies, service domains or feature claims. Full responsive, keyboard, contrast and screen-reader audits remain separate acceptance work.


## A11Y-SHELL-1 — storefront shell accessibility foundation

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/layout.tsx` | Add keyboard skip link and stable main-content focus target without creating nested `<main>` landmarks | Skip link precedes header; target is focusable; shared shell intact | verified; CI run 46296288773 |
| `src/app/page.tsx` | Wrap homepage sections in a semantic main landmark | One homepage main landmark; section IDs/content retained | verified; CI run 46296288773 |
| `src/app/globals.css` | Global focus visibility, skip-link presentation, ≥44px mobile quick-nav targets, and responsive header sizing | Keyboard focus visible; skip link visible on focus; touch targets ≥44px; header adjusted for tablet and 320px widths; reduced-motion retained | verified; CI run 46296288773 |

Batch limit: three application files. No new routes, dependencies or feature claims. Full responsive, keyboard, contrast and screen-reader audits remain outstanding.


## NAV-2 — storefront navigation registry and coherent menus (owner-authorized 2026-11-30)

Re-read the owner's frontend requirements Sections 1–4 and the complete Navigation Menus Specification Sections A–R. This batch applies the shared-registry rule to the currently implemented synthetic storefront only. It does not expose incomplete account, cart, order, offers, seller-portal or admin-portal workflows. Existing compact shop directory cards and their explicitly fictional addresses are preserved.

### NAV-2A — registry and storefront components
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/navigation/registry.ts` | Define typed, stable-ID navigation items and a shared implemented/enabled visibility filter for supported storefront surfaces | No dead destination; unimplemented items remain hidden; registry is consumed by header/footer; no authorization implication | verified; CI run 46299760133 |
| `src/components/site-header.tsx` | Use registry for header and mobile navigation; add a compact, horizontally scrollable category-family row sourced from current demo taxonomy; keep search and accessible menu behavior | Homepage-led header; category chips data-driven from fixture; catalogue searchable; mobile menu and bottom navigation keyboard-accessible; no fake offers/account/cart/orders/market selector; preserve skip-link and focus baseline | verified; CI run 46299760133 |
| `src/components/site-footer.tsx` | Render implemented footer discovery links from the shared registry and keep unsupported support/legal/seller destinations non-clickable/hidden | Footer links resolve to existing routes/sections only; no dead links; demo disclosure retained | verified; CI run 46299760133 |

Batch limit: three application files. No new route, dependency, seller/customer/admin workflow, account/cart/order action, live campaign, market selector, real business data or backend capability is authorized.

### NAV-2B — responsive menu presentation
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/globals.css` | Style category-family row, registry-driven header/footer links and revised mobile navigation | At 320–1920px design widths, no horizontal page overflow; category row scrolls within its own region; 44px touch targets; visible focus; reduced motion respected; existing compact shop cards unchanged | verified; CI run 46299760133 |

Batch limit: one application file. Browser visual, keyboard and screen-reader acceptance remains owner-side and must not be claimed from CI alone.

### NAV-2 documentation closeout
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `docs/MASTER_STATE.md` | Record current registry/menu scope and explicit unimplemented surfaces | No production marketplace or portal capability claimed | approved |
| `docs/BATCH_LOG.md` | Record changed paths, self-review, CI and owner-side verification limitations | Only observed evidence reported | approved |
| `docs/PROJECT_MANIFEST.md` | Record exact-path authority and actual status | Status updated only after code/CI evidence | complete |


## NAV-2D — recursive category navigation in the existing browser (owner-authorized 2026-11-30)

The NAV-2A registry/header/footer batch now exists on main. The complete owner navigation specification also requires recursive taxonomy navigation. Current category service already builds a bounded, cycle-checked tree with unlimited depth, but `category-page-data.ts` flattened it before the UI could preserve parent/child relationships. This follow-up exposes that existing safe tree to the category browser; it does not change the taxonomy model or enable production data.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/server/services/category-page-data.ts` | Preserve the existing category tree in page data while retaining flat compatibility data and synthetic fallback | Existing DB read guard and max-node bound remain; synthetic categories become root nodes; errors/empty DB still fall back; no unbounded traversal | verified; CI run 46299760133 |
| `src/app/categories/page.tsx` | Render recursive category navigation with nested children, selected category, URL-driven state, breadcrumb path and valid filtered-catalogue links | No fixed depth; parent/child hierarchy retained; every category has a valid route; selected path and breadcrumb agree; existing demo type/listing disclosure preserved; empty/error/fallback behavior remains honest | verified; CI run 46299760133 |

Batch limit: two application files. Existing category CSS path remains approved under NAV-2B for a separate presentation follow-up. No new route, taxonomy admin, publication workflow, schema, migration or production category source is authorized.


### NAV-2 status reconciliation — 2026-11-30
- Application code has been pushed to main through code head 597c74c6209d5b8b0bbe1e4b3c6a54284630511e. The shared registry, storefront header/footer, responsive styles and recursive category browser are in progress pending observed CI and owner-side browser checks.
- Documentation closeout files MASTER_STATE and BATCH_LOG are updated. No NAV-2 path is marked verified yet.
- A11Y-SHELL-1 CI run 46296288773 was observed successful; its three exact paths are now marked verified for CI scope only.


## NAV-2E — server-provided category families in the shared shell (owner-authorized 2026-11-30)

The category-family row must reflect the same taxonomy source as the category browser. The current client header still imports demo category fixtures directly, which would mismatch the local DB category browser when the existing guarded local-read switch is enabled.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/layout.tsx` | Load category page data on the server and pass only root family name/slug values to the header | Existing local DB opt-in/loopback/database guard and synthetic fallback reused; no DB connection unless existing flag permits; no private fields passed to client | verified; CI run 46299760133 |
| `src/components/site-header.tsx` | Render category row from the root family data supplied by the server shell; use registry destination for the logo/home link | Header row and category browser share one source; no direct fixture import in client component; logo destination/accessible name sourced from registry | verified; CI run 46299760133 |

Batch limit: two application files. No public production DB switch, new API, new schema, or market activation is authorized.


### NAV-2E status reconciliation — 2026-11-30
- Code commits layout d79998d87456da358316a9a7ae6332576797450c, header 51e73f4f314f80c57e4dd12a1dfde90c178b8d48 and footer 885171da98af5c339dd8b3bfd2183b502ed6dc82 are on main.
- Latest application code head: 885171da98af5c339dd8b3bfd2183b502ed6dc82. NAV-2/NAV-2E remain in-progress pending observed CI and owner browser checks.
- MASTER_STATE and BATCH_LOG include the NAV-2E source-alignment review and commits.


### NAV-2 category-chip route correction — 2026-11-30
Category-family chips now route to the recursive category browser with the selected category query, not directly to catalogue results. This ensures families with children drill down first. Code commit e4785c174c13019f0d82f80a4043237947be8b7e. CI remains unverified.




### NAV-2 final CI result — 2026-11-30
GitHub Actions run 46299760133 passed on category pagination commit 6bad62ecc95d5ab242a044cace2b2172351947c4. The full repository workflow passed install, lint, server model tests, MongoDB integration, typecheck and build. This CI result covers the NAV-2 code currently on main, including recursive category browsing and child pagination. Owner-side browser, responsive, keyboard and screen-reader acceptance remains pending.
## SHOP-DISCOVERY-5 — public synthetic shop storefront profiles (owner-authorized continuation 2026-11-30)

The directory already exposes concise fictional address/location and seller/category/listing details, but its cards route directly to catalogue results. Add a mock-backed profile route so each directory entry has a dedicated detail view while preserving the compact card density requested.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/server/services/shop-profile-data.ts` | Deterministic mock profile service from existing synthetic shop/listing fixtures; validate slug; return published listings, derived category focus and brands | Invalid/unknown slug returns null; draft/suspended listings excluded; no invented contact/hours/rating/verification/policy claims; server-only reusable service | verified; CI run 46299358107 |
| `src/app/shops/[slug]/page.tsx` | Render unique profile with breadcrumb, shop/seller identity, fictional address/location, description, category focus, derived brands and paginated catalogue | Known shops only; visible Demo data disclosure; listing links use existing product route; pagination validates; empty state; no dead contact/follow/cart actions; unsupported fields omitted | verified; CI run 46299607305 |
| `src/app/shops/page.tsx` | Link compact directory cards to the dedicated profile and update disclosure | Compact cards retain address/details; search/pagination/empty state unchanged; no repeated long description; route resolves | verified; CI run 46299358107 |

Batch limit: three application files. No new dependency, schema, real business data, seller portal, contact/messaging workflow, hours, policies, verification, promotions or live commerce action is authorized. Shop profile data remains synthetic.


### SHOP-DISCOVERY-5A — connect existing shop discovery entry points (owner-authorized continuation 2026-11-30)

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/page.tsx` | Link homepage shop discovery tiles to the dedicated shop profile and update the outdated profile-availability note | Existing compact homepage shop cards and fictional address disclosure preserved; link resolves to implemented profile route | verified; CI run 46299358107 |
| `src/app/products/[slug]/page.tsx` | Link product detail seller/shop identity to the dedicated profile route | Known synthetic shop slug resolves; seller identity remains labeled demo; no new contact or purchase action | verified; CI run 46299358107 |

Batch limit: two application files. No new route, profile fields, seller workflow, business claim or dependency.

### SHOP-DISCOVERY-5 test coverage follow-up (owner-authorized continuation 2026-11-30)

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/server/services/shop-profile-data.test.ts` | Test known/unknown slug behavior, synthetic disclosure, published-only listing filtering and derived brand/category data | Deterministic Node tests; no DB or network; run in existing CI model-test stage | verified; CI run 46299358107 |
| `package.json` | Include the shop-profile service test in the existing `test:models` script | Existing tests remain included; no dependency or lockfile change | verified; CI run 46299358107 |

Batch limit: two code/config files. No new test framework or dependency.


### SHOP-DISCOVERY-5 verification status — 2026-11-30
- Latest application code head: 4520db4a96611401d21014bc65845e086964af44.
- An earlier CI run failed in the new service test because the slug regex was over-escaped. The pattern was corrected to an explicit digit class in commit 75e05c244d5a57e2fea3f7f3d4ae9658a0c1b450.
- Current final-code CI run 46299206198 is in progress. Do not mark these paths verified until it completes successfully.
- Owner-side browser/profile visual, responsive, keyboard and screen-reader checks remain pending.


### SHOP-DISCOVERY-5 verification update — 2026-11-30
- Shop-profile service and tests passed CI run 46299108554 on commit 75e05c244d5a57e2fea3f7f3d4ae9658a0c1b450.
- The subsequent product-detail linking commit failed lint in run 46299206198 due to a JSX quote typo in the existing price paragraph. Fixed in application commit 94eb12dc22a77d80d36197d9b0d618217acc070a.
- CI run 46299358107 for the corrected application head is in progress. Do not mark SHOP-DISCOVERY-5/5A verified until that run succeeds.


### SHOP-DISCOVERY-5 final CI result — 2026-11-30
GitHub Actions run 46299358107 passed on application commit 94eb12dc22a77d80d36197d9b0d618217acc070a. Observed successful steps: dependency install, lint, server-side model tests (including the new shop profile tests), MongoDB integration, typecheck and production build. This verifies the code/CI scope only. Owner-side visual, responsive, keyboard and screen-reader acceptance remains pending.


### SHOP-DISCOVERY-5B — profile-link touch target refinement (2026-11-30)
- Updated the shop profile breadcrumbs, category/brand chips, product listing links and pagination links to meet the 44px minimum touch target requirement.
- Exact path: `src/app/shops/[slug]/page.tsx` (already authorized in SHOP-DISCOVERY-5).
- Latest profile-page code commit: 96618bbd2e8745a2e67f3fb687f86a33e91f31ae. CI run 46299607305 is pending; the profile route remains in-progress until this run passes.


## NAV-2F — paginate large category sibling lists (owner-authorized continuation 2026-11-30)

The category browser already traverses arbitrary depth iteratively, but a category with a very large direct-child list currently renders every child tile at once. Add URL-preserving pagination for child tiles to keep the recursive taxonomy usable without introducing a depth limit.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/categories/page.tsx` | Validate a `childPage` query parameter and paginate direct child category tiles with a stable page size | All children remain reachable; no fixed taxonomy depth; category selection/breadcrumb/back links reset pagination; URL preserves selected category/page; page range and accessible previous/next controls shown only when needed; leaf product types and category results unchanged | verified; CI run 46299760133 |

Batch limit: one application file. No taxonomy schema, database API, new route, dependency or category-depth cap is authorized.


### NAV-2F implementation status — 2026-11-30
- Added validated URL pagination for direct child categories, showing 24 tiles per page. All category children remain reachable, and selecting a different category resets pagination.
- Exact path: `src/app/categories/page.tsx` (already authorized above).
- Code commit: 6bad62ecc95d5ab242a044cace2b2172351947c4. CI is pending; do not mark verified until the workflow passes.


### SHOP-DISCOVERY-5B verification result
The 44px profile-link touch-target refinement passed GitHub Actions run 46299607305 on commit 96618bbd2e8745a2e67f3fb687f86a33e91f31ae. Install, lint, model tests, MongoDB integration, typecheck and build succeeded. Browser/keyboard/screen-reader acceptance remains owner-side.


### NAV-2F CI status
The pagination implementation commit 6bad62ecc95d5ab242a044cace2b2172351947c4 is being checked in workflow run 46299760133. Lint and model/integration tests have passed; typecheck/build are still running. Do not mark the category page verified until the run completes successfully.


### NAV-2F final status
The child-category pagination path passed full CI run 46299760133. The category page and preserved-tree service are CI-verified; browser interaction and responsive/accessibility checks are still owner-side.


## SEARCH-UX-1 — deterministic storefront search suggestions (owner-authorized continuation 2026-11-30)

Implement the missing header suggestion dropdown from the storefront requirements. Suggestions must come from deterministic mock services, not AI-generated catalogue facts. The existing catalogue search remains the final result page.

### SEARCH-UX-1A — service and suggestion endpoint
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/server/services/search-suggestion-data.ts` | Server-only deterministic suggestion service for categories, published products, shops and brands; Zod query validation; ranked, bounded results | Only existing fixtures/guarded category data; draft/suspended listings excluded; valid existing destination for each item; no fake ratings/prices/availability; query length 1–100 | verified; CI run 46300450685 |
| `src/app/api/search/suggest/route.ts` | GET mock suggestion endpoint with safe input/error responses and no-store response | Invalid query returns 400; service failure returns safe 503; no secrets/PII/logging; no external AI/provider call | verified; CI run 46300450685 |

Batch limit: two application files. No new dependency or real search provider.

### SEARCH-UX-1B — accessible header interaction
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/components/site-header.tsx` | Add debounced suggestion fetch, grouped typed suggestions, keyboard selection and fallback to ordinary catalogue search | Products/categories/shops/brands; arrow keys, Enter, Esc; focus/selection announced; loading/empty/error/offline states; no fabricated claims; mobile search focus remains functional | verified; CI run 46300450685 |
| `src/app/globals.css` | Style dropdown without clipping on desktop/tablet/mobile and keep option targets at least 44px | Responsive panel within viewport; keyboard focus visible; reduced motion respected; existing header and compact shop cards preserved | verified; CI run 46300450685 |

Batch limit: two application files.

### SEARCH-UX-1C — service tests
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/server/services/search-suggestion-data.test.ts` | Test query validation, type coverage, destination correctness, deterministic results and published-only products | Node tests, no database/network/provider required beyond guarded category fallback | verified; CI run 46300450685 |
| `package.json` | Include suggestion service tests in existing model-test script | Existing tests retained; no dependency or lockfile change | verified; CI run 46300450685 |

Batch limit: two code/config files.


### SEARCH-UX-1 implementation/CI status — 2026-11-30
- Suggestion service and endpoint are implemented; service tests passed in run 46300196668 before the header interaction batch.
- Header CI exposed React lint and JSX issues in early commits (runs 46300262553, 46300282723 and 46300352045). The effect was revised to avoid synchronous setState; loading JSX was grouped; duplicate test-script entry was removed.
- Current application head: 50e6bbbd7e11587f2ff24093bad306aa71d9586d. CI run 46300450685 is in progress. Do not mark SEARCH-UX-1 paths verified until the complete workflow succeeds.


### SEARCH-UX-1 final CI result — 2026-11-30
GitHub Actions run 46300450685 passed on application commit 50e6bbbd7e11587f2ff24093bad306aa71d9586d. Install, lint, server-side model tests (including search suggestion tests), MongoDB integration, typecheck and production build all succeeded. Search service and header code are CI-verified. Owner-side browser, responsive, keyboard and screen-reader checks remain pending.


## NAV-2G — recursive category mega-menu and mobile category panel (owner-authorized continuation 2026-11-30)

The recursive category menu is implemented in the storefront header, mobile drawer and bottom Categories action. No separate desktop category strip is added. Hierarchy is driven by the same guarded category tree as the category browser; when a leaf has no child nodes, the menu may show clearly labeled synthetic product-type shortcuts.

### NAV-2G-A — registry and taxonomy data
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/navigation/registry.ts` | Change desktop All Categories, mobile drawer and bottom Categories actions to real menu actions; do not add a separate desktop category strip | Each action maps to implemented open-menu behavior; duplicate desktop Search action remains hidden | implemented; CI pending |
| `src/app/layout.tsx` | Pass the existing guarded category tree/source and compact demo product-type fixture data to the header | Same tree/source as category browser; only public name/slug/children plus category slug/product-type labels serialized; local DB guard and synthetic fallback unchanged | implemented; CI pending |

Batch limit: two application files.

### NAV-2G-B — menu interaction
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/components/site-header.tsx` | Wire desktop header, drawer and bottom-nav category triggers to the menu | All Categories opens menu; close restores focus; mobile drawer closes before full-screen panel; search suggestions and shop nav preserved | implemented; CI pending |
| `src/components/category-mega-menu.tsx` | Render root-family rail, selected path/breadcrumb, child tiles and arbitrary-depth drill-down | No fixed depth; real hierarchy uses taxonomy tree; childless synthetic families show explicitly labeled product-type suggestions; valid category/catalogue links; view-all actions; arrow keys/Enter/Space/Escape; focus containment and restore; no fake images/descriptions/claims | implemented; CI pending |

Batch limit: two application files.

### NAV-2G-C — responsive presentation
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/globals.css` | Style compact desktop mega-menu and full-screen mobile category panel | Scrollable root/child lists; compact desktop panel; full-screen mobile layout; 44px controls; visible focus; reduced motion; preserve compact header/shop cards | implemented; CI pending |

Batch limit: one application file. No new dependency, route, taxonomy schema, production database source or category depth limit is authorized.



### NAV-2G implementation and self-review
- Code commits: layout `7b85c76811cd`; registry actions `31e96883e1a1` and mobile action/duplicate-search correction `8d557f20393a`; header `66da61e1b5d6` and product-type prop `f1304ee762c2`; menu `a46091a46858`, demo-type fallback `cdd012afce3f`, client-bundle refinement `6d8c62830ea2`; styles `e9ed2f2cd234` and label `1888f24cafb7`.
- The header passes the validated category tree from `getCategoryPageData()`, retaining its local-loopback DB guard and synthetic fallback. Product-type labels are passed as compact category-slug/item arrays; the client component does not import the entire 720-listing fixture module.
- Actual nested category nodes are traversed at arbitrary depth. Current synthetic taxonomy is flat at the family level, so the menu labels its product-type shortcuts as synthetic rather than pretending they are real child categories.
- Accessibility implementation includes modal dialog semantics, initial focus, Escape close, Tab focus containment, return focus, root-rail arrow/Home/End navigation, native Enter/Space activation and visible focus styles. WAI-ARIA APG modal-dialog guidance was consulted: <Link url="https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/" title="WAI-ARIA APG Dialog (Modal) Pattern"/>.
- GitHub status/workflow lookup for latest code commit `1888f24cafb7` did not surface a run/status. CI and owner-side desktop/mobile/keyboard/screen-reader verification remain pending; do not mark verified until evidence is available.
## NAV-2H — planned account, seller, admin and utility menu registry (owner continuation 2026-11-30)

Purpose: establish the distinct menu surfaces and stable planned item/group IDs from the owner checklist and requirements Sections 6, 9, 24 and 44. This is registry architecture only. Do not create pages or expose unfinished destinations.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/navigation/registry.ts` | Add customer-account, seller-portal, admin-control-center and footer sell/support/legal surfaces; group metadata; stable planned entries; registry-vs-visible queries | Account items require authenticated context; seller/admin items are role-scoped; wallet/offers conditional; every future entry remains unimplemented and hidden; group visibility gates child links; current storefront behavior preserved; no authorization implied | approved |
| `src/lib/navigation/registry.test.ts` | Test stable IDs, surface/group registration, hidden planned entries, role/condition filtering and existing storefront visibility | Node test runner passes; no planned route becomes visible; duplicate IDs rejected/absent | approved |
| `package.json` | Add registry test to existing `test:models` script | No dependency/lockfile change; existing model tests remain included | approved |

Batch limit: three code files. No route/page, authentication, seller/admin feature, API, permission enforcement or new dependency is authorized by this registry batch. Menu visibility is not access control; server-side RBAC/ownership remains mandatory.

## NAV-2H — planned account, seller, admin and utility menu registry (owner continuation 2026-11-30)

Purpose: register the distinct menu surfaces and stable planned IDs from the owner checklist and requirements Sections 6, 9, 24 and 44. This is registry architecture only. No empty pages or dead links are exposed.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/navigation/registry.ts` | Add customer-account, seller-portal, admin-control-center and footer shop/sell/support/legal surfaces; group metadata; stable planned entries; registry-vs-visible queries | Account entries require authenticated context; seller/admin entries role-scoped; wallet/offers conditional and unfinished destinations stay hidden; parent group must be visible before child link; current storefront behavior preserved; no authorization implied | implemented; CI pending |
| `src/lib/navigation/registry.test.ts` | Test stable IDs, surface/group registration, hidden planned entries, role/condition filtering and current storefront behavior | Node test runner passes; no planned route becomes visible; duplicate IDs absent | implemented; CI pending |
| `package.json` | Add registry test to existing `test:models` script | No dependency/lockfile change; all existing model tests remain included | implemented; CI pending |

Batch limit: three code files. No route/page, authentication, seller/admin feature, API, permission enforcement or new dependency is authorized by this registry batch. Menu visibility is not access control; server-side RBAC/ownership remains mandatory.

### NAV-2H implementation and self-review
- Registered 10+ customer account destinations (including Security & Sessions and conditional Wallet), 12 seller portal destinations, 31 core admin modules plus conditional wallet administration, and footer Shop/Sell/Support/Legal destinations. The customer-account count includes the additional session/security item from Section 44.
- Added six admin groups and five seller groups plus two account groups. All account/seller/admin modules and footer utility destinations remain `implemented: false` and are filtered from visible navigation. Footer Shop registry exposes only the three implemented discovery links; Offers remains hidden even when the active-offers condition is true until its route is implemented.
- Added `getRegisteredNavigationItems/groups` for future menu editor/preview and `getNavigationGroups` / `getNavigationItems` for visible, context-filtered entries. Parent-group visibility gates child items.
- Registry self-review: 113 stable IDs across items and groups; no duplicates; 31 core Admin items plus one wallet extension; no malformed item records detected. No pages/routes or authorization behavior were added.
- Latest code commit: `a088f6fee1e80f7fe5b197aa256378be605144d8`. CI/status lookup did not surface a run; lint, tests, typecheck and build are pending.

## CATALOGUE-UX-1 — separate search from filters and pin mobile quick navigation (owner request 2026-11-30)

The catalogue page currently places the text search field in the same visual grid as all filters. Keep search and filters as distinct actions and sections. Category browsing cards are discovery/navigation; the catalogue category selector is an optional filter to narrow catalogue results and must be clearly labeled as such.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/products/page.tsx` | Separate the catalogue text-search form from the filter form; retain current applied filters when searching and retain query when applying filters; place optional filters in a clearly labeled filter section | Search submits to existing catalogue; filters remain independently applicable; no lost query/filter state; category selector clearly labeled as a filter; no duplicate field names; existing pagination/results/no-results behavior preserved | implemented; CI not surfaced |
| `src/app/globals.css` | Style distinct catalogue search and filter sections; ensure mobile quick navigation is explicitly fixed to viewport bottom | Search row visually separate; filters grouped under clear heading/optional disclosure; no horizontal overflow; bottom quick-nav remains fixed at bottom on mobile with safe-area padding and sufficient page clearance; existing design/focus/reduced-motion preserved | implemented; CI not surfaced |

Batch limit: two application files. No new route, search provider, product data source or dependency.


### CATALOGUE-UX-1 implementation note
The catalogue search input is now a separate search form. Its hidden fields preserve currently applied filters. The optional filter panel is a separate disclosure/form and preserves the current query. Category browsing cards remain discovery navigation; the catalogue category selector is explicitly labeled "Category filter" and explains that it narrows catalogue results.
The mobile quick-nav was moved out of the sticky header because the header's backdrop-filter can establish a containing block for fixed descendants. The nav now sits as a sibling and has explicit viewport-bottom positioning and page clearance. CI is pending; do not mark these paths verified until full workflow passes.


### CATALOGUE-UX-2 — compact icon toolbar (owner screenshot correction 2026-11-30)
The owner clarified that the separate oversized Search button and large “Filter catalogue” summary card are still too bulky. Keep both functions, but present them as compact icons in one toolbar: a search icon inside the search field at its right edge, and a filter/funnel icon immediately outside the field on the right. Remove the large search label/button and large filter title/helper summary. The filter icon opens the existing optional filter form; query and applied filters continue to be preserved. Code commits: `8176f6e2aad940043e3cadad72098c02f8c3dcaf`, `aeda4cea1ed4621e78a5f382c0afae89f0ef1834`. CI status is not surfaced; owner visual check pending.


## LIVE-PREVIEW-1 — private Codespaces browser preview (owner-authorized 2026-11-30)
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `README.md` | Add beginner-friendly instructions to open the running Codespaces dev server in a browser/phone | Clear start, port-forward, private visibility, refresh/restart steps; no secrets or public deployment required | approved |
| `docs/BUILD_START_CHECKLIST.md` | Add the same verified live-preview workflow to the Codespaces setup checklist | User can open port 3000 from Ports tab; preview remains private by default | approved |
| `docs/PROJECT_MANIFEST.md` | Authorize and track this documentation-only batch | Exact paths listed; no app code, hosting provider, credentials or public deployment configured | approved |

Scope: this batch documents how the owner can run the existing Next.js demo in their own Codespace and view it through port forwarding. It does not start the Codespace, create a public production deployment, or claim browser verification. The development server must remain running for the preview URL to work.


## HOME-UX-1 — remove redundant homepage category tile section (owner request 2026-11-30)
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/page.tsx` | Remove the homepage's large “Browse by Category / Explore every side of the marketplace” tile section because category browsing already has its own dedicated page and navigation | Homepage no longer renders the category tile grid or its redundant browse-category copy; hero and remaining product/shop/brand discovery sections stay intact; category browsing remains accessible from the header, mobile bottom navigation and `/categories` | implemented; CI pending |
| `docs/PROJECT_MANIFEST.md` | Authorize and track this exact homepage-only change | exact path and scope recorded; no category route or taxonomy data removed | approved |
| `docs/BATCH_LOG.md` | Record implementation, self-review and verification limits | commit and actual CI status recorded; no unverified test claim | approved |

Scope clarification: remove only the redundant category showcase from the homepage. Do not remove the dedicated category browser, category navigation links, catalogue category filters, or category data. This request authorizes a single source-file code change; no CSS cleanup or other page redesign is included.


## NAV-2G — remove redundant desktop category-family strip (owner request 2026-11-30)
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/components/site-header.tsx` | Remove the extra desktop category-family strip shown below the main header | No horizontal family/category bar on desktop; keep the main header's All Categories link, header search, main navigation, mobile drawer and bottom navigation | implemented; CI status not surfaced |
| `src/app/layout.tsx` | Stop fetching/passing category root data solely for the removed header strip | Remove unnecessary category page data read from root layout; header no longer receives categoryRoots | implemented; CI status not surfaced |
| `src/app/globals.css` | Remove obsolete category-family strip styling | No unused category-family row/scroll/chip rules; preserve all other header and mobile nav styles | implemented; CI status not surfaced |
| `docs/PROJECT_MANIFEST.md` | Track this targeted correction | Exact paths and scope recorded; no category page/taxonomy deletion | implemented; CI status not surfaced |

Rationale: the strip was added as a quick category-family browsing shortcut, but it duplicated the main All Categories navigation and the dedicated category browser. Owner says it is unwanted. Remove it; do not replace it with another desktop strip. Keep categories accessible through the existing main nav and mobile navigation.


## NAV-2G follow-up — remove unused category-row registry surface
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/navigation/registry.ts` | Remove the obsolete `header-category-row` surface and its All Categories item after the visual strip is deleted | Registry has no unused category-row surface/item; All Categories remains in the main header and mobile drawer/bottom nav | implemented; CI status not surfaced |


## HOME-UX-3 — catalogue-first storefront with no unconfigured promotions (owner request 2026-11-30)
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/page.tsx` | Make the root route open the functional catalogue directly instead of rendering decorative hero art, generic shop/brand tiles or an unconfigured seller-promotion banner | Visiting `/` redirects to `/products`; no decorative homepage modules or banner are rendered by default | superseded by HOME-UX-4; not implemented |
| `src/app/products/page.tsx` | Remove the Home breadcrumb that would loop back to the root redirect | Catalogue page remains clear and functional; no self-redirect breadcrumb; search, filters, results, sorting and pagination unchanged | superseded by HOME-UX-4; not implemented |
| `docs/PROJECT_MANIFEST.md` | Track this catalogue-first storefront correction | Exact code paths and acceptance recorded | superseded by HOME-UX-4; not implemented |
| `docs/BATCH_LOG.md` | Record code, self-review and actual CI/visual status | No unsupported CI/browser verification claims | superseded by HOME-UX-4; not implemented |

Owner requirement: storefront should show the functional catalogue directly, not decorative banners or promotional sections. Banner/campaign placements may appear only when a future implemented Homepage/Experience Manager has an admin-created, explicitly published and eligible placement. Admin CMS/banner management is not implemented in this synthetic demo; therefore the default state is no banner. Do not fabricate active promotions. Existing demo listings remain visibly labelled synthetic/non-purchasable.

Batch limit: two application files. No admin CMS, banner schema, route, dependency, production data source or live-commerce workflow is added in this batch.


## HOME-UX-4 — redesign homepage as Manticore's marketplace discovery hub (owner correction 2026-11-30)

This supersedes HOME-UX-3. The owner clarified that the homepage must NOT redirect to `/products`. The previous proposal confused “products-first, no decorative banners” with “remove the homepage.” Keep `/` as the primary marketplace discovery experience, as required by `PROJECT_SPEC.md` and `MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md`.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/page.tsx` | Rebuild the root page as a concise, product-led discovery hub | Root remains a real homepage; no oversized abstract hero illustration, fake promotional banner, redundant category tile grid, or nonfunctional seller invitation; product listings appear early; compact category access links to the existing recursive browser; featured sample shops/brands link to real demo directories; complete catalogue and directories remain accessible | implemented; CI pending |
| `src/app/globals.css` | Replace homepage-only decorative hero/banner styling with a responsive marketplace discovery layout | Clean product-first layout; no huge empty/illustrative hero; no default campaign/banner; responsive desktop/mobile; preserve shared header, product cards, category browser, catalogue and mobile bottom navigation styles | implemented; CI pending |
| `src/components/product-card.tsx` | Remove decorative/nonfunctional product-card overlays that imply unavailable actions | Card only presents product illustration/data and working product detail link; no inert favourite control or promotional “find” label; existing product name/shop/price details retained and synthetic status remains truthful | implemented; CI pending |
| `src/lib/navigation/registry.ts` | Hide the nonfunctional seller invitation links now that the homepage no longer contains a seller CTA | Header and drawer do not link to a missing `#seller-interest` section; seller entry remains hidden until a real onboarding destination is implemented | implemented; CI pending |
| `docs/PROJECT_MANIFEST.md` | Record owner correction and exact implementation scope | HOME-UX-3 explicitly superseded; new scope tracked | implemented; CI pending |
| `docs/BATCH_LOG.md` | Record implementation and verification evidence | No unsupported CI or browser claims | implemented; CI pending |
| `docs/MASTER_STATE.md` | Reconcile the current homepage direction and CI/browser status | implemented; CI pending |

Homepage content rule: keep useful marketplace discovery, not a blank redirect and not a marketing landing page. Use existing eligible catalogue/category/shop/brand sources. Current data is synthetic demo data and must remain clearly disclosed. Categories should be offered as compact navigation, not another large category-card showcase or duplicate desktop header strip. Product cards and shop/brand links must navigate to existing working pages. No campaign/banner, sponsored content, “popular/best-selling” claim, real seller identity, or live offer is shown unless its eligible source and required admin/marketing feature exist. Homepage/Experience Manager is a future feature; do not pretend it exists or add a CMS in this batch.

Batch limit: three application files. No root redirect, CMS, new data source, new route, live commerce or new dependency.


## NAV-2G-CORRECTION — remove unnecessary category mega-menu (owner request 2026-11-30)

The owner clarified that the previous direct category navigation was already sufficient and the newly built full-screen/modal category explorer was unnecessary. This correction supersedes the NAV-2G modal/mega-menu UI and keeps the existing category page as the single category browsing experience.

| Exact path | Change | Acceptance | Status |
|---|---|---|---|
| `src/components/site-header.tsx` | Remove modal state, trigger handlers and mega-menu rendering; preserve existing search, header, drawer and bottom bar | No overlay/dialog; category actions are ordinary links | implemented; CI pending |
| `src/app/layout.tsx` | Remove category tree/product-type data loading that existed only for the modal | Layout renders the original `SiteHeader` without menu-only props | implemented; CI pending |
| `src/app/globals.css` | Remove category modal and full-screen mobile panel styles | No category modal styling remains; existing header/search styles retained | implemented; CI pending |
| `src/lib/navigation/registry.ts` | Restore All Categories/Categories entries to internal `/categories` links | Desktop/header, drawer and mobile category link navigate to existing page | implemented; CI pending |
| `src/components/category-mega-menu.tsx` | Delete unnecessary component | No modal component/import remains | deleted |
| `docs/PROJECT_MANIFEST.md` | Record owner correction and supersession | This correction is the active decision | pending |
| `docs/MASTER_STATE.md` | Record current UX decision and verification status | No claim of CI/browser success | pending |
| `docs/BATCH_LOG.md` | Record why feature was removed | Traceable owner correction | pending |

Do not rebuild this modal/mega-menu unless the owner explicitly asks for it. Category hierarchy and filtering remain on the existing `/categories` page; search and catalogue filters remain separate controls on the product listing page. The previous compact navigation is the accepted direction.


## BRAND-DISCOVERY-1 — category-specific brand discovery (owner request 2026-11-30)

Purpose: when a buyer is browsing a product category such as Footwear, show only brands with published catalogue listings in that category, and make each brand lead to listings narrowed by both category and brand. This is a category-scoped discovery page, not a generic mixed-brand list.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/sample-products.ts` | Make synthetic brand-to-category fixture associations meaningfully scoped instead of assigning nearly every brand to every category | Each category has a small deterministic subset of fixture brands; listing data remains explicitly synthetic; dataset validation still passes | approved |
| `src/app/brands/page.tsx` | Add category-first brand directory at `/brands`, with category selection, category-scoped brand counts and search | No category selected: choose a category; selected category: only brands found in its published listings; brand links preserve both category and brand in `/products`; empty state is truthful | approved |
| `src/lib/navigation/registry.ts` | Point Brands navigation to the new working directory | Header, drawer and footer Brands links go to `/brands`; no dead route | approved |
| `docs/PROJECT_MANIFEST.md` | Authorize and track exact paths | Scope recorded before code changes | approved |
| `docs/MASTER_STATE.md` | Record implementation and verification status | No unsupported CI/browser claims | approved |
| `docs/BATCH_LOG.md` | Record owner intent, self-review and verification | Clear synthetic-data limitation | approved |

Rules: do not invent real brand/category relationships. Brand associations are derived from the published synthetic listing fixtures and must be disclosed as demo data. A category brand link must apply both the selected category and brand to the catalogue. Search within the brand directory must not broaden beyond the selected category. No new dependency, brand detail page, admin brand management, real brand data or live offer is authorized. Batch limit: three code files.


## BRAND-DISCOVERY-1 verification and homepage entry (owner request 2026-11-30)

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/brand-discovery.test.ts` | Add deterministic tests for category-scoped brand fixture associations | Each demo category has exactly five associated fixture brands; all associations come from its published listings; category groups are narrower than the global brand set | approved |
| `package.json` | Include the brand-discovery test in `test:models` | Existing test command runs the new test; no dependency added | approved |
| `src/app/page.tsx` | Replace homepage's mixed-category generic brand tiles with one functional category-first brand directory link | Homepage brand entry routes to `/brands`; it no longer presents a mixed brand list that bypasses category selection | approved |
| `docs/PROJECT_MANIFEST.md` | Track exact test/homepage paths | scope authorized | approved |
| `docs/MASTER_STATE.md` | Record current implementation and test status | CI pending until observed | approved |
| `docs/BATCH_LOG.md` | Record test, homepage entry and self-review | truthful verification | approved |

Batch limit: three code files. Do not add real-world brand names or assert category-brand relationships unsupported by the synthetic listings.


## BRAND-DISCOVERY-1 catalogue filter dependency (owner request 2026-11-30)

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/products/page.tsx` | Make the catalogue Brand filter depend on the selected Category | With a category selected, brand options come only from published listings in that category; without a category, show all fixture brands; reject/clear a brand that does not belong to the selected category; preserve valid query filters | approved |
| `docs/PROJECT_MANIFEST.md` | Authorize this one-file follow-up | exact path and acceptance recorded | approved |
| `docs/MASTER_STATE.md` | Record category-dependent catalogue brand filter | status and verification truthful | approved |
| `docs/BATCH_LOG.md` | Record rationale and self-review | category/brand interaction documented | approved |

Batch limit: one code file. No new dependency or brand source.


### BRAND-DISCOVERY-1 implementation status — 2026-11-30
- Implemented the category-first brand directory at `/brands`. A buyer selects a category such as Footwear and sees only brand fixture records associated with published listings in that category; brand search stays within the selected category.
- Changed synthetic listing brand assignment from a nearly global rotation (20 of 24 brands appeared in most categories) to five deterministic brand fixtures per category. Each brand card displays the number of published demo listings and links to `/products?category=…&brand=…`.
- Header, mobile drawer and footer Brands links now route to `/brands`. Homepage no longer presents a mixed list of generic brands; its brand discovery entry points to the category-first directory.
- Catalogue Brand filter now depends on selected Category. When Category is selected, the dropdown is restricted to brands backed by published listings in that category. Without Category, it shows all demo brands. An invalid brand/category combination is ignored rather than returning a misleading cross-category selection.
- Added `src/lib/brand-discovery.test.ts` to `npm run test:models`. Tests assert five brand fixtures per category and that all associations originate from published listing records.
- Code commits: fixture association `7aea23111508`; directory `9e2a0c5e60bd`; navigation `1ce14022e927`; homepage `16d02d553192`; test command `572cd63275e8`; test `33dc2a909f80`; catalogue filter `c464e8c1ebaf`.
- Self-review of the committed diffs found category+brand links preserve both query parameters, category brand lists are derived from published records, and the demo labels remain explicit. No real brands or unsupported category relationships were invented.
- GitHub status/workflow lookup for final code commit `c464e8c1ebaf2ca37714a8b61b4ef6beb30473f8` returned no checks/workflows. Tests, lint, typecheck, build and browser verification are therefore pending; do not claim they passed.
- Next owner check: pull latest `main`, run `npm run test:models`, `npm run lint`, `npm run typecheck`, `npm run build`; then browse `/brands?category=footwear` and verify a selected brand opens the catalogue with both category and brand filters.


## BRAND-DISCOVERY-1 search-query refinement (owner clarification 2026-11-30)

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/products/page.tsx` | Also scope Brand filter options to the current product search query when no category is selected | Searching for a term such as “shoes” derives brand choices from matching published listings; when Category is selected, both Category and query scope apply; no query/category shows all brands | approved |
| `docs/PROJECT_MANIFEST.md` | Track this one-file refinement | exact path recorded | approved |
| `docs/MASTER_STATE.md` | Record query-aware brand options | status truthful | approved |
| `docs/BATCH_LOG.md` | Record search-to-brand behavior | no unsupported category inference | approved |

Batch limit: one code file. Do not infer or assign real brand identities from search terms; brand choices are listing-backed.


## BRAND-DISCOVERY-2 visual directory redesign (owner request 2026-11-30)

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/brands/page.tsx` | Redesign Browse Brands to follow the category browser's visual language and category-first flow | Category chips/cards remain visible; selected category shows only associated brands; compact search stays in category; brand card links preserve category and brand; no generic global brand grid | approved |
| `src/app/globals.css` | Add responsive styling for brand directory category tiles and brand cards | Consistent Manticore surfaces/borders; 3/2/1 responsive grid; clear selected category, visible focus; compact search; no oversized decorative hero/banner | approved |
| `docs/PROJECT_MANIFEST.md` | Track exact page and stylesheet scope | exact paths authorized | approved |
| `docs/MASTER_STATE.md` | Record redesign and verification status | truthful status | approved |
| `docs/BATCH_LOG.md` | Record design rationale and self-review | category-first and demo-data behavior documented | approved |

Batch limit: two code files. No logos or real-world brand artwork are invented; brand marks use initials derived from synthetic fixture names.


## MOBILE-DRAWER-UX-1 — remove redundant Browse catalogue item (owner request 2026-11-30)

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/navigation/registry.ts` | Remove the mobile-drawer-only “Browse catalogue” link | Mobile drawer contains no “Browse catalogue” item; buyers can still browse/search products through header search, Categories and product cards; do not remove the actual `/products` route or catalogue filters | approved |
| `docs/PROJECT_MANIFEST.md` | Record exact one-file navigation correction | exact path and scope documented | approved |
| `docs/MASTER_STATE.md` | Record drawer correction | status truthful | approved |
| `docs/BATCH_LOG.md` | Log redundant mobile link removal | no claim of browser/CI verification without evidence | approved |


## HOME-BRAND-FLOW-1 — homepage category-to-brand discovery (owner clarification 2026-11-30)

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/page.tsx` | Add a real “Browse by brands” section to the homepage using category choices | Shows category choices with counts derived from published demo listings; each choice opens `/brands?category=...`; “All brand categories” opens `/brands`; section explains category → brand → catalogue products; no fake logos, banner or invented brand data | approved |
| `src/app/globals.css` | Style the homepage brand-category selector consistently with the catalogue/category chip language | Compact category chips/cards, responsive wrapping, clear hover/focus and selected-neutral styling; no oversized decorative module | approved |
| `docs/PROJECT_MANIFEST.md` | Record exact paths and acceptance | exact scope recorded | approved |
| `docs/MASTER_STATE.md` | Record the intended discovery sequence | status truthful | approved |
| `docs/BATCH_LOG.md` | Record implementation and self-review | no unverified CI/browser claims | approved |

Required buyer flow: Homepage **Browse by brands** → choose a product category → view brands associated with that category → select a brand → catalogue shows matching products with category and brand filters preserved → select a product to open its detail page. This does not create a new route or real-brand data.


## HOME-BRAND-FLOW-2 — two-stage brand catalogue and brand product page (owner clarification 2026-11-30)

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/page.tsx` | Make homepage Browse by brands show category choices derived from actual published demo listing-brand relationships | Category selection routes into brand catalogue; all supported demo categories with brand listings are reachable; no unrelated global brand list | approved |
| `src/app/brands/page.tsx` | First catalogue-like page: category → associated brand catalogue | Brand cards are category-scoped; search preserves category; selecting a brand opens its dedicated brand product page | approved |
| `src/app/brands/[slug]/page.tsx` | Second catalogue-like page: selected brand → its products | Valid brand slug; products filtered by brand and optional category; search, category and sort preserve brand; product cards link to product detail; invalid brand shows not-found; no dead links | approved |
| `src/app/globals.css` | Style both brand catalogue pages using existing catalogue/product-card visual language | Compact toolbar and responsive product grid; consistent spacing/borders/type; 4/3/2 product columns; mobile no overflow; visible focus; no decorative banners | approved |
| `src/lib/brand-discovery.test.ts` | Test brand/category product flow fixtures | Every brand link maps to published products in its selected category; brand-only results never leak other brands; category+brand scope returns only matching records | approved |
| `docs/PROJECT_MANIFEST.md` | Record exact paths and acceptance | exact scope recorded | approved |
| `docs/MASTER_STATE.md` | Record the two-page brand flow | verification status truthful | approved |
| `docs/BATCH_LOG.md` | Record implementation and self-review | no unverified CI/browser claims | approved |

Required path: Homepage **Browse by brands** → category → **Brand catalogue** → brand → **Brand product catalogue** → product detail. The brand product catalogue is a dedicated URL under `/brands/[slug]`; the general `/products` catalogue remains available and unchanged.


### HOME-BRAND-FLOW-2 implementation status
- Implemented all approved code paths: homepage category selector, category-scoped brand catalogue, dedicated /brands/[slug] product catalogue, responsive styles and brand-scoping tests.
- Homepage shows a compact selection of category-to-brand links and a single “Browse all brands” path; removed the redundant generic homepage “Browse categories” shortcut section.
- Brand catalogue cards now open the dedicated brand product page, not the general catalogue. The dedicated page supports brand-only product results, optional category, search, sort and pagination; product cards lead to product details.
- Code implementation commits: b9b641de70ed8e7b38457beb5e4b34585b3de7a9, 10c3f8b696f9ea28dcd679c22c7ccde367c89573, 731c7ffbc4fe7912105605971bb321f8d94892e5, aa69112fb725b160578edaa0c386c694bb7edfc0, 5b2794dbe19e8070b9815261048f95f4af363870, 8fafa9f68fe730d4c6fe34b2ed96da80b77a935c, bbea5b02740245d96b522486eced73a6b6f15bfc.
- Self-review: checked route destination, brand/category filtering, product detail links, search/sort/pagination parameter preservation, responsive CSS selectors and existing model-test script inclusion. CI and browser verification pending.


### Brand URL refinement
- Brand card URLs now use the brand slug as the path identity and preserve only the selected category query; removed the redundant duplicate brand query parameter.
- Latest application code commit: a5e3de33a64f7b261e532525c2b64681b67e4fde. New CI run pending.


## Correction — restore homepage catalogue sections (2026-11-30)
- Owner clarified that the existing homepage category catalogue and product catalogue were to be preserved. Only the **Browse by brands** section was meant to be redesigned using the existing catalogue/category visual language.
- Restored the original compact **Browse categories** section, using the existing category page data source and its previous category chips. The **Products to explore / Browse catalogue** section was retained; it was not intended to be removed.
- The brand discovery section remains separate: category → associated brands → dedicated brand product catalogue → product detail. Do not remove or replace the category/product catalogue sections when iterating on brand discovery.
- Correction commits: homepage category section `045afc901ccec7b4a5e46eb99a7a8e53f55e2676`; category styles `3db7adea98016dfb977fec327e95fef33fb3ae21`. CI/browser verification pending.


## BRAND-CATALOGUE-STYLE-1 — align brand pages with category catalogue (2026-11-30)
- Owner clarified the visual reference: use the existing `/categories` catalogue page as the layout/design reference for both `/brands` and `/brands/[slug]`, rather than the current chip-and-card presentation.
- `/brands` now uses the same two-column catalogue shell, category sidebar, breadcrumb, catalogue heading/demo label and product-type tile grid. Tiles represent category-scoped brands and open the dedicated brand product catalogue. Category counts and brand search remain scoped to published demo listing relationships.
- `/brands/[slug]` now uses the same catalogue shell and category navigation rail for that brand, with catalogue-style heading, search/category/sort controls and brand-filtered product cards. Existing filtering, sorting, pagination and product-detail links are preserved.
- No changes to the homepage category section, homepage product catalogue, `/categories` page or general `/products` catalogue.
- Code commits: `38006e74a4c3308a8a651c9b5de6d8e3d7c3a5d5`, `c7d47c212175afa787069e63f1416ddd2a8b8490`, `36a02f6fe2273ff33b2f1a0423f6eaaf30474247`. Static review completed; CI and live Codespace visual verification pending.


## HOME-ADMIN-SECTIONS-1 — independently configurable homepage sections (owner request 2026-11-30)
- Owner requirement: the homepage **Categories** section and **Browse by brands** section must be editable independently in Admin. A change to one section must not change the other.
- Separate settings required for each section: enabled/visible, heading, description, order, layout/display style, selected category set or selection rule, item limit, and its own view-all label/destination. Brand section additionally controls category-to-brand discovery presentation; it must retain the buyer flow category → brand → brand-filtered products. Empty/ineligible sections must be omitted or use their independently configured empty state.
- Public homepage must render a validated published configuration; admin edits must be draft/preview/validate/publish with version history, audit trail and rollback. No unauthenticated write path or client-side-only pretend persistence.
- Important current limitation: Manticore has no implemented Admin Control Center, authentication/session or server-side admin RBAC yet (ADR-006 auth provider remains undecided). Therefore this requirement is **approved as product scope but blocked for live admin editing** until secure admin identity/authorization and persistent configuration dependencies are implemented. Do not create an insecure mock admin editor or claim settings are editable yet.
- Planned exact application paths for a later approved implementation batch: `src/lib/server/models/homepage-section-config.ts`; `src/lib/server/services/homepage-section-config.ts`; `src/lib/server/services/homepage-section-config.test.ts`; `src/app/admin/homepage/page.tsx`; `src/app/api/admin/homepage/sections/route.ts`; plus homepage integration in `src/app/page.tsx` and scoped styling in `src/app/globals.css`. These are proposed, not yet code-authorized; first resolve and implement authentication/RBAC, then approve exact batch and tests. Keep categories and brands as distinct config records/keys.


## NAV-DISPLAY-1 — status-aware menu renderer (owner continuation 2026-11-30)
- Approved exact code paths: `src/lib/navigation/registry.ts`, `src/components/navigation-menu.tsx`, `src/lib/navigation/registry.test.ts`.
- Added `isNavigationEligible` and `getNavigationMenu` to return the registered/grouped menu for the supplied surface and context, including unimplemented items for display. Existing `getNavigationItems` remains implemented-only, preserving active storefront link behavior.
- Added reusable `NavigationMenu`: implemented internal links remain links; unfinished destinations/actions render disabled and labeled `Coming soon`; groups and menu order are preserved. This is presentation only. Any seller/admin caller must be mounted inside server-enforced authentication/RBAC and cannot trust client-provided context as authorization.
- Tests cover role-scoped menus, conditional wallet, group counts and Coming-soon eligibility. CI pending; no admin/seller route, auth, permission or workflow is implemented by this batch.


## NAV-DISPLAY-2 — customer mobile menu visibility (owner continuation 2026-11-30)
- Approved exact application paths: `src/lib/navigation/registry.ts`, `src/components/site-header.tsx`, `src/app/globals.css`.
- Mobile drawer now lists the customer navigation entries registered for the drawer. Existing destinations remain links; unfinished actions/routes are shown as disabled `Coming soon` rows, never as dead links. Conditional Offers and Market selector still require their conditions.
- Mobile fixed bottom navigation now shows the planned five destinations Home, Categories, Search, Cart and Account. Cart/Account remain visibly disabled with a compact “Soon” state until their workflows exist. Desktop navigation remains compact and unchanged.
- CI on the first menu-renderer batch found one test expectation mismatch: the admin overview is ungrouped, so menu groups plus overview produce 7 sections while there are exactly 6 named groups. Corrected test to count named groups only at `7861857f3d9770b1b1e52fbb95b8e71c59cdd398`. The earlier CI run failed only on this assertion; rerun CI pending.
- Portal menu renderer is reusable, but seller/admin sidebars are not mounted because there is no secure auth/RBAC portal shell. Do not publish or expose seller/admin routes until server-side protection exists.


## NAV-DISPLAY-3 — render complete footer menus (owner continuation 2026-11-30)
- Approved exact application paths: `src/components/site-footer.tsx`, `src/app/globals.css`; reuses `src/components/navigation-menu.tsx` and the existing footer surface registry.
- Footer now presents separate Shop, Sell, Support and Legal columns. Implemented discovery links remain clickable; unfinished seller/support/legal destinations appear as disabled `Coming soon` entries. Offers remains conditionally hidden unless active. The previous placeholder prose columns were replaced with the registered menu lists; no empty destination pages were created.
- Footer responsive layout updated for five columns including the brand block; tablet/mobile wrap to three/two columns. CI pending.


## NAV-DISPLAY-4 — mobile menu acceptance and market entry (owner continuation 2026-11-30)
- Approved exact paths: `src/lib/navigation/registry.ts`, `src/lib/navigation/registry.test.ts`.
- The drawer's Market / delivery location item is visible as a disabled Coming soon entry even before market configuration is enabled; no market selector action is fabricated. Offers remains conditionally hidden unless active.
- Added tests asserting the exact five mobile bottom destinations (Home, Categories, Search, Cart, Account), with Cart and Account nonfunctional/disabled; drawer shows planned Account, Orders and Market items; Offers stays hidden when no active-offers condition is supplied.
- CI for the corrected typed menu implementation and these acceptance tests pending.



## Dynamic storefront requirements update — Section 71 (2026-11-30)
Owner requested 30 dynamic storefront capabilities across header/navigation, promotional placements, personalized product sections, merchandising/inventory, engagement and social/content. All 30 are recorded in canonical docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md Section 71 and cross-referenced in PROJECT_SPEC.md, DEPENDENCY_MAP.md and REQUIREMENTS_TRACEABILITY.md.

This is documentation-only. Existing exact-path authority remains in force; no application path, provider, dependency or live feature is authorized. Admin-controlled draft/preview/validate/publish/rollback, server-side feature flags, independent Categories and Browse by brands settings, real-data integrity, privacy and safe fallbacks are mandatory. Implement only dependency-ready 1–3 code-file batches under Section 47.9. Never show fake sales, scarcity, ratings, reviews, location, stock, price or delivery claims.


## RECENTLY-VIEWED-1 — browser-local demo continuation section (owner instruction 2026-11-30)
- Approved validation/test follow-up batch (separate from the 3-file UI batch): src/lib/recently-viewed-history.ts; src/lib/recently-viewed-history.test.ts; package.json. Extract pure history validation/recording rules and add the test file to the existing test:models script; no new package dependency or lockfile change.

- Implementation status at commit dfe332b3e38e1b30e6ca2018118946f2dfcae8ca: component and homepage/detail integration committed; self-review completed; latest CI still in progress. Do not mark verified until latest-head CI completes and the applicable history behavior is tested.
- Approved exact code paths for the first dependency-ready Section 71 storefront feature: src/components/recently-viewed-products.tsx; src/app/products/[slug]/page.tsx; src/app/page.tsx.
- Scope: record the current published synthetic demo listing when its detail page is opened; render a “Recently viewed” / “Continue shopping” section on the homepage from the same browser's local storage. Keep this clearly marked as demo history and not account-synced or live marketplace personalization.
- Storage contract: versioned namespaced key; bounded list; newest first; deduplicate by listing slug; expire entries after a defined retention window; validate stored data and slug/art values before rendering; tolerate unavailable/blocked localStorage; provide an accessible clear-history action. Do not store account identifiers, contact data, precise location or analytics events.
- Only published demo listing detail pages may write history. Do not display this client snapshot as authoritative price/stock or enable purchase. The synthetic demo notice remains visible.
- Acceptance: no server-render/hydration mismatch; first visit/empty/corrupt/expired storage safely hides section; repeated view moves item to top; list is capped; clear removes local history; links are safe internal product detail routes; mobile layout remains responsive; lint/typecheck/build and applicable tests pass.
- This batch does not authorize real customer tracking, cross-device history, recommendations, marketing reminders, Admin publishing or production catalog persistence. Later production integration must query authoritative eligible listings and implement consent/retention/account-isolation policies.


## RECENTLY-VIEWED-1 final verification correction — 2026-11-30
- Current main commit: `1e61ce1b49bd54d9c8611066e6599ec7ed06f676`.
- GitHub Actions run [46314339422](https://github.com/anshumansukhija-design/Manticore/actions/runs/46314339422) completed successfully on this exact head. Observed successful steps: Node 24 setup, Compose validation, dependency install, lint, server-side model tests (including recently-viewed history tests), MongoDB category persistence/service integration, type-check and production build.
- The earlier dfe332b3… and 1c083b93… status notes are historical; the current feature code and test follow-up are now CI-verified. Owner-side Codespace browser, responsive, keyboard and screen-reader acceptance remains pending.
- Current Section 71 status: recently viewed (#12) is demo-only browser-local partial; predictive search already exists as a synthetic-fixture-backed header/API feature. Neither is real customer personalization or live marketplace data.
- No next dynamic storefront placement is dependency-ready for live activation until secure authentication/RBAC, persistent versioned storefront configuration and authoritative data sources exist. Admin editor remains blocked; do not add an unprotected Admin route.


## RELATED-DEMO-LISTINGS-1 — honest category discovery on product detail (owner continuation 2026-11-30)

Purpose: improve the synthetic product-detail browsing path with a small deterministic “Explore more in this category” section. This is a catalogue navigation aid, not a personalized recommendation system.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/related-demo-listings.ts` | Select a bounded set of related published synthetic listings | Same category only; exclude current listing; prefer same demo brand then deterministic name/slug order; cap at 12; return empty for non-published current listing |
| `src/lib/related-demo-listings.test.ts` | Test category isolation, current-item exclusion, published-only behavior, uniqueness, deterministic order and bounds | Node tests; no network/database |
| `package.json` | Include the new test in existing `test:models` script | Preserve all existing test entries; no dependency or lockfile change |
| `src/app/products/[slug]/page.tsx` | Render up to four related demo cards after product detail | Heading explicitly identifies category exploration; visible demo disclosure; cards use existing ProductCard and existing detail routes; no “recommended for you”, fake relevance score, purchase action or live offer |
 
Batch A: helper + test + package script (3 files). Batch B: product-detail integration (1 application file). Reuse existing product-grid/card styles; no new stylesheet unless review proves necessary. The feature is demo-only and not Admin-configurable. It does not satisfy production recommendations or Section 71 personalization. No new provider, dependency, route, account tracking or data source.


## RELATED-DEMO-LISTINGS-1 verification — 2026-11-30
- Implementation head: `2709932861596edc916d30022ede85d32b57af70`.
- GitHub Actions run [46314783888](https://github.com/anshumansukhija-design/Manticore/actions/runs/46314783888) completed successfully on this exact head. Lint, server-side tests (including related-listing tests), MongoDB category persistence/service integration, type-check and build passed.
- Batch A (helper, tests, test registration) and Batch B (product detail integration) are CI-verified. Owner-side browser/mobile/keyboard acceptance remains pending.
- Demo-only category navigation; not personalized recommendations, live catalogue offers or Admin-controlled placement.


## RELATED-DEMO-LISTINGS-1 implementation and CI result — 2026-11-30
- Batch A implemented: `src/lib/related-demo-listings.ts`, `src/lib/related-demo-listings.test.ts`, and `package.json`. Batch B implemented: `src/app/products/[slug]/page.tsx`.
- Application commit: `2709932861596edc916d30022ede85d32b57af70`.
- GitHub Actions run [46314783888](https://github.com/anshumansukhija-design/Manticore/actions/runs/46314783888) passed on that exact commit: Compose validation, install, lint, model tests, MongoDB integration, type-check and production build.
- Feature is a category-scoped demo browsing aid only. Owner-side browser/responsive/accessibility acceptance remains pending. It is not Admin-configurable or a production recommender.

## DEMO-VARIANT-SELECT-1 — display-only product option selection (owner continuation 2026-11-30)

Purpose: replace inert demo variant chips on synthetic product detail pages with an accessible, explicitly display-only selection control. This is not a cart, inventory variant, price modifier, order or production listing feature.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/demo-variant-selection.ts` | Pure helpers for valid option list and initial/selected value | Preserve unique valid options; safe default; invalid choice resolves to default |
| `src/lib/demo-variant-selection.test.ts` | Unit tests for empty/duplicate options, default selection and invalid choice | Added to existing `test:models`; no dependency |
| `package.json` | Register unit test | Preserve existing script entries; no lockfile change |
| `src/components/demo-variant-selector.tsx` | Accessible client-side option selection UI | Buttons/radio semantics, keyboard usable, selected state announced; clear synthetic/demo wording; no purchase or stock changes |
| `src/app/products/[slug]/page.tsx` | Replace static display-only chips with selector | Existing variant options only; explicitly state selection does not change price, stock or purchase availability |

Batch A: helper + tests + package script (3 files). Batch B: selector component + product-detail integration (2 files). No API, database, dependency, cart, checkout, Admin configuration or real listing support. Do not imply these strings represent purchasable SKUs.


## DEMO-VARIANT-SELECT-1 verification update — 2026-11-30
- Selector/helper/test implementation and follow-up UX corrections are on main. Latest head: `d21ee93ab5e841b55c9ad705c173dba1a4672f7a`.
- Follow-up commits: `31fb8c8389a5` improves touch target size; `d21ee93ab5e8` keys the selector by listing slug so state resets when navigating to another product.
- GitHub Actions run [46315088885](https://github.com/anshumansukhija-design/Manticore/actions/runs/46315088885) passed on exact latest head: lint, type-check and production build (workflow job `Install, lint, typecheck and build`). Earlier selector runs are now historical; no failing/pending CI remains for this batch.
- Static self-review checked option validation/default resolution, accessible selected-state behavior, touch target sizing and per-listing reset. Owner browser/responsive/keyboard/screen-reader acceptance remains pending; no browser test is claimed.
- Selection is display-only and does not change price, inventory, SKU, cart or checkout.


## DEMO-WISHLIST-1 — browser-local demo wishlist (owner continuation 2026-11-30)
Purpose: add/remove synthetic catalogue listings from a small browser-local wishlist and show saved items on the homepage. This is not an account wishlist, real commerce or a checkout/cart feature.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/demo-wishlist.ts` | Pure validation and toggle/clear helpers for bounded wishlist snapshots | Versioned key; validate slug/name/shop/art/symbol; deduplicate by slug; cap at 50; no account/contact/location data; snapshots contain no price or stock |
| `src/lib/demo-wishlist.test.ts` | Unit tests for parsing, corrupt/invalid records, dedupe, bounds and add/remove behavior | Node tests; no network or DB |
| `package.json` | Register wishlist tests in existing `test:models` | Preserve existing tests; no dependency/lockfile change |
| `src/components/demo-wishlist.tsx` | Client-side product toggle and homepage saved-list section | Accessible add/remove state; browser storage failures do not break UI; list links only to internal product detail; clear action; explicit browser-local synthetic-demo disclosure; no price/stock claims |
| `src/app/products/[slug]/page.tsx` | Add wishlist toggle to published synthetic product detail | Existing demo listing only; no cart, purchase, SKU, price or inventory mutation |
| `src/app/page.tsx` | Render browser-local saved demo items on homepage | Empty/corrupt storage hides section; only validated snapshots render; no account sync or personalization claim |

Batch A: pure helper + tests + test registration (3 files). Batch B: client component + product-detail + homepage integration (3 files). Reuse existing product art/card conventions; no new route, API, provider, dependency, Admin configuration or live catalogue behavior. The browser snapshot is a convenience display only and must never be treated as authoritative price, stock or availability.

## DEMO-WISHLIST-1 verification update — 2026-11-30
- Current main code head: `01fe6be38caa18511ae846865e8a5301d0507755`.
- GitHub Actions run [46315910093](https://github.com/anshumansukhija-design/Manticore/actions/runs/46315910093) completed successfully on this exact head. Verified steps: dependency install, lint, server-side/model tests (including wishlist tests), MongoDB category persistence/service integration, type-check and production build.
- Initial UI CI failures were due to synchronous state updates inside storage effects. The implementation was corrected to defer effect-driven updates; the final exact-head run passed. Earlier failed runs are historical and must not be treated as current.
- Static self-review: bounded/versioned localStorage snapshot; validated slug and display fields; deduplicated and capped records; no account/contact/location data, price or stock in snapshots; storage exceptions handled in-session; internal product links only; accessible toggle and clear behavior; no cart/checkout or live catalogue mutation.
- Owner-side browser, mobile, keyboard and screen-reader acceptance remains pending. Do not mark the wishlist as fully UX-accepted. The feature is a browser-local synthetic demo only and does not implement account wishlist, cross-device sync, wishlist alerts, or trending/wishlist merchandising.


## NAV-DISPLAY-1–4 final CI verification — 2026-11-30
- Current `main` at verification: `0b7d4ca41270898094310adadc9a297400cc0007`.
- GitHub Actions run [46316237438](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316237438) completed successfully on that exact repository head. The full workflow passed dependency install, lint, server/model tests, MongoDB category integration, type-check and production build. This verifies the committed menu renderer, customer mobile drawer/bottom navigation, footer menu rendering and mobile Market/Offers menu tests included in that head.
- This is automated CI evidence only. Owner-side browser/responsive/touch/keyboard/screen-reader review remains pending. Cart, Account, Market and unfinished menu destinations remain disabled/Coming soon; no seller/admin portal or authorization was added. Do not infer live functionality from menu visibility.


## DEMO-WISHLIST-HEADER-COUNT-1 — browser-local wishlist count (approved 2026-11-30)
Purpose: show a trustworthy count of saved synthetic demo wishlist items in the storefront header, linking to the homepage wishlist section. This is a small browser-local enhancement and does not implement a real cart or account wishlist.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/demo-wishlist.ts` | Export a stable same-tab change event name for the existing wishlist store | Reuse the current versioned localStorage key and parser; no new storage schema, account data or dependency |
| `src/components/demo-wishlist.tsx` | Dispatch wishlist change notifications after successful in-session add/remove and clear actions; give the saved-list section a stable anchor | Same-tab count updates even if localStorage write fails; cross-tab updates use native storage event; do not store price/stock or claim account sync |
| `src/components/site-header.tsx` | Render a compact accessible wishlist count/link in header actions | Initial count from validated local storage; updates on same-tab event and cross-tab storage event; link targets the homepage wishlist anchor; blocked storage degrades to in-session event count/zero without crashing; compact responsive layout; no fake cart count |

One 3-file code batch (maximum allowed). No new route, API, database, dependency, cart/checkout/account workflow, seller/admin access, or live catalogue behavior. The count is for synthetic demo snapshots only. CI on the pre-batch docs head `5e3c2d661e4cd72a1cd3753b40044857e5949a0b` passed run [46316472539](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316472539); owner-side browser/mobile/accessibility acceptance remains required.


## DEMO-WISHLIST-HEADER-COUNT-1 — final CI verification (2026-11-30)
- Implementation is on exact code head `303e2c865b44f9855975f5d2eafa20d21eecf253`; the six commits from `99e344c9dbf964ba15f8ac544b6a878d900a57c8` touched only the three manifest-approved paths: `src/lib/demo-wishlist.ts`, `src/components/demo-wishlist.tsx`, and `src/components/site-header.tsx`.
- GitHub Actions run [46316898514](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316898514) passed on exact head `303e2c865b44f9855975f5d2eafa20d21eecf253`: Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Header count uses validated browser-local wishlist snapshots; same-tab custom event and cross-tab storage event update the count. Invalid event payloads fall back to storage; homepage anchor scrolls after hydration. No fake cart count or account sync.
- Static self-review completed. Owner browser/mobile/keyboard/screen-reader acceptance remains pending; no browser test is claimed.


## DEMO-CONTINUE-SHOPPING-HEADER-1 — browser-local recently viewed navigation (approved 2026-11-30)
Purpose: provide a compact “Continue shopping” shortcut to the existing browser-local Recently viewed section. This is a convenience link and validated count for synthetic demo browsing, not account history or personalized recommendations.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/recently-viewed-history.ts` | Export a stable same-tab change-event name for the existing history store | Reuse existing versioned key/parser/retention; no schema or dependency changes |
| `src/components/recently-viewed-products.tsx` | Dispatch a change notification when a product is recorded or history is cleared; assign stable section anchor | Do not store extra data; storage failures remain nonfatal; existing browser-local disclosure retained |
| `src/components/site-header.tsx` | Render an accessible compact “Continue shopping” link and validated history count | Initial count from existing localStorage; same-tab event and cross-tab storage event update count; link targets homepage section; no purchase/cart/account behavior |

One 3-file code batch. No new route, API, database, dependency, provider, account sync, seller/admin access, live catalogue behavior, price/stock mutation or claim of personalized recommendations. Existing Recently viewed records and retention rules remain authoritative.


## DEMO-CONTINUE-SHOPPING-HEADER-1 — final CI verification (2026-11-30)
- Code commit: `d16ee81ad446e17f183cb5f67f59de9827fea892`; exact approved paths only: `src/lib/recently-viewed-history.ts`, `src/components/recently-viewed-products.tsx`, and `src/components/site-header.tsx`.
- GitHub Actions run [46317459112](https://github.com/anshumansukhija-design/Manticore/actions/runs/46317459112) completed successfully on that exact head. The workflow passed install, lint, model tests, MongoDB integration, type-check and production build.
- Header shortcut/count uses validated browser-local Recently viewed records, updates via same-tab event and cross-tab storage event, and targets the homepage section anchor. Storage write failure does not announce a new persisted count. No cart count, account sync or personalization claim.
- Static self-review completed. Owner-side browser/mobile/keyboard/screen-reader acceptance remains pending; no browser test is claimed.


## DEMO-WISHLIST-ROUTE-AND-CARDS-1 — dedicated wishlist and product-card save controls (owner continuation 2026-11-30)

Purpose: close the identified usability gap in the existing synthetic browser-local wishlist. The existing product-detail save button and homepage saved-list section are not a dedicated wishlist destination and product cards currently lack a save control.

### Batch A — wishlist route and product-card save affordance (approved exact paths; 3 code files maximum)

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/components/demo-wishlist.tsx` | Reuse and extend the existing validated browser-local store; provide a standalone wishlist-page presentation with useful empty state, saved listing links, remove/clear controls and disclosure | No duplicate storage schema; validate snapshots; display only synthetic snapshots; storage errors are honest and nonfatal; no price/stock claim; keyboard-accessible controls |
| `src/components/product-card.tsx` | Add an accessible save/remove wishlist control to every shared product card, using the existing demo wishlist helper/component | Card link remains independently navigable; toggle does not trigger product navigation; saved state loads and updates; no price/stock/cart mutation |
| `src/app/wishlist/page.tsx` | Create dedicated public `/wishlist` route using the shared wishlist UI | Route renders saved products and empty state; page title/metadata; internal links work; clear/remove supported; explicit browser-local synthetic-demo disclosure |

Batch A may only touch the three paths above. No API, database, auth, account sync, dependency, cart, checkout, seller/admin access, real-product claims, or unrelated catalogue/menu styling is approved. The wishlist remains a browser-local demo convenience and is not a production customer account wishlist.

### Batch B — menu and header destination (approved exact paths; separate batch)

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/components/site-header.tsx` | Point the header wishlist shortcut/count to `/wishlist` | Accessible label and validated count remain; zero-count click still opens the dedicated wishlist page |
| `src/lib/navigation/registry.ts` | Add a visible public Wishlist destination to the customer/mobile navigation where appropriate; update the existing customer-account registry entry only if its auth-gated status remains truthful | Wishlist links to `/wishlist`; do not imply authenticated account features or enable unimplemented account routes; no dead links |

Batch B is blocked until Batch A code CI passes. It is limited to the two paths above; no broader menu changes.

### Verification and honest status
- Before coding, inspect current branch, exact manifest, current component implementations and relevant tests.
- After each code batch, inspect exact diff and path scope; test saved/unsaved state, empty list, removal, clear, corrupt/unavailable storage, product-card navigation, mobile layout and keyboard semantics; run the repository CI.
- Owner browser/mobile/keyboard/screen-reader acceptance remains required. CI alone does not establish browser acceptance.
- Product variety remains a separate requirement: the current 600-item catalogue is synthetic test content, not a complete real marketplace assortment. Do not claim catalogue completeness or generate real sellers/products without an approved data source and truthful provenance.


## WISHLIST-PAGE-1 — code and navigation verification (2026-11-30)
- Batch A exact paths: \`src/components/demo-wishlist.tsx\`, \`src/components/product-card.tsx\`, \`src/app/wishlist/page.tsx\`. Final corrected code head \`66b0017717fc914f7c460455ae89e2c22fb93879\`; GitHub Actions run [46318438033](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318438033) passed exact-head lint, server/model tests, MongoDB integration, type-check and production build.
- Batch B exact paths: \`src/components/site-header.tsx\`, \`src/lib/navigation/registry.ts\`. Code head \`f7c9bf5adf443928f8da333dcc75836abc070395\`; GitHub Actions run [46318601618](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318601618) passed exact-head workflow.
- Public demo wishlist is \`/wishlist\`; header count links there even at zero. Mobile drawer and footer discovery menu include Wishlist. The account-only \`/account/wishlist\` remains unimplemented/auth-gated.
- Feature is browser-local synthetic demo data only. No account sync, price/stock snapshot, cart/checkout, reservations, alerts or production customer wishlist.
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending. Product catalogue assortment remains synthetic and incomplete.


## WISHLIST-PAGE-1 documentation verification closure
- Documentation/evidence commit \`2d922bd325f70807d1666063a37b155a2f9234e0\` passed GitHub Actions run [46318810743](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318810743) on that exact head: install, lint, server/model tests, MongoDB integration, type-check and production build.
- This confirms the wishlist implementation and owner-pending manual QA status were recorded in the project controls. Browser acceptance remains pending.

## WISHLIST-CARD-VISIBILITY-1 — approved UI discoverability correction (2026-11-30)

Owner reported the wishlist option was not findable on the catalogue product cards. Inspection confirmed a Save control exists in \`ProductCard\`, but it is rendered below title/shop/price as a small secondary button; the image itself has no visible save affordance. Treat this as a discoverability/UI placement defect, not user error.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| \`src/components/product-card.tsx\` | Place a clear wishlist heart control at the upper-right of each product-card image area, outside the product navigation link | Visible without scrolling card details; button and product link remain separate interactive elements |
| \`src/components/demo-wishlist.tsx\` | Provide compact, clear visual state for the card control while preserving accessible name/pressed state and existing storage logic | Unsaved/saved heart states distinguishable; accessible Save/Remove label; loading/storage behavior unchanged |
| \`src/app/globals.css\` | Style the card media wrapper and prominent heart control with responsive position, contrast, touch target and keyboard focus | Overlay visible on desktop/mobile; minimum 44px target; no clipping/overlap with demo label; focus ring visible |

Scope: visibility and placement only. Preserve the existing browser-local demo wishlist data model and route. No new persistence, account sync, live product claims, cart/checkout, dependencies, unrelated card redesign or catalogue data changes. After implementation, inspect exact diff and run full CI. Owner visual browser confirmation remains required.


## WISHLIST-CARD-VISIBILITY-1 — implementation verification (2026-11-30)
- Corrected the low-discoverability product-card save control: a 46px circular heart button now overlays the top-right of the product image; unsaved/saved states are visually distinct, with accessible name, pressed state, title, keyboard focus ring and disabled/loading behavior.
- Product-card image navigation remains a separate Link; exactly one wishlist toggle is rendered per shared card. Existing browser-local validation/storage/event behavior is unchanged.
- Exact approved code paths only: \`src/components/product-card.tsx\`, \`src/components/demo-wishlist.tsx\`, \`src/app/globals.css\`.
- Final code head \`23eda921e336c58cd69d8c02a3720d8e30c3aa32\` passed GitHub Actions run [46319528239](https://github.com/anshumansukhija-design/Manticore/actions/runs/46319528239): install, lint, server/model tests, MongoDB integration, type-check and production build.
- Static review verified the button is a sibling of the product Link, overlay is outside the image's clipping area, and the save action appears once. Owner visual/mobile/touch/keyboard/screen-reader confirmation remains pending; no browser acceptance is claimed.


## WISHLIST-HEART-REFINEMENT-1 — refined product-card save control (owner-authorized 2026-11-30)
Purpose: replace the visually heavy circular heart treatment with a more polished, editorial storefront control while keeping the wishlist action easy to discover and use.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/components/demo-wishlist.tsx` | Replace text heart glyph with a clean inline vector heart icon and refined state styling hooks; preserve existing local wishlist logic | Clear outline unsaved / filled saved state; accessible label and `aria-pressed`; no circle badge; no duplicate toggle |
| `src/app/globals.css` | Refine the card heart overlay as a compact, softly rounded translucent control with subtle shadow, crisp hover/focus/pressed states and responsive placement | No circular border; visually integrated with product art; 44px+ touch target; sufficient contrast and visible keyboard focus; no image clipping or label collision |

Scope: visual design and icon only. Keep the product-card toggle in its current separate sibling position and preserve existing browser-local wishlist data, persistence, events, routes, storage/error behavior and product navigation. No dependencies, account sync, catalogue data, cart/checkout or unrelated UI changes. Review exact diff and run full CI; owner browser/mobile/accessibility acceptance remains pending.


## WISHLIST-HEART-REFINEMENT-1 — implementation and CI verification (2026-11-30)
- Updated the product-card wishlist control from a circular button with text heart glyphs to a compact 46px softly rounded square overlay with translucent white surface, subtle shadow/blur and a clean inline SVG heart. Saved state uses a filled heart; unsaved state uses a crisp outline. Hover, focus, pressed and disabled states remain distinct.
- Exact code paths: `src/components/demo-wishlist.tsx`, `src/app/globals.css`; exact approved scope only. Product card placement, separate navigation link, browser-local storage model, events, route and failure behavior are unchanged.
- Code commit `9ef32a3d520b0ab13043cf4fa5d10b50b83a9dcb` passed GitHub Actions run [46320430429](https://github.com/anshumansukhija-design/Manticore/actions/runs/46320430429) on the exact SHA: install, lint, server/model tests, MongoDB integration, type-check and production build.
- Static self-review: no circle border; 46px target exceeds 44px minimum; SVG is decorative and the button retains dynamic accessible name, `aria-pressed`, keyboard focus, and screen-reader status; control remains a sibling of product link and does not trigger navigation. Owner visual/mobile/touch/keyboard/screen-reader acceptance remains pending; no browser acceptance is claimed.


## WISHLIST-AND-MOBILE-SEARCH-UX-2 — owner-authorized visual refinement (2026-11-30)
The owner requests a less awkward wishlist heart, a lower/cleaner mobile search placement, and a prominent product-detail wishlist action. This exact-path approval authorizes only the following UI files; no data model, storage, navigation, authentication, account sync or commerce behavior changes.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/app/globals.css` | Refine the product-card save icon styling and mobile header/search layout | Heart has no enclosing circular control; remains a visible 44px+ keyboard/touch target with clear saved/focus states; mobile search occupies a separate full-width row below the brand/actions with safe spacing and working suggestions | approved |
| `src/components/demo-wishlist.tsx` | Refine accessible card heart presentation and product-detail save CTA | Card toggle remains a separate button from product navigation, with dynamic accessible name, `aria-pressed`, storage synchronization and failure disclosure unchanged; detail CTA becomes prominent and easy to locate | approved |
| `src/app/products/[slug]/page.tsx` | Move the detail wishlist action near the product title/price | Save action appears in the first product information block, before secondary metadata/description; no purchase action or false availability added | approved |

Acceptance requires static review of exact diffs, lint, model/server tests, type-check and production build in GitHub Actions on the exact code head. Owner visual/mobile/touch/keyboard/screen-reader review remains pending until performed in the local browser.


### WISHLIST-AND-MOBILE-SEARCH-UX-2 — verification closure
- Code commit `a6e95138de7f1bbd44c9c2a9000b899d51153549` passed GitHub Actions run [46321102498](https://github.com/anshumansukhija-design/Manticore/actions/runs/46321102498) on the exact head: Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- The card heart is now a standalone heart treatment without an enclosing circular surface; the mobile search is a lower full-width row below brand/actions; product detail save action is placed beside the price.
- Browser-local wishlist behavior, route, events and storage semantics are unchanged. Owner visual/mobile/touch/keyboard/screen-reader acceptance remains pending; no local browser test is claimed.


## PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-1 — owner-authorized detail layout refinement (2026-11-30)
Owner requests the product-card heart closer to the upper-right corner and a compact product detail purchase area: price with heart-only wishlist control aligned right, followed by an Add to cart placement below. Exact paths authorized:
- `src/app/globals.css`: card heart offsets and detail price/action layout styling.
- `src/components/demo-wishlist.tsx`: detail wishlist control becomes icon-only while retaining accessible name, pressed state, storage sync and status feedback.
- `src/app/products/[slug]/page.tsx`: place price and heart on one row; show a disabled, clearly marked “Add to cart — Coming soon” because cart/checkout is not implemented. No cart behavior, inventory reservation, payment or order functionality is authorized.
CI must pass on exact code head. Owner browser/mobile/keyboard/screen-reader review remains pending.


### PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-1 — exact-head verification
- Code commit `bcf25a76b779e15216a967ce40bd352966afaf01` passed GitHub Actions run [46321925033](https://github.com/anshumansukhija-design/Manticore/actions/runs/46321925033): Compose validation, dependency install, lint, server/model tests, MongoDB integration, type-check and production build.
- Final visual placement: product-card heart offset is 1px from top/right; product-detail heart is an icon-only 46px accessible control immediately to the right of the price; disabled “Add to cart — Coming soon” is directly beneath. No cart behavior was activated.
- Owner visual/mobile/touch/keyboard/screen-reader review remains pending; no local browser test is claimed.


## PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-2 — far-right heart alignment (2026-11-30)
- Owner clarified that the product-detail wishlist heart should sit at the far-right edge of the price row, not immediately beside the amount.
- Updated only `src/app/globals.css`: `.product-price-wishlist-row` now uses `justify-content: space-between` and `width: 100%`; price remains left-aligned, the icon-only heart is flush right within the purchase-summary row, and the disabled “Add to cart — Coming soon” remains below.
- Exact code commit `27c9c5aa9b618eacb4bacf4607ff362e0b3175ac` passed GitHub Actions run [46322572313](https://github.com/anshumansukhija-design/Manticore/actions/runs/46322572313) on the exact head. No wishlist behavior, cart functionality, data, or local browser state was changed.
- Owner visual/responsive/touch/keyboard/screen-reader confirmation remains pending; no local browser update or visual test is claimed.


## CATALOGUE-IDENTITY-1 — canonical product and seller listing model (owner continuation 2026-11-30)

Purpose: begin the database-backed catalogue without confusing canonical product identity with seller-specific offers. This is schema/model foundation only; it does not create migrations, records, APIs, seller access or public product results.

### Exact approved code paths — one batch (3 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/catalogue.ts` | Define separate Mongoose Product and Listing models with explicit references and lifecycle defaults | Product is canonical and has no seller/shop ownership or offer price; Listing references Product and owns seller/shop/SKU/price/currency/condition/status; strict schemas; indexes enforce canonical slug and shop-scoped seller SKU uniqueness; default states are non-public |
| `src/lib/server/models/catalogue.test.ts` | Add model validation and schema/index tests for both entities | Required fields, slug/SKU formats, ObjectId references, integer minor-unit price, currency code, defaults, unique indexes and strict field separation are covered without a database |
| `package.json` | Register catalogue model tests in `npm run test:models` | CI runs tests; no new dependency and no lockfile change |

### Domain boundary and limits
- Product and Listing remain distinct; seller/shop identifiers are references only and do not establish authentication or ownership.
- Product/Listing status defaults are draft. No model alone grants publication; a future service must enforce category/product/listing eligibility, seller/shop approval, market policy and server authorization.
- Price is stored as integer minor units plus explicit ISO currency code. No FX, tax, promotion, stock, reservation, checkout or price display calculation is implemented.
- No variant/SKU inventory model, Brand model, seller/shop model, migration, seed, route/API, admin/seller portal or public database-backed catalogue is included.
- Existing synthetic demo storefront remains unchanged. Batch acceptance requires exact-path diff review, model tests, lint, type-check and production build in GitHub Actions. No local DB/browser acceptance is claimed.


### CATALOGUE-IDENTITY-1 — implementation and exact-head CI closure (2026-11-30)
- Exact approved code paths only: `src/lib/server/models/catalogue.ts`, `src/lib/server/models/catalogue.test.ts`, and `package.json`.
- Product and Listing Mongoose models are separate. Product stores canonical name/slug/description/category/status; Listing stores product/seller/shop references, shop-scoped seller SKU, integer minor-unit price, ISO currency, condition and offer status.
- Both schemas use strict mode and default to draft. Unique indexes are declared for Product slug and `(shopId, sellerSku)`; no migration or index deployment was run.
- Model tests cover defaults, required category, slug, strict entity separation, SKU normalization, price/currency validation and uniqueness index declarations.
- Code commit `96b019af25da817f2c3e509e48f606e120ec38fb` passed exact-head GitHub Actions run [46323305787](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323305787): Compose validation, install, lint, model tests, MongoDB category integration, type-check and production build.
- No public catalogue route, listing service, seller/shop model, stock/inventory, variant, API, migration, seed or production marketplace behavior was added. Owner browser/database acceptance is not applicable to this schema-only batch and no local DB changes are claimed.


## SELLER-SHOP-IDENTITY-1 — seller profile and shop identity models (owner continuation 2026-11-30)

Purpose: add the minimum schema foundation that Listing already references. This is domain identity only; it does not bind a profile to an authenticated user, authorize seller actions, or enable seller onboarding.

### Exact approved code paths — one code batch (3 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/seller-shop.ts` | Define strict Mongoose SellerProfile and Shop models with separate public-facing identity and lifecycle states | SellerProfile has normalized unique slug, display name and draft-first review status; Shop references SellerProfile, has normalized unique public slug, name/description and draft-first status; timestamps and indexes; no PII, payout, KYC or owner-account binding |
| `src/lib/server/models/seller-shop.test.ts` | Add deterministic model validation/index tests | required fields, slug/name validation, default non-public states, Shop→SellerProfile reference, strict entity separation and unique slug index declarations |
| `package.json` | Register seller/shop model tests in existing `npm run test:models` | Preserve all existing tests; no new dependency or lockfile change |

### Ownership, cardinality and safety boundary
- One SellerProfile may have multiple Shops; each Shop references exactly one SellerProfile. Listing already stores sellerId and shopId separately; a future authorized listing service must verify that the referenced Shop belongs to the same SellerProfile before create/update/publication.
- This batch deliberately does not add account/user ownership because the authentication/session provider and account model are not decided. It does not allow any actor to claim, read privately, mutate or publish a seller/shop.
- Draft/pending/active status fields are data only. No seller approval or publication is implied.
- No route, API, service, migration, seed, index deployment, seller portal, KYC, legal identity, payout, inventory or public database-backed shop page is approved.
- Existing synthetic demo storefront remains unchanged. Acceptance: exact-path diff review, lint, server/model tests, MongoDB integration, type-check and production build in GitHub Actions. No local database/browser acceptance is claimed.


### SELLER-SHOP-IDENTITY-1 — implementation and exact-head CI closure (2026-11-30)
- Exact approved code paths only: `src/lib/server/models/seller-shop.ts`, `src/lib/server/models/seller-shop.test.ts`, and `package.json`.
- Added strict, timestamped SellerProfile and Shop models. SellerProfile has display name, normalized unique slug and draft-first review status. Shop has a required SellerProfile ObjectId reference, name/slug/description and draft-first shop lifecycle; public shop slug is unique.
- Seven deterministic model tests cover defaults, required fields, slug validation, strict separation, seller reference and index declarations.
- Code commit `cdc9ba31db584f0cfdfa6480aedfe085ab298925` passed exact-head GitHub Actions run [46323703189](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323703189): Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Manifest approval commit `ea2bcbc7444b0d851b96280da0c3b0d0037cda46` passed documentation CI run [46323653863](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323653863).
- No owner-account binding, auth/RBAC, service/API, seller portal, migration/index deployment, seed or public database-backed shop route was added. Shop-to-seller and Listing-to-Shop/Seller consistency must be enforced by a future authorized service. No local database/browser acceptance is claimed.


## PRODUCT-VARIANT-IDENTITY-1 — product variant model (owner continuation 2026-11-30)

Purpose: represent canonical product options (for example size/color) separately from seller-specific listing SKU, price and inventory. This is model-only; it does not enable variants in the storefront or seller listing flows.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/catalogue.ts` | Add strict ProductVariant model and optional Listing.variantId reference | Variant references canonical Product; has required label, normalized stable `variantKey`, controlled key/value attributes and draft-first status; unique `(productId, variantKey)`; Listing can optionally reference a variant but retains productId, sellerId, shopId, sellerSku, price and currency |
| `src/lib/server/models/catalogue.test.ts` | Extend catalogue model tests | required product/label/key, key normalization/validation, attribute validation and unique-key index; optional listing variant reference; strict boundary confirms no seller price/stock on ProductVariant |

### Domain and safety boundaries
- ProductVariant is canonical and belongs to exactly one Product. Listing.variantId is optional for backward-compatible simple products; when present, future authorized listing service must verify ProductVariant.productId equals Listing.productId and that the variant is eligible.
- Seller SKU remains on Listing and is shop-scoped. ProductVariant has no seller SKU, price, currency, stock, inventory or purchase state.
- Attributes are descriptive key/value pairs only; no category-specific schema, option matrix generator, variant explosion, media mapping or buyer selector is approved in this batch.
- No migration, index deployment, seed, API, seller portal, public catalogue, auth/RBAC or storefront change. Draft defaults do not imply publication. Acceptance is exact-path diff review plus existing model tests, lint, MongoDB integration, type-check and production build in GitHub Actions.


### PRODUCT-VARIANT-IDENTITY-1 — implementation and exact-head CI closure (2026-11-30)
- Exact approved code paths: `src/lib/server/models/catalogue.ts` and `src/lib/server/models/catalogue.test.ts` (2-file code batch; no package/dependency change).
- Added strict, timestamped ProductVariant with required Product reference, label, normalized stable variantKey, descriptive key/value attributes and draft-first status. Unique compound index declaration is `(productId, variantKey)`; Listing now has an optional ProductVariant reference while retaining its Product, SellerProfile, Shop, SKU, price and currency fields.
- Model tests cover required fields, key normalization/validation, duplicate attribute keys, optional Listing.variantId, index declarations and rejection of seller price/stock on ProductVariant.
- Exact code commit `376c99fee5af0babdf40da1205c96f57c92adece` passed GitHub Actions run [46324125819](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324125819): Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- No migration/index deployment, data seed, variant-option matrix, media mapping, seller service, API, storefront selector, inventory or purchase behavior was added. Future authorized listing service must verify Listing.variantId belongs to Listing.productId and is eligible. No local DB/browser acceptance is claimed.


## BRAND-IDENTITY-1 — canonical brand model (owner continuation 2026-11-30)

Purpose: establish canonical brand identity independently from products, sellers and shops. This is model-only and does not publish brands or create storefront brand pages.

### Exact approved code paths — one code batch (3 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/brand.ts` | Add strict, timestamped Brand model | Required display name and normalized unique slug; optional bounded description; draft-first lifecycle; optional Category ObjectId associations with duplicate-reference validation; unique slug and status/name index declarations |
| `src/lib/server/models/catalogue.ts` | Add optional Product.brandId reference | Canonical Product may reference Brand without seller/shop/offer fields; existing products without a brand remain valid |
| `src/lib/server/models/catalogue.test.ts` | Add Brand and Product-brand reference model tests | Required fields, slug normalization/validation, draft default, category reference validation, index declarations, optional Product.brandId and strict separation from seller/verification data |

### Domain and safety boundaries
- Brand is a canonical catalogue identity, not a SellerProfile, Shop, manufacturer verification, seller authorization or sponsored placement.
- Product.brandId is optional and preserves existing products. Future authorized product service must verify Brand status and any category association before publication.
- No brand alias/import/verification workflow, admin route, public brand directory, migration/index deployment, seed, API, seller portal or storefront page is approved. No "official", "verified" or authenticity claims may be inferred from this model.
- Acceptance requires exact-path diff review, model tests, lint, MongoDB integration, type-check and production build in GitHub Actions. No local DB/browser acceptance is claimed.


### BRAND-IDENTITY-1 — implementation and exact-head CI closure (2026-11-30)
- Exact approved code paths only: `src/lib/server/models/brand.ts`, `src/lib/server/models/catalogue.ts` and `src/lib/server/models/catalogue.test.ts` (3-file code batch; no dependency or lockfile change).
- Added strict, timestamped Brand with required name, normalized unique slug, bounded description, optional Category ObjectId associations with duplicate-reference validation and draft-first lifecycle. Product.brandId is optional, preserving unbranded Product records.
- Model tests cover Brand required fields/slug/status/category references/index, optional Product.brandId and strict rejection of seller/verification claims.
- Exact code commit `4ffa39cf7b5ed68ea42328dcf71fc393a6a458b4` passed GitHub Actions run [46324566201](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324566201): Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- No brand verification/official status, alias/import workflow, migration/index deployment, seed, admin/public route, API, seller portal or storefront page was added. Brand status alone does not prove authenticity. Future product service must validate brand approval and category association. No local DB/browser acceptance is claimed.


## CATEGORY-ATTRIBUTE-SET-1 — versioned category attribute schema (owner continuation 2026-11-30)

Purpose: model typed, category-specific product attributes as versioned configuration. This batch defines schema only; it does not store product attribute values or alter the current synthetic catalogue.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/category-attributes.ts` | Add strict, timestamped CategoryAttributeSet model with embedded attribute definitions | Required Category reference and positive integer version; typed attribute key/label; `text | number | boolean | enum` type; required/searchable/filterable flags; optional numeric unit; enum values validated; unique attribute keys; draft-first status; unique `(categoryId, version)` index declaration |
| `src/lib/server/models/category.test.ts` | Extend existing category model test file (already registered in `npm run test:models`) | valid set/version, required fields, type/enum/unit rules, duplicate keys/values, status default and index declaration; no product-value or seller data |

### Domain and safety boundaries
- Attribute sets define category schema only. They do not contain product attribute values, seller listing values, inventory, price, media, search execution or UI forms.
- Approved versions must be treated as immutable by future authorized service; version creation, activation, rollback and category assignment are service-level workflows not implemented here.
- No product/listing schema change, service/API, admin route, migration/index deployment, seed, public catalogue or category activation is approved. No local DB/browser acceptance is claimed.
- Acceptance requires exact-path diff review, model tests, lint, MongoDB integration, type-check and production build in GitHub Actions.


### CATEGORY-ATTRIBUTE-SET-1 — implementation and exact-head CI closure (2026-11-30)
- Exact approved code paths only: `src/lib/server/models/category-attributes.ts` and `src/lib/server/models/category.test.ts` (2-file code batch; no package/dependency change because category.test.ts was already included in test:models).
- Added strict, timestamped CategoryAttributeSet with required Category reference, positive integer version, embedded typed definitions (`text | number | boolean | enum`), required/searchable/filterable flags, numeric unit, enum values, unique attribute keys and draft-first status. Unique index declaration: `(categoryId, version)`.
- Tests cover normalization/defaults, required fields, integer version, non-empty attributes, unique keys/enum values, type/unit rules and index declaration.
- Exact code commit `13e814b1e75e5183ddeb9a66251628a1370504ec` passed GitHub Actions run [46324953802](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324953802): Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- No Product/Listing attribute values, admin editing, version publication/rollback service, migration/index deployment, seed, API, UI or public category activation was added. Approved versions must be immutable by future service policy. No local DB/browser acceptance is claimed.


## PRODUCT-ATTRIBUTE-VALUE-1 — canonical product attribute values (owner continuation 2026-11-30)

Purpose: store product-specific typed attribute values against an explicit CategoryAttributeSet ID/version snapshot. This batch is schema-only and does not create product records or activate dynamic forms/search.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/catalogue.ts` | Extend Product with optional attribute-set reference/version and strict typed attribute values | Product remains valid without attributes; values have normalized key and `text | number | boolean | enum` type with exactly one matching value field; non-empty values and unique keys; attribute values require set ID and version snapshot |
| `src/lib/server/models/catalogue.test.ts` | Extend catalogue model tests | valid typed values for all types, required set/version snapshot, missing/multiple mismatched value fields, duplicate keys, product without attributes and strict field boundary |

### Domain and safety boundaries
- Product values must reference a specific CategoryAttributeSet ID/version. Schema validates value shape only; future authorized product service must load the set and validate category match, approved status, required attributes, type, enum membership and unit semantics.
- No product editor, seller/admin API, dynamic form, search facet, migration/index deployment, seed, public catalogue change or product attribute backfill is approved. Existing synthetic fixtures remain unchanged.
- Acceptance requires exact-path diff review, model tests, lint, MongoDB integration, type-check and production build in GitHub Actions. No local DB/browser acceptance is claimed.


### PRODUCT-ATTRIBUTE-VALUE-1 — implementation and exact-head CI closure (2026-11-30)
- Exact approved code paths only: `src/lib/server/models/catalogue.ts` and `src/lib/server/models/catalogue.test.ts` (2-file code batch; no package/dependency change).
- Product now optionally stores CategoryAttributeSet ID/version plus strict typed values (`text | number | boolean | enum`) with normalized unique keys and exactly one matching value field. Values require both set ID and version; a product without attributes remains valid.
- Tests cover all value types including boolean false, snapshot linkage, missing/multiple/mismatched values, duplicate keys and integer version.
- Exact code commit `c399642ce0ea30e5e32d18e6fd4b82b919f55dee` passed GitHub Actions run [46325355429](https://github.com/anshumansukhija-design/Manticore/actions/runs/46325355429): Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Model shape only: future service must validate set category, approved status, required keys, enum membership and unit semantics. No product editing, seller/admin API, dynamic forms, search facets, migration/index deployment, seed or local DB/browser acceptance was performed.


## LISTING-ELIGIBILITY-1 — reusable cross-model eligibility validator (owner continuation 2026-11-30)

Purpose: add a pure server-side validator for loaded Listing/Product/Category/SellerProfile/Shop and optional Brand/CategoryAttributeSet/ProductVariant snapshots. It will be a reusable safety boundary for future public catalogue and seller services, not an API or database query.

### Exact approved code paths — one code batch (3 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/listing-eligibility.ts` | Add pure eligibility validator with stable reason codes | Verify listing/product/category/seller/shop status and IDs; shop seller ownership; optional Brand approved/category match; Product attribute-set ID/version/category/status; optional variant approved and belongs to Product; missing required related snapshots fail closed |
| `src/lib/server/services/listing-eligibility.test.ts` | Add unit tests for eligibility and rejection reasons | eligible simple and variant listing; inactive/unapproved records; seller/shop mismatch; brand/category mismatch; attribute-set version/category/status mismatch; variant/product mismatch; missing related snapshot fail-closed |
| `package.json` | Register validator test in `npm run test:models` | Existing scripts/dependencies unchanged except test path list; no lockfile change |

### Domain and safety boundaries
- Validator receives already-loaded snapshots and performs no DB access, auth, mutation, publication or index deployment. Callers must load records by the exact IDs and must never pass unrelated snapshots.
- This validator is not authentication/RBAC and cannot authorize seller writes. Seller write service remains blocked until account/session provider and tenant scope are decided.
- No route/API, public catalogue query, admin/seller UI, migration, seed, production records or storefront change is approved. No local DB/browser acceptance is claimed.
- Acceptance requires exact-path diff review, unit/model tests, lint, MongoDB integration, type-check and production build in GitHub Actions.


### LISTING-ELIGIBILITY-1 — implementation and exact-head CI closure (2026-11-30)
- Exact approved code paths: `src/lib/server/services/listing-eligibility.ts`, `src/lib/server/services/listing-eligibility.test.ts`, and `package.json` (3-file code batch).
- Added pure `evaluateListingEligibility` with stable reason codes. It checks active/approved listing, Product, Category, SellerProfile and Shop; listing/product/seller/shop references and Shop ownership; optional approved Brand/category compatibility; Product attribute-set ID/version/category/status; and optional approved variant/product linkage. Missing required snapshots fail closed.
- Registered unit tests in `npm run test:models`; no dependencies or lockfile changed.
- Exact code commit `8594ed4f3de8c886ca65b1e1d5739e2f8502d987` passed GitHub Actions run [46325827594](https://github.com/anshumansukhija-design/Manticore/actions/runs/46325827594): Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Validator is pure and does not load records, authenticate, mutate, publish or authorize seller writes. Callers must supply exact referenced snapshots. No route/API, DB query, migration, seed or local DB/browser acceptance is claimed.


## PUBLIC-LISTING-READ-1 — database-backed public listing detail query (owner continuation 2026-11-30)

Purpose: add a read-only service that returns one listing detail only when its complete loaded Product/Category/SellerProfile/Shop and optional Brand/AttributeSet/Variant graph passes the approved eligibility validator. This is service-only; no public route or UI is added.

### Exact approved code paths — one code batch (3 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add `getPublicListingById` read service | Validate ObjectId input; query only active Listing; load exact related IDs; pass snapshots to eligibility validator; return null for missing/ineligible graph; return a typed public DTO that excludes seller SKU/private fields |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Add MongoDB integration coverage | Valid active graph returns sanitized public details; hidden/unapproved listing/product, seller/shop mismatch, missing or mismatched Brand/AttributeSet/Variant return null; cleanup test records |
| `package.json` | Register integration test in `npm run test:integration` | Keep existing category integration test; no dependency or lockfile change |

### Domain and safety boundaries
- Service reads persisted records and never creates, edits, approves or publishes them. Caller must not bypass the eligibility result.
- Listing SKU, seller private data, inventory, payment, stock reservation, customer data and admin fields must not be returned.
- Integration tests must restrict writes to loopback MongoDB and database `manticore_test`; test-created indexes/data remain confined to that test database.
- No route/API, storefront wiring, pagination/search, seller write service, auth/RBAC, migration/index deployment, seed or public market activation is approved. No local DB/browser acceptance is claimed.
- Acceptance requires exact-path diff review, MongoDB integration, model tests, lint, type-check and production build in GitHub Actions.


### PUBLIC-LISTING-READ-1 — implementation and exact-head CI closure (2026-11-30)
- Exact approved code paths: `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, `package.json` (3-file code batch).
- Added read-only `getPublicListingById`: validates ObjectId input, queries active Listing, loads exact related records, runs the eligibility validator and returns null for ineligible/missing graph. Returned DTO includes public price/currency/condition and safe Product/Category/Seller/Shop/Brand/Variant details; seller SKU and sellerId are excluded.
- Integration test is restricted to loopback MongoDB `manticore_test`, uses per-run unique slugs/SKUs and cleans created records. `test:integration` now runs both category and public listing integration tests.
- CI corrections: initial code run [46326409362](https://github.com/anshumansukhija-design/Manticore/actions/runs/46326409362) failed type-check (implicit-any projection callbacks); type annotations were added. Subsequent run [46326561735](https://github.com/anshumansukhija-design/Manticore/actions/runs/46326561735) failed integration assertions because fixture slugs were made unique but expected values remained static. Assertions were corrected to use the per-run slug helper.
- Final exact code head `b4a9570607e02290c7f60f64a53e124580528579` passed GitHub Actions [46326714635](https://github.com/anshumansukhija-design/Manticore/actions/runs/46326714635): Compose validation, install, lint, model tests, MongoDB integration, type-check and production build.
- No public route/UI, list/search/pagination, seller write service, auth/RBAC, migration/index deployment, seed or local browser/DB acceptance was performed.


## PUBLIC-PRODUCT-OFFERS-1 — eligible offers for a canonical product (owner continuation 2026-11-30)

Purpose: support a product detail view that shows eligible seller offers for a canonical Product slug, using the verified public listing detail service and eligibility validator.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add `getPublicOffersByProductSlug` | Query only approved canonical Product and active candidate Listings; load each through the public detail service; filter ineligible graphs; deterministic price-minor-unit then listing-ID sort; bounded candidate scan and limit |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Extend existing public catalogue integration test | Multiple eligible offers return in deterministic order; unapproved/mismatched seller/shop/variant offers are excluded; invalid or unknown slug returns empty result; test records remain isolated/cleaned |

### Domain and safety boundaries
- Offers are read-only and may be incomplete when the bounded candidate scan limit is reached; response must explicitly expose whether more active candidates may exist.
- Product slug does not authorize seller data; DTO remains sanitized and excludes seller SKU, sellerId, inventory, payment and private account fields.
- No product route/UI, seller write service, auth/RBAC, checkout, migration/index deployment, seed or market activation is approved. No local DB/browser acceptance is claimed.
- Acceptance requires exact-path diff review, MongoDB integration, model tests, lint, type-check and production build in GitHub Actions.


### PUBLIC-PRODUCT-OFFERS-1 — implementation and exact-head CI closure (2026-11-30)
- Exact approved code paths: `src/lib/server/services/public-catalogue.ts` and `src/lib/server/services/public-catalogue.integration.test.ts` (2-file code batch; no package/dependency change).
- Added `getPublicOffersByProductSlug`: finds only approved canonical Product, selects active listing candidates sorted by price then ID, loads each through the verified public detail service, filters ineligible graphs, returns eligible offers in deterministic price order and a `hasMoreCandidates` indicator when the bounded candidate scan may omit further candidates.
- Candidate scan is bounded (at most 100 active listings) and detail loads are batched at 12 concurrent requests to avoid unbounded DB fan-out.
- Exact final code commit `c15ba92d327a02afdc7b57c6d732004c45a748d1` passed GitHub Actions [46327363243](https://github.com/anshumansukhija-design/Manticore/actions/runs/46327363243): Compose validation, install, lint, model tests, MongoDB integration, type-check and production build.
- Integration covers two eligible offers sorted by price and exclusion of shop/seller and variant/Product mismatches; invalid/draft product slug returns no offers. No route/UI, migration/index deployment, seed or local DB/browser acceptance was performed.


## PUBLIC-LISTING-PAGE-1 — bounded cursor pagination for eligible listings (owner continuation 2026-11-30)

Purpose: add a read-only paginated listing query for storefront browse/shop pages, reusing public detail eligibility and deterministic cursor semantics.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add `listPublicListings` with optional shop filter | Active listings sorted by stable ObjectId cursor; bounded candidate scan; validate cursor/shop ID; load public details in bounded batches; exclude ineligible records; return items, nextCursor and hasMoreCandidates |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Extend MongoDB integration coverage | Shop-filtered two-page traversal returns eligible fixture listings once, skips draft/mismatched records, cursor progresses across filtered candidates, terminal page has no cursor; invalid cursor/shop ID fails closed |

### Domain and safety boundaries
- Cursor is an ObjectId-based stable continuation over Listing IDs; caller must preserve returned cursor and not infer total counts.
- Candidate scanning is bounded and may require another page when ineligible records consume scan capacity; this must be explicit through `hasMoreCandidates` and nextCursor.
- No route/UI, search facets, total count, seller write service, auth/RBAC, migration/index deployment, seed or public market activation is approved. No local DB/browser acceptance is claimed.
- Acceptance requires exact-path diff review, MongoDB integration, model tests, lint, type-check and production build in GitHub Actions.


### PUBLIC-LISTING-PAGE-1 — implementation and exact-head CI closure (2026-11-30)
- Exact approved code paths: `src/lib/server/services/public-catalogue.ts` and `src/lib/server/services/public-catalogue.integration.test.ts` (2-file code batch).
- Added `listPublicListings` with ObjectId cursor, optional shop filter, active Listing candidates sorted by ID, bounded 100-candidate scan, eligibility filtering and 12-at-a-time public detail loads. Returns `items`, `nextCursor` and `hasMoreCandidates`; invalid cursor/shop ID fails closed.
- Integration covers shop-scoped two-page traversal of two eligible listings, skipping draft/variant mismatch, no duplicate IDs, terminal cursor and invalid inputs.
- Exact code commit `375f81f8eeced4a6e175d02dc7a42a3e204f7962` passed GitHub Actions [46327862583](https://github.com/anshumansukhija-design/Manticore/actions/runs/46327862583): Compose validation, install, lint, model tests, MongoDB integration, type-check and production build.
- No route/UI, total count, search facets, seller write service, auth/RBAC, migration/index deployment, seed or local browser/DB acceptance was performed.


## PUBLIC-PRODUCT-DETAIL-UI-1 — connect verified database offers to product detail (owner continuation 2026-11-30)

Purpose: let an existing product-detail route display real persisted eligible offers when available, while preserving the clearly disclosed synthetic demo fallback. This does not activate checkout or real inventory.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/products/[slug]/page.tsx` | Add database-offer lookup with graceful, explicit fallback | Query only when `MONGODB_URI` exists; render DB branch only when eligible offers exist; on DB failure preserve demo page with clear unavailable/fallback notice; keep existing synthetic product behavior |
| `src/components/public-product-offers.tsx` | Add accessible responsive public offer section | Show canonical product name/description, eligible offer price/currency, shop name, condition and variant; display bounded-scan notice; no dead shop links, seller SKU, stock, wishlist, cart or checkout claims |

### Domain and safety boundaries
- Database branch uses only `getPublicOffersByProductSlug` and its sanitized DTO. It must not expose private seller fields or invent stock/availability.
- Synthetic fallback remains visibly labeled and is never mixed into real database offers. If DB lookup fails, show an honest fallback notice.
- No new API route, seller/admin write route, checkout, inventory reservation, migration/index deployment, seed or market activation is approved. No local browser acceptance is claimed.
- Acceptance requires exact-path diff review, lint, type-check and production build in GitHub Actions; owner browser/responsive/keyboard/screen-reader review remains pending.


## PUBLIC-PRODUCT-DETAIL-UI-1 — completion evidence (2026-11-30)

The approved 2-file batch is implemented:
- `src/app/products/[slug]/page.tsx`: when `MONGODB_URI` is configured, lazily loads the read-only public offer service; eligible persisted offers take precedence. If no eligible DB offer exists or lookup fails, the page clearly labels the synthetic demo fallback and distinguishes lookup failure from an empty eligible result.
- `src/components/public-product-offers.tsx`: responsive read-only product/offer section with sanitized product attributes, seller/shop public names, price/currency, condition and optional variant; no seller SKU, stock or checkout claim. Internal navigation uses Next Link.
- Exact implementation head `1a31f7d6b88764b1255ed5a0ab134108d931b8eb`; exact-head CI [46328757042](https://github.com/anshumansukhija-design/Manticore/actions/runs/46328757042) passed Compose validation, dependency install, lint, server model tests, MongoDB integration, type-check and production build.
- No database seed, route for seller writes, migration/index deployment, cart/checkout, inventory reservation, market activation or local browser acceptance.


## PUBLIC-CATALOGUE-UI-1 — database-backed public catalogue (owner continuation 2026-11-30)

Purpose: connect the existing public `/products` route to the verified read-only `listPublicListings` service when database configuration is present, while preserving the synthetic catalogue as an explicitly labeled fallback.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/products/page.tsx` | Add database catalogue branch with cursor pagination | Call service only when `MONGODB_URI` is configured; lazy import; valid eligible listing DTOs only; distinguish empty results and DB failure from synthetic fallback; do not render demo filters/sort/stock controls in DB mode |
| `src/components/public-listing-grid.tsx` | Render sanitized public listing cards and continuation | Next Link product detail navigation; public product/category/shop/brand/price/condition only; no seller SKU, stock, ratings, checkout or wishlist persistence claims; accessible responsive grid and cursor link |

### Domain and safety boundaries
- Database results must never be mixed with synthetic demo records. If no eligible DB listing exists, or DB lookup fails, the page must clearly state why it is showing the synthetic demo catalogue.
- Use the existing bounded cursor service and its `nextCursor`/`hasMoreCandidates`; do not claim total counts, facets, DB search, or sorting/filtering that the service does not implement.
- No seller/admin write route, auth/RBAC, inventory, cart/checkout, migration/index deployment, seed, production data import or market activation is approved. No local browser acceptance is claimed.
- Acceptance requires exact-path diff review, lint, model tests, MongoDB integration, type-check and production build in GitHub Actions; owner browser/responsive/keyboard/screen-reader review remains pending.


## PUBLIC-CATALOGUE-UI-1 — completion evidence (2026-11-30)
- Implemented the approved 2-file batch: `src/app/products/page.tsx` and `src/components/public-listing-grid.tsx`.
- The public `/products` route now uses the read-only listing service when `MONGODB_URI` is configured and eligible records are returned. It renders sanitized public product/category/shop/brand/price/condition/variant/attribute fields and cursor-based Load more navigation.
- Database mode does not render synthetic filters or mix demo records. Invalid cursors fail with a clear restart link; an empty first DB page or DB lookup failure is disclosed before the separate synthetic fallback.
- Initial exact-head CI found React lint errors from JSX inside try/catch. Corrected by limiting try/catch to the service query; JSX now renders outside it.
- Final code head `ee734c5dc6d3ecb547604f86d18a08fc309f5491`; exact-head CI [46346971880](https://github.com/anshumansukhija-design/Manticore/actions/runs/46346971880) passed Compose validation, dependency install, lint, server/model tests, MongoDB integration, type-check and production build.
- No seller write route, auth/RBAC, inventory, checkout, production seed/import, migration/index deployment, market activation or local browser acceptance was performed.


## PUBLIC-SHOP-READ-1 — resolve public shop identity (owner continuation 2026-11-30)

Purpose: add a read-only resolver for an active persisted Shop public slug and its approved SellerProfile identity, as a prerequisite to connecting shop profile pages to shop-scoped catalogue listings.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add `getPublicShopBySlug` returning a sanitized public shop/seller DTO | Normalize and validate slug; require active Shop and approved SellerProfile; return only public IDs/names/slugs/description; invalid or unavailable graph returns null |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify persisted public shop lookup | Loopback `manticore_test` integration checks case-normalized slug, public fields, unknown slug and approved seller/shop fixture; reuse existing test fixture cleanup |

### Boundaries
- No shop route/UI, shop listing pagination, seller edit/write, authentication/RBAC, private/legal/KYC data, address/phone/hours, inventory, checkout, production records, migration/index deployment or market activation is approved in this batch.
- The next route must resolve shop by slug server-side and use the returned database Shop ID for `listPublicListings({ shopId })`; never accept an arbitrary user-provided Shop ID as the public identity.
- Acceptance: exact diff review, lint, model tests, MongoDB integration, type-check and production build; no local browser acceptance claimed.


## PUBLIC-SHOP-READ-1 — implementation completion (2026-11-30)
- Added `getPublicShopBySlug` to the read-only public catalogue service. It validates/normalizes a public slug, requires an active Shop and approved SellerProfile, and returns only public shop identity/description and seller display name/slug.
- Integration verifies uppercase slug normalization, public DTO fields, unknown slug and rejection when the linked seller is suspended.
- Exact code head `0519d1ac439f37cfc2e8890f1680266a96ed16f6`; exact-head CI [46347605614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46347605614) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.

## PUBLIC-SHOP-UI-1 — database-backed public shop profile (next exact code batch)
Purpose: connect public shop profile route to persisted public shop identity and shop-scoped listing pages, retaining synthetic shop profile fallback when no persisted shop exists.

### Exact approved code paths — one code batch (3 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/shops/[slug]/page.tsx` | Resolve DB shop by slug and load listings by resolved Shop ID | Lazy DB service calls only when `MONGODB_URI` exists; validate cursor; never accept arbitrary Shop ID; if persisted shop exists but listings fail, show error without mixing synthetic listings; disclose synthetic fallback when DB shop is absent |
| `src/components/public-shop-profile.tsx` | Render public shop profile and scoped listing section | Public shop/seller name/description only; no address, phone, hours, private seller details or verification claims; accessible responsive profile and empty/error states |
| `src/components/public-listing-grid.tsx` | Support route-aware continuation URL | Add optional `nextPageHref` while retaining catalogue default; shop continuation stays within the same shop slug/cursor; no other behavior changes |

### Boundaries
- Reuse `getPublicShopBySlug` and `listPublicListings({ shopId })`; never query listings from a URL-supplied shop ID.
- No shop directory DB conversion, seller edit/write, auth/RBAC, inventory, cart/checkout, address/phone/hours, production seed/import, migration/index deployment or market activation.
- Acceptance: exact-path diff review, lint, model tests, MongoDB integration, type-check and build. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## PUBLIC-SHOP-UI-1 — completion evidence (2026-11-30)
- Implemented the approved 3-file batch: `src/app/shops/[slug]/page.tsx`, `src/components/public-shop-profile.tsx`, and `src/components/public-listing-grid.tsx` (route-aware pagination/empty-state links).
- Shop profile route resolves persisted shop by public slug, then uses the resolved database Shop ID for eligible listing pagination. Cursor links remain on the same shop route.
- Persisted shop pages show only public shop/seller names and description plus sanitized listing fields; no address, phone, hours, private seller details or verification claims.
- If a persisted shop resolves but listings fail, the page shows an error and does not mix synthetic listings. If no persisted shop exists or DB profile lookup fails, the separate synthetic profile is disclosed.
- First exact-head CI caught an unescaped apostrophe in the cursor error copy; corrected. Final code head `2556f1ed8dc5643b3613d3edaf4d12e5421482ab`; exact-head CI [46348253866](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348253866) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- No seller write/auth, inventory, checkout, production seed/import, migration/index deployment, market activation or local browser acceptance.

## PUBLIC-SHOP-DIRECTORY-READ-1 — public shop directory query (next exact code batch)
Purpose: provide a bounded, cursor-paginated read-only directory of active persisted Shops whose linked SellerProfile is approved.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add `listPublicShops` with cursor and bounded candidate scan | Active shops only; approved linked sellers only; public identity DTO; deterministic ObjectId cursor; bounded candidate scan; no listing count/rating/verification claims |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify shop directory filtering and pagination | Loopback `manticore_test`; test approved and suspended seller records, pages without duplicates, cursor continuation and invalid cursor; cleanup fixture records |

### Boundaries
- No directory route/UI, search, facets, listing counts, seller write/auth, private seller data, address/phone/hours, production seed/import, migration/index deployment or market activation in this service batch.
- Acceptance: exact diff review, lint, model tests, MongoDB integration, type-check and build; no local browser acceptance claimed.


## PUBLIC-SHOP-DIRECTORY-READ-1 — implementation completion (2026-11-30)
- Added `listPublicShops({ limit, after })` to the public catalogue service. It scans active Shops in deterministic ObjectId order, loads linked approved SellerProfiles, returns sanitized public identity DTOs, and uses a 100-candidate scan cap with cursor continuation.
- Integration verifies paginated distinct shop IDs, approved seller identity, invalid cursor fail-closed behavior and exclusion of a shop while its linked seller is suspended.
- Exact code head `85a3917707c226c9841c90885cf33051a483c6e0`; exact-head CI [46348727016](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348727016) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.

## PUBLIC-SHOP-DIRECTORY-UI-1 — persisted shop directory (next exact code batch)
Purpose: connect `/shops` to the verified public shop directory service with cursor pagination and disclosed synthetic fallback.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/shops/page.tsx` | Add DB-first directory route | Lazy service call only when `MONGODB_URI` exists; use cursor only; no demo address search/count/focus in DB mode; empty/error fallback clearly disclosed; no DB/demo mixing |
| `src/components/public-shop-directory.tsx` | Render sanitized public shop cards and continuation | Public shop/seller name and description only; link to shop slug; accessible responsive grid; no address/phone/hours/listing counts/rating/verification claims |

### Boundaries
- No DB search/facets, listing counts, seller write/auth, private data, address/phone/hours, production seed/import, migration/index deployment or market activation.
- Acceptance: exact-path diff review, lint, model tests, MongoDB integration, type-check and build; no local browser acceptance claimed.


## PUBLIC-SHOP-DIRECTORY-UI-1 — implementation completion (2026-11-30)
- Implemented the approved 2-file batch: `src/app/shops/page.tsx` and `src/components/public-shop-directory.tsx`.
- The directory uses the verified public shop service when configured, shows sanitized shop/seller identity cards and cursor continuation, and does not show demo addresses, listing counts, ratings or category-focus claims in DB mode.
- DB search/address search are clearly unavailable in persisted mode. Empty initial DB directory and lookup failure disclose the separate synthetic fallback; cursor pages do not fall back to demo records.
- Exact code head `424142c0b680384e48013abdfb95eeb8a6e02a8e`; exact-head CI [46349184537](https://github.com/anshumansukhija-design/Manticore/actions/runs/46349184537) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- No production shop data, seller write/auth, private fields, migration/index deployment, market activation or local browser acceptance.

## WISHLIST-SOURCE-METADATA-1 — support public and synthetic saved snapshots (next exact code batch)
Purpose: extend the browser-only wishlist record so it can accurately distinguish synthetic demo items from persisted public product snapshots, without account sync.

### Exact approved code paths — one code batch (2 files)
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/demo-wishlist.ts` | Add backward-compatible source metadata to stored wishlist items | Existing v1 records parse as `demo`; `public` source round-trips; retain 50-item cap, validation, slug uniqueness and storage key; no remote persistence |
| `src/components/demo-wishlist.tsx` | Update toggle accessible copy and wishlist display labels | Accurate demo/public snapshot labels; browser-only disclosure; preserve cross-tab events, storage failure states, removal/clear behavior and existing demo card usage |
| `src/lib/demo-wishlist.test.ts` | Extend unit coverage for metadata compatibility | Legacy source-less items normalize to `demo`; `public` metadata round-trips; unknown source is rejected; existing cap/deduplication behavior remains |

### Boundaries
- This batch only updates local wishlist metadata and labels. It does not add public listing heart buttons or change product-detail controls; those are a later exact-path batch after this CI passes.
- No account sync, server persistence, checkout, stock refresh or real-time availability claim. Acceptance: lint, tests, type-check and build; no local browser acceptance claimed.


## PUBLIC-WISHLIST-CONTROLS-1 — save persisted public catalogue products (approved 2026-11-30)
Owner's continuing instruction to build Manticore authorizes this next small, dependency-ready UI batch. The source-metadata batch is already complete and passed CI.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/components/public-listing-grid.tsx` | Add the existing accessible browser wishlist heart to persisted public listing cards | Uses source=`public`; no new storage format or dependency; toggle is independent from product navigation; product slug/name and originating shop are snapshot-only; no price/stock/checkout assertion |
| `src/components/public-product-offers.tsx` | Add a wishlist heart to persisted public product detail | Saves a public product snapshot; near product heading; when multiple offers exist, does not imply one seller is selected; no price/stock refresh or account sync |

### Boundaries and verification
- Reuse the validated `demo-wishlist` store and existing heart control; do not add server persistence or wishlist API.
- Keep saved public products labeled as snapshots; product links return to the public product detail and its eligible offers.
- Acceptance: exact diff review, lint, registered model tests, type-check and production build in exact-head CI. Owner browser/mobile/keyboard review remains pending until performed.


## PUBLIC-WISHLIST-DISCLOSURE-1 — correct mixed-source wishlist messaging (approved 2026-11-30)
Self-review of PUBLIC-WISHLIST-CONTROLS-1 found two existing descriptions still said every saved item was a demo item. The shared wishlist store already supports both source types, so update only the page-level metadata and header accessible count wording.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/wishlist/page.tsx` | Describe saved entries as browser-local product snapshots that may be public or synthetic | No claim of account sync, reservation, current price/stock or purchase |
| `src/components/site-header.tsx` | Make the wishlist count's accessible label source-neutral | Count remains derived from validated local storage and same-tab/cross-tab events; visible link and count behavior unchanged |

This is a corrective disclosure-only batch. No data model, storage, navigation or dependency changes.


## PUBLIC-CATALOGUE-CATEGORY-FILTER-1 — category-filter persisted public listings (approved 2026-11-30)
The owner’s instruction to continue building authorizes this bounded read-only catalogue batch. The public category tree and public listing eligibility service already exist; this batch connects the selected category to database catalogue results.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add validated `categorySlug` support to `listPublicListings` | Only listings whose approved product belongs to the requested active category and whose full public eligibility graph passes are returned; bounded cursor scans remain stable; unknown/inactive/unreachable category returns empty; existing shop scope and unfiltered listing behavior remain intact |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify category filtering and cursor continuation | Seed a separate category/product/listing fixture; prove results exclude other categories, category cursor pages do not duplicate/skip matching listings, invalid/missing category returns no items, and existing cleanup/loopback safety is preserved |
| `src/app/products/page.tsx` | Pass the URL category filter to the database catalogue and preserve it across Load more | `/products?category=<slug>` filters persisted public listings; category filter is retained in continuation; database mode never mixes synthetic results; no unsupported search, sort, price or total-count claims |

### Boundaries and acceptance
- Read-only public catalogue only; no new model, schema, dependency, index deployment, seller write/auth, inventory, cart, checkout or market activation.
- Validate active category ancestry using the bounded public category tree; query candidate listings through a product-category join, then re-run the existing listing eligibility service.
- Exact-path review, lint, model tests, MongoDB integration, type-check and production build must pass on the final code head. Local browser acceptance remains pending.


## PUBLIC-CATALOGUE-CATEGORY-FILTER-1 — completion and verification (2026-11-30)
- Implemented the exact approved three-file batch: `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, and `src/app/products/page.tsx`.
- Database `/products?category=<slug>` now resolves only a category present in the bounded active public tree, joins listing records to approved products in that category, then re-checks the existing full public listing eligibility graph.
- Cursor navigation retains the category. Unknown/inactive categories return an empty database result; category-filtered database errors do not fall back to synthetic listings. Unfiltered database and synthetic catalogue behavior remains separate.
- Self-review/CI corrections: first lint caught a missing conditional block brace; fixed. Integration then exposed that the new other-category fixture unintentionally changed an existing shop-pagination test; moved the fixture to the second test shop. Final exact-head CI [46352459677](https://github.com/anshumansukhija-design/Manticore/actions/runs/46352459677) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `5d5dd5d274826ae554426b37db7eaef9358a9c11`.
- No local browser/responsive/keyboard acceptance, production index deployment, seller write/auth, inventory, cart, checkout or market activation was performed.

## PUBLIC-OFFER-SHOP-LINKS-1 — link public offers to shop profiles (approved 2026-11-30)
Purpose: connect the existing read-only public catalogue and offer cards to the already implemented persisted public shop profile route.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/components/public-listing-grid.tsx` | Make the public listing card's shop name link to its public shop profile | Uses the persisted public shop slug; internal Next Link; wishlist heart and product navigation remain independently usable |
| `src/components/public-product-offers.tsx` | Make each seller/shop heading in public offers link to the matching public shop profile | Link only by validated public shop slug; no seller private fields; no implication of selected offer or purchase |

Boundaries: UI navigation only; no new route, data model, API, dependency or seller write capability. Acceptance: exact diff review, lint, type-check and production build; owner browser/keyboard acceptance remains pending.


## PUBLIC-OFFER-SHOP-LINKS-1 — completion and verification (2026-11-30)
- Implemented the exact approved two-file UI batch: `src/components/public-listing-grid.tsx` and `src/components/public-product-offers.tsx`.
- Public listing card shop names and each persisted seller-offer shop heading now link to the corresponding existing `/shops/[slug]` profile using encoded public slugs and internal Next links. Wishlist controls and product links remain separate.
- Exact-head CI [46352866422](https://github.com/anshumansukhija-design/Manticore/actions/runs/46352866422) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `1ee3b123e93348d5b46f5cc27995c4d07fa60faf`.
- Owner browser/mobile/keyboard acceptance remains pending; no new route, API, data model or seller write capability was added.

## PUBLIC-PRODUCT-TEXT-INDEX-1 — prepare deterministic public product search (approved 2026-11-30)
Purpose: add the database text index needed for a later bounded, deterministic search over approved public product names and descriptions. The next service/UI batch will consume this index; this batch only declares and tests the model index.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/catalogue.ts` | Declare one compound text index on Product name and description | Index is on Product only; existing product/listing/variant schema and indexes remain unchanged; no new field or dependency |
| `src/lib/server/models/catalogue.test.ts` | Assert the Product text index is declared with the expected fields | Model test detects missing or unintended text-index keys; no database integration or production index deployment is claimed |

Boundaries: schema/model declaration and unit test only. CI's isolated model tests may build the index in its ephemeral MongoDB service; production index deployment/migration remains separately gated. No search endpoint/UI behavior is added in this batch.


## PUBLIC-PRODUCT-TEXT-INDEX-1 — completion and verification (2026-11-30)
- Implemented the approved two-file model batch: `src/lib/server/models/catalogue.ts` and `src/lib/server/models/catalogue.test.ts`.
- Product now declares one text index over `name` and `description`; a model test asserts the exact keys and index name, while preserving existing canonical product/listing/variant indexes.
- Exact-head CI [46353294555](https://github.com/anshumansukhija-design/Manticore/actions/runs/46353294555) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `3143c0c4f83ca0a6c154baed22f7311c4902c5b2`.
- This is a schema declaration only. The CI MongoDB service built the index ephemerally; no production index deployment/migration was performed.

## PUBLIC-CATALOGUE-TEXT-SEARCH-1 — deterministic search over public products (approved 2026-11-30)
Purpose: connect the existing storefront search query to the Product text index and return only eligible public listings.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add validated `query` support to `listPublicListings` | Search approved Product name/description via the declared text index; normalize plain Unicode letter/number terms and cap input at 100 characters; combine with active category and shop scope; re-run full public listing eligibility; keep stable listing-ID cursor and bounded returned page |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify public text search | Name and description matches; category+query combination; stable continuation/no duplicate listing; unknown/no-token/overlong query fails closed; hidden or ineligible product/listing never appears; test database cleanup remains isolated |
| `src/app/products/page.tsx` | Pass `q` into DB catalogue and preserve it with category on pagination | Existing search form works in DB mode; empty/error filtered DB requests do not fall back to synthetic results; clearly disclose basic deterministic text search and that AI search, total counts, price filters and sorting are not available |

### Boundaries
- This is conventional MongoDB text search, not AI/semantic search; no suggestion-provider changes, AI model, live ranking, total count, price/sort filters or production index deployment.
- No new dependency, schema field, route, seller write/auth, inventory, cart, checkout or market activation.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard acceptance remains pending.


## PUBLIC-CATALOGUE-TEXT-SEARCH-1 — completion and verification (2026-11-30)
- Implemented the exact approved three-file batch: `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, and `src/app/products/page.tsx`.
- The existing storefront `q` parameter now performs deterministic MongoDB text search over approved Product names/descriptions using the declared text index. Plain Unicode letter/number tokens are normalized; query length is capped at 100. Search may be combined with the active category filter, and results still pass full public listing eligibility.
- Cursor pagination retains both query and category. Filtered database empty/error states do not fall back to synthetic listings. The UI discloses that this is basic text search, not AI search; price/sort/stock/count features remain unavailable in database mode.
- Self-review/CI correction: first integration attempt used `hidden product`, but MongoDB text search treats terms as OR by default, so the common token `product` correctly matched other products. The draft-product exclusion test was corrected to use unique term `hidden`; no service logic was weakened.
- Final exact-head CI [46353939711](https://github.com/anshumansukhija-design/Manticore/actions/runs/46353939711) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `2ff1f65e334b6c6c6ecaabff03e535091156f5ab`.
- No AI provider, semantic search, suggestion provider, production index deployment, seller write/auth, inventory, cart, checkout or market activation was performed.

## PUBLIC-DB-SEARCH-SUGGESTIONS-1 — database-backed predictive suggestions (approved 2026-11-30)
Purpose: make the existing header's predictive suggestion endpoint use persisted public catalogue data whenever `MONGODB_URI` is configured, while retaining deterministic synthetic suggestions only in demo mode.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-search-suggestions.ts` | Add public DB suggestion service | Categories come only from active public category tree; products come from text-search results that pass listing eligibility and are deduplicated by product slug; shops come from eligible public shop directory data; all suggestions carry `isSynthetic:false` and use existing public routes |
| `src/app/api/search/suggest/route.ts` | Select persisted suggestion service when database is configured | DB error returns existing 503; no synthetic fallback in DB mode; existing 1–100 query validation and no-store response preserved |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify persisted suggestion sources and disclosure | Product/category/shop suggestions use public records, product dedupe works, inactive/draft/uneligible records are not exposed, suggestion URLs use public routes, and existing integration cleanup remains intact |

Boundaries: basic deterministic suggestions only; no AI/semantic search, personalization, trending query analytics, brand suggestions (DB brand filter route is not yet supported), new route/API, dependency, schema, production index deployment or seller write/auth. Shop suggestions are based on the existing bounded public directory page; no completeness/total-count claim. Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build; owner browser/mobile/keyboard acceptance remains pending.


## PUBLIC-DB-SEARCH-SUGGESTIONS-1 — completion and verification (2026-11-30)
- Implemented the exact approved three-file batch: `src/lib/server/services/public-search-suggestions.ts`, `src/app/api/search/suggest/route.ts`, and `src/lib/server/services/public-catalogue.integration.test.ts`.
- With `MONGODB_URI` configured, header suggestions use only active public categories, eligible persisted products (deduplicated by product slug), and eligible public shops. Suggestions carry `isSynthetic:false` and link to existing public category/product/shop routes. In demo mode, the existing synthetic suggestion service remains.
- DB suggestion errors return the existing 503 response and do not silently fall back to demo suggestions. Existing 1–100 character validation and no-store headers remain.
- Self-review/CI corrections: initial type-check found `CategoryTreeNode` imported from a non-exporting module; fixed to import from `category-tree`. Initial build then found eager import of database services triggered server-environment validation when `MONGODB_URI` was absent during static build; route now lazy-loads the DB service only inside the configured DB branch. This preserves build-time demo mode and fail-closed runtime DB behavior.
- Final exact-head CI [46354849286](https://github.com/anshumansukhija-design/Manticore/actions/runs/46354849286) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `d5dc9d1e3b129d8c44a89be55bee55324c8f1b1d`.
- DB shop suggestions use the existing bounded first page of the public shop directory; no complete shop-search or total-count claim. DB brand suggestions are intentionally omitted until the brand filter route is database-backed.

## PUBLIC-CATALOGUE-PRICE-FILTER-1 — persisted public listing price range (approved 2026-11-30)
Purpose: connect the existing price-range controls to database-backed public listings using listing price in minor currency units.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add validated inclusive minimum/maximum price filters to `listPublicListings` | Accept rupee query values with at most two decimals; convert safely to paise; reject malformed, overlarge or inverted ranges; apply to active listings before bounded result pagination; combine with category/text/shop scope; retain stable listing-ID cursor and eligibility recheck |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify price boundaries and combined filters | Exact lower/upper boundary, range exclusion, category+price and query+price combinations, invalid/overlarge/inverted values return empty, cursor pages remain stable, and no synthetic records are introduced |
| `src/app/products/page.tsx` | Add a database-mode price-range form and preserve values across pagination | Uses GET `minPrice`/`maxPrice` parameters in rupees; hidden category and q are retained; empty/error filtered DB results remain DB-only; disclose price filtering is available while sorting/total counts remain unavailable |

Boundaries: price filter only; no price sorting, inventory/stock claims, discounts, seller write/auth, cart, checkout, schema, dependency, production index deployment or market activation. Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build; owner browser/mobile/keyboard acceptance remains pending.


## PUBLIC-CATALOGUE-PRICE-FILTER-1 — completion and verification (2026-11-30)
- The inclusive persisted-listing price filter is implemented in the approved service, integration-test and catalogue-page paths.
- Price inputs are validated as rupee values with up to two decimals, converted to paise, and applied before bounded pagination. Category, text query and shop scope remain combined; public listing eligibility is rechecked.
- Self-review corrected the decimal regex in commit `3b829b0d198d25e6c3e3f6d1b8b64695c9dee706`.
- Exact-head CI [46355385963](https://github.com/anshumansukhija-design/Manticore/actions/runs/46355385963) passed on the final head. No production index deployment or live inventory/checkout was performed.

## PUBLIC-CATALOGUE-BRAND-FILTER-1 — persisted public brand filter (approved 2026-11-30)
Purpose: connect the existing brand filter to approved persisted brands and active public listings, keeping all other database catalogue filters and cursor behavior.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add bounded public brand options and validated `brandSlug` support to `listPublicListings` | Brand options include only approved records and expose only name/slug; filter resolves exact normalized slug to approved Brand ID; product aggregation supports brand-only requests and combines brand with category/text/shop/price; listing eligibility remains authoritative; invalid/unapproved brand fails closed; stable listing-ID cursor remains |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify brand filter and public options | Approved brand match; unapproved/unknown brand excluded; brand-only and category+brand/query+brand combinations; price+brand combination; cursor continuation has no duplicate; fixture cleanup remains isolated |
| `src/app/products/page.tsx` | Add database-mode brand selector and preserve brand across filtered pagination | Select options are loaded from bounded public brand options; `brand` is retained with q/category/minPrice/maxPrice/cursor; DB empty/error filtered results never fall back to synthetic products; disclose bounded options and no brand-completeness claim |

### Boundaries
- Read-only public discovery only; no brand creation/edit/approval, schema or dependency changes, production index deployment, seller write/auth, inventory, cart, checkout, AI search or market activation.
- Public brand options are capped at 100 and sorted by name; the UI must not claim this is a complete brand directory.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATALOGUE-BRAND-FILTER-1 — completion and verification (2026-11-30)
- Implemented the exact approved three-file batch: `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, and `src/app/products/page.tsx`.
- Public brand options are bounded to 100 approved Brand records and expose only name/slug. Public catalogue requests resolve the selected slug to an approved Brand ID and combine it with category, text query, shop and price filters through the existing eligible-listing pipeline.
- The database catalogue page now has a brand selector, preserves the selected brand across cursor pagination and fails closed for unknown/unapproved brands without synthetic fallback.
- Integration coverage includes approved/unapproved options, brand-only/category/query+price combinations, invalid brand slugs and cursor continuation.
- Exact-head CI [46355900490](https://github.com/anshumansukhija-design/Manticore/actions/runs/46355900490) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `4576b99a3db2cea596cfff3bb0dac8fcbb88178c`.
- Boundaries remain read-only: no brand moderation/write, production index deployment, seller auth, inventory, cart, checkout or market activation.

## PUBLIC-CATALOGUE-SORT-1 — stable database catalogue sorting (approved 2026-11-30)
Purpose: add deterministic sorting to persisted public listings without breaking cursor pagination or mixing demo results.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add allowlisted `newest`, `price-low`, and `price-high` sort modes to `listPublicListings` | Default remains ID order for existing shop-profile callers unless sort is explicitly supplied; sorted catalogue uses stable compound keyset cursors (sort key + listing ID); cursor encodes and validates sort mode and key; filters apply before pagination; both direct Listing and Product/Listing aggregation use the same ordering; eligibility is rechecked |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify sorted ordering and cursor continuity | Ascending/descending price, newest order, tie-break determinism, two or more pages without duplicates, filter+sort combinations, malformed/mismatched cursor fail closed, existing shop-profile ObjectId pagination remains unchanged |
| `src/app/products/page.tsx` | Add database-mode sort selector and preserve sort with filters/cursors | Only allowlisted values accepted; default newest for public catalogue UI; selected sort persists with brand/category/query/price; no synthetic fallback for sorted empty/error requests; disclose stock and total counts remain unavailable |

### Boundaries
- Read-only public listing sort only; no ranking/AI relevance, price history, inventory claims, new schema/dependency, production index deployment, seller write/auth, cart, checkout or market activation.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATALOGUE-SORT-1 — completion and verification (2026-11-30)
- Implemented allowlisted `newest`, `price-low` and `price-high` sort modes for the persisted public catalogue. Existing shop-profile callers retain the default listing-ID order unless they explicitly request a sort.
- Sorted pagination uses versioned base64url compound cursors (sort key + listing ID); cursor sort mismatch or malformed cursor fails closed. Both direct Listing queries and Product/Listing aggregation apply the same stable order and cursor conditions.
- Database catalogue UI now offers newest and price ascending/descending and preserves sort with brand/category/query/price/cursor parameters.
- Self-review/CI corrections: an added same-price fixture exposed an outdated exact-price assertion and a category-pagination test that assumed three listings; both test expectations were corrected to account for the fourth fixture and deterministic tie-break ordering.
- Final exact-head CI [46356805977](https://github.com/anshumansukhija-design/Manticore/actions/runs/46356805977) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `1f786102b81655e5884f91f6b2d6afbce8970d80`.
- No ranking/AI relevance, stock indicators, total counts, seller write/auth, inventory, checkout, production index deployment or market activation.

## PUBLIC-CATALOGUE-SHOP-FILTER-1 — persisted public shop filter (approved 2026-11-30)
Purpose: connect the existing catalogue shop filter to active persisted shops with approved sellers and eligible listings.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add bounded public shop options and validated `shopSlug` filtering | Options derive from active Shop + approved SellerProfile; slug resolves to public Shop ID; combine with brand/category/query/price/sort; existing `shopId` shop-profile callers remain compatible; cursor order and eligibility recheck preserved; unknown/suspended shop fails closed |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify shop selector and shop-scoped public catalogue | Public option projection excludes private IDs; suspended seller/shop excluded; shop-only, shop+brand/query/price filters; cursor continuation without duplicates; invalid slug fails closed; existing shop-profile ID pagination remains unchanged |
| `src/app/products/page.tsx` | Add database-mode shop selector and preserve shop with all filters/cursors | Select uses bounded public options and truthful completeness disclosure; `shop` retained in first/next-page URLs; filtered empty/error DB results never fall back to synthetic listings |

### Boundaries
- Read-only public discovery only; no seller shop creation/edit/verification, seller auth, private business data, inventory, new schema/dependency, production index deployment, cart, checkout or market activation.
- Shop options are bounded to 100 and do not claim a complete shop directory.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATALOGUE-SORT-1 — final test correction and verification
- Final test fixture was extended for an equal-price offer. The first test attempt exposed an exact-price assertion type mismatch; the next exposed an outdated category-page count. Both were corrected without changing service behavior.
- Final exact-head CI [46356805977](https://github.com/anshumansukhija-design/Manticore/actions/runs/46356805977) passed all checks on `1f786102b81655e5884f91f6b2d6afbce8970d80`.
- Equal-price ordering is now explicitly tested across cursor pages; the category cursor fixture includes all four eligible listings.

## PUBLIC-CATALOGUE-SHOP-FILTER-1 — completion and verification (2026-11-30)
- Implemented the exact approved three-file batch: `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, and `src/app/products/page.tsx`.
- Public shop options derive from the existing active-shop/approved-seller directory query and are bounded to 100. The DTO exposes shop name/slug and seller display name only.
- Public catalogue resolves a normalized shop slug to an active Shop whose SellerProfile is approved, then applies the Shop ID to direct Listing or Product/Listing aggregation. Existing `shopId` callers and ID cursor behavior remain compatible.
- The database catalogue now has a shop selector and preserves shop with brand/category/query/price/sort/cursor. Unknown shops and shops with suspended sellers fail closed; filtered DB results never fall back to synthetic listings.
- Integration covers shop-only, shop+brand/query/price, cursor continuation, public option projection, unknown slug and suspended seller exclusion.
- Exact-head CI [46357272286](https://github.com/anshumansukhija-design/Manticore/actions/runs/46357272286) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `322425c1c10294c016a64398400b83ff8eaf5a47`.
- No seller shop creation/edit/verification, seller auth, private business data, inventory, checkout, production index deployment or market activation.

## PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1 — parent category includes descendants (approved 2026-11-30)
Purpose: make public category filtering include eligible listings in active descendant categories, matching hierarchical category browsing.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Resolve selected active category and collect active descendant category IDs from the public tree | Cycle-safe traversal; selected parent and active descendants are included; inactive/missing nodes excluded; category scope combines with brand/shop/query/price/sort; cursor and eligibility recheck preserved |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify parent/child category filtering | Parent filter returns direct and child-category listings; child filter returns child only; inactive child and unknown category fail closed; pagination has no duplicates; fixture cleanup remains isolated |
| `src/app/products/page.tsx` | Clarify DB category filter behavior | Category filter disclosure says active subcategories are included; preserve existing category slug in all query/cursor URLs |

### Boundaries
- Read-only category discovery only; no category editing, migration, schema/dependency, taxonomy activation, seller write/auth, inventory, checkout or market activation.
- Public category tree remains bounded by the existing service safeguards.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1 — completion and verification (2026-11-30)
- Public category filtering now resolves the selected active category and collects its active descendants from the bounded public tree using iterative cycle-safe traversal. Product category matching uses the selected subtree IDs.
- Parent category queries include eligible listings in active child categories; child selection remains scoped to that child. Inactive child nodes are pruned from the public tree and do not contribute listings.
- UI disclosure now explicitly says category filtering includes active subcategories.
- Self-review/CI corrections: added a child-category fixture exposed text-search tests using broad/stop-word terms and sorting tests that assumed no child listing. Test search now uses a unique term, and price-high assertions account for the descendant listing. Final exact-head CI [46358255116](https://github.com/anshumansukhija-design/Manticore/actions/runs/46358255116) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `f5f87ea5a3cde87fb8780ee4395c882c418b8e5b`.
- No category CRUD, taxonomy activation, schema/dependency, seller write/auth, inventory, checkout, production index deployment or market activation.

## PUBLIC-CATALOGUE-CONDITION-FILTER-1 — listing condition filter (approved 2026-11-30)
Purpose: connect the existing condition filter to persisted active Listing condition values.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add allowlisted `new`, `refurbished`, `used` condition filter | Condition applies to direct Listing and Product/Listing aggregation; combines with shop/brand/category/query/price/sort; invalid condition fails closed; cursor behavior and public eligibility remain unchanged |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify persisted condition filtering | New/refurbished/used values filter accurately; combined condition+shop/brand/price; invalid value empty; condition-filtered cursor pages have no duplicates; existing unfiltered sort/category/shop tests remain |
| `src/app/products/page.tsx` | Add DB condition selector and preserve condition across filters/cursors | All conditions plus new/refurbished/used options; condition retained in first/next-page URLs; no synthetic fallback for condition-filtered empty/error requests; disclosure identifies the filter |

### Boundaries
- Read-only public listing filter only; no listing condition edits, seller write/auth, inventory, schema/dependency, production index deployment, cart, checkout or market activation.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1 — final test correction and verification
- Final test used a unique non-stopword search term and updated price-high expectations for the newly included child-category listing; this preserves intended search/category semantics and makes the fixture deterministic.
- Exact-head CI [46358810168](https://github.com/anshumansukhija-design/Manticore/actions/runs/46358810168) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `dfeb6de6b1067cb90e41640cb235fc1a01050fb0`.

## PUBLIC-CATALOGUE-CONDITION-FILTER-1 — approved (2026-11-30)
- Exact paths, acceptance and boundaries are approved in the preceding manifest section.
- Condition values are restricted to existing Listing model values: `new`, `refurbished`, `used`.
- Condition filter must be applied to persisted active listings in both direct Listing query and Product/Listing aggregation; no schema or model change is authorized.


## PUBLIC-CATALOGUE-CONDITION-FILTER-1 — completion and verification (2026-11-30)
- Implemented the approved three-file batch: `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, and `src/app/products/page.tsx`.
- Persisted public listings support the allowlisted `new`, `refurbished`, and `used` conditions in both direct Listing queries and Product/Listing aggregation. Condition combines with shop, brand, active category subtree, text query, inclusive price range, sorting and cursor pagination.
- The database catalogue selector preserves condition across first/next-page URLs. Invalid values fail closed. Demo mode explicitly displays an unavailable-condition state for `used` rather than returning unrelated synthetic records.
- Exact-head CI [46359329210](https://github.com/anshumansukhija-design/Manticore/actions/runs/46359329210) passed on `3888b7a79c365395b862b77d790832f9069def61` (Compose, install, lint, model tests, MongoDB integration, type-check and production build).
- No listing condition editing, seller write/auth, inventory, cart, checkout, production index deployment or market activation. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.

## PUBLIC-BRAND-DIRECTORY-READ-1 — approved (2026-11-30)
Purpose: provide a complete cursor-paginated read-only directory of approved persisted Brand identities, beyond the catalogue's bounded 100-brand filter selector.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add `listPublicBrands({ limit, after })` using approved Brand records and ObjectId keyset pagination | Limit clamped to 1–24; stable ascending _id order; malformed cursor fails closed; only approved records returned; DTO contains public name/slug/description only; cursor and hasMoreCandidates are deterministic |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify public brand directory pagination and visibility | At least 25 approved fixture brands force multiple pages; pages contain no duplicate identities; draft/suspended brands excluded; malformed cursor returns empty page; no private status or database ID in DTO; cleanup isolated |

### Boundaries
- Read-only approved Brand identity directory only. It does not assert that a brand currently has eligible listings, show product counts, verify brand authenticity, create/moderate brands, deploy indexes, add seller writes/auth, inventory, checkout or activate a market.
- Route/UI and navigation are a separate batch after service CI verification.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-BRAND-DIRECTORY-READ-1 — completion and verification (2026-11-30)
- Implemented the approved two-file batch: `src/lib/server/services/public-catalogue.ts` and `src/lib/server/services/public-catalogue.integration.test.ts`.
- Added `listPublicBrands({ limit, after })`: approved Brand records only, stable ObjectId keyset pagination, a maximum page size of 24, fail-closed malformed cursors, and a sanitized public DTO containing name, slug and description only.
- Integration creates 25 approved test brands to exercise multi-page continuity and verifies no duplicate identities, draft/suspended exclusion, no ID/status leakage and invalid-cursor behavior. Fixture cleanup is scoped to the created IDs.
- Exact-head CI [46360706765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46360706765) passed on `308299fcb54f6543c490fc8f0664ba5a12ae26c3` (Compose, install, lint, model tests, MongoDB integration, type-check and production build).
- No brand authenticity verification, product counts/availability, moderation writes, migration/index deployment, seller write/auth, inventory, checkout or market activation.

## PUBLIC-BRAND-DIRECTORY-FILTERS-1 — approved (2026-11-30)
Purpose: make the read-only approved-brand directory support its existing category and name-search entry points.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Extend `listPublicBrands` with bounded `query` and `categorySlug` filters | Name query is trimmed, capped at 80 characters and escaped before regex use; active category resolves through public category tree and includes active descendants; invalid/inactive category and malformed slug fail closed; filters combine with approved status and ObjectId cursor; stable pagination preserved |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify brand directory search/category filtering | Case-insensitive name match; literal regex metacharacters are safe; parent category includes active descendant associations; inactive/unknown category empty; query/category plus cursor has no duplicates; suspended/draft brands remain excluded |

### Boundaries
- Read-only brand discovery only; no brand creation/edit/approval, authenticity verification, product counts, seller writes/auth, schema/dependency, production index deployment, inventory, checkout or market activation.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Route/UI remains a separate batch; owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-BRAND-DIRECTORY-FILTERS-1 — implementation record (2026-11-30)
- Implemented the approved two-file service/test batch on main; code commits: 94e630fcbc649b0aa8c8e9e833b6ba8381d6adb3, cd3e02007ff5bcf5773530eedf0bd2da5e15ee6d, 2c102c5a44ed360c9b949bb4208e04e4f5952b8c, and corrective service commit 20ab79f6b3d16c05a09d9227394a542c67ac1b0e.
- Search is trimmed, case-insensitive and capped at 80 characters; regex metacharacters are escaped by explicit character handling. Category filtering uses the active public tree and includes active descendants; unknown/inactive categories fail closed. Filters remain combined with approved status and ObjectId pagination.
- Integration coverage added for case-insensitive search, literal regex metacharacters, invalid/overlong inputs, active descendant associations, inactive category exclusion and filtered cursor continuity.
- Verification status: exact-head CI result is not available through the current connected GitHub status/run view; do not mark this batch verified until the push CI run is observed or the owner runs the documented checks. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.
- Route/UI remains a separate exact-path batch; no brand creation/moderation, product counts, authenticity claims, seller writes/auth, inventory, checkout or market activation.


## PUBLIC-BRAND-DIRECTORY-FILTERS-1 — final verification correction (2026-11-30)
- The earlier implementation record above was provisional and its CI status is superseded by this final evidence.
- Final code head `bc508e37cbfb4da276a35e2f232114c7e17cfab5`; exact-head CI [46361644353](https://github.com/anshumansukhija-design/Manticore/actions/runs/46361644353) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Self-review/CI corrections included replacing malformed scripted escaping with explicit literal-character escaping, renaming colliding test variables, asserting parent-category results beyond the first page, and matching the existing literal-special brand fixture. Final integration verifies literal regex characters, active descendant category associations, inactive category exclusion, and filtered cursor continuation.

## PUBLIC-BRAND-PROFILE-READ-1 — approved (2026-11-30)
Purpose: resolve an approved persisted Brand by normalized public slug for the existing brand-profile route.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add `getPublicBrandBySlug(rawSlug)` returning a sanitized public brand identity or null | Trim/lowercase slug; validate length and slug syntax; only `status: approved`; return name/slug/description only; unknown, draft, suspended, archived or malformed slug returns null; no private IDs/status/category associations |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify public brand identity resolver | Uppercase slug resolves; approved public fields match; ID/status/categoryIds are absent; draft/suspended/unknown/malformed slugs return null; test fixture cleanup remains isolated |

### Boundaries
- Read-only brand identity only; no authenticity/verification claim, product count, brand CRUD/moderation, seller write/auth, schema/dependency, production index deployment, inventory, checkout or market activation.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Brand profile UI is a separate batch; owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-BRAND-PROFILE-UI-1 — approved (2026-11-30)
Purpose: connect the existing brand profile route to approved persisted brand identity and eligible public listings when database mode is configured, while retaining the explicitly synthetic demo route when no database is configured.

### Exact approved code path
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/brands/[slug]/page.tsx` | Add database-mode brand profile using `getPublicBrandBySlug` and `listPublicListings({ brandSlug })` | Approved brand slug only; show sanitized brand identity and eligible listing cards; support bounded query/category/sort and cursor continuation where supported; preserve filters in URLs; unknown/unapproved brand uses notFound; DB error shows a distinct error state and never synthetic brand/products; no stock/review/checkout claims |

### Dependencies and boundaries
- Depends on verified `PUBLIC-BRAND-PROFILE-READ-1` service and integration test.
- No brand CRUD/moderation/authenticity verification, seller write/auth, inventory, cart, checkout, production index deployment or market activation.
- No database/demo mixing in database mode. No synthetic fallback when an approved DB brand exists but its listing query fails.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-BRAND-PROFILE-READ-1 — completion and verification (2026-11-30)
- Implemented the approved two-file batch: `src/lib/server/services/public-catalogue.ts` and `src/lib/server/services/public-catalogue.integration.test.ts`.
- Added `getPublicBrandBySlug`: trims/lowercases and validates the slug, resolves only approved Brand records, and returns name/slug/description without internal ID, status or category associations.
- Integration verifies uppercase slug resolution, sanitized projection, and null for draft, suspended, unknown and malformed slugs.
- Exact-head CI [46361932078](https://github.com/anshumansukhija-design/Manticore/actions/runs/46361932078) passed on `0960008700c55d11d7d112b669f2b1d021028923` (Compose, install, lint, model tests, MongoDB integration, type-check and production build).
- No authenticity/verification claim, product count, brand CRUD/moderation, seller write/auth, inventory, checkout, production index deployment or market activation.

## PUBLIC-BRAND-DIRECTORY-UI-1 — approved (2026-11-30)
Purpose: connect the existing `/brands` discovery page to the approved persisted brand directory in database mode while retaining synthetic behavior only when no database is configured.

### Exact approved code path
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/brands/page.tsx` | Add database mode using `listPublicBrands` and active public category tree | Supports bounded name search, active category subtree filter and cursor pagination; preserves query/category in next-page link; shows only approved public brand identity; no fake listing counts or authenticity badges; invalid category/cursor fails closed; when `MONGODB_URI` is set, no synthetic brands are mixed or shown as fallback |

### Dependencies and boundaries
- Depends on verified `PUBLIC-BRAND-DIRECTORY-READ-1`, `PUBLIC-BRAND-DIRECTORY-FILTERS-1`, and `PUBLIC-BRAND-PROFILE-READ-1`.
- Brand cards may link to the existing `/brands/[slug]` route, which is separately approved for database-backed profile UI.
- No brand creation/moderation, authenticity verification, product counts, seller write/auth, inventory, checkout, production index deployment or market activation.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## CI-INTEGRATION-ENV-FILE-1 — approved (2026-11-30)
Purpose: make the existing integration-test command's required `.env` file available in GitHub Actions from the checked-in safe template.

### Exact approved code path
| Exact path | Purpose | Acceptance |
|---|---|---|
| `.github/workflows/ci.yml` | Copy `.env.example` to ignored `.env` before running integration tests | Template copy is deterministic; CI-provided `MONGODB_URI` overrides local template URI; no secrets are committed; integration test step reaches tests instead of failing with `node: .env: not found` |

### Boundaries
- CI/test-environment-only change; no runtime behavior, dependencies, database schema, production secrets, or deployment changes.
- Acceptance: workflow syntax, integration test step, lint/model/integration/typecheck/build on final head.


## PUBLIC-BRAND-PROFILE-UI-1 — completion and verification (2026-11-30)
- Implemented the approved route path `src/app/brands/[slug]/page.tsx` in database mode using `getPublicBrandBySlug`, active public category tree and `listPublicListings`.
- Approved brand profiles show eligible public listing cards with bounded query, category subtree filter, supported price sort and cursor continuation; filter state is preserved in links. Unknown/unapproved brands return notFound. Database errors show a distinct error state and never fall back to synthetic brand/products. Synthetic route remains only when no `MONGODB_URI` is configured.
- Exact-head CI [46362550265](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362550265) passed on `11aac2913b1b8af1ac2bb4ecb73638727817d2da` (workflow env preparation, Compose, install, lint, model tests, MongoDB integration, type-check and production build).
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending. No authenticity, product count, inventory/stock, review, wishlist sync or checkout claim.

## CI-INTEGRATION-ENV-FILE-1 — completion and verification (2026-11-30)
- Implemented the approved workflow path `.github/workflows/ci.yml` with a deterministic `cp .env.example .env` step before dependency/test execution. `.env` remains ignored; workflow's explicit `MONGODB_URI` overrides template values.
- Exact-head CI [46362550265](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362550265) passed on `11aac2913b1b8af1ac2bb4ecb73638727817d2da`, including the integration step that previously stopped with `node: .env: not found`.
- No secrets or production configuration were added.


## PUBLIC-BRAND-DIRECTORY-UI-1 — completion and verification (2026-11-30)
- Implemented the approved route `src/app/brands/page.tsx` with database mode using `listPublicBrands` and the active public category tree.
- Database mode supports safe name search, active category subtree filtering and ObjectId cursor pagination; filters are preserved in load-more links and brand cards open the database-backed brand profile route. Only approved brand identities are shown; no product counts or authenticity claims are displayed.
- Database errors and empty results stay in database mode and do not mix in synthetic brands. Synthetic directory behavior remains only when `MONGODB_URI` is absent.
- Exact-head CI [46362840612](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362840612) passed on `3e9945caff24a53745516f0de3c95e3f80b3bca8` (env preparation, Compose, install, lint, model tests, MongoDB integration, type-check and production build).
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending. No brand authenticity, product count, inventory, checkout or market activation claim.

## HOME-BRAND-DISCOVERY-DATABASE-1 — approved (2026-11-30)
Purpose: remove synthetic brand counts/category labels from the homepage brand-discovery section when database mode is configured.

### Exact approved code path
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/page.tsx` | In database mode, source homepage brand category links from the active public category tree and link to `/brands?category=<slug>` | No synthetic brand counts or synthetic brand associations in DB mode; show active public category names only; clear note that the directory lists approved brand identities and products are shown only on brand/profile or catalogue routes; database error state does not fall back to synthetic category/counts; no DB URI preserves existing synthetic homepage |

### Boundaries
- Homepage brand-discovery section only; shop discovery and other homepage demo sections remain clearly synthetic and are not changed by this batch.
- No brand CRUD/moderation/authenticity, product counts, seller write/auth, inventory, checkout, schema/dependency, production index deployment or market activation.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## HOME-BRAND-DISCOVERY-DATABASE-1 — scope clarification (2026-11-30)
- Within the same approved `src/app/page.tsx` path, the homepage demo notice may be adjusted only to distinguish synthetic featured product/shop/price data from approved persisted brand identities used by the database-backed brand directory. Do not change featured product, shop or wishlist behavior.


## PUBLIC-DB-BRAND-SUGGESTIONS-1 — approved (2026-11-30)
Purpose: include approved persisted brand identities in database-mode predictive search, now that the public brand directory and product brand filter are implemented.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-search-suggestions.ts` | Add public brand suggestions from the approved-brand directory query | Use bounded `listPublicBrands({ limit: 24, query })`; suggestions use type `brand`, public brand name/slug only, `isSynthetic: false`, and link to the existing `/products?brand=<slug>` filter; no draft/suspended brand and no demo mixing in DB mode |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify public brand suggestions against MongoDB fixtures | Approved fixture brand is suggested for a matching query and links to the persisted brand filter; draft/suspended fixture brands are not suggested; fixture cleanup and loopback test-database guard remain intact |

### Boundaries
- Read-only predictive discovery only; no brand verification/authenticity claim, CRUD/moderation, seller write/auth, product count, inventory, checkout, index deployment or market activation.
- Reuse existing public brand directory filtering/projection; no new model, schema or dependency.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-WISHLIST-CONTROLS-1 — implementation verified (2026-11-30)
- Existing public listing cards use the shared accessible browser-local heart toggle with `source: "public"`; public product detail uses the same store near the product heading. The toggle is independent from product navigation and saves product/shop snapshot fields only.
- No server/account sync, stock or price refresh, reservation, or checkout behavior was added.
- The implementation is present in the live source and included in exact-head full CI [46362840612](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362840612), which passed lint, model tests, MongoDB integration, type-check and production build on `3e9945caff24a53745516f0de3c95e3f80b3bca8`.
- Owner browser/mobile/keyboard review remains pending.

## PUBLIC-WISHLIST-DISCLOSURE-1 — implementation verified (2026-11-30)
- `src/app/wishlist/page.tsx` accurately states saved public and synthetic entries are browser-local snapshots and makes no reserve/price/availability/cart claim.
- `src/components/site-header.tsx` exposes a source-neutral saved-item count label; count remains based on validated local storage and same-tab/cross-tab events.
- Included in exact-head full CI [46362840612](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362840612), passed. Owner browser acceptance remains pending.

## HOME-BRAND-DISCOVERY-DATABASE-1 — implementation verified (2026-11-30)
- `src/app/page.tsx` now uses active database category entries for brand discovery in database mode, links to the persisted brand directory, and labels approved brand identities separately from synthetic featured products/shops/prices.
- Synthetic mode retains its synthetic brand counts/disclosure. No product counts or authenticity claim is made.
- Included in exact-head full CI [46362840612](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362840612), passed on `3e9945caff24a53745516f0de3c95e3f80b3bca8`.

## PUBLIC-DB-BRAND-SUGGESTIONS-1 — implementation verified (2026-11-30)
- Added bounded approved-brand search suggestions to `src/lib/server/services/public-search-suggestions.ts`, linking to the existing persisted `/products?brand=<slug>` filter with public identity only and `isSynthetic: false`.
- Added MongoDB integration assertions in `src/lib/server/services/public-catalogue.integration.test.ts` for approved brand suggestion, correct filter link, and draft/suspended exclusion.
- Code head: `8c8fb15d798e3f1dd108218adec40625d42ff6d1`. Exact-head CI [46363278765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363278765) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build. Owner browser/accessibility acceptance remains pending.


## PUBLIC-CATEGORY-CATALOGUE-UI-1 — approved (2026-11-30)
Purpose: connect the existing category browser to eligible database-backed public listings when the active category tree comes from the local database, instead of showing synthetic product-type tiles as category results.

### Exact approved code path
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/categories/page.tsx` | Add database-mode public listing results using `listPublicListings` and the existing active category tree | Selected category filters active descendants; bounded query/sort/cursor; preserves category/query/sort on load-more; retains subcategory navigation; DB mode removes synthetic product-type results and does not mix demo listings; unknown/inactive category and DB errors fail closed; no total counts/stock/reviews/checkout claims |

### Boundaries
- Category browser only. Existing demo behavior remains when category data source is synthetic/demo. Homepage category navigation and database brand directory remain unchanged by this batch.
- No seller write/auth, product creation, category moderation, inventory, checkout, production index deployment or market activation.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## HOME-BRAND-DISCOVERY-DATABASE-1 — completion and verification (2026-11-30)
- Implemented the approved homepage path `src/app/page.tsx`: when category data is from the local database, the brand-discovery section links to active public categories and shows no synthetic brand counts. Demo mode retains synthetic brand categories/counts.
- Updated only the homepage demo notice to distinguish synthetic featured products/shops/prices from approved database brand identities. Featured product, shop and wishlist behavior was not changed.
- Exact code-head CI [46363278765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363278765) passed on `8c8fb15d798e3f1dd108218adec40625d42ff6d1` (env preparation, Compose, install, lint, model tests, MongoDB integration, type-check and production build).
- No brand counts/authenticity claims or product/stock/checkout changes were added.


## HOME-PUBLIC-LISTINGS-1 — approved (2026-11-30)
Purpose: show eligible persisted public listings in the homepage product discovery section when database mode is configured, while preserving the explicitly synthetic demo homepage when no database URI is configured.

### Exact approved code path
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/page.tsx` | Load a bounded newest-first public listing page and render it with the existing `PublicListingGrid` in database mode | Uses `listPublicListings({ limit: 12, sort: "newest" })`; shows only eligibility-checked public listing snapshots; preserves newest sort in the continuation link; no synthetic featured products in DB mode; database error shows a distinct unavailable state and no demo fallback; no total count, stock, review or checkout claim; no DB URI preserves existing demo product cards |

### Dependencies and boundaries
- Depends on verified public listing query, public listing grid and `PUBLIC-CATALOGUE-SORT-1` stable newest cursor.
- Read-only homepage discovery only; no new service/model/schema/dependency, production seed/import, seller write/auth, inventory, cart, checkout, index deployment or market activation.
- Acceptance: exact-path review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## HOME-PUBLIC-LISTINGS-1 — implementation verified (2026-11-30)
- Implemented the approved homepage path `src/app/page.tsx`: database mode requests 12 newest eligible public listings and renders the existing `PublicListingGrid`; the continuation link preserves newest sort and cursor.
- Database errors show an unavailable state and do not display synthetic products. No database URI preserves the synthetic product-card section. Homepage notice distinguishes public listing data from synthetic shop highlights and does not imply stock/checkout.
- Self-review caught an initial scripted edit that had updated copy/imports but left the demo grid in place; corrected the conditional render before final verification. Final code head: `3f3b5fe42072e40868b788c37719f2b29468d953`.
- Exact-head CI [46363680392](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363680392) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## LINT-UNUSED-DECLARATIONS-1 — approved (2026-11-30)
Purpose: remove two existing non-functional unused declarations without changing navigation or model behavior.

### Exact approved code paths
| Exact path | Change | Acceptance |
|---|---|---|
| `src/lib/navigation/registry.ts` | Remove the unused `walletAccess` constant; do not change the wallet feature gate or any navigation entries | Navigation registry tests remain unchanged and pass; no wallet destination is exposed or behavior altered |
| `src/lib/server/models/category-attributes.ts` | Remove the unused `Types` named import while retaining `Schema.Types.ObjectId` | Category attribute model tests pass; schema shape/indexes unchanged |

### Boundaries
- No behavior, route, schema, dependency or permission change.
- Acceptance: exact diff review, lint (zero warnings), model tests, type-check and production build. MongoDB integration is also run by full CI. Owner browser acceptance not required for this cleanup.


## LINT-UNUSED-DECLARATIONS-1 — implementation verified (2026-11-30)
- Removed the unused `walletAccess` declaration from `src/lib/navigation/registry.ts` and unused `Types` import from `src/lib/server/models/category-attributes.ts`. No navigation entries, feature gates, schema definitions or indexes changed.
- Code commit: `e82989a05b5a1ca34e10541e9f8b1ed4d94e97c8`. Full corrective CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed lint, model tests, MongoDB integration, type-check and production build on final review head. Lint reported no ESLint warnings; CI still emits upstream Node/npm deprecation notices.


## CI-LINT-CORRECTION-1 — approved (2026-11-30)
Purpose: correct one JSX parser failure in the approved category catalogue page and remove two unused declarations/imports exposed by CI.

### Exact approved code paths
| Exact path | Change | Acceptance |
|---|---|---|
| `src/app/categories/page.tsx` | Reformat the selected-category breadcrumb `selectedPath.map` callback into a multiline explicit-return JSX expression | Equivalent breadcrumb order, current-page marker, links and keys; parser/lint passes; no category route behavior change |
| `src/app/brands/page.tsx` | Remove unused `firstPageHref` local only | Search/category/cursor URLs and all links remain unchanged |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Remove redundant static `publicSearchSuggestionService` import because the test already uses a scoped dynamic import | Brand suggestion assertions remain executed; no test coverage removed |

### Boundaries
- Corrective lint-only batch; no service, query, route, schema, dependency or UX behavior changes.
- Acceptance: exact diff review, lint, model tests, MongoDB integration, type-check and production build on final head.


## PUBLIC-CATEGORY-CATALOGUE-UI-1 — type-narrowing correction (2026-11-30)
- Within the already approved `src/app/categories/page.tsx`, the database branch returns before the synthetic branch. Remove redundant `pageData.source === "local-database"` comparisons in the synthetic branch and use its synthetic-only copy to satisfy TypeScript's narrowed source union.
- Preserve the database branch, demo category/product-type behavior, URLs and disclosures. This is a correctness-only extension of the approved category UI path, not a new route or feature.


## CI-LINT-CORRECTION-1 — implementation verified (2026-11-30)
- Rewrote the category breadcrumb callback as a multiline explicit-return JSX expression, removed the unused brand directory `firstPageHref`, and removed the redundant static search-suggestion import from the integration test.
- A further TypeScript narrowing correction in the approved category UI path removed unreachable database-source comparisons from the synthetic-only branch while preserving the earlier DB return path and synthetic behavior.
- Exact final code correction: `9a0a9a2c7112709201b34aa690b81f06ebf08f50`; full CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed on review head `9a76486c13e543e86f6117bced3217fc52b349b7`: lint, model tests, MongoDB integration, type-check and production build. Lint has no ESLint warnings. Owner browser acceptance remains pending for category UI.


## PUBLIC-CATEGORY-CATALOGUE-UI-1 — completion and verification (2026-11-30)
- Database category browser renders eligible persisted listings for the selected active category and active descendants, with bounded query, newest/price sorting and cursor continuation. The selected category/query/sort are preserved in navigation; invalid/inactive category and DB errors fail closed without synthetic listing mix.
- Synthetic category navigation/product-type fixtures remain in the no-local-category-database branch. A type-narrowing correction removed impossible database-source checks from that synthetic branch; the approved DB branch remains unchanged.
- Final exact-head CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed lint, model tests, MongoDB integration, type-check and production build on review head `9a76486c13e543e86f6117bced3217fc52b349b7`. ESLint reported no warnings.
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending; no category moderation, product creation, seller write/auth, inventory or checkout was added.


## PUBLIC-CATEGORY-CATALOGUE-UI-1 — completion and verification (2026-11-30)
- Implemented the approved path `src/app/categories/page.tsx`: when the category tree is database-backed, the page queries `listPublicListings` for the selected active category and its active descendants and renders the existing public listing grid.
- Database mode supports bounded text query, newest/price sorting and cursor continuation; category, query, sort and subcategory page state are preserved in navigation. It retains active subcategory navigation and does not show synthetic product-type tiles or demo listings. Invalid category/query/cursor and DB errors fail closed.
- The synthetic category/product-type page remains only when category data is synthetic. No total product counts, stock, review, checkout or market-activation claims.
- Exact final review CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed on `9a76486c13e543e86f6117bced3217fc52b349b7` (env preparation, Compose, install, lint with no ESLint warnings, model tests, MongoDB integration, type-check and production build).
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## HOME-PUBLIC-SHOPS-1 — approved (2026-11-30)
Purpose: show approved-seller active public shops in the homepage shop discovery section when database mode is configured, while preserving synthetic demo shop highlights when no database URI is configured.

### Exact approved code path
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/page.tsx` | Load up to four eligible public shops using `listPublicShops` and render their public shop/seller names in the existing homepage shop section | Only active Shops linked to approved SellerProfiles; links use public shop slug; database errors show a distinct unavailable state and no synthetic shop fallback; no ratings, addresses, shop counts or availability claims; no DB URI preserves existing demo shop cards |

### Boundaries
- Read-only homepage discovery; reuse existing public shop service and route. No new model/schema/dependency, seller write/auth, moderation, inventory, checkout, production seed/import or market activation.
- Acceptance: exact diff review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## HOME-PUBLIC-SHOPS-1 — implementation verified (2026-11-30)
- Homepage DB mode now loads up to four active shops linked to approved SellerProfiles and renders public shop/seller names using existing shop profile links. No ratings, address, count or availability is claimed. No DB URI retains synthetic demo shop cards.
- Product and shop query failures are handled independently: a shop-query failure does not hide successful public products, and a product-query failure does not hide successful public shops. Import failure gives both sections their own unavailable state.
- Final code head: `139a5a90d485a2b54eed2aa0f6ce2fdc84606a19`. Exact-head CI [46364713889](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364713889) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build. Owner browser/accessibility acceptance remains pending.


## HOME-PUBLIC-BRANDS-1 — approved (2026-11-30)
Purpose: add a bounded row of approved persisted brand identities to homepage brand discovery when database mode is configured, without implying product counts or brand authenticity.

### Exact approved code path
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/page.tsx` | Load up to eight approved public brand identities using `listPublicBrands({ limit: 8 })` and link them to existing brand profile routes | Public name/slug/description only; `/brands/<slug>` links; no draft/suspended identities, fake product counts, authenticity/official badges or synthetic fallback; DB error/empty state distinct; no DB URI preserves existing demo brand-category behavior |

### Boundaries
- Read-only homepage brand discovery only; reuse existing approved brand directory service/profile route. No brand CRUD/moderation, verification evidence, product count, schema/dependency, seller write/auth, inventory or checkout.
- Keep synthetic category shortcuts/counts clearly labeled if local category DB reads are disabled even when MongoDB is configured.
- Acceptance: exact diff review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## AUTH-PROVIDER-DECISION-1 — owner input required (2026-11-30)
The public discovery/catalogue batches are complete at read-only scope. The next roadmap stage introduces customer/seller/admin accounts, private dashboards, RBAC and seller onboarding. ADR-006 and the project specification explicitly leave authentication provider selection to the owner.

- **Recommended default:** Auth.js for this Next.js application, subject to owner approval.
- **Alternatives:** Clerk (managed identity) or another provider selected by the owner.
- **Blocked until decision:** auth dependency/configuration, account/session models, sign-in/sign-up routes, role/permission matrix, seller onboarding and private dashboard code.
- **No exact code paths are approved for authentication yet.** Do not infer provider choice from the roadmap's recommendation or install a provider without owner confirmation.


## HOME-PUBLIC-BRANDS-1 — implementation verified (2026-11-30)
- Homepage database mode now loads up to eight approved public Brand identities and links them to existing `/brands/<slug>` profiles. The cards disclose identity only; no authenticity badge or product count is shown.
- When local category database reads are disabled, synthetic category shortcuts/counts remain explicitly labeled separately from the approved public brand row. DB errors and empty brand results do not fall back to synthetic brands.
- Final code head: `6344b8335a66b671726681adc7d03e8746cd5641`. Exact-head CI [46365046972](https://github.com/anshumansukhija-design/Manticore/actions/runs/46365046972) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build. Owner browser/accessibility acceptance remains pending.


## PUBLIC-CATEGORY-BRAND-DISCOVERY-1 — approved (2026-11-30)
Purpose: show approved public brands associated with the selected active category on the database-backed category catalogue page.

### Exact approved code path
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/categories/page.tsx` | Load a bounded brand page using `listPublicBrands({ limit: 8, categorySlug: selectedCategory.slug })` in the existing DB category branch and render profile links | Only approved brands whose category associations are derived from eligible public listings; parent category includes active descendants; no brand counts/authenticity badges; brand-query failure does not hide valid listing results and does not show synthetic brands; no database mode leaves current synthetic category page unchanged |

### Boundaries
- Read-only category discovery only; reuse verified public brand directory query and brand profile route. No brand CRUD/moderation, product counts, seller write/auth, schema/dependency, inventory or checkout.
- Acceptance: exact diff review, lint, model tests, MongoDB integration, type-check and production build on final head. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATEGORY-BRAND-DISCOVERY-1 — implementation verified (2026-11-30)
- Database category pages now request up to eight approved brands associated with the selected active category/subtree and link them to existing brand profiles. The brand query runs alongside public listings with independent failure handling; a brand lookup failure does not hide eligible category listings.
- Empty/error states do not show synthetic brands; no product totals or authenticity claims are made. No DB mode retains the existing synthetic category page.
- Final code head: `b60368aba146000e501f60215d130156041e2220`. Exact-head CI [46365381804](https://github.com/anshumansukhija-design/Manticore/actions/runs/46365381804) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build. Owner browser/accessibility acceptance remains pending.


## PUBLIC-SHOP-DIRECTORY-SEARCH-1 — approved (2026-11-30)
Purpose: make the persisted public shop directory search functional and preserve query state through pagination, without mixing the separate synthetic demo directory into database mode.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/public-catalogue.ts` | Add bounded literal-safe query support to `listPublicShops` | Query length ≤80; matches active shop name/slug/description and approved seller display name/slug; approved seller/active shop eligibility is enforced in the query; stable ObjectId cursor with no duplicate results; no address fields exposed |
| `src/lib/server/services/public-catalogue.integration.test.ts` | Verify shop-name and seller-name search, literal regex safety, cursor continuity and suspended-seller exclusion in MongoDB | Query results are public-only, bounded and deterministic; invalid/overlong query fails closed; existing test DB guard and cleanup preserved |
| `src/app/shops/page.tsx` | Pass query to persisted directory, provide DB-mode search UI, and always return a DB-mode state when `MONGODB_URI` is configured | Query is applied and preserved; empty/error results show a distinct state; never fall through to synthetic demo shops in DB mode; demo mode remains unchanged |
| `src/components/public-shop-directory.tsx` | Preserve query in load-more link and make empty-state text query-aware | Cursor links retain `q`; no total count/rating/address claims; clear-search returns to first page |

### Boundaries
- Shop/seller name and public shop description search only. Location/address search is not available because the persisted public shop DTO does not contain a delivery address; UI must not promise it.
- No seller write/auth, moderation, shop counts, ratings, inventory, checkout, new model/schema/dependency or production activation.
- Implement service/test in a small batch, then UI/component in a separate small batch. Acceptance on final code head: lint, model tests, MongoDB integration, type-check and production build. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## PUBLIC-SHOP-DIRECTORY-SEARCH-1 — service/test sub-batch verified (2026-11-30)
- `listPublicShops` now supports bounded literal-safe search across active shop name/slug/description and approved seller displayName/slug. Aggregation enforces active shop + approved seller and returns only public fields with stable ObjectId cursor.
- MongoDB integration coverage verifies shop-name search, seller-name search, query-preserving cursor order, literal regex safety, overlong query rejection and existing suspended-seller exclusion.
- Exact-head CI [46365990593](https://github.com/anshumansukhija-design/Manticore/actions/runs/46365990593) passed on `b38db1ad6d299e21cd0599aaa4bdcbc7bcf3a183` (lint, model tests, MongoDB integration, type-check and build).

## PUBLIC-SHOP-DIRECTORY-SEARCH-1 — UI sub-batch verified (2026-11-30)
- `src/app/shops/page.tsx` applies the query in database mode and always returns the persisted directory/error/empty state when `MONGODB_URI` is configured; it no longer falls through to demo shops on empty/error.
- `src/components/public-shop-directory.tsx` accepts the query, preserves it in load-more URLs, and provides query-aware empty state. DB search UI promises shop/seller names and public description only; location/address search is explicitly unavailable.
- Final UI code head: `91b14f61cc32bd7c80606d311681c294de46a00d`. Exact-head CI [46366285976](https://github.com/anshumansukhija-design/Manticore/actions/runs/46366285976) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.


## AUTH-PROVIDER-DECISION-1 — owner approval (2026-11-30)
- Owner replied “continue” after Auth.js was proposed as the recommended authentication framework; treat Auth.js / NextAuth.js for Next.js as selected.
- This supersedes the earlier owner-input stop for the framework choice. Auth.js is the framework decision, not a selection of a social-login vendor.
- Auth implementation remains staged and exact-path gated. Start with a minimal Auth.js App Router integration and dependency/lockfile generated by npm; do not hand-edit or fabricate lockfile metadata.
- Default account model: customer registration is customer-only; seller/admin privileges must never be self-selected. Seller access requires a separate approved onboarding/review workflow; admin access requires explicit controlled assignment.
- Before enabling a login method, document its verification, recovery, rate-limit, abuse and secret requirements. No live OAuth/email provider credentials, production activation, or user migration are approved by this framework decision alone.


## AUTH-FRAMEWORK-SCAFFOLD-1 — implemented; CI pending (2026-11-30)
Purpose: establish the Auth.js App Router framework boundary only, after the owner selected Auth.js. This batch does not enable a sign-in method or create account workflows.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| src/auth.ts | Configure Auth.js with no active providers and export the framework helpers | No credential/social/email provider, no user registration, no user/role claims or privileged callbacks; server-only configuration; no secrets hardcoded |
| src/app/api/auth/[...nextauth]/route.ts | Expose Auth.js GET/POST handlers | Standard framework route only; no custom account mutation or private data; provider-free configuration must not imply login is available |
| src/lib/server/auth/auth-config.test.ts | Test the provider-free configuration and ensure no account/privilege flow is enabled | Tests assert empty provider list and no role escalation; test environment does not require real secrets or external services |

### Dependency and owner action
- Required dependency: next-auth@beta installed through npm in the Codespace; generated package-lock.json was committed and pushed in `994d1858f09ad375403c26e5cc1ff134dd923f00`. The scaffold is now implemented in the three approved code paths; exact-head CI and direct test execution remain pending.
- AUTH_SECRET must be generated in the user's environment and never pasted into chat or committed. This scaffold must not enable production authentication until a supported sign-in method, verification/recovery, rate limiting and abuse controls are approved and tested.

### Boundaries
- No user model, registration, password storage, email delivery, OAuth provider, social login, seller onboarding, role assignment, dashboard, user migration or production activation.
- Customer-only registration, approved seller access and controlled admin assignment remain mandatory in later batches.
- Batch size: three code files maximum. Acceptance: exact diff review, lint, model tests, integration tests, type-check and production build on final head.

## AUTH-FRAMEWORK-SCAFFOLD-1 — testability correction approved (2026-11-30)
The first local verification exposed that importing `src/auth.ts` in the Node test runner loads Next.js runtime modules under the `react-server` condition, causing a React `createContext` runtime failure; the test also narrowed the config type too aggressively. Keep the Auth.js runtime entrypoint separate from its pure typed configuration.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/auth-config.ts` | Export the provider-free `NextAuthConfig` as a pure module | No NextAuth runtime initialization, no provider, callbacks, adapter or events configured; type permits optional config properties |
| `src/auth.ts` | Import and pass the pure configuration to `NextAuth` | Preserve server-only runtime and standard Auth.js exports |
| `src/lib/server/auth/auth-config.test.ts` | Import the pure config without loading Next.js/Auth.js runtime | Test provider-free config and no callbacks/adapter/events; test runs under current Node/tsx command |

No account, provider, role, dashboard, or production auth behavior is added.

## ACCOUNT-IDENTITY-MODEL-1 — approved by owner request (2026-11-30)
Purpose: establish the minimum persisted account identity and lifecycle model needed before authentication, customer account, seller ownership and private workflows. This batch is framework/provider-neutral and does not enable sign-in.

### Exact approved code paths
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/user-account.ts` | Add a strict Mongoose User account model compatible with standard Auth.js user identity fields plus a safe account lifecycle | Normalized unique email; optional display name and image; nullable email verification timestamp; account status defaults active and is limited to active/suspended/closed; timestamps; no self-selected seller/admin privilege, password field, secret or KYC data |
| `src/lib/server/models/user-account.test.ts` | Unit-test account validation, normalization, defaults, strict-field rejection and declared indexes | Valid account validates; malformed/missing email fails; email trims/lowercases; status default and enum enforced; privileged role/password/KYC fields rejected; unique normalized email index is declared |

### Boundaries and dependency gates
- Owner instruction on 2026-11-30 authorizes implementation of missing important website requirements in dependency-safe batches; this exact two-file batch is approved.
- Auth.js framework is selected, but login method/provider, email delivery, account recovery and production session strategy remain owner/provider gates. This model does not activate authentication.
- Customer is the default marketplace capability; seller access must come from a separately approved SellerProfile/Shop ownership workflow, and staff/admin permissions must be separately assigned and server-enforced. No role or privilege is accepted from public account input.
- No migration, production index deployment, adapter, API, registration/sign-in route, password handling, provider credential, private dashboard or seller onboarding is included.
- Acceptance: inspect exact diff; run model tests, lint, typecheck and production build; record CI evidence on the final code head.

## ACCOUNT-IDENTITY-MODEL-1 — test-runner integration approved (2026-11-30)
- Exact additional approved path: `package.json`.
- Add `src/lib/server/models/user-account.test.ts` to the explicit `test:models` command so CI actually executes the new account-model tests. No dependency or lockfile change is required.
## ACCESS-GRANT-MODEL-1 — approved by owner request (2026-11-30)
Purpose: represent server-controlled capability grants separately from customer-editable account profile fields. This is a data foundation only; it does not grant access until a later authorization service enforces it.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/access-grant.ts` | Strict Mongoose model for explicit, revocable role grants | Role enum limited to seller, support, admin; account reference required; status active/revoked; grant/revoke audit actor and timestamps; optional scope ID; no public registration write path; unique active grant per user/role/scope policy expressed by indexes |
| `src/lib/server/models/access-grant.test.ts` | Validate grant schema and privilege boundaries | Reject unknown role/status and malformed IDs; require grant actor; test index definitions; reject password, credential and arbitrary privilege fields |

### Boundaries
- Owner request to continue closing missing core requirements authorizes this exact schema/test batch.
- Customer remains the baseline capability and is not represented as a grant.
- This batch does not implement authorization decisions, API/route guards, session claims, grant mutation endpoints, staff UI, seller onboarding or any self-service role request.
- No role grant is effective until a later server-only authorization layer validates active account, grant status, scope and resource ownership; every privilege mutation must be audited.
- Acceptance: diff review, model test, lint, typecheck, build and exact-head CI.

## ACCESS-GRANT-MODEL-1 — test-runner integration approved (2026-11-30)
- Exact additional approved path: `package.json`.
- Include `src/lib/server/models/access-grant.test.ts` in the `test:models` script so CI runs the privilege-boundary and schema tests.


## AUTHORIZATION-POLICY-1 — approved implementation batch (2026-11-30)
Purpose: establish a pure, deny-by-default policy layer before connecting persisted grants to Auth.js sessions or private routes.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/authorization-policy.ts` | Pure policy functions for active-account checks, owned-resource access, seller shop scope and platform support/admin access | Require active account; require matching authenticated account ID; seller access requires an active seller grant scoped to the exact shop; support/admin requires an active matching platform-wide grant; no role inferred from public input or session-only claims; deny on missing/invalid input |
| `src/lib/server/auth/authorization-policy.test.ts` | Unit tests for policy allow/deny boundaries | Test account suspension/closure, absent/revoked/mismatched grants, seller cross-shop denial, seller-vs-platform separation, support/admin scope rules, ownership equality and normalization |

### Boundaries
- This is a pure policy module only; it does not load sessions or database records, issue grants, protect routes, or make any private workflow live.
- Callers must supply trusted identity and grants loaded by server-side code; client-submitted roles/grants are never trusted.
- Seller scope is a Shop ID, not a SellerProfile ID. No implicit role inheritance is added.
- Acceptance: exact diff review; dedicated unit tests; full CI on final commit; later session/route integration must separately verify resource ownership and fail closed.


## SELLER-ACCOUNT-LINK-1 — approved implementation batch (2026-11-30)
Purpose: connect a SellerProfile to its trusted marketplace account without breaking legacy public seller identities or enabling seller writes.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/seller-shop.ts` | Add nullable `ownerUserId` ObjectId reference to UserAccount on SellerProfile and a partial unique index for bound owners | Existing unbound public seller profiles remain valid with null owner; valid account references validate; malformed references fail; one account cannot own duplicate SellerProfiles; strict unrelated fields remain rejected |
| `src/lib/server/models/seller-shop.test.ts` | Test optional legacy ownership, valid/malformed owner IDs and the unique partial owner index | Preserve existing SellerProfile/Shop validations and public slug indexes; assert ownerAccountId or other unknown field rejected |

### Boundaries
- Owner binding is trusted server-side data only; seller/client input must never choose or change `ownerUserId`.
- Existing public seller/shop records are not migrated or assigned to accounts by this batch. Null-owner profiles cannot be treated as authenticated seller accounts.
- No application/KYC/document collection, seller grant mutation, shop ownership API, route guard, seller portal or production migration is included.
- Acceptance: exact diff review; model tests; lint, isolated MongoDB integration, type-check and production build on final head.


## SELLER-APPLICATION-MODEL-1 — approved implementation batch (2026-11-30)
Purpose: model a seller's application and review lifecycle before implementing authenticated submission, document handling or approval actions.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/seller-application.ts` | Strict SellerApplication record linked to UserAccount, with business display name/type, applicationVersion field (not immutable revision history), submission/review lifecycle and optional approved SellerProfile reference | Enumerated states only; submitted/review states require submission timestamp; terminal review states require trusted reviewer and timestamp; rejection/needs-information require internal reason; approved state requires a SellerProfile reference; one active application per account; no client-controlled role/grant or raw KYC/document content |
| `src/lib/server/models/seller-application.test.ts` | Validate lifecycle invariants, IDs, enum boundaries, strict fields and active-application/history indexes | Test draft/submitted/under-review/needs-information/rejected/approved/withdrawn rules, malformed refs, no self-assigned reviewer/profile, and indexes |
| `package.json` | Add the seller application model test to the explicit `test:models` CI command | CI runs the new test; do not hand-edit lockfile or change dependencies |

### Boundaries
- This is a data model only. No application API, sign-in, owner-supplied status transition, KYC/document upload, reviewer UI, appeal, seller grant creation, seller portal or production migration is included.
- Business display name is not verified legal identity. Sensitive identity, tax, bank/payout and verification documents require a separate secure storage/access/retention design and explicit review.
- Application owner is the UserAccount reference; the server must derive it from the authenticated session, never request input.
- Approval workflow must create/bind SellerProfile and controlled shop grant in a later audited server transaction/workflow; model status alone grants no permission.
- Acceptance: exact diff review; model tests; lint, isolated MongoDB integration, type-check and production build on final head.


## SELLER-APPLICATION-TRANSITIONS-1 — approved implementation batch (2026-11-30)
Purpose: define the allowed seller application state transitions before any authenticated mutation endpoint is built.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/seller-application-policy.ts` | Pure deny-by-default transition policy for applicant submission/withdrawal and admin review decisions | Active applicant may submit draft/needs-information and withdraw submitted application only; active platform admin with trusted active admin grant may move submitted→underReview and underReview→needsInformation/approved/rejected; support cannot approve/reject; reasons required for rejection/needs-information; approval requires an existing SellerProfile reference |
| `src/lib/server/auth/seller-application-policy.test.ts` | Test identity, account state, role/grant, transition and decision-field boundaries | Test valid and invalid transitions, cross-account applicant, inactive account, missing/revoked/wrong-scope admin grant, support denial, required reason and profile link |
| `package.json` | Add transition-policy tests to `test:models` | CI executes tests; no dependency/lockfile change |

### Boundaries
- Policy only: no DB read/write, session parsing, API, route, status mutation, reviewer assignment, email, document storage, appeal or seller grant creation.
- Caller must derive actor identity from a trusted Auth.js session and load active grants server-side; request body cannot choose actor role/grants.
- Seller application review is admin-only in this initial policy; any later support-review capability requires a separate approved permission.
- Acceptance: exact diff review; dedicated tests; full CI on final head.


### SELLER-APPLICATION-TRANSITIONS-1 — ownership strengthening
- Approval transition must receive the SellerProfile owner ID from a trusted database lookup and require it to match the applicant account. A profile ID alone is insufficient; client-supplied profile ownership is never accepted.


## SELLER-APPLICATION-INPUT-1 — approved implementation batch (2026-11-30)
Purpose: define and test the strict allowlist for applicant-controlled seller application fields before authenticated endpoints are enabled.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/seller-application-input.ts` | Zod schema and safe parser for businessName and sellerType only | Trim businessName; enforce 2–160 characters; allow individual/business only; reject all unknown fields |
| `src/lib/server/auth/seller-application-input.test.ts` | Unit tests for normalization, bounds, invalid values and privilege/identity field injection | Verify unknown userId/status/reviewer/profile/role/grant/owner fields are rejected; parser returns only validated applicant fields |
| `package.json` | Include the validator tests in `test:models` | No dependency or lockfile changes; CI runs the tests |

### Boundaries
- Pure validation only; no database write, session, route/API, application status mutation, file upload, KYC, email or review action.
- Server endpoint must derive userId from trusted session and set status/timestamps internally; this parser must never accept those fields.
- Acceptance: review exact diff; run dedicated test, lint, model tests, MongoDB integration, type-check and production build on exact head.


## SELLER-APPLICATION-LIFECYCLE-AUDIT-1 — approved documentation correction (2026-11-30)
- Correct terminology: applicationVersion is a per-record numeric version field, not immutable revision history. No revision archive or history service is implemented.
- Before any seller application mutation endpoint is approved, implement and test safe resubmission from needsInformation: clear stale reviewer metadata and decisionNote, define version and submission timestamp behavior, enforce applicant ownership, and use concurrency-safe database mutation. Authentication/session mapping and server-side grant lookup remain prerequisites.


## SELLER-APPLICATION-SUBMISSION-COMMAND-1 — approved implementation batch (2026-11-30)
Purpose: define a pure, validated resubmission command so the future authenticated endpoint can safely clear stale review metadata before changing application state.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/seller-application-submission-command.ts` | Build a narrow applicant submission update from strict parsed input and a server-provided timestamp | Only draft/needsInformation accepted; only businessName/sellerType come from applicant; status/timestamp are server values; clears reviewer/time/decision/profile metadata; returns expectedStatus for atomic status filter; performs no DB write or version mutation |
| `src/lib/server/auth/seller-application-submission-command.test.ts` | Test valid draft/resubmission commands, stale review metadata clearing, invalid states, invalid timestamps and privilege-field rejection | Confirm no applicationVersion increment or revision-history claim; test caller concurrency requirement in command contract |
| `package.json` | Add command tests to `test:models` | No dependency or lockfile change |

### Boundaries
- Pure command builder only; it does not authenticate, load application, check ownership/grants, call transition policy, write DB, or expose a route.
- Future caller must derive userId from Auth.js session and use an atomic filter including application ID, trusted userId and expectedStatus; require a matched update and handle stale/duplicate submissions.
- submittedAt must be generated by server time. applicationVersion remains unchanged because this is the same application record; no immutable revision history exists.
- Acceptance: review exact diff; dedicated test, lint, model tests, MongoDB integration, type-check and production build on exact head.

## SELLER-APPLICATION-REVIEW-COMMAND-1 — approved implementation batch (2026-11-30)
Purpose: build a pure admin-review update command that reuses the existing deny-by-default transition policy before any review endpoint is enabled.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/seller-application-review-command.ts` | Validate a trusted review decision and build the narrow `underReview` compare-and-set update | Reuse seller transition policy; require active platform-admin grant; require reason for needsInformation/rejected; approval requires trusted SellerProfile owner matching applicant; server reviewer/time; returns expectedStatus; no DB write |
| `src/lib/server/auth/seller-application-review-command.test.ts` | Unit tests for valid decisions and fail-closed identity/grant/owner/note/state/timestamp boundaries | Verify support/revoked/missing admin grant denial, wrong applicant/profile owner denial, decision metadata rules, stale status protection and no extra fields |
| `package.json` | Add review-command tests to `test:models` | No dependency or lockfile change |

### Boundaries
- Pure command builder only. It must not load session, grants, application or SellerProfile; caller must supply these from trusted server-side sources.
- Caller must invoke the command after authenticated session-to-UserAccount resolution and use an atomic filter including application ID, trusted current status and expectedStatus; require matched update and handle stale/duplicate decisions.
- No route/API, reviewer UI, SellerProfile creation, seller grant issuance, KYC, migration or private seller workflow is included.
- Acceptance: review exact diff; dedicated tests; lint, model tests, isolated MongoDB integration, type-check and production build on exact head.

## SELLER-APPLICATION-REVIEW-COMMAND-1 — verification evidence (2026-11-30)
- Exact-head commit `9a14a670445de0fb7e069f3ad1f62d601be4232e` passed CI run [46376421667](https://github.com/anshumansukhija-design/Manticore/actions/runs/46376421667): Compose validation, install, lint, model tests, isolated MongoDB integration, type-check and production build.
- The approved review command and test paths are complete and CI-verified. It is a pure builder, not an endpoint or database mutation. Auth/session mapping, trusted storage reads, atomic write/matchedCount, admin UI and seller workflow remain blocked/incomplete.

## Next implementation gate
- Authenticated seller application submission/review cannot be safely enabled until a sign-in method/provider is selected and verified identity is mapped to `UserAccount`. Provider decision is owner-gated in ADR-006. Continue only provider-independent work in exact manifest-approved batches; do not infer that prior command builders authorize routes or private workflows.

## AUTH-METHODS-ADMIN-POLICY-1 — owner decision and documentation scope (2026-11-30)

Owner decision: Manticore should support Google, mobile/phone OTP and a catalogue of other common authentication methods, with **only authorized administrators deciding which methods are enabled and offered**. Users may select only from the currently enabled methods. This is an authentication-policy requirement, not permission to activate providers or expose an admin setting before secure admin RBAC exists.

Approved documentation paths for this decision:
| Exact path | Purpose | Acceptance |
|---|---|---|
| `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` | Record admin-governed authentication method catalogue, readiness and security gates | Provider options are capability targets; no unsupported method claimed live; admin-only enablement and secret handling explicit |
| `docs/ARCHITECTURE_DECISIONS.md` | Resolve owner direction and preserve Auth.js/provider adapter boundary | Auth.js framework remains selected; individual providers remain staged; no role escalation or unverified account merge |
| `docs/PROJECT_MANIFEST.md` | Record this decision and documentation scope | No app path/dependency/provider credential or production activation approved |
| `docs/MASTER_STATE.md` | Record current auth status and owner decision | Auth.js scaffold only; no active login methods or secure admin control yet |
| `docs/REQUIREMENTS_TRACEABILITY.md` | Map auth method governance to implementation evidence | Requirements-only until exact code/test paths and security acceptance exist |

### Implementation boundary
No authentication provider package, secret, email/SMS vendor, account-linking behavior, admin setting route/UI or production login is authorized by this documentation batch. Before coding, inspect the current tree and Auth.js scaffold; approve exact paths and tests in a separate 1–3-file batch. Admin policy must be persisted server-side and enforced at the auth boundary, not merely hidden in UI.

## AUTH-METHOD-SETTINGS-MODEL-1 — admin-managed method policy model (2026-11-30)
Owner direction in Section 72 authorizes a provider-independent persisted policy foundation. This batch does not activate any provider or expose settings to users.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/auth-method-settings.ts` | Strict Mongoose singleton-style configuration model for the admin-controlled authentication method catalogue | Allowlisted method IDs only; enabled flags default false; stable order; unique method IDs; revision and trusted admin actor metadata; no provider secrets, tokens, OTPs or client role fields; strict schema |
| `src/lib/server/models/auth-method-settings.test.ts` | Validate policy schema defaults, method allowlist, duplicates, bounds, metadata and secret/privilege rejection | Verify no method is enabled by default; unsupported methods and credential fields rejected; model is configuration storage only and does not itself authorize writes or activate Auth.js providers |
| `package.json` | Include the model test in `test:models` | No new dependency or lockfile change |

### Boundaries and acceptance
- Model only: no admin API/page, service, Auth.js provider, session callback, account linking, credential storage, email/SMS vendor, migration, production activation or user-visible login changes.
- Future mutation service must authenticate the actor, load active unscoped platform-admin grant from trusted storage, validate readiness per method, require a reason, use optimistic concurrency on revision, and write an immutable audit event. Do not trust client-submitted role/grant/readiness values.
- The runtime provider list must fail closed until that service, provider adapters, readiness checks, tests and admin RBAC are implemented.
- Review exact diff; run dedicated/model tests, lint, isolated MongoDB integration, type-check and production build on exact head.


## AUTH-METHOD-CATALOGUE-UPDATE-1 — owner change (2026-11-30)
- Owner requested removal of email magic link, email/password, passkeys, Microsoft and Facebook; keep the remaining methods.
- Exact approved model paths remain `src/lib/server/models/auth-method-settings.ts` and `src/lib/server/models/auth-method-settings.test.ts`; `package.json` test script is unchanged.
- Current allowlist is Google, phone/SMS OTP, email OTP and Apple. All methods default disabled. This change does not activate providers or authorize an admin settings endpoint.


## AUTH-METHOD-SETTINGS-MODEL-1 — exact-head verification (2026-11-30)
- The owner-approved auth method settings model and catalogue tests are present at the exact manifest paths.
- TypeScript self-review found implicit `any` in three test callbacks because the Mongoose array type is not inferred. The test now narrows the methods array explicitly; runtime model behavior and TypeScript strictness are unchanged.
- Exact-head CI [46379979863](https://github.com/anshumansukhija-design/Manticore/actions/runs/46379979863) passed on `fc957d04abf86056546053cbe0d42c13ea69f06d`: Compose validation, dependency install, lint, all model tests, isolated MongoDB integration, type-check and production build.
- Verified scope is policy storage only: Google, phone/SMS OTP, email OTP and Apple; all disabled by default. No provider is operational, and no admin settings UI/service or account linking is live.


## AUDIT-EVENT-MODEL-1 — approved implementation batch (2026-11-30)
Purpose: create the provider-independent audit-record data foundation required before privileged admin configuration and security workflows can be enabled.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/audit-event.ts` | Strict Mongoose audit-event model for trusted user/system actors, action, target, optional resource scope, outcome, reason, request correlation and changed-field names | Bounded normalized action/target identifiers; user actor requires trusted UserAccount reference; system actor may omit it; no arbitrary before/after payload, secret, OTP, payment credential, raw KYC/document content, client role/grant or raw IP/user-agent fields; strict schema and useful indexes |
| `src/lib/server/models/audit-event.test.ts` | Validate actor invariants, identifier/bounds, outcome, reason/correlation, indexes and secret/privilege rejection | Tests fail closed on malformed actor/action/target/scope; ensure no sensitive-value payload fields are accepted |
| `package.json` | Add audit-event model tests to the explicit `test:models` command | No dependency or lockfile change |

### Boundaries and acceptance
- Model only: no audit writer/repository, admin route/UI, grant mutation, authentication, migration, database role change or production activation.
- This model alone does **not** guarantee append-only storage. Before privileged writes are enabled, implement a write-only audit service/collection permission strategy, deny update/delete paths, and test that every privileged mutation records its audit event atomically or safely fails closed.
- Store only necessary audit metadata; do not persist secrets or unrestricted before/after snapshots. Actor, reason, action and target values must come from trusted server-side context, not client privilege fields.
- Acceptance: review exact diff; run dedicated/model tests, lint, isolated MongoDB integration, type-check and production build on exact head.


## AUDIT-EVENT-MODEL-1 — exact-head verification (2026-11-30)
- Added the strict audit-event model and model tests for user/system actor consistency, bounded action/target/correlation fields, scope pairing, reason/changed-field limits, indexes and rejection of secret/PII/privilege payload fields.
- Core event fields are marked immutable in Mongoose. This is a data-model foundation only; Mongoose immutable fields do not by themselves provide append-only collection guarantees.
- The initial test incorrectly expected Mongoose timestamps on an unsaved document. It was corrected to assert the timestamp schema paths.
- Exact-head CI [46380759203](https://github.com/anshumansukhija-design/Manticore/actions/runs/46380759203) passed on `71b2e7028742ea19438557e5d2380eb0b58bfcee`: Compose, install, lint, model tests (158 passing), MongoDB integration, type-check and production build.

## AUDIT-EVENT-MUTATION-GUARD-1 — approved implementation batch (2026-11-30)
Purpose: prevent accidental audit-event modification/deletion through ordinary Mongoose APIs before any privileged mutation service is introduced.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/audit-event.ts` | Add Mongoose middleware to reject existing-document save, update/replace/delete query operations and bulkWrite; allow first-time insert | All normal Mongoose mutation/deletion APIs fail closed with a clear append-only error; inserts remain valid; no unrelated model behavior changes |
| `src/lib/server/models/audit-event.integration.test.ts` | Loopback `manticore_test` integration tests for create and prohibited update/delete operations | Test document save, query update/delete and bulkWrite rejection; cleanup only test-owned IDs using scoped native collection cleanup; refuse non-loopback or non-test DB |
| `package.json` | Include the audit-event integration test in `test:integration` | No dependency or lockfile change |

### Boundaries
- Mongoose middleware is not a substitute for MongoDB collection permissions: direct native collection writes, database-owner access and external tools can bypass it. Privileged production audit writes remain blocked until a least-privilege write-only database role/strategy and an audited append service are implemented.
- No admin UI, auth route, grant mutation, migration or production activation is included.
- Acceptance: exact diff review; model/integration tests, lint, type-check and production build on exact head.


## AUDIT-EVENT-MUTATION-GUARD-1 — exact-head verification (2026-11-30)
- Added Mongoose middleware rejecting updates, replacements, query/document deletes, bulkWrite and saves of existing audit-event documents. Inserts remain allowed.
- Added loopback `manticore_test` integration coverage for create, update/delete rejection and persisted-event integrity; integration cleanup is scoped to the test-owned ObjectId and uses the native collection API only inside test cleanup.
- The first integration attempt changed an immutable field, causing Mongoose validation to reject before the append-only save hook. The test was corrected to save an existing unchanged event, then assert the hook rejects it.
- Exact-head CI [46381339594](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381339594) passed on `f1b4287854f39c81d0fa29039abcac5b78c3ce02`: Compose, install, lint, model tests, MongoDB integration (including audit guard), type-check and production build.
- Mongoose-level guards verified. Direct native collection/database-owner writes can bypass them; production append-only guarantees still require a least-privilege write-only database role and a trusted append service before privileged actions are enabled.


## AUDIT-EVENT-WRITER-1 — approved implementation batch (2026-11-30)
Purpose: provide a server-only, strict append operation so future trusted admin/security services can record audit events without using the model directly.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/audit-event.ts` | Server-only audit append service with strict Zod input validation, trusted actor/action/target/scope/outcome/reason/correlation/changed-field shape, database connection and AuditEvent create | Reject unknown/sensitive fields and inconsistent actor/scope before DB access; do not accept client roles, arbitrary metadata, before/after payloads, secrets, OTPs, documents, raw IP/user-agent or caller-supplied timestamps; return only the created event ID |
| `src/lib/server/models/audit-event.integration.test.ts` | Extend the existing isolated integration test to verify the append service writes a valid event and rejects malformed/extra-field input | Use only loopback `manticore_test`; read back the created event and verify minimal stored fields; clean only test-owned event IDs |
| `package.json` | Keep the audit append integration in `test:integration` | No dependency or lockfile change |

### Boundaries
- The service is a server-side append helper, not authentication or authorization. Callers must supply actor identity and other trusted values from server-loaded context; never pass request bodies directly.
- No admin route/UI, seller/customer workflow, grant mutation, database role provisioning or production activation is included.
- A single audit append is not automatically atomic with another privileged state change. Future privileged services must use a transaction or explicit fail-closed ordering/compensation and must not expose a mutation without its audit evidence.
- Acceptance: exact diff review; unit/model/integration tests, lint, type-check and production build on exact head.


## AUDIT-EVENT-WRITER-1 — exact-head verification (2026-11-30)
- Added server-only `writeAuditEvent(input: unknown)` with a strict Zod allowlist, actor/scope consistency checks, ObjectId normalization, DB connection and append-only `AuditEvent.create` call. It returns only the created event ID.
- Extended isolated integration coverage to verify successful append/readback, strict rejection of an extra credential field, and rejection of a user actor without an account ID. Test cleanup is scoped to its own event ID.
- Exact-head CI [46381809607](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381809607) passed on `e7e0a8d0e61c5ffb74e5b0a253d749f34fecddbe`: Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- The helper is not authorization: callers must pass trusted server context, and privileged state changes still need transaction/fail-closed ordering plus a production write-only database role. No caller or admin workflow is live.


## AUTH-METHOD-READINESS-1 — approved implementation batch (2026-11-30)
Purpose: provide a server-side, secret-safe readiness diagnostic before any auth method can be enabled or exposed by a future admin/login flow.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/auth-method-readiness.ts` | Pure method-readiness evaluator for the owner-approved Google, phone/SMS OTP, email OTP and Apple catalogue | Report only missing environment variable names and non-secret blockers; never return credential values; distinguish credentials-present from integration-ready; all methods remain not enableable while provider integration/delivery adapter is absent |
| `src/lib/server/auth/auth-method-readiness.test.ts` | Unit tests for required Google/Apple environment names, missing values, OTP delivery blockers, no secret leakage and fail-closed enablement | Tests use injected environment objects; no real credentials or network calls |
| `package.json` | Add readiness tests to `test:models` | No dependency or lockfile change |

### Boundaries
- Diagnostic only: no Auth.js provider wiring, method settings mutation, admin route/UI, login UI, account linking or activation.
- Phone/email OTP remain blocked until an OTP delivery provider/adapter and abuse/security controls are implemented. Google/Apple credentials being present does not mean OAuth integration is operational.
- Acceptance: exact diff review; tests, lint, type-check and production build on exact head.


## AUTH-METHOD-READINESS-1 — exact-head verification (2026-11-30)
- Added a pure readiness diagnostic covering the owner-approved four methods in catalogue order. It reports required environment variable names, credential-presence state, integration availability, enablement gate and non-secret blockers; it never returns environment values.
- Google/Apple required environment names are checked separately from provider/account integration. Phone/email check generic delivery configuration names, but remain blocked because the delivery adapters/providers and verification flows are not implemented.
- Exact-head CI [46382522120](https://github.com/anshumansukhija-design/Manticore/actions/runs/46382522120) passed on `51d458ea1bc5c37f01bdd4a2d409b4106d6a3743`: Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Diagnostic only: no provider wiring, method activation, admin settings route, login UI or account linking is live.


## AUTH-METHOD-SETTINGS-COMMAND-1 — approved implementation batch (2026-11-30)
Purpose: define a narrow, testable admin command for the owner-controlled sign-in method catalogue without activating providers or exposing a route.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/auth-method-settings-command.ts` | Pure fail-closed builder for a revision-checked auth-method settings update | Require active account + trusted active platform admin grant; exact expected/current revision match; complete unique owner-approved catalogue; strict entry shape; unique bounded positions; trimmed bounded reason; reject enabling any method whose trusted readiness result is not `canEnable`; return only a narrow `$set` command and expected revision |
| `src/lib/server/auth/auth-method-settings-command.test.ts` | Unit tests for valid disable/reorder command, admin/account denial, stale revision, malformed/duplicate/missing methods, unsupported fields, bad reason/order and readiness blocking | Pure tests; no DB, Auth.js session, provider, credentials or network |
| `package.json` | Register the command tests in `test:models` | No dependency or lockfile change |

### Boundaries
- Caller contract: authenticated session must already resolve to a canonical UserAccount; account/grants and readiness must be loaded/computed by trusted server code. Never pass request-body roles, grants or readiness values.
- This builder does not persist settings, write audit events, authenticate/authorize a route by itself, or make settings/audit atomic. A future service must implement compare-and-set by singleton key + expected revision, check matched/modified result, and couple mutation with audit evidence using a supported transaction or fail-closed strategy before a route/UI is enabled.
- All four methods currently remain not enableable. No provider, login UI, admin route or production activation is included.
- Acceptance: inspect exact diff; model/command tests, lint, isolated MongoDB integration, type-check and production build on exact head.


## AUTH-METHOD-SETTINGS-COMMAND-1 — exact-head verification (2026-11-30)
- Added a pure command builder that requires an active account and matching active platform-admin grant, exact current/expected revision, strict complete catalogue, unique bounded positions, and a reason. It returns a narrow `$set` plus expected revision only.
- Self-review caught an initial test expecting malformed readiness to reject while the command only checked readiness when enabling. Corrected the command to validate the entire readiness catalogue for exact keys, all four unique method IDs and internally consistent fail-closed readiness before building any update; added duplicate/inconsistent readiness tests.
- Exact-head CI [46383373614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383373614) passed on `df6a42b4238776099c41837f7fd4bbcbf7c6fd9d`: Compose, install, lint, model/command tests, MongoDB integration, type-check and production build.
- No persistence service, Auth.js identity resolver, audit coupling, route or UI. Current readiness still reports every method not enableable; no sign-in method is active.


## AUTH-IDENTITY-MODEL-1 — approved implementation batch (2026-11-30)
Purpose: store the minimum stable OAuth provider identity mapping to canonical UserAccount before provider callbacks or sign-in are wired.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/models/auth-identity.ts` | Strict server-only AuthIdentity model for Google/Apple provider subject → UserAccount | Store only provider, opaque provider account subject and canonical user ObjectId; timestamps; strict unknown-field rejection; unique provider+subject and unique user+provider indexes; no email, access/refresh/id tokens, scopes, roles or credentials |
| `src/lib/server/models/auth-identity.test.ts` | Model validation and index tests | Accept stable case-sensitive provider subjects and valid user IDs; reject unsupported provider, missing/blank subject, invalid/missing user ID and token/email/privilege extras; assert both uniqueness indexes |
| `package.json` | Register AuthIdentity tests in `test:models` | No dependency or lockfile change |

### Boundaries
- Mapping must be created only after a provider callback has cryptographically validated the provider subject and the approved account-linking policy; never link or merge accounts solely by an email string, even if it appears in a callback.
- This batch adds no provider, callback, session resolver, account creation, link/unlink endpoint, migration/index rollout, login UI, admin route or production activation.
- Acceptance: inspect exact diff; model tests, lint, isolated MongoDB integration, type-check and production build on exact head.


## AUTH-IDENTITY-MODEL-1 — exact-head verification (2026-11-30)
- Added strict `AuthIdentity` model mapping a Google/Apple provider subject to canonical `UserAccount` ObjectId. Provider subjects remain opaque/case-sensitive; schema stores no email or OAuth tokens.
- Added unique provider+subject and unique account+provider indexes and tests for valid IDs, invalid/blank subject, unsupported provider, missing/invalid account ID, strict rejection of email/token/role extras and index declarations.
- Exact-head CI [46383830621](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383830621) passed on `2889616f1edefcab571f6514abb2ca829402fea9`: Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Model only. No provider callback, account creation/linking service, session resolver, migration/index deployment, login UI or sign-in activation. Identity records may only be created after verified provider callback and approved link policy.


## AUTH-OAUTH-IDENTITY-POLICY-1 — approved implementation batch (2026-11-30)
Purpose: define a pure, fail-closed decision for verified Google/Apple sign-in using the stable AuthIdentity model without implementing callbacks or account writes.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/oauth-identity-policy.ts` | Pure policy resolving an already-known provider identity or deciding whether a new canonical account may be created | Require trusted method-enabled state; validate provider/opaque subject; existing identity requires active canonical account; new identity requires verified provider email and no existing canonical email account; existing email match must require explicit authenticated linking, never auto-link; reject suspended/closed/missing account and malformed claims |
| `src/lib/server/auth/oauth-identity-policy.test.ts` | Unit tests for existing identity, disabled method, missing/malformed identity, unverified email, email conflict, inactive account and safe new-account decision | No DB, Auth.js runtime, provider credentials or network |
| `package.json` | Register policy tests in `test:models` | No dependency or lockfile change |

### Boundaries
- Policy inputs (method enabled, provider claims verified by Auth.js, existing identity/account and email conflict) must be loaded/validated by trusted callback/service code, never copied from request payloads.
- No OAuth provider configuration, callback, account creation/linking write, session strategy, admin route, migration/index rollout, login UI or production activation.
- Acceptance: exact diff review; tests, lint, isolated MongoDB integration, type-check and production build on exact head.


## AUTH-OAUTH-IDENTITY-POLICY-1 — exact-head verification (2026-11-30)
- Added a pure policy for owner-approved Google/Apple sign-in: disabled method denies; existing provider identity resolves only to an active canonical account; new account decision requires verified valid email and an explicit no-existing-email-account check.
- Existing email account matches are denied for a separate authenticated linking flow; no auto-linking by email. Missing identity/email-conflict lookup and malformed provider subject fail closed.
- Exact-head CI [46384315892](https://github.com/anshumansukhija-design/Manticore/actions/runs/46384315892) passed on `1597ba9bcb8c35c6df759231742ad7769dbed34b`: Compose, install, lint, model/policy tests, MongoDB integration, type-check and production build.
- Policy only. No callback, user/identity persistence, session resolver, provider configuration or login is live.


## AUTH-OAUTH-ACCOUNT-SERVICE-1 — approved implementation batch (2026-11-30)
Purpose: safely resolve an Auth.js-validated Google/Apple callback to a canonical UserAccount, including idempotent first-account creation and duplicate-key races.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/oauth-account.ts` | Server-only OAuth account resolution and persistence service using AuthMethodSettings, AuthIdentity, UserAccount and the pure identity policy | Read enabled method and readiness from trusted server config/DB; resolve existing identity to active account; create new account only for verified email with no existing account; create identity mapping; never auto-link email; fail closed on disabled method/DB errors; recover duplicate provider-subject race; clean only a newly created unlinked account on identity-write failure |
| `src/lib/server/services/oauth-account.test.ts` | Dependency-injected service tests with fake repository | Verify disabled/not-ready method, existing active/inactive identity, safe new account, email conflict, duplicate identity race and cleanup; no network or real DB |
| `package.json` | Register OAuth account service tests in `test:models` | No dependency or lockfile change |

### Boundaries
- Input is a trusted provider callback payload after Auth.js validation; no request body, client-supplied provider subject/email verification or roles.
- Service returns only canonical user ID or null. It does not create a session, wire providers/callbacks, expose a route/UI, create admin/seller grants, deploy indexes or activate sign-in.
- DB unique indexes must be deployed before production OAuth use. Provider account creation/linking and session/RBAC still require full callback, audit, abuse, recovery and browser acceptance.
- Acceptance: inspect exact diff; unit/model tests, lint, isolated MongoDB integration, type-check and production build on exact head.


## AUTH-OAUTH-ACCOUNT-SERVICE-1 — exact-head verification (2026-11-30)
- Added server-only `resolveOAuthAccount` with an injectable repository and default MongoDB implementation. It checks admin-enabled method settings and readiness from trusted server state, resolves existing provider subject to an active UserAccount, and creates a new account only for verified email with no existing account.
- Existing email is never auto-linked. Duplicate provider-subject races re-resolve the winning identity; newly created accounts are cleaned only when no identity is linked. Self-review fixed a test import that eagerly loaded server env, a strict TypeScript `lean()` inference issue, and the email-candidate regex; tests now cover post-write error handling and no cleanup of a linked account.
- Exact-head CI [46385754452](https://github.com/anshumansukhija-design/Manticore/actions/runs/46385754452) passed on `c3fe32e1fc69e06a60e1b36335766e4bdb281c28`: Compose, install, lint, model/service tests, MongoDB integration, type-check and production build.
- No Auth.js callback/session, provider wiring, account-linking UI, admin route, index deployment or production sign-in. Readiness remains false for all methods.


## AUTH-OAUTH-PROVIDER-WIRING-1 — approved implementation batch (2026-11-30)
Purpose: wire Google and Apple OAuth providers into Auth.js with canonical UserAccount resolution while keeping methods disabled until readiness and admin settings permit them.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/auth-config.ts` | Conditional Google/Apple provider configuration and Auth.js callbacks | Add provider only when AUTH_SECRET + that provider's ID/secret exist; use JWT sessions; signIn callback calls trusted `resolveOAuthAccount` with provider subject and provider-verified email claim; deny unsupported providers; canonical UserAccount ID becomes JWT/session user ID; never enable dangerous email account linking |
| `src/lib/server/auth/auth-config.test.ts` | Configuration and callback tests with injected env/resolver | No credentials/network; default config has no providers; incomplete secrets omit provider; configured providers are listed; callback maps canonical ID and denies resolver failure |

### Boundaries
- Provider secrets remain deployment/Codespace environment variables and must never be committed or pasted into chat.
- Auth method readiness remains false until this wiring and account mapping are accepted; method settings default disabled and callback service independently checks DB-enabled state + readiness.
- No login page, admin settings route, provider credential setup, phone/email OTP, session revocation/recovery, rate limiting or production activation.
- Acceptance: exact diff review; auth config tests, lint, model tests, isolated MongoDB integration, type-check and production build on exact head.


## AUTH-OAUTH-PROVIDER-WIRING-1 — exact-head verification (2026-11-30)
- Auth.js now conditionally configures Google/Apple only when `AUTH_SECRET` and the provider's ID/secret are present. Sign-in callback accepts only these providers, calls the canonical OAuth account service with provider subject and provider-verified email claim, and rewrites user/JWT/session ID to canonical UserAccount ObjectId.
- Tests verify no providers with empty/incomplete env, both providers with complete dummy env, canonical mapping, unsupported/resolver denial, and JWT/session ID behavior. No real credential/network used.
- Exact-head CI [46386833941](https://github.com/anshumansukhija-design/Manticore/actions/runs/46386833941) passed on `65f4dc036432561cfb2ceabd1a0fca091a64aca0`: Compose, install, lint, model/auth tests, MongoDB integration, type-check and production build.
- Important: `getAuthMethodReadiness` still marks OAuth integration unavailable, so the account service denies sign-in even if env credentials exist. Admin settings are disabled by default. No operational login yet.


## AUTH-OAUTH-READINESS-1 — approved implementation batch (2026-11-30)
Purpose: align the secret-safe readiness diagnostic with the now-tested Google/Apple provider callback and canonical account mapping, while leaving methods disabled until admin action.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/auth-method-readiness.ts` | Mark Google/Apple integration available after provider wiring; continue checking AUTH_SECRET, AUTH_URL and provider ID/secret | `canEnable` is true only when all required OAuth environment values are present; no values returned; phone/email OTP remain integration-unavailable and not enableable |
| `src/lib/server/auth/auth-method-readiness.test.ts` | Update readiness tests for verified OAuth integration, complete/missing env and OTP blockers | Test injected environment only; assert no secret/URL leakage and that methods remain disabled by settings unless an admin later enables them |

### Boundaries
- This only means OAuth code path is integrated; it does not configure credentials, set DB auth-method enabled flags, create an admin, or expose login UI.
- Email/phone OTP delivery and verification remain unimplemented and blocked.
- Acceptance: exact diff review; readiness/auth tests, lint, model tests, isolated MongoDB integration, type-check and production build on exact head.


## AUTH-OAUTH-READINESS-1 — exact-head verification (2026-11-30)
- Readiness now marks Google/Apple integration available because conditional Auth.js provider wiring and canonical identity mapping are implemented and CI-tested. It still requires AUTH_SECRET, AUTH_URL and provider ID/secret; values are never returned.
- Complete dummy OAuth env makes Google/Apple `canEnable` true (eligible for admin enablement), while missing env keeps it false. Phone/email OTP remain integration-unavailable and not enableable.
- Exact-head CI [46387479942](https://github.com/anshumansukhija-design/Manticore/actions/runs/46387479942) passed on `debb4248f25a345d17c99f8ea4557b2cefad1888`: Compose, install, lint, model/auth tests, MongoDB integration, type-check and production build.
- No auth method is enabled in the singleton settings by default; no admin settings persistence/UI, credentials or production login are configured.


## MONGODB-REPLICA-SET-DEV-1 — approved implementation batch (2026-11-30)
Purpose: enable local/CI MongoDB transactions so future high-impact admin settings and audit writes can be atomic and integration-tested.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `compose.yaml` | Run local MongoDB 8.0 as single-node replica set `rs0` with authenticated healthcheck initialization | Bound to loopback; keep existing persistent volume; healthcheck waits for PRIMARY; no production host or credential added |
| `.env.example` | Add `replicaSet=rs0` to local MONGODB_URI and explain transaction requirement | Only existing local placeholder credentials; no secret values |
| `.github/workflows/ci.yml` | Start CI MongoDB service with `--replSet rs0`, initialize replica set in healthcheck and use replica-set test URI | CI healthcheck verifies PRIMARY; integration tests still connect only to loopback `manticore_test`; no external DB |

### Boundaries
- Single-node replica set is development/CI transaction support, not production HA or backup configuration.
- Existing local MongoDB data may require container restart; do not delete volumes or data. If replica set cannot initialize against existing data, stop and report a safe recovery path; never automatically reset the volume.
- Acceptance: Compose config validation; exact-head CI Compose/service startup, model/integration tests, lint, type-check and build. Transaction behavior must be tested in a later approved service batch.


## AUTH-CURRENT-ACCOUNT-1 — approved implementation batch (2026-11-30)
Purpose: add a trusted server-side loader for the canonical account and current access grants from the Auth.js session, as the dependency for protected customer/seller/admin routes.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/current-account.ts` | Server-only current-account loader and platform-role guard using injected repository for testability | Accept only a validated canonical ObjectId from trusted Auth.js session; load account by ID; require active account; load only active grants belonging to that account; deny malformed/missing/suspended/closed/error cases; never read role from session/request or grant admin/seller roles |
| `src/lib/server/auth/current-account.test.ts` | Unit tests for account and role access results | Test malformed ID, missing/inactive account, cross-user/revoked grants, admin/support role matching, no client-role input and repository failure; no DB/network |
| `package.json` | Register current-account tests in `test:models` | No dependency or lockfile change |

### Boundaries
- This batch does not expose a route or page, bootstrap the first administrator, mutate grants, enable auth methods, or make seller/customer/admin workflows live.
- Auth.js session must already have been verified by the framework; loader still rechecks canonical UserAccount status and database grants on every call.
- Acceptance: inspect exact diff; tests, lint, model tests, isolated MongoDB integration, type-check and production build on exact head.


## LOCAL-MONGO-REPLSET-KEYFILE-1 — approved infrastructure correction (2026-11-30)
Purpose: make the owner-requested single-node MongoDB replica set start securely with authorization, so local and CI transactions can be exercised. The previous CI diagnostics showed MongoDB exits because authenticated replica sets require an internal keyFile.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `.env.example` | Document local replica-set connection string and local-only database settings | No key material committed; internal key is held in a named Docker volume |
| `.gitignore` | Ignore generated local MongoDB replica keyfile | Generated secret cannot be staged accidentally |
| `compose.yaml` | Mount local keyfile read-only and pass it to mongod; retain health and one-shot replica initialization | Compose validates; MongoDB healthy and rs0 primary in CI |
| `.github/workflows/ci.yml` | Generate ephemeral CI keyfile with restrictive permissions before starting MongoDB | CI initializes replica set, then runs full suite |
| `README.md`, `docs/BUILD_START_CHECKLIST.md` | Document one-time local keyfile generation and replica init command | Beginner-safe, no destructive volume reset |

### Boundaries
- Keyfile is local MongoDB member-authentication material, not a production application credential. Generate per environment; never commit or reuse for production.
- Do not delete or reset existing MongoDB volumes. Existing local volumes may need one-time rs0 initialization after start.
- Acceptance: Compose validation, MongoDB startup/primary confirmation, full lint/model/integration/typecheck/build CI on exact head.


## LOCAL-MONGO-REPLSET-KEYFILE-1 — exact-head verification (2026-11-30)
- MongoDB uses a generated internal keyfile in a named Docker volume; it is created inside the Mongo image, owned by the MongoDB service user, and mounted read-only. No keyfile material is committed or used as a production credential.
- CI prepares the keyfile, starts MongoDB, waits for health with diagnostics, and runs the idempotent rs0 initialization service.
- Exact-head CI [46389567526](https://github.com/anshumansukhija-design/Manticore/actions/runs/46389567526) passed on `80e9b011f170c4daff6f3d24a3fd4c1f15ddbc36`: Compose, install, keyfile generation, MongoDB startup/health/replica initiation, lint, model tests, integration tests, type-check and production build.
- Local setup requires the documented one-time `mongo-keyfile-init` command before starting MongoDB. Do not delete or reset volumes.


## LOCAL-MONGO-REPLSET-KEYFILE-1 — exact-head verification (2026-11-30)
- Internal keyfile generation now runs in a one-shot Mongo image container into named volume `mongo_keyfile_data`, with MongoDB user ownership and mode 0400. The main database mounts that volume read-only. No host secret file or production credential is used.
- Fixed Compose shell argument handling after CI diagnostics showed the init container executed only the shell builtin instead of the full script. MongoDB now starts, passes health, and rs0 initialization elects a primary.
- Exact-head CI [46389567526](https://github.com/anshumansukhija-design/Manticore/actions/runs/46389567526) passed on `80e9b011f170c4daff6f3d24a3fd4c1f15ddbc36` through full pipeline.
- Local setup commands are recorded in README and BUILD_START_CHECKLIST. No volume reset is required.


## AUTH-CURRENT-ACCOUNT-1 — exact-head verification (2026-11-30)
- Added server-only current-account loader from verified Auth.js session ID; rechecks canonical active UserAccount and reads active AccessGrant records from MongoDB. Client/session role claims are never used.
- Filters grants to the same canonical user, active status and valid scope/role combinations. Platform role helper and session-backed platform-account lookup fail closed.
- Exact-head CI [46390366050](https://github.com/anshumansukhija-design/Manticore/actions/runs/46390366050) passed on `2b303b70b16576505b95df5b2ab3682c1d96bc3a`: lint, model tests, MongoDB integration, type-check and production build. CI also exercised authenticated rs0 startup and initialization.
- No admin bootstrap, grant mutation, protected route, login page or workflow activation added.


## AUTH-METHOD-SETTINGS-SERVICE-1 — approved implementation batch (2026-11-30)
Purpose: persist authorized admin changes to the sign-in method catalogue using MongoDB revision compare-and-set and a transaction-coupled append-only audit event.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/auth-method-settings-service.ts` | Server-only settings update service | Parse strict input; obtain actor ID only from verified Auth.js session; reload active account/admin grant inside transaction; use pure command builder and trusted readiness; initialize singleton defaults safely; revision compare-and-set; append audit event in same transaction; fail closed on conflict/denial/error |
| `src/lib/server/services/auth-method-settings-service.test.ts` | Injected repository tests | Verify success, no session, non-admin/inactive account, stale revision, invalid method/readiness/reason, compare-and-set race, audit failure rollback and no secret leakage; no DB/network |
| `package.json` | Register service tests in `test:models` | No dependency or lockfile change |

### Boundaries
- No API route, admin page, initial-admin bootstrap, provider activation or method enablement is included. The service is callable only from future trusted server routes/actions.
- MongoDB transaction must be supported; failure to start/commit transaction rejects the update. CI now provisions authenticated rs0 for transaction tests.
- No secrets or provider values are written to settings/audit. Successful mutation and audit must commit or abort together.
- Acceptance: exact diff review; unit tests, lint, model tests, MongoDB transaction integration, type-check and production build on exact head.


## AUTH-METHOD-SETTINGS-SERVICE-1 — unit verification (2026-11-30)
- Added transaction-backed admin settings service with strict request schema, Auth.js session actor pointer, active-account/admin-grant recheck, revision compare-and-set, trusted readiness and append-only audit in the same MongoDB transaction.
- Unit tests cover authorized update, unauthenticated/non-admin/inactive denial, stale revision, compare-and-set race, invalid catalogue/readiness/reason, credential-field rejection and audit-failure rollback using an injected transaction repository.
- Exact-head CI [46391477075](https://github.com/anshumansukhija-design/Manticore/actions/runs/46391477075) passed on `ea37defa6c5129470bc9bd8e9710a2e54368aef5`: Compose/rs0 startup, lint, model/service tests, MongoDB integration, type-check and build.
- Service remains route-less. A real MongoDB transaction integration test and initial-admin bootstrap are still pending; no method was enabled.


## AUTH-METHOD-SETTINGS-TRANSACTION-TEST-1 — approved implementation batch (2026-11-30)
Purpose: exercise the auth-method settings mutation against the actual local/CI MongoDB replica set and prove the settings write and audit record commit or abort together.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/auth-method-settings-service.ts` | Export the default Mongo-backed repository factory for controlled integration tests | No behavior change to public service; tests may inject verified session ID while using the real transaction/model repository |
| `src/lib/server/services/auth-method-settings-service.integration.test.ts` | DB-backed transaction/audit integration test | Restrict to loopback `manticore_test`; create unique active test account/admin grant; force audit failure and verify settings mutation rolls back; then verify successful revision update + audit and stale revision conflict; restore singleton and clean test records in finally |
| `package.json` | Register integration test in `test:integration` | No dependency or lockfile change |

### Boundaries
- Test-only admin grant and account are synthetic, random and cleaned up; no production database allowed.
- Use the configured authenticated rs0; do not bypass transactions or write audit outside the transaction.
- Acceptance: exact diff review; full CI on exact head, including real MongoDB transaction test, lint, model tests, type-check and build.


## AUTH-METHOD-SETTINGS-TRANSACTION-TEST-1 — exact-head verification (2026-11-30)
- The approved real-MongoDB integration test now exercises the settings service against authenticated local/CI rs0, restricted to loopback `manticore_test`.
- It injects an audit insert failure and verifies transaction rollback (no singleton or audit record), then verifies successful revision-2 settings + audit commit and stale revision conflict without duplicate audit.
- Self-review found and fixed strict TypeScript inference in the integration test; prior run [46391969689](https://github.com/anshumansukhija-design/Manticore/actions/runs/46391969689) failed only at type-check. Exact-head CI [46392189389](https://github.com/anshumansukhija-design/Manticore/actions/runs/46392189389) passed on `c61d985d6cde93e216230aa635f8fa11577fe754`: Compose/keyfile/rs0, lint, model tests, all MongoDB integration tests, type-check and production build.
- This verifies the service transaction in local/CI only. Production MongoDB topology, first-admin bootstrap, route/UI and method activation remain pending.


## FIRST-ADMIN-OAUTH-BOOTSTRAP-POLICY-1 — approved implementation batch (2026-11-30)
Purpose: define the narrow policy for the initial owner-configured administrator's first verified OAuth sign-in, without opening normal sign-in methods or granting a role.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/auth/first-admin-oauth-bootstrap-policy.ts` | Pure predicate for the first-admin OAuth bootstrap exception | Allow only Google/Apple; require a syntactically valid configured bootstrap email, exact normalized match to a provider-verified email, and trusted evidence that no active platform admin exists; reject all absent/unknown/invalid state and never create or grant roles |
| `src/lib/server/auth/first-admin-oauth-bootstrap-policy.test.ts` | Unit tests for all policy boundaries | Test allowed exact match, provider/email verification, absent config, email mismatch, unsupported provider, invalid email and existing/unknown admin state; no DB/provider/network |

### Boundaries
- Policy only; no Auth.js callback change, account creation, AccessGrant mutation, command/script, API route, UI, method activation or credentials.
- The eventual integration must recheck no-admin state in a transaction and must not trust client input; a separate one-time owner-run bootstrap must create the initial admin grant and audit atomically.
- Acceptance: inspect exact diff; unit tests, lint, model/integration tests, type-check and production build on exact head.


## FIRST-ADMIN-OAUTH-BOOTSTRAP-POLICY-1 — exact-head verification (2026-11-30)
- Added a pure policy requiring Google/Apple, a valid configured bootstrap email, exact normalized match to a provider-verified email, and trusted evidence that no active platform admin exists. Unknown admin state fails closed; policy does not grant roles.
- Tests cover valid Google/Apple match, unverified/mismatched email, absent/invalid configuration, unsupported provider and present/unknown admin state.
- Exact-head CI [46394903746](https://github.com/anshumansukhija-design/Manticore/actions/runs/46394903746) passed on `f8e8bc03e23aaf37267326bbcc9d7d94332557bf`: Compose/rs0, lint, model/policy tests, MongoDB integration, type-check and production build.
- Policy only; it is not yet called by Auth.js or the OAuth account resolver. No bootstrap account/grant, route, UI or method activation.


## FIRST-ADMIN-OAUTH-RESOLVER-INTEGRATION-1 — approved implementation batch (2026-11-30)
Purpose: connect the verified first-admin policy to OAuth account resolution so a configured owner can complete the first sign-in while normal methods remain disabled.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/oauth-account.ts` | Add trusted active-platform-admin lookup and apply the bootstrap exception only when the selected OAuth method is not already enabled | Admin state comes only from MongoDB active platform grants + active canonical accounts; configured email comes from server environment; policy receives provider-verified callback email; all errors deny; no request role/email/config is trusted; normal sign-in behavior remains unchanged |
| `src/lib/server/services/oauth-account.test.ts` | Add deterministic resolver tests | Test bootstrap success for exact configured verified owner with no active admin; reject mismatch, unverified email and existing admin; assert no role grant is created; preserve existing resolver race/cleanup tests |

### Boundaries
- No admin grant, settings mutation, public bootstrap endpoint, login page, method activation or credential changes. Resolver only returns/creates a normal canonical UserAccount + AuthIdentity.
- A subsequent owner-run one-time bootstrap must verify the canonical account/provider identity and atomically grant the first admin, enable one readiness-approved OAuth method and audit; no public route.
- Acceptance: inspect exact diff; model/service tests, lint, MongoDB integration, type-check and production build on exact head.



## FIRST-ADMIN-BOOTSTRAP-SERVICE-1 — approved implementation batch (2026-11-30)
Current base: `main` commit `3ea02f55ba14c0aaae3b92d82968f368f361194b`. The OAuth callback resolver integration is present and exact-head CI run [46395383970](https://github.com/anshumansukhija-design/Manticore/actions/runs/46395383970) passed.

Purpose: provide the transaction-safe server service that an eventual owner-run one-time command can invoke after the configured owner has completed the first verified OAuth sign-in. This batch does not yet add the CLI entrypoint.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/first-admin-bootstrap-service.ts` | Owner bootstrap service; resolve owner only from server-configured email and canonical persisted account/provider identity; atomically create first platform-admin grant, enable exactly the selected readiness-approved Google/Apple method, and append immutable audit event | Reject malformed provider/config, missing/inactive/unverified account, absent provider identity, existing active platform admin, missing credentials/readiness, malformed settings or transaction conflicts; never accept user ID/email/role/method enablement from request data; use MongoDB transaction and singleton revision CAS as serialization guard; fail closed |
| `src/lib/server/services/first-admin-bootstrap-service.test.ts` | Deterministic service/policy tests with injected repository and readiness | Cover owner/account/provider identity validation, admin already exists, missing/unknown state, readiness failures, invalid settings/revision, duplicate/replay and transaction/audit failures; no network or production DB |
| `src/lib/server/services/first-admin-bootstrap-service.integration.test.ts` | Real MongoDB rs0 integration test | Restrict to loopback `manticore_test`; verify successful grant + selected OAuth method + one audit event commit together; verify audit failure rollback, second invocation denial, and concurrent/serialization safety; restore singleton and clean only test-owned records |
| `package.json` | Register first-admin bootstrap unit and MongoDB integration tests; serialize integration suite against shared test database | Existing Node test runner; no new dependency; approved |

### Boundaries and dependencies

- Reuse existing `UserAccount`, `AuthIdentity`, `AccessGrant`, `AuthMethodSettings`, `AuditEvent`, and `getAuthMethodReadiness`; no new dependency, schema, migration, public endpoint or UI.
- Owner email comes only from `MANTICORE_BOOTSTRAP_ADMIN_EMAIL`; provider credentials remain server environment values. The selected provider is an explicit CLI/service argument, never a request-supplied privilege.
- The service may grant admin only to the already-existing active canonical account whose verified email exactly matches the configured owner and which has the selected Google/Apple identity.
- The owner account is the grant actor (`grantedBy`) for this one-time self-bootstrap. All other users and any existing active admin cause denial.
- No method is enabled unless current server readiness says credentials are present and integration is enableable. OTP remains disabled.
- This service batch does not add the CLI, Auth.js route/UI, credential changes, production deployment or normal account/admin workflow. The owner-run CLI is separately approved and tracked under FIRST-ADMIN-BOOTSTRAP-CLI-1 below.
- Acceptance: inspect complete diff; run focused service tests, existing model/integration suite, lint, type-check and production build on exact head; run the new MongoDB integration test on authenticated local/CI rs0.


## FIRST-ADMIN-BOOTSTRAP-CLI-1 — approved owner-run command batch (2026-11-30)
Purpose: expose the already-verified bootstrap service as a deliberately guarded one-time local/operator command. The command must never execute during build, app startup, CI, request handling or deployment.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/scripts/bootstrap-first-admin.ts` | Owner-invoked CLI requiring an explicit provider and confirmation flag; calls only `bootstrapFirstAdmin`; prints non-secret result and exits nonzero on denial | Reject missing/extra/unsupported arguments; no secret output; no automatic execution; no database operation without explicit confirmation |
| `src/lib/server/scripts/bootstrap-first-admin.test.ts` | CLI argument guard tests | Missing confirmation, invalid provider, missing/extra arguments return usage failure without connecting to MongoDB |
| `package.json` | Add `bootstrap:first-admin` npm script | Runs the CLI with Node env-file support and React server condition; no new dependency |

### Boundaries
- Requires owner to configure `MANTICORE_BOOTSTRAP_ADMIN_EMAIL`, `MONGODB_URI`, `AUTH_SECRET`, `AUTH_URL`, and the selected provider's OAuth credentials in private environment settings.
- Owner must first complete the selected provider's verified OAuth sign-in so the canonical active UserAccount and AuthIdentity exist.
- The command does not create an account, request credentials, set arbitrary user IDs, or expose a public endpoint. It only bootstraps the configured owner identity already persisted by the verified callback.
- The command is not run by the assistant. Owner explicitly runs it once after reviewing the environment and selected provider.
- Acceptance: CLI guard tests or safe argument-path checks, lint, full model and MongoDB integration suites, type-check and production build on exact head.


## FIRST-ADMIN-BOOTSTRAP-SERVICE-1 — exact-head verification (2026-11-30)
- Implemented the approved service, unit tests and loopback MongoDB integration test. The service grants only the server-configured owner with an active canonical account, verified email and persisted selected provider identity.
- One transaction enables exactly one readiness-approved OAuth method, creates the first unscoped admin grant and appends the immutable audit event. Existing admin, invalid settings/readiness, replay and transaction failures fail closed.
- MongoDB integration verified successful commit, audit failure rollback, replay denial and concurrent invocation safety (exactly one grant/audit).
- Exact-head CI [46399771365](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399771365) passed on `1a9551af094335dd02a97e11f42c983af19a4e86`.

## FIRST-ADMIN-BOOTSTRAP-CLI-1 — exact-head verification (2026-11-30)
- Implemented the guarded owner CLI and package script; added argument tests. Explicit provider and `--confirm-first-admin-bootstrap` are required; it is never called by app startup, build, CI or request handling.
- Exact-head CI [46399965213](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399965213) passed on `6d6894de26282cf53ad9ed9098a2d6dc7677670d`: Compose/rs0, lint, all model/unit tests, MongoDB integration, type-check and production build.
- Owner environment setup, verified OAuth sign-in and manual CLI execution are pending. The assistant did not execute bootstrap or access credentials.


## ADMIN-ROUTE-FOUNDATION-1 — approved implementation batch (2026-11-30)
Purpose: establish the first protected Admin Control Center route without exposing any unfinished administrative action.

| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/app/admin/page.tsx` | Server-rendered admin landing page using the canonical current-account platform-role guard | Call `getCurrentPlatformAccount("admin")` on the server; redirect unauthenticated/non-admin/inactive/invalid-grant/database-failure cases to Auth.js sign-in with a fixed local callback; display only a truthful non-interactive module roadmap and the current account email after authorization; no client/session role trust, data mutation, admin API or unimplemented links |

### Boundaries
- Reuse the verified current-account/grant loader; do not add role fields to Auth.js session, client state or request parameters.
- No admin actions, grant management, auth-method settings UI, seller moderation, financial operation or data export is implemented by this shell.
- No dependency, schema, route handler or provider changes.
- Acceptance: exact diff review, lint, model/unit tests, type-check and production build on exact head; owner browser verification requires the owner-run first-admin bootstrap and valid provider environment.



### Existing implementation verification (2026-11-30)
- The approved exact path `src/app/admin/page.tsx` is already implemented on this branch (file blob `ec87d72b11a84e694d9756d0e7ee4efbf71e6340`). It calls `getCurrentPlatformAccount("admin")` server-side and redirects denied/unknown access to the fixed local sign-in callback `/admin`; only the authorized account email and a non-interactive planned-module roadmap are rendered.
- The canonical loader `src/lib/server/auth/current-account.ts` (blob `f031aa425e5d6ae86be356ab98cd41b7e4b39489`) reloads the active account and persisted active grants; session ID is only an identity pointer. Loader/database failures return no account and therefore deny access.
- Exact-head CI [46409531148](https://github.com/anshumansukhija-design/Manticore/actions/runs/46409531148) passed on `e227a0b0236822cc466913777f86f15f2a1cede0`: lint, model/unit tests, MongoDB integration, TypeScript type-check and production build. This verifies automated acceptance; owner browser/first-admin bootstrap remains pending.
- No admin action, settings UI, grant management or other operational functionality is implemented by this route.

## DOC-RECON-72-1 — superseding current-state reconciliation (2026-11-30)

Owner-approved documentation-only batch. This entry supersedes conflicting historical snapshots above; older entries are retained as history and must not be read as current status. Canonical requirements are `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 1–72. Do not modify that canonical file in this batch.

### Current main baseline
- Main baseline audited in the project handoff: `94c7525479ab04e39e983bab3ac80e9d0c9f07cc`; latest main CI run [46400821233](https://github.com/anshumansukhija-design/Manticore/actions/runs/46400821233) passed.
- Account A branch `feature/account-a-platform` created from main for this batch. Account B branch `feature/account-b-experience` was not present at audit time.
- PR #8 remains open/draft and is not merged. Do not merge without owner approval.
- Main branch protection was reported disabled at audit. Owner policy still prohibits direct commits to main; use reviewed PRs.
- Owner Codespace currently has uncommitted changes to `package.json` and `next-env.d.ts`; these are local-only and are not part of this remote docs commit. Preserve them.

### Actual implemented backend foundation (not production launch readiness)
- MongoDB/Mongoose lifecycle and environment validation; local/CI replica-set integration.
- Canonical UserAccount/AuthIdentity/AccessGrant identity and current-account platform-role checks; server authorization policy foundation.
- Auth-method settings/readiness/revision/audit services; Google/Apple OAuth callback identity resolution; OTP methods remain unavailable.
- First-admin bootstrap service, transactional audit, owner CLI and tests exist. Owner has not yet configured provider credentials, completed verified OAuth sign-in or explicitly run the CLI. No active admin is assumed.
- Append-only AuditEvent protections/writer; seller application/profile/shop foundation; brand/product/variant/SKU/listing/category/attribute models; listing eligibility, public catalogue/category tree/shop directory services; deterministic search suggestions.
- Protected server-rendered `/admin` landing page is a roadmap shell only, not a functional Admin Control Center.

### Current public surface and limitations
Routes present on the audited main include `/`, `/categories`, `/products`, `/products/[slug]`, `/shops`, `/brands`, `/brands/[slug]`, `/wishlist`, `/admin`, Auth.js `/api/auth/*` and `/api/search/suggest`. Public demo catalogue/shop content remains synthetic. The database-backed production catalogue and seller storefronts, customer/seller/admin workflows, operational OTP, cart/checkout/orders/inventory/payment/refund/settlement/shipping/returns/support, production AI search, deployment/migrations and production privacy/tenant-isolation evidence are incomplete.

### Requirements range and phase status
Sections 1–72 are the current canonical requirement range. Sections 71 (30 configurable storefront features) and 72 (admin-governed auth methods) are requirements, not a declaration that all capabilities are implemented. Section 47.9 is the authoritative phase boundary; Section 65.8 is the market-readiness register. Phase 1 launch remains gated by owner market/entity/operating decisions, production identity/tenant security, real catalogue and seller approval, inventory/reservation, deterministic search, customer/cart/checkout/order/payment reconciliation, support/compliance operations and security/restore/release evidence. Wallet, international activation, ads billing, B2B credit, fleet and other explicitly deferred capabilities remain gated.

### Documentation conflicts to resolve in follow-up batches
This file contains historical entries that contradict later evidence (for example, category route absent/present snapshots and multiple requirement ranges). The current status above supersedes them; do not delete history. Follow-up approved documentation batches should reconcile `BUILD_START_CHECKLIST.md`, `API_CONTRACTS.md`, `DEPENDENCY_MAP.md` and `BATCH_LOG.md` separately.


## DOC-RECON-SUPPORT-1 — supporting control-document reconciliation (owner continuation 2026-11-30)

Exact-path authorization for a documentation-only follow-up on `feature/account-a-platform`. This batch reconciles current branch/PR workflow and implementation evidence to canonical `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 1–72; it does not modify that canonical requirements file or application code.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `docs/BUILD_START_CHECKLIST.md` | Correct stale route/PR/requirements snapshots and safe branch-aware Codespaces instructions; preserve local changes and existing dev server | Clearly distinguish local working tree, feature branch and PR; no destructive/reset commands; report owner-only bootstrap as pending | approved |
| `docs/API_CONTRACTS.md` | Reconcile implemented Auth.js/search-suggest surface with future contract families | State only evidenced endpoints are implemented; list current API surface and security boundaries; future paths remain unauthorized until manifest approval | approved |
| `docs/DEPENDENCY_MAP.md` | Supersede stale next-step notes with current verified backend and safe next dependencies | Align with current-account/RBAC, auth settings, bootstrap and catalogue foundations; keep provider activation, production and commerce gates explicit | approved |

### DOC-RECON-SUPPORT-1 boundaries
- Documentation only; no dependencies, schema, application routes, credentials, OAuth activation or first-admin bootstrap.
- Preserve historical notes and supersede them with dated current snapshots rather than deleting audit history.
- Review exact changed paths/diffs and run the repository's documentation-compatible CI checks on the exact PR head. Do not claim owner browser or production acceptance.
- The existing PR #9 remains draft and unmerged; this follow-up may be added to the same review branch. Merge remains owner-controlled.


## DOC-RECON-BATCHLOG-1 — record completed documentation batches (2026-11-30)

Exact-path authorization for one documentation-only batch on `feature/account-a-platform`.

| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `docs/BATCH_LOG.md` | Append auditable records for DOC-RECON-72-1 and DOC-RECON-SUPPORT-1, including exact files, commit/CI status and scope boundaries | Records match repository history; distinguish previous successful CI from latest pending exact-head CI; no claim of merge or production readiness | approved |

Boundaries: append-only historical log update; do not alter application code, canonical requirements, provider settings, bootstrap state, or merge PR #9. Preserve prior entries.


## AUTH-METHOD-ADMIN-API-1 — Admin auth-method settings API (approved implementation)

Status: **approved, implemented and verified on 2026-11-30**. Exact-head CI run [46409081684](https://github.com/anshumansukhija-design/Manticore/actions/runs/46409081684) succeeded on code/documentation head `f5bdb8b7ea14dd823f936dbea4b993825c6b78cd`. This current implementation record supersedes the initial proposed-status table below. Approval is limited to the exact paths, two batches, API contract, acceptance criteria and security boundaries; no additional scope is approved.

### Verified prerequisites
- Canonical requirements: `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`, Sections 72.2–72.4 (four owner-approved methods, readiness, identity/privilege and rollout gates).
- Existing foundations: `src/lib/server/services/auth-method-settings-service.ts` (transactional PATCH, active-admin recheck, revision CAS and audit); `src/lib/server/auth/auth-method-readiness.ts`; `src/lib/server/auth/auth-method-settings-command.ts`; `src/lib/server/auth/current-account.ts`; `src/lib/server/models/auth-method-settings.ts`; and the existing `/admin` protected landing page.
- Latest inspected remote main is `94c7525479ab04e39e983bab3ac80e9d0c9f07cc`; Account A branch is ahead 10 commits and 0 behind at the time of proposal. Existing exact-head docs CI passed at `d1ac8e2e912e71544b846b5b9ed24fed401fbc22`; this is not code acceptance evidence.
- Historical proposal note: the route directory was absent during the initial pre-approval inspection. The owner subsequently approved these exact paths and the implementation is now present on this branch.

### Exact approved paths and batch limit
| Exact path | Purpose | Acceptance | Status |
|---|---|---|---|
| `src/lib/server/services/auth-method-settings-service.ts` | Add a read-only settings snapshot query for GET, returning persisted revision/methods or safe revision-1 defaults without mutating settings | Strictly validate persisted four-method catalogue; fail closed on corrupt state; never return internal model fields or secrets | verified |
| `src/app/api/admin/auth-methods/route.ts` | Implement GET and PATCH handlers with strict input/output schemas and HTTP error mapping | Server-side canonical account/admin check; GET read-only; PATCH calls existing transaction-backed update service only | verified |
| `src/app/api/admin/auth-methods/route.test.ts` | Route-level tests using controlled dependencies/fakes; no production credentials or owner bootstrap | Cover auth, schema, four-method response, readiness redaction, revision conflict and service delegation | verified |
| `package.json` | Register route tests in existing test script only; no dependencies | Test command includes route test and existing suites; package lock unchanged unless a dependency change is separately approved (none expected) | verified |

Keep the implementation within 1–3 files per code batch:
- **Batch A (3 files):** settings service read-only snapshot, route handler and route tests. Run the route test directly during this batch if not yet registered.
- **Batch B (1 file):** `package.json` test registration only; rerun the full test script and CI.
No other path is authorized by this proposal.

### Implemented API contract (see `docs/API_CONTRACTS.md`)
- `GET /api/admin/auth-methods`: 200 success envelope with `data.revision` and all four `data.methods` entries (`methodId`, `enabled`, `position`, `readiness`); readiness contains only booleans, missing environment-variable names and safe blocker strings, never values.
- `PATCH /api/admin/auth-methods`: strict JSON body `{ expectedRevision, methods, changeReason }`. Each method entry allows exactly `methodId`, `enabled`, `position`; IDs are exactly `google`, `phone-otp`, `email-otp`, `apple`. Server generates the audit request ID and computes readiness.
- 200 returns the updated revision and complete four-method response. Map unauthenticated to 401, authenticated non-admin to 403, invalid input to 400, revision/CAS conflict to 409, and storage/transaction failure to 503. Use the existing project error envelope and strict response validation; no stack/database details.

### Security boundaries
- Never accept client roles, user IDs, grant data, readiness or credential state as authoritative.
- Resolve identity through Auth.js and canonical active account/AccessGrant records. PATCH must retain the settings service's in-transaction admin check, compare-and-set revision, and same-transaction audit write; route authorization is an additional boundary, not a replacement.
- GET must not create/update the settings singleton or audit a mutation. PATCH audit failure must roll back settings.
- Do not expose OAuth/SMS/email secret values, provider URLs, environment values, raw database documents or stack traces. Missing variable *names* and safe readiness flags/blockers may be returned.
- All four methods remain disabled by default. Phone/email OTP stay unenableable while their adapters/verification flows are unavailable. This API does not activate providers, configure credentials, grant roles or perform first-admin bootstrap.
- No frontend, Account B files, new methods, dependencies, production activation or live-money behavior.

### Acceptance and verification
- Route tests: unauthenticated 401; non-admin 403; admin GET returns current revision and all four IDs; strict extra/missing/duplicate/invalid entries rejected; response contains no secret values; readiness is server-derived; PATCH delegates only validated settings to the existing service; stale revision returns 409; unavailable service maps safely.
- Existing service unit and loopback-only MongoDB integration tests continue to verify transaction/audit atomicity, CAS conflict and rollback.
- Code and contract exact-head CI [46409081684](https://github.com/anshumansukhija-design/Manticore/actions/runs/46409081684) passed on `f5bdb8b7ea14dd823f936dbea4b993825c6b78cd`: model/unit tests including route tests, MongoDB integration, lint, type-check and production build. Latest documentation-only branch head `9162df0fc42d8473966c1fbef57b7c637cc34fb5` is checked by [run 46409345028](https://github.com/anshumansukhija-design/Manticore/actions/runs/46409345028); that run was in progress when this manifest update was prepared. Owner browser acceptance requires separately completed owner OAuth/bootstrap and is not claimed here.


### Implementation evidence (2026-11-30)
- Batch A source: snapshot service commit `60f2bae9e0e0d226c93f41acfa616aa9b30ac912`; route implementation `11e2ba3fc1c11dec84008503b7a2d5c2fb16b598`; route tests `13ed68edcb949fe3d053608014b8cb4f9ab489a3`; strict output validation and safe failure handling `8513c6932dca0dcb1a55f0975f4754c49b0d3054`.
- Batch B package test registration: `d09816220ff36dad2b2243801180ad5d0eddeb97`. No package lock or dependency change.
- Additional test hardening and snapshot-service coverage: `7155c239e5abf69f5fc5e0e68b2ddb789c7034cf`.
- Contract published in `docs/API_CONTRACTS.md` at `a92cf1c8818e78d256e4bf16fadea63976e2b6c9`.
- Source review confirms only the four approved implementation files changed across code batches. Exact-head GitHub Actions run [46409081684](https://github.com/anshumansukhija-design/Manticore/actions/runs/46409081684) succeeded on `f5bdb8b7ea14dd823f936dbea4b993825c6b78cd`: install, lint, model/unit tests (including `route.test.ts`), serialized MongoDB integration tests, TypeScript type-check and production build. The final documentation update is still subject to its own exact-head CI.


## FIRST-ADMIN-OAUTH-ATOMIC-BOOTSTRAP-1 — owner-approved callback bootstrap (2026-11-30)

Purpose: fix the verified first-owner OAuth callback so it creates/resolves the canonical account and provider identity and grants the first active platform-admin role in one MongoDB transaction. This supersedes the earlier resolver boundary that deliberately returned a normal account only. The owner explicitly requested this callback behavior; no PR merge or production activation is authorized.

### Exact paths and batches
| Exact path | Purpose | Acceptance |
|---|---|---|
| `src/lib/server/services/first-admin-oauth-transaction.ts` | New transaction-backed callback bootstrap repository/service | Require provider-verified email exactly matching normalized `MANTICORE_BOOTSTRAP_ADMIN_EMAIL`; recheck no active platform admin and no prior immutable bootstrap audit inside transaction; create or resolve only the canonical owner account and provider identity; atomically create active platform-wide admin AccessGrant and immutable audit event; serialize concurrent callbacks through a shared transactional singleton/CAS; deny replay permanently even after later grant revocation and fail closed on unknown/error states; enable only the selected readiness-approved OAuth method so future sign-ins work |
| `src/lib/server/services/first-admin-oauth-transaction.test.ts` | Unit tests for transaction service with injected repository | Success; configured-email mismatch; unverified email; existing active admin; replay; readiness/settings conflict; audit/transaction failure; two simultaneous attempts yield exactly one admin and audit |
| `src/lib/server/services/first-admin-oauth-transaction.integration.test.ts` | Real MongoDB rs0 integration tests | Loopback-only `manticore_test`; prove account/identity/grant/settings/audit commit together; rollback on injected failure; concurrent callbacks yield exactly one active admin/audit; replay denied; clean only test-owned records and restore singleton |
| `src/lib/server/services/oauth-account.ts` | Route eligible first-owner callback through the atomic service, including existing canonical owner identity created by an earlier callback | Never grant based on session/request data; retain normal OAuth policy and active-account checks; return canonical owner ID only after transaction success; all failures return null/fail closed |
| `src/lib/server/services/oauth-account.test.ts` | Resolver integration tests | Verify callback bootstrap grants admin atomically through service; mismatch/unverified/existing-admin fail; existing owner identity is upgraded safely; ordinary enabled-method login/race behavior remains unchanged |
| `src/lib/server/services/first-admin-bootstrap-service.ts` | Keep the existing guarded owner CLI bootstrap consistent with the permanent one-time marker | Refuse bootstrap if an immutable prior bootstrap audit exists, even if the admin grant was later revoked |
| `src/lib/server/services/first-admin-bootstrap-service.test.ts` | Unit test permanent replay denial for the owner CLI service | Prior bootstrap audit prevents a new grant |
| `src/lib/server/services/first-admin-bootstrap-service.integration.test.ts` | MongoDB integration coverage for the CLI service's permanent replay guard | Revoke test grant but retain audit; subsequent bootstrap remains denied |
| `package.json` | Register focused unit and integration tests in existing scripts | No new dependencies; no package-lock change |
| `docs/PROJECT_MANIFEST.md` | Record this explicit owner-approved scope | Exact paths, acceptance and boundaries preserved |
| `docs/BATCH_LOG.md` | Append implementation/verification evidence after completion | Record exact commits, paths, test/CI status and limitations; do not claim local commands were run unless actually executed |
| `docs/MASTER_STATE.md` | Update first-admin status after exact-head verification | Distinguish callback bootstrap implementation/CI from owner live-provider/browser acceptance |

### Boundaries
- Code batches remain 1–3 files; review full diff after each batch.
- No Account B/frontend changes, new public endpoint, new dependencies, schema migration, arbitrary role/user input, provider credential changes, or enabling any other method.
- Preserve canonical AccessGrant authorization and all existing OAuth checks. Audit and privilege mutation must share the transaction.
- Existing owner CLI remains guarded and is not invoked by the assistant. Do not run first-admin bootstrap manually.
- No merge; PR #9 remains draft and owner-controlled.
- Acceptance: focused tests, full model/unit suite, loopback MongoDB integration, lint, typecheck and production build on exact PR head; inspect changed paths/diff and latest exact-head CI before reporting.


## AUTH-SECURITY-HARDENING-1 — owner approval 2026-12-01

Owner explicitly approved all four security improvements and necessary manifest expansion, without merging or activating providers. First exact-path batch: `src/lib/server/auth/auth-method-readiness.ts` and `src/lib/server/auth/auth-method-readiness.test.ts`. Fail closed for all methods until verified provider/domain/callback, recovery, abuse controls, monitoring and market/owner acceptance evidence is implemented. Credential presence is diagnostic only. Preserve response shape and secret redaction. Subsequent step-up, controlled one-time bootstrap audit and preview/history/rollback batches require exact-path plans recorded before edits; owner has approved their scope in principle. No main changes, provider activation or bootstrap execution. Review dependent tests and exact-head CI before acceptance.


### AUTH-SECURITY-STEPUP-GATE-1
Under the explicit 2026-12-01 security approval, exact paths: `src/lib/server/services/auth-method-settings-service.ts`, `src/lib/server/services/auth-method-settings-service.test.ts`, `src/lib/server/services/auth-method-settings-service.integration.test.ts`. Temporary fail-closed service gate before settings writes, including inside the transaction. Test-only dependency injection may exercise existing transaction behavior; production default must deny until trusted session/action-bound single-use proof consumption is implemented. No client-supplied proof accepted, no provider activation, no merge. This is a containment batch, not completed step-up authentication.


### AUTH-SECURITY-STEPUP-PROOF-1
Owner-approved security hardening, exact paths: `src/lib/server/models/admin-step-up-proof.ts`, `src/lib/server/auth/admin-step-up-proof.ts`, `src/lib/server/auth/admin-step-up-proof.test.ts`. Follow-up registration-only batch: `package.json` (test:models). Introduce hashed opaque one-time proof storage and atomic conditional consumption bound to canonical actor, trusted session identifier, action, proposed command digest, expiry and verified time. Maximum proof lifetime five minutes; expired proofs denied independently of TTL cleanup. No live proof issuer, provider activation, or wiring that bypasses the temporary service gate. Tests cover binding, malformed input, lifetime, replay and database filter semantics; real MongoDB concurrency/rollback acceptance remains a subsequent integration batch before production wiring. No merge or main changes.


### AUTH-SECURITY-STEPUP-INTEGRATION-1
Exact approved paths under the 2026-12-01 owner authorization: `src/lib/server/auth/admin-step-up-proof.integration.test.ts`, `package.json` (test:integration registration only). Exercise real MongoDB transactional conditional consumption, concurrency, rollback, expiry/freshness and binding mismatch on loopback manticore_test only. Random isolated fixtures and targeted cleanup. No live proof issuance, auth configuration or service wiring. Keep existing mutation gate closed. Verify exact-head CI before declaring acceptance.


### AUTH-SECURITY-SESSION-BINDING-1
Exact paths under owner security authorization: `src/lib/server/auth/auth-config.ts`, `src/lib/server/auth/auth-config.test.ts`, `package.json` (test:models registration). Generate random 256-bit non-authorizing session binding on successful canonical OAuth sign-in/sign-up JWT callback only. Preserve binding on ordinary JWT/session refresh; ignore client session update fields. Legacy sessions without binding are not silently upgraded. Expose only the non-secret identifier from authenticated token to session; future sensitive services must resolve it from server auth(), not request data. This is session identification, not fresh provider authentication or proof issuance. No activation or mutation gate changes. Test distinct logins, refresh/update, missing binding and invalid claim; exact-head CI required.


### AUTH-SECURITY-STEPUP-CONSUMPTION-1
Exact paths: `src/lib/server/services/auth-method-settings-service.ts`, `src/lib/server/services/auth-method-settings-service.test.ts`, `src/lib/server/services/auth-method-settings-service.integration.test.ts`. Replace temporary boolean verifier with validated session/action/command-bound proof consumption in the mutation transaction. Resolve actor and session binding together from server auth; optional opaque internal proof input, denied when absent; no public route accepts proof in this batch. Canonical command digest includes revision, sorted methods, actor and reason. Abort transaction on proof denial, CAS failure or audit failure after writes. Unit tests may inject consumption; integration must exercise real persisted proof. No issuer, provider activation, merge or main changes. Exact-head CI required.


### AUTH-SECURITY-STEPUP-CHALLENGE-1
Exact paths: `src/lib/server/models/admin-step-up-challenge.ts`, `src/lib/server/auth/admin-step-up-challenge.ts`, `src/lib/server/auth/admin-step-up-challenge.test.ts`; registration-only `package.json`. Internal challenge and proof-issuance foundation only. Store hashes of random state and nonce, bind to canonical admin/session/provider subject/command, require active canonical admin and linked provider identity, require validated provider auth_time after challenge initiation (second precision) and within five minutes, consume challenge and persist opaque proof in same transaction. The trusted callback input is not a public request contract: only a future server-side OIDC adapter may provide claims after token signature/issuer/audience/expiry, state, nonce and PKCE verification. No routes, provider activation, live issuer, merge or main changes. Reference OpenID Connect Core 1.0 sections 3.1.2.1 and 3.1.3.7 (https://openid.net/specs/openid-connect-core-1_0.html). Unit tests verify freshness and binding filters; integration and adapter acceptance remain required.


### AUTH-SECURITY-STEPUP-CHALLENGE-INTEGRATION-1
Exact paths: `src/lib/server/auth/admin-step-up-challenge.integration.test.ts`, `package.json` (test:integration registration only). Test real challenge creation and atomic proof issuance using synthetic validated callback claims on loopback manticore_test only. Cover linked identity, mismatched actor/session/provider/subject/state/nonce, stale auth_time, revoked grants, concurrent callback replay, hashed storage and proof consumption. Use isolated random fixtures and targeted cleanup. No provider calls, live issuer, bootstrap, main changes or merges. Exact-head CI required. Synthetic claims do not establish live OIDC adapter acceptance.


### AUTH-SECURITY-GOOGLE-STEPUP-ADAPTER-1
Owner-authorized security scope: first batch `package.json`, `package-lock.json` (promote existing locked transitive jose 6.2.18 to exact direct dependency, no new downloaded package/version); second batch `src/lib/server/auth/google-step-up-adapter.ts`, `src/lib/server/auth/google-step-up-adapter.test.ts`, `package.json` (test registration). Implement internal Google authorization-code/PKCE adapter with fixed Google endpoints, trusted configured redirect, random state/nonce supplied by challenge, callback issuer/state validation, code exchange, JOSE RS256 signature/JWKS, issuer/audience/authorized party/expiry/nonce/auth_time checks. Request essential auth_time; Google documents select_account rather than guaranteed forced login, so reject stale/missing authentication rather than infer freshness. Apple remains unsupported for step-up pending separately verified provider capability. No public routes, provider requests in tests, real credential configuration, activation or merge. References: https://developers.google.com/identity/openid-connect/reference and https://openid.net/specs/openid-connect-core-1_0.html. Synthetic signed-token tests required; live provider acceptance remains separate.


### AUTH-SECURITY-GOOGLE-STEPUP-FLOW-1
Exact paths: `src/lib/server/auth/google-step-up-flow.ts`, `src/lib/server/auth/google-step-up-flow.test.ts`, `package.json` (test registration only). Internal orchestrator connects accepted Google configuration, authenticated canonical admin session, validated settings command, database challenge, encrypted expiring browser attempt and verified callback. Derive a dedicated AES-256 key with HKDF from AUTH_SECRET; authenticated JWE binds actor/session/state/nonce/PKCE verifier to client and fixed callback; reject malformed/expired/changed-session attempts before exchange. Resolve real session/admin/settings and readiness on server; deny start and completion by default while provider readiness is false. No public endpoint, cookie wiring, activation, real provider calls or merge. Test via isolated internal dependencies; no raw credentials or proof in URLs. A subsequent route batch must implement secure HttpOnly SameSite cookie transport and CSRF/rate limiting before external exposure.


### AUTH-SECURITY-STEPUP-HTTP-GUARDS-1
Exact paths: `src/lib/server/models/admin-step-up-rate-limit.ts`, `src/lib/server/auth/admin-step-up-http.ts`, `src/lib/server/auth/admin-step-up-http.test.ts`; registration-only `package.json`. Add internal HTTPS configured-origin validation for JSON mutations, exact same-origin request checks, secure HttpOnly SameSite=Lax host-only cookie options, fixed safe return path, and shared MongoDB-backed per-admin per-action fixed-window rate limits (start 5 and callback 10 per five minutes, fail closed on storage errors). No routes exposed yet. Unit tests plus subsequent real database concurrency tests. Do not enable providers or merge.


### AUTH-SECURITY-STEPUP-HTTP-INTEGRATION-1
Exact paths: `src/lib/server/auth/admin-step-up-http.integration.test.ts`, `package.json` (test:integration registration only). Verify real MongoDB concurrent per-actor/action rate limiting, persisted counts, new window and isolated actor behavior. Use fixed injected clock, random actors, loopback manticore_test only and targeted cleanup. No route exposure, activation, production data or merge. Exact-head CI required.


### AUTH-SECURITY-STEPUP-ROUTES-1
Exact implementation paths: `src/lib/server/auth/admin-step-up-route-handlers.ts`, `src/app/api/admin/auth-methods/step-up/route.ts`, `src/app/api/admin/auth-methods/step-up/callback/route.ts`. POST initiation requires canonical admin, configured HTTPS origin, bounded JSON, shared start rate limit; GET callback requires canonical admin, configured destination, original secure attempt cookie and callback rate limit. Use fixed Google authorization URL from internal flow, short-lived host-only HttpOnly cookies, fixed same-origin completion redirect, no proof or token in URL/JSON, no-store and no-referrer. Clear stale proof when starting and clear attempt on callback. Existing provider readiness remains fail-closed; no live activation. Subsequent exact-path test registration and PATCH consumption batch required before acceptance. No main changes or merge.


### AUTH-SECURITY-STEPUP-ROUTE-TESTS-1
Exact paths: `src/lib/server/auth/admin-step-up-route-handlers.test.ts`, `package.json` (test:models registration only). Exercise real NextRequest/NextResponse handlers with synthetic internal dependencies; test exact origin, admin authorization, rate limits, bounded body, fixed redirect, secure cookie creation/clearing, missing/expired proof and non-disclosure. No real provider calls or activation. Subsequent PATCH integration remains separately scoped. Exact-head CI required; no merge.


### AUTH-SECURITY-STEPUP-PATCH-1
Exact paths: `src/app/api/admin/auth-methods/route.ts`, `src/app/api/admin/auth-methods/route.test.ts`, `src/lib/server/auth/admin-step-up-route-handlers.ts` (export existing bounded JSON reader for reuse only). Require configured HTTPS origin and same-origin JSON request, current admin, bounded validated body, and exactly one syntactically valid proof from the secure cookie only; never accept proof via body or query. Pass proof to transaction-enforced service. Clear proof cookie after delegation regardless of service outcome; never echo proof. Preserve GET contract and status mapping. Add regression coverage for missing/malformed/duplicate proof, cross-origin, body injection, and cookie clearing on success/failure. No provider activation or merge; exact-head CI required.


### AUTH-SECURITY-BOOTSTRAP-ATTRIBUTION-1
Owner-approved controlled one-time exception to section 72.3: the initial admin assignment is authorized out of band by the deployment owner; the verified OAuth callback is only the execution boundary, not a user self-grant. Exact paths: `src/lib/server/models/access-grant.ts`, `src/lib/server/services/first-admin-oauth-transaction.ts`, `src/lib/server/services/first-admin-bootstrap-service.ts`. Record grant origin `first-admin-bootstrap` with null user grantor and system audit actor; ordinary grants retain a required user grantor. Settings updatedBy is null for system bootstrap; target identifies the recipient and audit scope identifies provider. Keep replay and readiness controls. Follow-up exact paths `src/lib/server/models/access-grant.test.ts`, `src/lib/server/services/first-admin-oauth-transaction.integration.test.ts`, `src/lib/server/services/first-admin-bootstrap-service.integration.test.ts` to assert attribution and rollback. Separate explicit deployment arming gate and identity binding still required; no live bootstrap, activation or merge.


### AUTH-SECURITY-BOOTSTRAP-ARMING-1
Under owner-approved controlled bootstrap hardening, exact implementation paths: `src/lib/server/auth/first-admin-bootstrap-authorization.ts`, `src/lib/server/services/first-admin-oauth-transaction.ts`, `src/lib/server/services/first-admin-bootstrap-service.ts`. Require explicit server deployment authorization (`MANTICORE_BOOTSTRAP_ARMED=true`, `MANTICORE_BOOTSTRAP_PROVIDER`, `MANTICORE_BOOTSTRAP_PROVIDER_SUBJECT`, `MANTICORE_BOOTSTRAP_EXPIRES_AT` as canonical UTC ISO timestamp no more than 30 minutes ahead), exact case-sensitive verified provider subject, configured verified owner email, existing readiness gates and permanent database replay protection. CLI checks the exact pinned linked provider identity. Recheck expiry/authorization inside transaction and immediately before privileged writes; abort on expiry after writes. No secret or subject output. Exact test batches: `src/lib/server/services/first-admin-oauth-transaction.test.ts`, `src/lib/server/services/first-admin-bootstrap-service.test.ts`, then both corresponding `.integration.test.ts` files; synthetic isolated arming environment only. No real environment values, activation, bootstrap execution, main or merges. Exact-head CI required. Deployment owner must independently obtain verified provider subject and authorize a short-lived window, not use a user-provided claim or email alone.


### AUTH-SECURITY-READINESS-EVIDENCE-1
Exact paths: `src/lib/server/auth/auth-provider-acceptance.ts`, `src/lib/server/auth/auth-method-readiness.ts`, `src/lib/server/auth/auth-method-readiness.test.ts`. Implement strict server-only verification of an externally Ed25519-signed Google acceptance record from trusted deployment configuration, bound to deployment ID, release SHA, configuration revision, HTTPS origin and Google client ID fingerprint; explicit bounded validity (max 30 days), complete unique required gate evidence references and verification timestamps. Reject absent, expired, malformed, mismatched or tampered evidence; never return raw evidence, key, subject, origin, client ID, signature or credentials in readiness output. Deployment owner must maintain independent signing custody and reissue evidence on deployment/configuration change. No generated acceptance, signing private key, credentials, live provider calls, environment changes or activation. This batch validates evidence and reports diagnostics only: retain canEnable false until explicit rollout acceptance and outstanding security/rollback/combined verification are completed. Apple and OTP remain blocked. Synthetic ephemeral signing keys in tests only; exact-head CI required. No merges.


### AUTH-SECURITY-SETTINGS-PREVIEW-1
Exact paths: `src/lib/server/auth/auth-method-preview-handler.ts`, `src/app/api/admin/auth-methods/preview/route.ts`, `src/lib/server/auth/auth-method-preview-handler.test.ts`; `package.json` registration of preview test only. Implement read-only canonical-admin same-origin bounded JSON POST preview using existing snapshot and command validator; strict proposed command, revision conflict, readiness enforcement and before/after enabled/order/effective availability, no mutation or proof issuance. Return no secrets or provider evidence; no-store. Preview is advisory, never authorization to save; PATCH must still independently validate current revision/readiness and consume fresh proof. Synthetic handler tests for authorization, origin, validation, readiness, conflicts and exact diff. Version history and rollback are separate batches. No activation, bootstrap execution, merge or main change.


### AUTH-SECURITY-SETTINGS-HISTORY-1
Exact implementation paths: `src/lib/server/models/audit-event.ts`, `src/lib/server/services/auth-method-settings-service.ts`; test batch `src/lib/server/services/auth-method-settings-service.test.ts`, `src/lib/server/services/auth-method-settings-service.integration.test.ts`, `src/lib/server/models/audit-event.test.ts`. Store strict before/after settings snapshots in the existing append-only audit event atomically with proof consumption and revision CAS. Validate complete four-method catalogue, unique positions, consecutive safe revisions and successful auth settings audit attribution. Unique partial index on resulting revision for versioned records; legacy audit events without snapshots remain readable but are not invented or restorable. No credentials, evidence, sessions or proofs stored in snapshots. Bootstrap writers, history read API and rollback workflow will be separately scoped; no activation, production migration, bootstrap execution or merge. Exact-head CI required.


### AUTH-SECURITY-BOOTSTRAP-HISTORY-1
Exact implementation paths: `src/lib/server/models/audit-event.ts`, `src/lib/server/services/first-admin-oauth-transaction.ts`, `src/lib/server/services/first-admin-bootstrap-service.ts`. Record a separate system-attributed `auth.methods.bootstrapped` version event with target auth_method_settings/primary, bootstrap_owner scope and canonical recipient ID, strict before/after consecutive revisions, within the same transaction as settings, grant and permanent bootstrap marker. Keep the existing marker unchanged. Verify CAS result revision and catalogue before recording. Exact test paths: `src/lib/server/models/audit-event.test.ts`, both first-admin service `.integration.test.ts` files. Test rollback, attribution, concurrency and target-specific cleanup in loopback manticore_test. No history fabrication, actual bootstrap execution, provider activation, migration, merge or main changes. Exact-head CI required.


### AUTH-SECURITY-HISTORY-READ-1
Exact paths: `src/lib/server/auth/auth-method-history-handler.ts`, `src/app/api/admin/auth-methods/history/route.ts`, `src/lib/server/auth/auth-method-history-handler.test.ts`; `package.json` test:models registration only. Canonical active-admin-only GET, bounded descending revision cursor (20 transitions maximum per page), exact query validation, projected immutable version records only, strict validation of revisions, method catalogue, actors, timestamps and reasons; reject corrupt records and unknown query fields. No raw audit dump, secrets, identity subjects, proofs or provider acceptance artifacts. Legacy records without snapshots are excluded; do not invent history. Read-only repository also supports future restoration from validated recorded snapshots, but no mutation in this batch. No-store; test authorization, cursor, projection/validation and failure handling. No activation, bootstrap execution, merge or main changes. Exact-head CI required.


### AUTH-SECURITY-SETTINGS-ROLLBACK-1
Under the existing owner-approved security scope, add an optional explicit `rollbackRevision` to the validated settings command, require an older recorded revision, bind it to the exact fresh step-up command digest, and validate supplied methods against canonical immutable history within the same transaction before consuming proof or modifying settings. Restore as a new consecutive revision; no rewinding/deleting history, no readiness bypass, no implicit rollback from a reason string. Record the source revision in immutable audit metadata, only on successful user settings updates. Exact foundation paths: `src/lib/server/auth/auth-method-settings-command.ts`, `src/lib/server/services/auth-method-settings-service.ts`, `src/lib/server/models/audit-event.ts`; tests `src/lib/server/services/auth-method-settings-service.test.ts`, `src/lib/server/services/auth-method-settings-service.integration.test.ts`, `src/lib/server/models/audit-event.test.ts`. Subsequent exact contract paths: `src/app/api/admin/auth-methods/route.ts`, `src/lib/server/auth/google-step-up-flow.ts`, `src/lib/server/auth/auth-method-preview-handler.ts`, `src/lib/server/auth/auth-method-history-handler.ts` and respective existing tests. Preview and step-up must check recorded snapshot before proceeding; PATCH independently rechecks inside transaction. Legacy records without snapshots cannot be restored. No activation, live bootstrap, main or merge. Exact-head CI required.


### AUTH-SECURITY-SINGLE-BRANCH-INTEGRATION-1
Single-account development: consolidate the reviewed frontend source from `4adf42634b30558f9aeae63575990d44cd9801eb` into the current hardened backend branch, without merging either PR or changing main. Preserve backend test registration, dependencies and all security commits. Exact paths: `src/app/admin/page.tsx` (authentication navigation only), `src/app/admin/settings/authentication/page.tsx`, `src/components/admin/auth-method-settings.tsx`, `src/components/admin/auth-method-settings.test.tsx`, `package.json` (test:admin-ui script only). Existing CI workflow already runs the UI suite when present. The consolidated PR #9 becomes the full-stack review candidate; PR #11 remains intact as an archival source until combined verification and disposition. Verify exact changed paths and combined CI; no production configuration, provider activation, bootstrap execution or merge.


### AUTH-SECURITY-CONSOLIDATED-REVIEW-1
Exact paths: `docs/PROJECT_MANIFEST.md`, `docs/API_CONTRACTS.md`, `docs/MASTER_STATE.md`, `docs/BATCH_LOG.md`. Reconcile the now-verified combined authentication implementation and document outstanding live acceptance/security gates. Single active development branch and one milestone PR; preserve historical records as superseded rather than silently discard security evidence. No provider activation, bootstrap execution, main changes or merge. No code or dependency changes in this batch.


### OWNER-DIRECTION-CONTINUITY-1 (2026-12-01)
Owner wants the entire extensive Manticore marketplace delivered, without relying on their recollection of chats or requiring them to manage technical progress. Requirements are the minimum standard; proactively identify beneficial missing capabilities and improve implementation quality without silently changing approved business policies, commercial scope or security boundaries. Exact documentation paths: `AGENTS.md` (new concise repository entry point for future development sessions), `docs/MASTER_STATE.md` (continuity pointer). Preserve canonical requirements, manifest-first safety, traceability, verification and approval boundaries. Work in coherent milestones composed of authorized batches. No application, dependency, main, deployment or merge changes.


### WHOLE-SITE-BASELINE-RECONCILIATION-1 (2026-12-01)
Owner directed a complete requirements audit and continuation of its findings. Documentation-only scope on the single active branch: `docs/PROJECT_MANIFEST.md` (this scope record), `docs/REQUIREMENTS_TRACEABILITY.md` (current cross-domain gap baseline and next requirement-level work), `docs/MASTER_STATE.md` (current handoff), `docs/DEPENDENCY_MAP.md` (reconcile dependency-ready work with §47.9), `docs/QA_CHECKLIST.md` (combined authentication automated evidence and remaining acceptance), `docs/BATCH_LOG.md` (audit evidence and limitations). Preserve historical records; clearly supersede stale statements and distinguish actual source, automated test, live acceptance and gated scope. No new product policy, source code, dependencies, secrets, provider activation, bootstrap, main integration or deployment. Do not assert every individual requirement is audited or invent a completion percentage. Acceptance: all six paths only; cross-document alignment; exact reference baseline and CI evidence; explicit next action and unverified gates. This authorization does not approve subsequent application code paths; propose the smallest dependency-ready batch after source review.


### AUTH-SECURITY-CALLBACK-COOKIE-REVIEW-1 (2026-12-01)
Corrective work within AUTH-SECURITY-STEPUP-ROUTES-1 and AUTH-SECURITY-STEPUP-ROUTE-TESTS-1: exact source paths `src/lib/server/auth/admin-step-up-route-handlers.ts` and its existing `.test.ts` only. Deny duplicate, malformed and oversized attempt cookies before exchange; preserve secure cookie clearing and valid single-cookie flow. No changes to readiness, authorization, providers, bootstrap or dependencies. Code commit `09a1443c9ed018baf1f0bdae21ce48d9f691f478`; exact-head CI not yet observed at the first check. Documentation follow-up uses existing whole-site reconciliation and consolidated review records.

### SELLER-APPLICATION-TRANSACTION-1 — proposed next batch, not yet approved
Proposed exact paths: `src/lib/server/services/seller-application-service.ts`, `src/lib/server/services/seller-application-service.test.ts`, `src/lib/server/services/seller-application-service.integration.test.ts`; separate `package.json` test-registration-only batch. Reuse existing SellerApplication model, strict applicant input, transition policy, submission command and AuditEvent model. Start with submit/resubmit of an existing owned draft or needsInformation application: obtain trusted session account, recheck active account and owner in transaction, compare expected status plus document revision/updatedAt or equivalent concurrency token (avoid ABA), validate full resulting document, write application and immutable audit atomically; fail closed on conflicts, malformed inputs and audit/storage failures. No new application creation, approvals, profile/grant issuance, KYC claims, endpoints or live provider activation in this initial batch. Test cross-owner, inactive account, invalid states, stale concurrent submissions, audit rollback and safe results; integration loopback only. A complete onboarding milestone additionally requires safe draft creation, reviewer start/review, approved evidence policy, tenant-scoped seller grant/profile linkage and protected UI/API. Preserve owner approval for new exact paths and no live activation.


### SELLER-APPLICATION-TRANSACTION-1 — approved continuation (2026-12-01)
Owner's "Continue" immediately following the specific proposed batch authorizes those three service/test paths and separate package.json test registration. Internal provider-independent service only; no new routes or activation. Strict input: applicationId, expectedUpdatedAt (canonical UTC ISO timestamp from previously read application), businessName and sellerType. Actor is derived from server session; in-transaction active-account and owned application lookup. Use exact owner/status/updatedAt CAS, monotonically advance updatedAt (including equal-millisecond updates), validate the complete resulting document before persistence and append actor-attributed audit in the same transaction. The timestamp is a concurrency token, not immutable applicationVersion history; subsequent writers must preserve its monotonicity. Do not return reviewer metadata or audit internals. Scope excludes concurrent account revocation serialization beyond active-account snapshot check, to be addressed before live acceptance. Existing approval and no-merge/no-provider-activation boundaries remain. Supporting records: master state, batch log, traceability, QA, dependency map and API contracts where relevant.


### SELLER-APPLICATION-TRANSACTION-1 — implementation evidence
Three authorized source/test files committed at `5b6c949762f7d9605bb235c5d2a5cade065397f9`; separate test registration `990347d6bb3f1ef202ef4af317028be4b9fae144`. Changed paths compared and scope preserved. CI not yet observed at time of entry; status implemented, unverified. No new dependencies or lockfile changes. Follow current handoff before proposing additional paths.


### WHOLE-SITE-REQUIREMENTS-EXPANSION-1 — owner continuation (2026-12-01)
Owner said Continue immediately after the §1–72 missing-requirements audit and proposed §§73–84. Authorize documentation incorporation and correction only; do not infer authorization for optional commercial features, new providers, new legal commitments or production rollout. Exact paths: docs/PROJECT_MANIFEST.md (scope/evidence), docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md (correct contradictions and add §§73–84 with individually identifiable requirements, phase and acceptance), docs/REQUIREMENTS_TRACEABILITY.md (register new IDs and verified seller CI), docs/MASTER_STATE.md, docs/DEPENDENCY_MAP.md, docs/QA_CHECKLIST.md, docs/BATCH_LOG.md (continuity/evidence). Preserve §47.9, §72 exclusions, prior source evidence, all existing requirements and no-merge/no-activation/no-live-bootstrap boundaries. Optional business extensions remain candidates pending separate decisions; mandatory safety and applicable legal controls are not optional. No application or dependency changes in this batch. Verify exact path scope, unique new IDs, headings, conflict corrections, unchanged historical content outside targeted replacements, and exact-head CI when available. Resume seller draft creation/read after this documentation batch without re-auditing completed work.


### WHOLE-SITE-REQUIREMENTS-EXPANSION-1 — implementation record
Canonical revision `58cfb3bcb010364b51e35c5d5957361b6af087af` contains 84 consecutive numbered sections and 40 distinct extension IDs, checked programmatically; 16 targeted replacements correct obsolete authentication workflows, stale scope references and historical status language. Supporting six records synchronized in follow-up documentation commit. Seller submission prior exact-head CI 46657778726 and 46658003665 succeeded. New documentation CI pending observation. Optional commercial features are recorded candidates, not authorized implementation; new code paths require separate manifest scope. No application/dependency changes or live activation.


### SELLER-APPLICATION-DRAFT-READ-1 — approved dependency-ready continuation (2026-12-01)
Owner continued after the requirements expansion and next milestone of seller application creation/retrieval. Exact source/test paths: existing src/lib/server/services/seller-application-service.ts, seller-application-service.test.ts and seller-application-service.integration.test.ts (same directory). Supporting records: docs/PROJECT_MANIFEST.md, docs/MASTER_STATE.md, docs/BATCH_LOG.md, docs/REQUIREMENTS_TRACEABILITY.md, docs/QA_CHECKLIST.md, docs/API_CONTRACTS.md and docs/DEPENDENCY_MAP.md. No routes, schema or dependency changes. Implement internal create and latest-owned read with strict applicant input, canonical session ID, transaction-local active account, explicit applicant-safe DTO, one-active and unique version indexes, atomic draft + audit, safe conflict on duplicate inserts, and no reviewer notes/identity/grants in response. Permit first draft and new version after withdrawal only; rejected/approved/other active states block new draft (rejection reapplication/appeal policy not yet decided; no approval bypass). Preserve historical application versions and submission CAS. Require integration tests for ownership, concurrency, audit rollback, withdrawal version increment, rejected/approved denial and safe output. Correct test-only monotonic timestamp fixture if needed. No live provider/operation activation, no bootstrap, no main merge. SEC-EXT-03 concurrent revocation ordering and full guided onboarding/agreements/KYC remain pre-live gaps.


### SELLER-APPLICATION-DRAFT-READ-1 — implementation evidence
Exact three source/test paths changed at `bb24a6469a932c2c964d4d064ce782d344295ba1`; existing registration reused, no dependencies/schema/routes. Source CI 46662072889 in progress at first check. Prior requirements baseline CI 46661335574 success. Supporting records updated. Next save/edit and withdrawal requires exact scope; no merge, activation, bootstrap or live approval.


### SELLER-APPLICATION-EDIT-WITHDRAW-1 — owner continuation (2026-12-01)
Existing three service/test paths from SELLER-APPLICATION-DRAFT-READ-1 only; supporting manifest, master state, batch log, traceability and QA records. Owner continued after the recorded next batch. Prior source CI 46662072889 and documentation head 4ea1a3113d4a5ee6b1dcb2b2a39bc7186768a57b CI 46662294201 succeeded. Internal edit of owned draft only (strict businessName/sellerType), withdrawal of submitted only per existing transition policy; do not change review or reapplication policy. Use trusted actor, active account, ownership, exact status/token CAS, strictly monotonic updatedAt, full document validation, atomic audit, safe DTO. Test malformed/foreign/inactive/stale/wrong-state, racing mutations and audit rollback. No new schema/routes/dependencies, approval/grant, live activation, bootstrap or merge. Concurrent revocation ordering remains pre-live blocker.


### SELLER-APPLICATION-REVIEW-START-1 — owner continuation (2026-12-01)
Owner continued after the explicit administrator-side review milestone. Existing exact source paths only: `src/lib/server/services/seller-application-service.ts`, its `.test.ts` and `.integration.test.ts`. Prior edit/withdraw CI 46663035872 completed successfully. Implement internal submitted → underReview only, using canonical session ID, transaction-local active account and unscoped active admin grant, existing transition policy, exact target/status/updatedAt CAS, strictly monotonic token, full document validation and atomic attributed audit. Do not set reviewedBy/reviewedAt until a decision, consistent with existing model; audit identifies start actor. Return safe status/token only. Test malformed inputs, ordinary/support/scoped/revoked actors, invalid states, stale token, concurrent applicant withdrawal vs review, and audit rollback. No new routes, decisions, approval, grant issuance, KYC or provider activation. Concurrent revocation serialization remains pre-live SEC-EXT-03; do not expose this internal service to live operations. Supporting continuity/traceability/QA records in separate batches; no merge, deployment or bootstrap.


### SELLER-APPLICATION-REVIEW-DECISION-1 — owner continuation (2026-12-01)
Owner continued after review decision milestone; previous source CI 46663728939 passed. Exact existing paths: src/lib/server/services/seller-application-service.ts and its .test.ts and .integration.test.ts. Internal underReview → needsInformation/rejected only; strict command and reason 8–500 trimmed characters to fit immutable audit reason, non-sensitive internal rationale only (no evidence documents, credentials or personal identifiers). Canonical session, active account and unscoped active admin grant rechecked in transaction; deny applicant reviewing own application at start and decision. Exact status/token CAS and monotonic timestamp, full document validation, actor/date/current decision reason and same-transaction immutable decision audit; preserve reason in audit when resubmission clears mutable metadata. Return status/token only; existing applicant projection remains private-safe. Actionable applicant-facing feedback requires separate explicit evidence categories and safe-message contract; do not expose raw internal note or invent KYC obligations. Test invalid/injected approvals, unauthorized/self review, wrong state/stale token, races, audit rollback, resubmission history, no profile/grant creation and no note leakage. No new routes, schema, dependencies, activation, merge or bootstrap. SEC-EXT-03 revocation ordering, reviewer assignment, evidence/agreements and reapplication/appeal policy remain pre-live gates. Supporting master/batch/traceability/QA records separately.


### SELLER-APPLICATION-ADMIN-READ-1 — owner continuation

Authorized existing paths:
- src/lib/server/services/seller-application-service.ts
- src/lib/server/services/seller-application-service.test.ts
- src/lib/server/services/seller-application-service.integration.test.ts

Internal administrator-only application queue and detail reads.
Require canonical active account and unscoped active administrator
grant. Exclude private drafts. Use strict input, explicit projections,
bounded cursor pagination, deterministic ordering and fail-closed
storage behavior. Do not expose internal rationale or reviewer identity.

No approval, grant issuance, new routes, dependencies, deployment,
provider activation, bootstrap or main merge.


### SELLER-APPLICATION-FEEDBACK-1A — foundation

Exact source paths:
- src/lib/server/models/seller-application.ts
- src/lib/server/models/seller-application.test.ts
- src/lib/server/services/seller-application-service.ts

Introduce bounded applicant feedback codes for existing
businessName and sellerType fields only.
Separate feedback from private decisionNote.
Legacy records without feedback remain readable.
Nonempty feedback permitted only in needsInformation.
Clear current feedback atomically on resubmission.
No invented KYC requirements, new routes, live activation,
seller approval, deployment, bootstrap or merge.

Subsequent batch: controlled review-command feedback writes,
owned retrieval, integration tests and audit history.


### SELLER-APPLICATION-FEEDBACK-1B — owner continuation

Previous foundation head:
96fadd843251f036aba1044e6568653526b8ccef.
CI 46699788892 verified before implementation.

Exact implementation and test paths:
- src/lib/server/services/seller-application-service.ts
- src/lib/server/services/seller-application-service.test.ts
- src/lib/server/services/seller-application-service.integration.test.ts
- src/lib/server/models/audit-event.ts
- src/lib/server/models/audit-event.test.ts

Require controlled nonempty feedback for new information requests.
Reject feedback on rejection decisions.
Persist feedback atomically with the review and audit record.
Expose a separate applicant-owned, active-account-only feedback read.
Retain legacy compatibility and private administrator rationale.
No KYC approval, seller grants, new routes, live activation,
bootstrap, deployment or main merge.


### SELLER-VERIFICATION-EVIDENCE-1 — owner continuation

Previous feedback workflow:
ee0d804bb5c45ab593b064d356a0f80bc3f2cd69.
Exact-head CI 46700670830 verified successfully.

Canonical requirements: §§49.3, 75/SEL-EXT-01.

Authorized exact implementation paths:
- src/lib/server/auth/seller-verification-policy.ts
- src/lib/server/auth/seller-verification-policy.test.ts
- package.json (existing test registration only)

Supporting development records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/DATA_MODEL.md

Implement a pure server-side verification requirement evaluator.
Require explicit market, seller type, policy identity/revision,
application identity/version and verification subject revision.
Reject malformed, foreign, duplicate and mismatched evidence.
Evaluate missing, pending, rejected, revoked, expired and stale
evidence using explicit server-supplied time.

No assumed country-specific requirements or legal thresholds.
No raw documents, uploads, external verification providers,
database migrations, live approvals, grants, routes, dependencies,
deployment, bootstrap or main merge.

This evaluator is not approval authorization. Trusted policy
publication, evidence persistence, subject-revision ownership,
reviewer authorization, retention and secure storage are later gates.


### SELLER-VERIFICATION-POLICY-PERSISTENCE-1 — owner continuation

Previous evaluator:
1f07cc9a0083c7080017e1b92101ed41b21bb1c8.
CI 46701389534 verified before implementation.

Canonical requirements: §§49.3, 75/SEL-EXT-01.

Authorized exact source paths:
- src/lib/server/models/seller-verification-policy.ts
- src/lib/server/models/seller-verification-policy.test.ts
- src/lib/server/auth/seller-verification-policy.ts
  (export existing shared validation schema only)
- package.json (test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/DATA_MODEL.md

Create immutable market/seller-type policy identities and
append-only policy revision records. Reuse evaluator validation.
Require author attribution and bounded change rationale.
Enforce unique identity scope and unique revision per policy.

Every stored revision remains unpublished in this batch.
No active-policy pointer, publication service, real legal rules,
provider integration, sensitive documents, approval, grants,
live migration, deployment, bootstrap or main merge.

Next: transactional policy creation/revision management,
publication approval, effective-policy resolution and tests.


### SELLER-VERIFICATION-POLICY-MANAGEMENT-1 — owner continuation

Previous persistence head:
15da6b750bcc39739cc30b27546b458623edf316.
CI 46702292160 verified before implementation.

Canonical requirements: §§49.3, 75/SEL-EXT-01.

Authorized source paths:
- src/lib/server/services/seller-verification-policy-service.ts
- src/lib/server/services/seller-verification-policy-service.test.ts
- package.json (test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/API_CONTRACTS.md

Implement internal administrator-only candidate policy creation
and append-only revision management.

Use canonical server actor, active account, unscoped admin grant,
strict input, market/entity scope validation, expected revision,
unique database indexes and atomic attributed audit.

Revision zero permits initial creation only.
Existing policies require exact latest revision.
Return safe policy/revision identifiers, not internal rationale.

No publication, activation, provider integration, legal approval,
seller approval, raw documents, routes, new dependencies,
bootstrap, deployment or main merge.

Concurrent authorization revocation ordering, sensitive-operation
step-up, database permission enforcement and MongoDB integration
verification remain mandatory before exposing this service.


### SELLER-VERIFICATION-POLICY-INTEGRATION-1 — owner continuation

Previous management head:
8a7b35260180b8aab862db35c9693efb08ad124f.
CI 46702920384 verified before implementation.

Canonical requirements: §§49.3, 75/SEL-EXT-01.

Authorized exact source paths:
- src/lib/server/services/seller-verification-policy-service.integration.test.ts
- package.json (integration test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md

Verify actual MongoDB policy transactions, concurrent creation,
competing revisions, historical integrity, actor attribution,
unauthorized access denial and atomic audit rollback.

Use unique synthetic fixtures and loopback manticore_test only.
Remove only test-owned fixtures during cleanup.
No production service changes, dependencies, migrations,
publication, activation, approval, bootstrap, deployment or merge.

Next: controlled publication contract and effective-policy
resolution, with publication remaining fail-closed until
required authorization and approval evidence exist.


### SELLER-VERIFICATION-POLICY-PUBLICATION-1 — owner continuation

Previous integration head:
68a8bbb6364982a8c4b645a4be50cae5f177e555.
CI 46703500337 verified before implementation.

Canonical requirements: §§49.3, 75/SEL-EXT-01.

Authorized exact source paths:
- src/lib/server/auth/seller-verification-policy.ts
- src/lib/server/auth/seller-verification-policy.test.ts
- src/lib/server/models/seller-verification-policy.ts
- src/lib/server/models/seller-verification-policy.test.ts

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/DATA_MODEL.md

Implement append-only publication and withdrawal records
with consecutive-sequence contract and exact revision binding.

Add a pure structural revision selector consuming trusted
server records. Never substitute the newest candidate for an
explicitly published revision.

Approval references are identifiers only, not proof of approval.
No write service, authoritative effective-policy repository,
publication activation, real market rules, seller approval,
routes, dependencies, migrations, deployment or main merge.

Future publication services must enforce genuine approval
evidence, step-up, authorization, sequence concurrency,
transactional audit and revocation ordering.


### SELLER-VERIFICATION-POLICY-APPROVAL-1 — owner continuation

Previous publication foundation:
f504c6d87a4c5e1f42c434774688b63d5cdb95d7.
CI 46704190271 verified before implementation.

Canonical requirements: §§49.3, 49.7, 75/SEL-EXT-01.

Authorized exact source paths:
- src/lib/server/auth/seller-verification-policy.ts
- src/lib/server/auth/seller-verification-policy.test.ts
- src/lib/server/models/seller-verification-policy.ts
- src/lib/server/models/seller-verification-policy.test.ts

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/DATA_MODEL.md

Implement immutable approval evidence and separate append-only
revocation records. Bind approval to exact policy identity,
revision, market and seller type.

Require accountable approver, governance decision reference,
approval timestamp and explicit validity expiration.
Use conservative separation of policy author and approver.

Add structural approval checks for published policy selection.
Reject missing, mismatched, expired, revoked, future-dated
and self-approved evidence. Reject publication preceding approval.

These records and structural checks do not independently
establish genuine legal approval or actor authorization.
Trusted evidence ingestion, authoritative repository reads,
approval/revocation services, step-up, transaction ordering,
audit and approved governance decisions remain required.

No live approval creation, publication, activation, seller
approval, routes, provider integration, migrations,
new dependencies, bootstrap, deployment or main merge.


### SELLER-VERIFICATION-POLICY-PUBLICATION-SERVICE-1

Owner continuation of seller onboarding.

Previous head:
8dbc2390978d8cc56491d9f56581a48496e8e908.
CI 46704894415 verified before implementation.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-verification-publication-service.ts
- src/lib/server/services/seller-verification-publication-service.test.ts
- package.json (test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/API_CONTRACTS.md

Implement internal transactional publication and withdrawal
with exact scope, expected sequence, trusted actor, active
admin grant, approval and revocation reads, structural
approval validation, append-only history and atomic audit.

A mandatory trusted authorization adapter must enforce
action-bound step-up, governance authorization and ordering
against concurrent account/grant/approval revocation.
No default permissive adapter exists.

Existing auth.methods.update proofs cannot authorize
seller verification publication.

No HTTP routes, live authorization adapter, provider
activation, real governance approval, migrations, seller
approval, deployment, bootstrap or main merge.

Synthetic tests exercise the transaction orchestration
without claiming production governance acceptance.


### SELLER-VERIFICATION-EFFECTIVE-POLICY-1

Owner continuation of seller onboarding.

Previous head:
ee76db3ca54104fd3a73c0fc6ab13c27b16051a5.
CI 46705691174 verified before implementation.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-verification-effective-policy.ts
- src/lib/server/services/seller-verification-effective-policy.test.ts
- package.json (test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/API_CONTRACTS.md

Implement internal read-only effective-policy resolution
using existing transactional repository infrastructure.

Retrieve policy identity by exact market/entity scope.
Retrieve latest publication sequence and its exact revision,
approval evidence and revocation record.

Reuse structural approval validation. Never fall back to
older publications or unpublished candidate revisions.

Require a trusted transaction-bound governance validator.
No default permissive governance validator exists.

Return a restricted policy snapshot without internal
approver identity, governance evidence or private rationale.

A resolved snapshot is not approval authorization.
Sensitive mutations require fresh transactional validation
and ordering against concurrent revocation/publication.

No HTTP routes, real governance approval, production
authorization adapter, policy activation, seller approval,
new dependencies, migration, deployment or main merge.

Next: MongoDB publication/resolution integration testing,
then seller evidence lifecycle implementation.


### SELLER-VERIFICATION-PUBLICATION-INTEGRATION-1

Owner continuation of seller onboarding.

Previous head:
ca93579b838714fa500c1f8ec6d45fee0713ce2f.
CI 46706486246 verified before implementation.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-verification-publication-service.integration.test.ts
- package.json (integration test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md

Verify actual MongoDB publication transactions, competing
publication sequences, audit rollback, exact revision
retrieval, withdrawal, approval expiration and revocation.

Use uniquely scoped synthetic test fixtures exclusively.
Require loopback manticore_test database.
Clean up only test-owned records.

Synthetic authorization and governance adapters are
restricted to the integration test.

No production service modifications, live approval,
provider activation, migration, dependencies, routes,
seller approval, deployment or main merge.

After verified integration, advance to seller verification
subject and evidence lifecycle.

Production governance, step-up and concurrent authorization
revocation ordering remain separate blocked acceptance gates.


### SELLER-VERIFICATION-SUBJECT-1

Owner continuation of seller onboarding.

Previous head:
4006355ab1b8db58cf10d0a4b4c9c7bc02ec8c65.
CI 46707174846 verified before implementation.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/models/seller-verification-subject.ts
- src/lib/server/models/seller-verification-subject.test.ts
- package.json (test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/DATA_MODEL.md

Implement an immutable, versioned verification subject
linked to seller application, application version,
owner account, market, seller type and source application
modification timestamp.

Retain historical subject revisions. Enforce positive
safe integer versions and unique application/subject
revision combinations.

Keep subject records free of raw documents, personal
identity numbers, bank details, credentials, approval
flags and client privilege assertions.

Provide a restricted projection compatible with the
existing seller verification evaluator.

The source application modification timestamp is
conservative provenance, not a stable identity-specific
revision. A later transactional lifecycle must establish
which changes invalidate verification and distinguish
material identity changes from ordinary workflow updates.

Until that lifecycle exists, no subject is authoritative
merely because a record passes model validation.

No live writer, routes, seller approval, document upload,
provider activation, dependency changes, migration,
deployment or main merge.

Next: immutable evidence submissions and review history,
followed by transactional subject/evidence management.


### SELLER-VERIFICATION-EVIDENCE-PERSISTENCE-1

Owner continuation of seller onboarding.

Previous head:
55da5ef1005efd23ed6071383fa03f247f9f0420.
CI 46707923121 verified successfully.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/models/seller-verification-evidence.ts
- src/lib/server/models/seller-verification-evidence.test.ts
- package.json (test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/DATA_MODEL.md

Implement immutable evidence submissions and separate
attributable review records. Bind evidence to application,
application version, subject revision, policy identity,
policy revision and requirement scope.

Use opaque protected asset, authoritative source and
rationale references. Exclude raw sensitive data.

Require unique submission revisions and review sequences.
Reject foreign review linkage, self-review, invalid
chronology and injected authority in structural projection.

Preserve evaluator compatibility and historical evidence.
Trusted current-record selection, authorization, asset
safety, source authenticity, consecutive revisions and
review transition enforcement remain service responsibilities.

No live writers, uploads, routes, providers, seller approval,
migration, dependencies, deployment or main merge.

Batch identifier correction:
The earlier SELLER-VERIFICATION-EVIDENCE-1 identifier
belongs to the pure evaluator milestone. Preserve that
historical record. This persistence batch uses a new
unique identifier. The earlier duplicate-name guard
stopped before implementation.


### SELLER-VERIFICATION-SUBJECT-SERVICE-1

Owner continuation of seller onboarding.

Previous head:
4823f2b2c94e8a422ebf00ba09f7c005bcb6230b.
CI 46709187727 verified successfully.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/models/seller-application.ts
- src/lib/server/auth/seller-application-input.ts
- src/lib/server/services/seller-application-service.ts
- src/lib/server/models/seller-verification-subject.ts
- src/lib/server/models/seller-verification-subject.test.ts
- src/lib/server/services/seller-verification-subject-service.ts
- src/lib/server/services/seller-verification-subject-service.test.ts
- package.json (test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/DATA_MODEL.md
- docs/API_CONTRACTS.md

Introduce a server-controlled application identity revision.
Increment it when normalized business name or seller type
changes through existing draft-edit or submission operations.
Ordinary status and review changes do not increment it.

Add a subject revision pointer to the application.
Bind immutable subjects to the source identity revision.
Use an application document write and expected subject
revision for transactional subject creation.

Restrict creation/replacement to owned active applications
in draft or needsInformation state. Require trusted market
authorization. Do not install a permissive default.

Reuse the current subject only when application identity,
market and seller type remain unchanged.

Record subject creation and attributed audit atomically.
Never accept client owner, seller type, approval or
identity revision assertions.

Legacy applications may initialize identity revision 1
and subject revision 0 because this foundation has no
prior production subject writer. Unbound historical subject
records must fail closed, not be silently upgraded.

No HTTP routes, live market authorization adapter,
document upload, evidence acceptance, grants, migrations,
deployment, provider activation or main merge.

Database integration tests and concurrent account
revocation ordering remain separate acceptance gates.


### SELLER-VERIFICATION-SUBJECT-INTEGRATION-1

Owner continuation of seller onboarding.

Previous head:
586fcc5c5979d13bf31dd74175ac0a46c3587afb.
CI 46710333302 verified successfully.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-verification-subject-service.integration.test.ts
- package.json (integration test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md

Verify actual MongoDB subject creation, concurrent
requests, application ownership, material identity changes,
ordinary workflow updates, subject reuse, market changes,
audit rollback, immutable history and legacy initialization.

Exercise the existing applicant edit, submission and
administrator review services rather than replacing
their behavior with synthetic implementations.

Use only uniquely scoped synthetic fixtures in a
loopback manticore_test database.

Trusted market authorization is synthetic and restricted
to the integration test.

No production service modifications, providers, routes,
uploads, approvals, migrations, dependencies, deployment
or main merge.

Next: transactional evidence submission and replacement.


### SELLER-VERIFICATION-EVIDENCE-SUBMISSION-1

Owner continuation of seller onboarding.

Previous head:
811a481e8122bacf363fa04d8dce40a5eba3b491.
CI 46711082383 verified successfully.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-verification-evidence-submission-service.ts
- src/lib/server/services/seller-verification-evidence-submission-service.test.ts
- package.json (unit test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/API_CONTRACTS.md

Implement internal transactional evidence submission and
replacement with active applicant ownership, current
subject identity revision and application lifecycle checks.

Reuse the effective-policy resolver within the existing
MongoDB transaction. Compare client expectations against
trusted policy identity, revision and publication sequence.

Require transaction-bound asset and market authorization
and genuine governance validation. No permissive production
default may be installed.

Use latest evidence revision for the exact requirement and
subject/policy scope. Reject stale versions and duplicate
latest asset submissions.

Advance the application's monotonic updatedAt token,
append evidence and record attributed audit atomically.

Every replacement starts pending. Never copy historical
review status. Do not expose protected asset identifiers
or reviewer/source metadata in the success projection.

Authorization adapters must establish asset ownership,
immutable content identity, safety, approved market scope
and concurrent revocation ordering before production use.

No upload, storage provider, live authorization adapter,
HTTP endpoint, evidence acceptance, seller approval,
migration, dependencies, deployment or main merge.

Next: transactional evidence review and authoritative
verification assessment, with database integration coverage.


### SELLER-VERIFICATION-EVIDENCE-REVIEW-1

Owner continuation of seller onboarding.

Previous head:
63a81937cc56f2d1216a24787ed4a94e2e49271b.
CI 46712099947 verified successfully.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-verification-evidence-review-service.ts
- src/lib/server/services/seller-verification-evidence-review-service.test.ts
- package.json (unit test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/API_CONTRACTS.md

Implement transactional evidence acceptance, rejection
and revocation with active platform-wide admin access,
independent reviewer checks and current-record selection.

Acceptance/rejection require an underReview application
and the applicable effective verification policy.

Revocation of current accepted evidence is permitted
during underReview or needsInformation, even when its
policy has been withdrawn. Require independent trusted
authorization for every review or revocation.

Pending evidence may be accepted or rejected.
Accepted evidence may be revoked.
Rejected and revoked evidence require replacement.

Require protected source and rationale references.
Require expiry when the applicable policy requires it.
Never accept client-provided reviewer authority or time.

Advance the parent application concurrency token,
append immutable review and record audit atomically.

Trusted authorization must verify source authenticity,
protected asset identity, rationale, reviewer authority,
action-bound step-up and concurrent revocation ordering.
No permissive production adapter.

This is a narrow onboarding review service, not a
complete post-approval reverification/security incident
workflow. Historical and post-approval revocation,
approved source storage, escalation, authoritative
assessment and database integration remain outstanding.

No HTTP routes, live approvals, providers, credentials,
uploads, migration, deployment or main merge.


### SELLER-VERIFICATION-ASSESSMENT-1

Owner continuation of seller onboarding.

Previous head:
045dfbb92640984eeef076c8a26724b052eb0c12.
CI 46713174719 verified successfully.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-verification-assessment-service.ts
- src/lib/server/services/seller-verification-assessment-service.test.ts
- package.json (unit test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/API_CONTRACTS.md

Implement read-only internal assessment for active
applicants and authorized platform administrators.

Reuse existing transaction-bound repositories, policy
resolution, subject/evidence projections and evaluator.

Select current records from trusted storage, not client
assertions or historical acceptance.

Require trusted assessment-scope authorization,
governance validation and accepted-evidence validity
validation. No permissive production defaults.

Reject malformed ownership, identity revision,
evidence scope and review linkage.

Resolve effective policy again after evidence validation
to recheck time-based governance validity before evaluation.

Return bounded requirement statuses and concurrency
metadata without private assets, actors or rationale.

Assessment is a point-in-time snapshot, not seller
approval or an authorization token. Approval must
revalidate inside its own transaction with revocation
ordering and all other required gates.

No HTTP routes, storage provider, live authorization
adapter, approval, grants, migration, dependencies,
deployment or main merge.

Next: complete seller evidence workflow MongoDB
integration, then versioned agreements and remaining
seller onboarding dependencies.


### SELLER-VERIFICATION-WORKFLOW-INTEGRATION-1

Owner continuation of seller onboarding.

Previous head:
d7f5abc7248e18c6b0b4c06527c035bde91c0d89.
CI 46714130739 verified successfully.

Requirements: §§49.3, 49.7, SEL-EXT-01, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-verification-workflow.integration.test.ts
- package.json (integration test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md

Verify the complete connected verification workflow using
actual MongoDB repositories and transactions.

Cover subject creation, approved policy publication,
evidence submission, concurrent attempts, rollback after
actual audit writes, independent review, rejection,
replacement, authoritative assessment, policy withdrawal
and evidence revocation.

Confirm that historical acceptance cannot authorize a
replacement and that no seller profile or grant is created.

Use unique synthetic fixture users, application, market,
approval, assets, sources and rationale identifiers.

All authorization adapters are test-only. Require the
loopback manticore_test database before connection.
Clean up only explicitly scoped synthetic fixtures.

No production service modifications, providers,
document uploads, live policy approval, seller approval,
migrations, dependencies, deployment or main merge.

Next: versioned seller agreement requirements,
acceptance records and transactional acceptance.


### SELLER-AGREEMENTS-FOUNDATION-1

Owner continuation of seller onboarding.

Previous head:
41dbe57597054e0965e02ab5dee3e00622380012.
CI 46714877707 verified successfully.

Requirements: §75 SEL-EXT-01, §77 FIN-EXT-02,
§49.7, SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/auth/seller-agreement-policy.ts
- src/lib/server/models/seller-agreement.ts
- src/lib/server/models/seller-agreement.test.ts
- package.json (unit test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/DATA_MODEL.md
- docs/API_CONTRACTS.md

Create immutable candidate agreement bundles for exact
market/entity scope, with seller agreement and fee-term
content references and SHA-256 digests, version, language,
author, creation date and proposed effective date.

Create immutable acceptance records bound to exact
application, identity/subject revision, owner, signer,
agreement version, content digests and effective date.

Require opaque presentation and signer-authority evidence
references and support applicable notice references.

Provide a strict structural acceptance matching function.
This function does not establish publication, legal
validity, signer authority or actual notice delivery.

Conservatively require exact-version acceptance for
onboarding. No automatic inheritance across new versions.
Allow advance acceptance only as structural history;
future trusted services must authorize applicable notice,
timing and signer authority.

No actual commercial terms, fee rates, legal acceptance
rules, approved market, publication writer, acceptance
writer, external storage, HTTP routes, dependencies,
live activation, deployment or main merge.

Preserve historical agreement identifiers for later
order, commission and financial snapshots.

Next: governed agreement publication and effective
resolution, then transactional acceptance.


### SELLER-AGREEMENTS-PUBLICATION-1

Owner continuation of seller onboarding.

Previous head:
d072d4a66cb6ca705ea0cb2702cabd629f1c679d.
CI 46715847354 verified successfully.

Requirements: §75 SEL-EXT-01, §77 FIN-EXT-02,
§49.7 and SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/auth/seller-agreement-policy.ts
- src/lib/server/models/seller-agreement.ts
- src/lib/server/services/seller-agreement-publication-service.ts
- src/lib/server/services/seller-agreement-publication-service.test.ts
- package.json (unit test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/DATA_MODEL.md
- docs/API_CONTRACTS.md

Create immutable agreement publication history with
exact market/entity scope, revision reference,
version, consecutive sequence, actor, governance
decision and server-recorded timestamp.

Require active platform-wide admin authority and
a mandatory transaction-bound authorization adapter.

The adapter must independently validate approved
legal/commercial terms, both content digests,
separation of duties, applicable notice evidence,
effective date, step-up and concurrent revocation.

No permissive production adapter.

Support immediate publication of an eligible revision
whose proposed effective date has arrived.
Future-dated candidates must not displace the current
agreement. Scheduled publication is deferred.

A new publication must advance the agreement version.
Withdrawal does not restore older versions.
Restoration requires a new governed revision.

Resolve only the latest publication and its exact
candidate, with fresh governance validation.
A newer candidate is not automatically effective.

Persist publication and attributable audit atomically.
Preserve all historical agreement and acceptance records.

No real terms, fee rates, notice periods, candidate
management writer, acceptance writer, scheduled
activation, external storage, HTTP routes, dependencies,
deployment or main merge.

Next: governed candidate creation and transactional
agreement presentation/acceptance, then integration.


### SELLER-AGREEMENTS-MANAGEMENT-1

Owner continuation of seller onboarding.

Previous head:
bf132bd662b0865d1e1eb4f6b2cdc690f9edde40.
CI 46717026747 verified successfully.

Requirements: §75 SEL-EXT-01, §77 FIN-EXT-02,
§49.7 and SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-agreement-management-service.ts
- src/lib/server/services/seller-agreement-management-service.test.ts
- package.json (unit test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/API_CONTRACTS.md

Implement administrator-controlled immutable candidate
agreement creation and bounded revision history.

Require an active authenticated platform-wide admin.
Use exact market/entity scope and expected latest version.

Require a trusted transaction-bound content authorization
adapter for candidate creation. Derive both content
digests from verified content references, not client
claims.

The adapter must validate content identity, integrity,
applicable authoring permissions, scope, action-bound
step-up and concurrent authorization revocation ordering.

Candidate version allocation, insertion and attributed
audit must commit atomically.

List scoped revision metadata using descending version
cursor pagination and bounded page size.

Return latest publication metadata separately from the
candidate list. Publication metadata must not be
represented as proof of current legal effectiveness.

No automatic publication, replacement of existing records,
raw legal content exposure, actual fee rates, production
adapter, provider activation, deployment or main merge.

Next: secure seller agreement presentation and
transactional acceptance, then database integration
and connected applicant/admin interfaces.


### SELLER-AGREEMENTS-ACCEPTANCE-1

Owner continuation of seller onboarding.

Previous head:
36a033ba5402e6214b6b06830957eae56c5dd55b.
CI 46719223773 verified successfully.

Requirements: §75 SEL-EXT-01, §77 FIN-EXT-02,
§49.7 and SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-agreement-acceptance-service.ts
- src/lib/server/services/seller-agreement-acceptance-service.test.ts
- package.json (unit test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/API_CONTRACTS.md

Connect current owned seller application, verification
subject and exact effective agreement inside one
transaction.

Implement applicant-safe agreement preparation with
bounded plain-text documents and independent SHA-256
content verification against the effective revision.

Require a trusted content/presentation adapter.
A prepared presentation reference alone is not proof
that the applicant saw or accepted the documents.

Implement express agreement acceptance by the active
authenticated applicant, subject to independently
verified signer authority, presentation and applicable
notice evidence.

Reject stale application tokens, stale subjects,
wrong market/entity, superseded agreements, incorrect
content fingerprints and duplicate acceptance.

Reuse the existing effective agreement resolver
within the parent transaction and refresh governance
validation before returning content or accepting.

Serialize acceptance against application mutations.
Advance the application token, append immutable
acceptance and attributed audit in one transaction.

Return a bounded acceptance receipt.

Conservatively restrict acceptance to draft and
needsInformation onboarding applications.
Delegated signing and post-approval reacceptance
require separate governed workflows.

No production authorization defaults, actual legal
terms, external storage, public routes, live seller
approval, dependencies, deployment or main merge.

Next: agreement workflow database integration and
functional applicant/admin onboarding interfaces.


### SELLER-AGREEMENTS-WORKFLOW-INTEGRATION-1

Owner continuation of seller onboarding.

Previous head:
718c0c5cbb260f856726018f23dc786884cd2648.
CI 46720664401 verified successfully.

Requirements: §75 SEL-EXT-01, §77 FIN-EXT-02,
§49.7 and SEC-EXT-03.

Authorized exact source paths:
- src/lib/server/services/seller-agreement-workflow.integration.test.ts
- package.json (integration test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md

Verify the connected agreement lifecycle using actual
MongoDB repositories and transactions.

Cover administrator candidate creation, independent
publication, future effective dates, exact content
verification, applicant preparation, express acceptance,
bounded administrator history, stale versions, fresh
acceptance of replacement terms, subject changes,
withdrawal and preservation of historical acceptances.

Exercise competing candidate/publication/acceptance
requests and rollback after real audit writes.

Verify that agreement acceptance never approves a
seller or creates a profile or access grant.

Use unique synthetic users, application, market,
content and presentation references.

Use test-only authorization and content fixtures.
Synthetic presentation evidence is not an implementation
of protected presentation-record storage.

Require loopback manticore_test before connecting.
Clean up only explicitly identified fixture records.

No production service modification, actual legal terms,
external storage, provider activation, live workflow,
dependencies, deployment or main merge.

Next: connect protected applicant/admin application
interfaces using existing services, with unavailable
verification/agreement dependencies remaining fail-closed.


### SELLER-APPLICATION-INTERFACE-1

Owner continuation toward connected visible modules.

Previous head:
62057182d07018abdb4f7c821c55f46d79aeca07.
CI 46721568712 verified successfully.

Requirements: SEL-EXT-01, EXP navigation,
accessibility, SEC-EXT-03 and §49.7.

Authorized exact source paths:
- src/app/seller/apply/page.tsx
- src/app/seller/apply/actions.ts
- src/components/seller-application-form.tsx
- src/lib/seller-application-demo.ts
- src/lib/seller-application-demo.test.ts
- src/lib/server/auth/seller-application-test-gate.ts
- src/lib/server/auth/seller-application-test-gate.test.ts
- src/lib/navigation/registry.ts
- src/lib/navigation/registry.test.ts
- package.json (unit test registration only)

Supporting records:
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md
- docs/REQUIREMENTS_TRACEABILITY.md
- docs/QA_CHECKLIST.md
- docs/API_CONTRACTS.md

Implement responsive and accessible seller onboarding
at the existing planned /seller/apply destination.

Public interface is explicitly synthetic.
Allow example business details, draft save/resume,
simulated submission, simulated withdrawal and reset.
Browser session storage only; no actual seller identity,
document collection, agreement acceptance or submission.

Reuse existing applicant field validation.

Separately provide a fail-closed development-only
test connection for authenticated draft creation,
editing and latest-owned reads, including safe feedback.

Require explicit server-side test flag and exact
loopback manticore_test URI before service access.
No test flag is enabled by this batch.

Mutations require configured HTTPS origin and
existing authenticated server-side service checks.
No actual submission endpoint is exposed.

Enable only navigation links to the implemented page.
Other planned seller/admin destinations stay gated.

Production seller workflow, approvals, real verification,
real agreements, uploads, provider activation and
deployment remain disabled.

Next: protected administrator review interface and
applicant/admin workflow status integration.

## ADMIN-SELLER-REVIEW-INTERFACE-1 implementation

Baseline `b8dcba0239c266433a2356c691f1e836fe4ce259`, exact-head CI 46723203475 passed. Authorized paths: `src/app/admin/sellers/page.tsx`, `src/app/admin/sellers/actions.ts`, `src/components/admin/seller-review-form.tsx`, `src/app/admin/page.tsx`, `src/lib/navigation/registry.ts`, `src/lib/server/auth/seller-review-interface.ts`, its `.test.ts`, `src/app/seller/apply/page.tsx`, `src/components/seller-application-form.tsx`, and `package.json`. Reuse queue cursors, lifecycle and applicant-safe codes. Gate all workflow reads/writes by exact existing isolated-development database gate. No approval, real provider, or production operation. Continuity updates: `docs/MASTER_STATE.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/BATCH_LOG.md`, `docs/QA_CHECKLIST.md`, `docs/API_CONTRACTS.md`.

Add `src/lib/server/services/seller-application-service.ts` to require an explicit BSON-null administrator scope in shared database authorization. Missing or malformed scope fields cannot confer platform-level authority.

Authorize the existing `src/lib/server/services/seller-application-service.integration.test.ts` to regress malformed administrator scope denial.

## SELLER-ONBOARDING-CONNECTED-WORKFLOW-1

Baseline `2d401812d97ade5d6bf3049f6dcde4ae0ddaf558` passed 570 models/unit, 16 UI and 21 MongoDB tests plus lint, type-check and build. [CI 46726411252](https://github.com/anshumansukhija-design/Manticore/actions/runs/46726411252)

The authorized source paths are `src/app/seller/apply/actions.ts`, `src/components/seller-application-form.tsx`, `src/app/admin/sellers/page.tsx`, `src/components/admin/seller-review-form.tsx`, `src/lib/server/auth/current-account.ts`, `src/lib/navigation/registry.ts`, its `.test.ts`, `src/lib/server/services/seller-agreement-workflow.integration.test.ts`, `src/lib/server/auth/seller-review-interface.test.ts` and `src/lib/server/services/seller-application-service.integration.test.ts`. Connect only isolated authenticated test lifecycle, preserve origin/database gates, safe correction codes, exact admin grants and production exclusions. Update the manifest, master state, batch log, traceability, API, QA and security records.

Authorize extending `src/lib/server/auth/seller-review-interface.ts` with the shared strict test application command parser, using the existing registered interface test file.

## SELLER-VERIFICATION-AGREEMENTS-CONNECTED-1

Verified baseline `40cac34406f24de767f03a35f4488a88be96a826`. The owner brief independently verified 572 registered unit/model tests, 16 UI tests, 21 MongoDB integration tests, TypeScript, ESLint and production build. Exact-head Actions confirms success. The authenticated Chromium lifecycle and legacy test index diagnosis were locally reported in the previous batch. [CI 46730687447](https://github.com/anshumansukhija-design/Manticore/actions/runs/46730687447)

Authorized exact source paths by implementation increment:

- Scoped synthetic verification fixture and existing-service orchestration in `src/lib/server/services/seller-test-verification-fixture.ts` and `src/lib/server/services/seller-test-verification-workspace.ts`.
- Verification controls and validated mutation entry in `src/components/seller-test-verification-panel.tsx` and `src/app/seller/apply/verification-actions.ts`.
- Route integration in `src/app/seller/apply/page.tsx`, `src/app/admin/sellers/page.tsx` and `src/components/seller-application-form.tsx`.
- Connected regression in the registered `src/lib/server/services/seller-verification-workflow.integration.test.ts`.
- Existing agreement service integration may be scoped separately if its presentation and authorization dependencies can be safely satisfied. Seller approval remains disabled.

Continuity records are `docs/PROJECT_MANIFEST.md`, `docs/MASTER_STATE.md`, `docs/ARCHITECTURE_DECISIONS.md`, `docs/BATCH_LOG.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/API_CONTRACTS.md`, `docs/QA_CHECKLIST.md`, `docs/SECURITY_CHECKLIST.md` and `docs/DEPENDENCY_MAP.md`. Use the exact existing test environment gate and never admit genuine verification documents or contract terms.

### Synthetic agreement increment

Authorize `src/lib/server/models/seller-test-agreement-presentation.ts` and `src/lib/server/services/seller-test-agreement-workspace.ts` to bind a persisted, expiring test presentation to an already authenticated applicant and the exact published documents. Use the existing agreement services for authorization and writes. Authorize `src/app/seller/apply/agreement-actions.ts` and `src/components/seller-test-agreement-panel.tsx` for the strict controls and bounded history in the two approved pages. Add agreement-path regression in the already authorized verification workspace integration file and update the data model record in `docs/DATA_MODEL.md`.

Authorize `src/lib/server/scripts/seed-seller-test-verification.ts` for repeatable opt-in QA provisioning of the known fictional policy records using existing active synthetic administrators and audited publication. The script never creates an account or access grant.

## SELLER-APPROVAL-GOVERNANCE-1

Predecessor `472e877c5af24b56b83a7dafce4dc2e97754b831` passed 572 unit/model, 16 UI and 22 MongoDB integration tests plus ESLint, TypeScript and production build. Counts were independently verified in the owner brief. The predecessor browser journey was locally verified. [CI 46886442361](https://github.com/anshumansukhija-design/Manticore/actions/runs/46886442361)

Authorize these implementation increments:

- Strengthen persistent presentation and strict acceptance projection in `src/lib/server/models/seller-test-agreement-presentation.ts`, `src/lib/server/services/seller-test-agreement-workspace.ts` and `src/lib/server/services/seller-agreement-acceptance-service.ts`.
- Add a market/entity write fence in `src/lib/server/services/seller-approval-fence.ts` and participate through `src/lib/server/services/seller-agreement-publication-service.ts` and `src/lib/server/services/seller-verification-publication-service.ts`.
- Add the readiness operation in `src/lib/server/services/seller-approval-readiness.ts`. Reuse internal session-scoped verification and application reads from `src/lib/server/services/seller-test-verification-workspace.ts`.
- Connect protected readiness at `src/app/seller/apply/page.tsx` and `src/app/admin/sellers/page.tsx` using `src/components/seller-approval-readiness-panel.tsx`.
- Expand `src/lib/server/services/seller-verification-workflow.integration.test.ts` and `.github/workflows/ci.yml` for the separate positive isolated database test, keeping default gate-denial coverage.
- Update `docs/MASTER_STATE.md`, `docs/BATCH_LOG.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/DEPENDENCY_MAP.md`, `docs/ARCHITECTURE_DECISIONS.md`, `docs/DATA_MODEL.md`, `docs/API_CONTRACTS.md`, `docs/SECURITY_CHECKLIST.md` and `docs/QA_CHECKLIST.md`. Keep the approval transition and profile creation absent while action-bound step-up, signer and material-change authority, or ordering writers remain unavailable.

## SELLER-APPROVAL-AUTHORITY-COMPLETION-1

Verified predecessor `2a78e72036d7ade180eaf4b0984c24184ecd91bc`. The owner's independent review verified 572 unit/model, 16 UI, 22 integration and one positive isolated workspace test, plus ESLint, TypeScript and build. Both exact-head Actions jobs succeeded. [CI 46894738089](https://github.com/anshumansukhija-design/Manticore/actions/runs/46894738089)

Authorize increments at these exact paths:

- Persisted canonical session binding in `src/lib/server/models/user-account.ts`, `src/lib/server/models/account-session.ts`, `src/lib/server/auth/account-session-authority.ts`, and Auth.js integration and regressions in `src/lib/server/auth/auth-config.ts`, `src/lib/server/auth/auth-config.test.ts`.
- Reusable action-bound proof consumption in `src/lib/server/auth/admin-step-up-actions.ts`, `src/lib/server/auth/admin-step-up-proof.ts`, `src/lib/server/models/admin-step-up-proof.ts`, and `src/lib/server/auth/admin-step-up-proof.test.ts`. Keep the existing provider challenge and callback settings-only. Harden its null-scope authority read in `src/lib/server/auth/admin-step-up-challenge.ts`.
- Governed internal writer in `src/lib/server/services/governed-authority-service.ts`, platform and market ordering in `src/lib/server/services/seller-approval-fence.ts`, and the existing settings mutation integration in `src/lib/server/services/auth-method-settings-service.ts`.
- Authority integration coverage in `src/lib/server/services/governed-authority-service.integration.test.ts`, test registration in `package.json` and `.github/workflows/ci.yml`. Additional settings regressions may use the existing registered `src/lib/server/services/auth-method-settings-service.test.ts` and `src/lib/server/services/auth-method-settings-service.integration.test.ts`.
- Update `docs/MASTER_STATE.md`, `docs/PROJECT_MANIFEST.md`, `docs/BATCH_LOG.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/DEPENDENCY_MAP.md`, `docs/ARCHITECTURE_DECISIONS.md`, `docs/DATA_MODEL.md`, `docs/API_CONTRACTS.md`, `docs/SECURITY_CHECKLIST.md` and `docs/QA_CHECKLIST.md`. Keep seller approval and profile creation blocked if governing dependencies remain unavailable. No public privilege or suspension endpoint is authorized.

Enroll existing evidence submission/review and agreement acceptance writers in market/entity contention via `src/lib/server/services/seller-verification-evidence-submission-service.ts`, `src/lib/server/services/seller-verification-evidence-review-service.ts` and `src/lib/server/services/seller-agreement-acceptance-service.ts`. Use their existing transaction repositories and application compare-and-swap.

Share the exact BSON platform-grant query shape in `src/lib/server/auth/authorization-policy.ts` for the governed writer, authentication-settings service and step-up challenge.


## SELLER-DASHBOARD-SHOP-MANAGEMENT-1A

Baseline e1b4b20421abdfed741ed77c6a81464dcdb4d45e.
Exact-head CI 46898814170 passed both jobs.

Authorized source paths:
- src/lib/server/services/seller-draft-workspace.ts
- src/lib/server/services/seller-draft-workspace.integration.test.ts
- src/lib/server/scripts/seed-seller-draft-workspace.ts
- src/app/seller/dashboard/page.tsx
- src/app/seller/shop/page.tsx
- src/app/seller/shop/actions.ts
- src/components/seller-draft-workspace.tsx
- src/lib/server/models/seller-shop.ts
- src/lib/server/services/listing-eligibility.ts
- src/lib/server/services/listing-eligibility.test.ts
- src/lib/server/services/public-catalogue.ts
- package.json
- .github/workflows/ci.yml

Requirements: seller identity, multi-shop ownership,
SEL-01, SEL-03, SEC-EXT-03, QA and accessibility.

Implement an isolated synthetic owner workspace
using existing SellerProfile and Shop models.
Use immutable synthetic provenance and draft-only
status. Add public discovery denial as defense in depth.

Provision fixtures only through an explicit internal
command for existing fictional example.test accounts.
Do not create accounts, grant roles, or approve sellers.

Require the established development-only exact database
gate, canonical persisted session, platform authority
contention, owner scope, strict commands, timestamp
CAS and atomic audit for mutations.

Implement profile editing, owned shop listing, search,
bounded cursor pagination, draft creation and editing.

Use stable server-generated fixture slugs.
Do not activate real seller navigation or grant a
synthetic account seller-role authority.

Public seller activation, shop publication, closure,
staff permissions, actual media/contact collection,
production governance and provider integration
remain unavailable.

Support documents:
PROJECT_MANIFEST, MASTER_STATE, BATCH_LOG,
REQUIREMENTS_TRACEABILITY, API_CONTRACTS,
SECURITY_CHECKLIST, QA_CHECKLIST and DATA_MODEL.


## CI-DEVELOPMENT-BRANCH-1

Baseline: ffd6034e76b747dfa04599071c00f173997c2878.

Local verification: 573 unit/model tests,
16 UI tests, lint, TypeScript and build passed.

Exact-head CI is not recorded. Manual workflow
dispatch from Codespaces returned HTTP 403.

Authorized correction:
- .github/workflows/ci.yml
- docs/PROJECT_MANIFEST.md
- docs/MASTER_STATE.md
- docs/BATCH_LOG.md

Enable automatic push-based CI for the consolidated
development branch while preserving main and
pull-request verification.

Do not weaken any test, security gate, workflow
permission or production restriction.

No credentials, provider activation, main merge,
deployment or production access authorized.

Next: verify both CI jobs on the corrected head,
then resume SELLER-DASHBOARD-SHOP-MANAGEMENT-1B.


## SELLER-DASHBOARD-SHOP-MANAGEMENT-1B

Baseline d27539d450a46ec6425faee55fbbfc2687eb0cf1.
Local verification evidence is recorded above.

Requirements: SEL-01, SEL-03, SHOP-IDENTITY-01,
SEC-EXT-03, QA-EXT-03 and Sections 8, 24, 57, 75, 80, 81.

Authorized implementation paths:
- src/lib/server/models/seller-shop.ts
- src/lib/server/services/seller-draft-workspace.ts
- src/lib/server/services/seller-draft-workspace.integration.test.ts
- src/lib/server/services/governed-authority-service.integration.test.ts
- src/app/seller/shop/page.tsx
- src/app/seller/shop/[shopId]/page.tsx
- src/app/seller/shop/actions.ts
- src/app/seller/dashboard/page.tsx
- src/components/seller-workspace-navigation.tsx
- scripts/verify-isolated-mongo.sh

Support records:
MASTER_STATE, PROJECT_MANIFEST, BATCH_LOG,
REQUIREMENTS_TRACEABILITY, API_CONTRACTS,
DATA_MODEL, SECURITY_CHECKLIST, QA_CHECKLIST.

Implement individual owner-scoped shop reads and
detail routes, connected navigation, bounded
pagination index, basic completion guidance,
rollback verification, public exclusion despite
fixture status corruption and governed session
revocation versus shop mutation tests.

Keep synthetic ownership separate from real seller
roles. No actual approval, publication, role grant,
provider activation, main merge or deployment.

Reusable local verification runner must use archived
Git source, independent disposable replicas, no
existing database volumes and no private environment.
