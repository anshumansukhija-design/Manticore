Warning: truncated output (original token count: 108702)
Total output lines: 3430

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
| `src/app/page.tsx` | Make the root route open the functional catalogue directly instead of rendering decorative hero art, generic shop/brand tiles or an unconfigured seller-promotion banner | Visiting `/` redirects to `/products`; no decorative homepage modules or banner are rendered by default | superseded by HOME-UX-4; not implement…58702 tokens truncated… delivery configuration names, but remain blocked because the delivery adapters/providers and verification flows are not implemented.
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

## MANTICORE-CODEX-001 — supervised development

Owner assignment authorizes the temporary communication file `docs/CODEX_HANDOFF.md` and continuity updates in `AGENTS.md`, `docs/PROJECT_MANIFEST.md`, `docs/MASTER_STATE.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/BATCH_LOG.md`, `docs/QA_CHECKLIST.md`, `docs/API_CONTRACTS.md` and `docs/DEPENDENCY_MAP.md`. The first code batch is limited to `src/lib/server/services/seller-application-service.integration.test.ts`: correct the review-start fixture dependency and preserve all lifecycle and audit assertions. Baseline is `2698137413891c33869e10b0fda3e699359d0d3b` on `feature/account-a-platform`, CI 46664780657 failed. ChatGPT is the permanent development manager, Codex is an optional accelerator, and this repository is the durable handoff for the owner's Continue instruction. Keep the existing single development workflow. A temporary assignment branch may submit a draft PR to the canonical development branch.
