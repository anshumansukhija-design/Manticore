# Manticore — Project Manifest

Status: exact-path authority. Batch 1A, DEMO-1 and UX-1 are owner-authorized and implemented in staged commits. Future application-code batches require exact paths, dependencies and approval before implementation.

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
| src/components/site-header.tsx, site-footer.tsx, product-card.tsx | shared storefront components | existing; header navigation is planned for correction |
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
- src/app/categories/page.tsx — **absent from current `main`**. Its previously approved implementation is in open PR #1 (`ux-category-browse`), not merged. Restore only after the new current-main batch is reviewed and CI runs.
- src/components/site-header.tsx — current `main` Categories links to `/#categories`; `/categories` is not yet available. The full customer menu is not implemented; all current links must be audited.
- Database-backed catalogue, shop storefront/business profiles, seller/customer/admin workflows, production AI search and commerce are not implemented.

## Next application batch — proposed, not yet authorized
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

These are documentation-only updates. They do not authorize generation of application code for the future modules. The proposed UX-1 code batch remains pending owner approval.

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
| src/components/site-header.tsx | Route Shops navigation to /shops | complete; CI pending |
| src/app/page.tsx | Add a visible Browse all shops link from homepage shop discovery | complete; CI pending |

Shop cards link to the existing catalogue filtered by shop. Individual shop profile pages, verified business profiles and seller onboarding are not implemented. The directory must not be represented as real business data. GitHub Actions run 46252128856 passed install, lint, typecheck and production build for shop directory commit 78333ca813e807f8151b9bdb121cfb19bba5820d. The homepage category expansion commit 6539beb8e7a0457a8dd18a856c032790f46945b8 passed all four checks in run 46252224262.

## UX-3 — Category browser restoration (PR #1 open; main reconciliation)
| Exact path | Purpose | Status |
|---|---|---|
| src/app/categories/page.tsx | Category sidebar and product-type browse grid for current synthetic taxonomy | present in PR #1 branch, but absent from current main tree; restore/reconcile before claiming available |
| src/components/site-header.tsx | Route Categories to category browser | current main still links to `/#categories`; PR #1 changed it, but that patch is not in current main tree |
| src/app/globals.css | Category browser responsive styling | present in PR #1 PR branch; current main CSS does not contain the category-browser styles |
| docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md | Record menu registry, navigation admin, homepage discovery and acceptance requirements | updated; owner-directed |
| docs/PROJECT_MANIFEST.md | Record merged category code and next menu audit | updated |
| docs/MASTER_STATE.md | Correct current routes, limitations and next step | updated |
| docs/BATCH_LOG.md | Record evidence and limitations for merged category browser and blueprint update | updated |

The category browser currently uses symbolic marks rather than the reference product imagery. Do not describe it as visually complete. Next UI work must audit and implement menus as a coherent system against Blueprint sections 3, 4, 9, 24 and 25; every visible item needs a valid destination/action and the full eligible category/shop directories must remain accessible.

## Current-main reconciliation finding — superseded by current repository audit 2026-11-29
- GitHub PR #1 is open, not merged with merge commit `d1121d64af6320b81c964d2221360bf3186728ff`, and that merge commit contains the category page/header/CSS changes.
- However, the current main branch at `8c181e341666541e914bdedda119c0d1546ca08c` has a tree that does not contain `src/app/categories/page.tsx`; its `src/components/site-header.tsx` still links Categories to `/#categories`, and current `src/app/globals.css` lacks the UX-3 category-browser CSS.
- Therefore the PR merge is not reflected in the current main tree (PR remains open; no merge to reconcile). Do not instruct the owner that pulling current main will expose the category page. First reconcile the merge safely and verify the exact files/CI.
- Keep UX-3 acceptance as desired scope, but status is not complete/available on current main until reconciliation and verification.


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
| docs/REQUIREMENTS_TRACEABILITY.md | Trace the owner-approved Sections 41–46 requirements to domain groups, dependencies, acceptance evidence and implementation status | documentation artifact; approved for documentation only |

The owner requested a repository-wide reassessment against the detailed Admin/Seller/Customer/International/Cross-cutting checklist. Section 46 already records the detailed requirements. This traceability ledger makes their implementation status and evidence explicit across the repository. It does not approve app-code paths, database migrations, dependencies, provider credentials, live payments/wallet, tax/legal decisions or market activation. Every feature remains unimplemented unless code and acceptance evidence are explicitly recorded.


## Current focused working — full repository audit (2026-11-29)

**Observed main head:** `045c4a36b92d67edf7bf434aede762377467e52d`. Recursive tree checked; current tracked app routes are `/`, `/products`, `/products/[slug]`, and `/shops`. `/categories` is not in main. PR #1 (`ux-category-browse`, head `66397a381aa563a0195a37f5c736b6a4f219d01b`) is OPEN, not merged; its status-check query returned no checks. Older manifest/master/batch entries claiming PR #1 was merged are historical errors and are corrected by the current audit record.

### Approved focused batch A — restore category browse
| Exact path | Purpose | Dependencies | Status |
|---|---|---|---|
| `src/app/categories/page.tsx` | Category rail + product-type links using only existing synthetic taxonomy; URL category state validated | existing `demoCategories`, `/products` query filters | approved; restore/review in current-focus branch |
| `src/app/globals.css` | Responsive category-browser styles, selected state, mobile layout and focus-visible feedback | existing design tokens | approved; restore/review in current-focus branch |
| `src/components/site-header.tsx` | Route Categories to the real `/categories` page | category page | approved; restore/review in current-focus branch |

### Approved focused batch B — remove dead footer destinations and make CI reproducible
| Exact path | Purpose | Dependencies | Status |
|---|---|---|---|
| `src/components/site-footer.tsx` | Remove links to nonexistent seller/help/contact/shipping/privacy/terms routes; retain only real demo discovery routes and truthful status text | actual current route tree | approved; implemented on current focus branch; CI verified in run 46261312912 |
| `.github/workflows/ci.yml` | Use `npm ci` and npm cache with the committed lockfile; remove stale “lockfile missing” comment | committed `package-lock.json` | approved; merged to main, CI verified in run 46261452354; browser review pending |

Do not add placeholder routes to satisfy footer links. Do not add arbitrary navigation to future seller/admin/customer workflows. Keep AI Search as validated intent over deterministic catalogue search; no OCR/TTS and no invented catalogue facts. After these batches, the next product-development focus is the approved database/server foundation, followed by auth/ownership, taxonomy/catalogue, seller, inventory and deterministic search in the dependency map. The full Admin/Seller/Customer/International requirements remain target scope, not a one-batch build.


## Current focused branch implementation status
The approved focused batch is now committed on audit-current-focus-2026-11-29: category page/styles/header route (3 files); truthful footer destinations/disclosures (footer + CSS); CI npm ci/cache update. The branch also contains the README, root status, master state and supporting documentation synchronization. CI install/lint/typecheck/build passed in run 46261312912. Browser/visual acceptance remains pending; do not mark the UI visually verified or merged until owner review. PR #2 merged at 464b365e87e4869ab3fb7aac8b87fa3064b19ec5; main now contains the approved category route/footer/CI changes.
