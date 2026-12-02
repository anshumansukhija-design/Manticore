# Manticore — Batch Log

Record changes and verification evidence. Do not mark checks successful without actual output. A GitHub commit proves a file was committed; it does not prove application tests passed.

## Documentation work — 2026-11-29
The control documents were created through separate GitHub file commits. The earlier entries labeled 0.1–0.5 grouped some files as a single batch and did not accurately reflect the actual write sequence or the 1–3-file discipline. This corrected log supersedes that grouping.

- Initial planning files created: PROJECT_SPEC.md, PROJECT_MANIFEST.md, MASTER_STATE.md.
- Architecture documents created: ARCHITECTURE.md, ARCHITECTURE_DECISIONS.md, DEPENDENCY_MAP.md.
- Data/API planning files created: DATA_MODEL.md, API_CONTRACTS.md.
- AI/security/QA documents created: AI_SEARCH_SPEC.md, SECURITY_CHECKLIST.md, QA_CHECKLIST.md.
- Release checklist created: RELEASE_CHECKLIST.md.
- README.md and PROJECT_STATUS.md updated.
- Detailed owner-provided roadmap copied verbatim to docs/BUILD_ROADMAP_AND_PROMPTS.md.
- Manifest, master state and batch log reviewed and corrected after self-audit.
- Added docs/SELF_REVIEW_PROTOCOL.md; linked it from QA checklist, master state and manifest. This establishes the required self-review loop; no application code or application tests were added in this documentation task.

## Verification evidence
- GitHub file operations succeeded and returned commits.
- User terminal output previously confirmed npm install, lint, typecheck, production build, and homepage HTTP 200.
- No application code was added in these documentation updates.
- No new application tests were run by these documentation commits.
- GitHub Actions CI success remains unverified.

## Self-audit corrections
- Removed broad wildcard folder families from the manifest as file-level authorization; future files must be individually enumerated.
- Kept existing homepage/header/footer paths intact; avoid unnecessary route-group moves.
- Recorded the issue of static sample product data and unsupported category counts.
- Recorded the confirmed /products 404 and the need to build routes only when approved.
- The owner subsequently authorized Batch 1A as a three-file correction and it is now implemented; see the Batch 1A entry below.

## Batch 1A supersedes the earlier proposal
The earlier one-file proposal was superseded when the owner authorized the three-file batch described in conversation. The manifest records the approved exact paths and implementation status.

## Manifest status clarification — 2026-11-29
- Self-review found status wording that could imply proposed paths were already approved. The manifest now distinguishes proposed from approved; no application path is approved until the owner explicitly approves the manifest and first batch.
- Stage 0 owner/module columns and exact-path status wording were corrected. No application tests were run for this documentation-only correction.


## Self-review protocol documentation batch — 2026-11-29
- Created docs/SELF_REVIEW_PROTOCOL.md (commit 6827932039b0db9b16e900d63391d62f0781dede).
- Updated docs/QA_CHECKLIST.md to make the protocol mandatory after every task (commit d13075f34cfa8059a80ad8bb83dec034201ea241).
- Updated docs/MASTER_STATE.md to assign self-review ownership and record the reported /categories 404 (commit d7c45b885371109f6d51ce21ffd21a842190708c).
- Updated docs/PROJECT_MANIFEST.md to register the protocol (commit e1958b657c541fa1e0c0aaf6513f2662fb3fdc52).
- Documentation changes were inspected for consistency. No application code changed. No lint/typecheck/build or browser tests were run because this was documentation-only; existing user-reported checks remain the only app verification evidence.

## Marketplace operating blueprint and repository reconciliation — 2026-11-29
- Added `docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md` as durable product/operations source of truth covering homepage-led discovery, global navigation, dynamic taxonomy, complete shop/business discovery, seller operations, comprehensive admin domains, homepage builder, design/font controls, advertising, Google/Meta and other integrations, payments/finance, search/AI controls, international market readiness, RBAC, audit and staged delivery.
- Updated `docs/PROJECT_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/ARCHITECTURE_DECISIONS.md` and `docs/DEPENDENCY_MAP.md` to align product and technical boundaries.
- Reconciled `docs/MASTER_STATE.md`, `PROJECT_STATUS.md`, `README.md`, `docs/PROJECT_MANIFEST.md` and `docs/QA_CHECKLIST.md` with current repository evidence.
- Current main before this update had package-lock.json committed (commit `260d35a332070073e4c41368ca77d1d745488281`) and latest inspected CI run `46246881941` succeeded. Corrected stale documents that said lockfile was absent or `/products` was not implemented.
- Inspected current `src/app/products/page.tsx` and `src/components/site-header.tsx`: /products is a demo catalogue; header still has Discover/Products/Shops and links to unimplemented routes. These are recorded as UX findings, not silently changed in this documentation batch.
- Proposed UX-1 exact code paths: `src/components/site-header.tsx` and `src/app/page.tsx`. They remain proposed pending owner approval. No application code changed in this batch.
- Verification: GitHub file operations succeeded. Latest CI success is from the prior application commit; documentation-only updates did not run lint/typecheck/build locally. No browser test was run by the assistant.

## Domain model, API and security alignment — 2026-11-29
- Expanded `docs/DATA_MODEL.md` to distinguish user/customer, seller, shop, business profile, brand, canonical product and seller listing/offer; added conceptual entities for market configuration, homepage/theme publication, integrations, advertising, analytics, finance, support and moderation. This is a planning model, not a schema implementation.
- Expanded `docs/API_CONTRACTS.md` with future public discovery, customer/seller and admin API families; no endpoints were implemented.
- Expanded `docs/SECURITY_CHECKLIST.md` for admin configuration, provider secrets/scopes, safe theme publishing, integrations, ads and audit requirements.
- Updated `docs/QA_CHECKLIST.md` to mark committed lockfile and current CI success accurately, and to add product-level acceptance requirements.
- Manifest now records the documentation updates and the proposed UX-1 batch. UX-1 remains proposed; no app code changed.
- GitHub file updates succeeded. No local lint/typecheck/build or browser tests were run for these documentation-only changes.

## DEMO-1 — Synthetic catalogue and product-detail test flow — 2026-11-29
- Owner requested a large synthetic dataset and automatic self-review after every batch. Exact paths were approved in the manifest before implementation.
- Expanded `src/lib/sample-products.ts` to deterministically generate 720 test records: 600 published, 60 draft, 60 suspended; 30 categories (12 item templates each), 45 fictional shops, 30 fictional sellers and 24 fictional brands. Generated records include synthetic price, SKU, stock, condition, variant display values and category-specific attributes.
- Added import/build-time fixture integrity self-checks for expected counts, duplicate IDs/slugs/SKUs, valid category/shop/seller/brand references, shop/seller ownership, category attribute coverage, per-category published counts, stock and condition coverage, search/no-results, stock filters, price sorting and hidden listing visibility. The check throws if invariants fail.
- Reworked `src/app/products/page.tsx` with URL-driven query/category/shop/brand/stock/condition/price filters, sort, 24-per-page pagination, preserved query state, result counts and empty state. Added `src/app/products/[slug]/page.tsx` for published synthetic listing detail; unpublished/unknown slugs use notFound.
- Self-review found duplicate attribute-pool keys and an unused variable; corrected. GitHub Actions lint then found an unescaped apostrophe and unused variable; corrected in subsequent commits. Initial lint failure was not hidden or marked as passed.
- Reviewed changed files and compare diff; source audit confirmed 30 category definitions, 12 item templates each, 30 unique category slugs and no duplicate attribute-pool keys. CI for latest commit was still pending at this log update. Owner-side browser checks are not yet performed.
- Known limitations recorded in MASTER_STATE: homepage search still points to missing `/search`; header links/routes and shop directory are not yet functional; wishlist icon is decorative; variants are display-only; data is synthetic/in-memory, not a database. No purchase actions or real ratings/reviews are fabricated.

### DEMO-1 additional review and refinement
- Expanded fixture self-checks to verify uniqueness of category/shop/seller/brand keys, full published coverage of every synthetic shop/seller/brand, per-category published count, both condition filters, exact price range, SKU search, low-stock filter, full monotonic price/name sorting and 25-page fixture math.
- Improved edge-case handling in self-checks so missing published records produce a clear validation error instead of dereferencing an absent sample.
- Reviewed homepage featured sample selection: the first generated listing per category is intentionally out-of-stock, so featured products were changed to choose published demo records with positive synthetic stock. Added an invariant for four in-stock featured records.
- CI on commit `5b89dcde63ab2fd0d9fc2cf4bc9428786b6442d2` passed install, lint, typecheck and build. The build output confirmed routes `/products` and `/products/[slug]`. CI on the latest code commit `39ec1b8649f9a22fe4239cc289b140efc9d97abd` was queued/in progress when this note was written; final verification remains pending.

## DEMO-1 final verification — 2026-11-29
- Final synthetic fixture refinement: homepage featured items now select four published listings with positive synthetic stock; an import-time assertion protects this.
- Final code commit: `39ec1b8649f9a22fe4239cc289b140efc9d97abd`.
- GitHub Actions run `46250986602` completed successfully: dependency install, ESLint, TypeScript typecheck and Next.js production build all passed. Build output confirmed routes `/products` and `/products/[slug]`.
- Final lint step had no ESLint warnings/errors. Upstream npm/Next/Actions deprecation and build-cache notices remain unrelated to the code change.
- Manifest and QA checklist mark DEMO-1 CI verified. Browser-level interaction checks remain pending in owner's Codespace; no claim of full end-to-end marketplace functionality is made.
- Next batch: homepage search/header navigation correction, then database-backed catalogue/shop/seller functionality. Existing dead routes and decorative wishlist icon are explicitly tracked in MASTER_STATE.


## UX-1 — Homepage and global discovery frontend — 2026-11-29
- Owner asked for the actual frontend to be changed carefully and directly authorized the homepage/header work. The previous DEMO-1 primarily expanded data and catalogue/detail routes; it did not deliver the requested visible homepage redesign.
- Rebuilt `src/app/page.tsx`: marketplace-led hero, functional search to `/products`, category tiles based on the fixture taxonomy, featured synthetic products, demo shop discovery, demo brand discovery, and seller-onboarding status. Links apply category/shop/brand query filters rather than pointing at missing routes.
- Reworked `src/components/site-header.tsx`: task-based Categories/Products/Shops/Brands navigation, working header search to `/products`, mobile menu state and removal of dead account/cart/seller links.
- Added responsive styles in `src/app/globals.css` for header search, demo-status labels, shop/brand cards and mobile layout.
- Self-review limitation: only the first 12 of 30 categories, 8 of 45 shops and 8 of 24 brands are featured on the homepage; the catalogue filters contain the complete synthetic fixture. A complete shop directory/profile and business directory remain unimplemented and are disclosed. Seller onboarding is not live. Wishlist heart remains decorative and is tracked.
- Commits: `6756dfb5b756ecf0e152bf2bdda0b2cb46759a02` (homepage), `b36ca51236b32afaf7e0b80ce39b348a45f09252` (header), `cac4fe05486e8b6ee5117a9a656a0b7b8fae8662` (styles).
- CI and browser verification: pending at log entry time. Do not mark UX-1 verified until CI passes; browser interaction and responsive checks remain owner-side in Codespaces.

## UX-2 — Searchable all-shops directory — 2026-11-29
- Added `src/app/shops/page.tsx`: lists all 45 synthetic shops; GET search matches shop name, seller name or shop slug; 15/page pagination preserves search; page bounds are clamped; no-results state and per-shop published demo listing counts are shown.
- Updated header Shops navigation to `/shops` and added a homepage Browse all shops link.
- Search is bounded to 100 characters and rendered as escaped React text. Directory cards route to `/products?shop=<slug>`; no shop profile or real-business claims are made.
- Exact code commits: `e7a42fc4479784e0e248c6efbdce63b4a8d69f2d` (directory), `ed29ae4876bb9e42fb2df6c0057b2a03b04155de` (header), `161a12c551c7beda74e4a210ef4485921df6d039` (homepage), `170e4ddf7ccd6fe4b9a11ab69208975786115e45` and `78333ca813e807f8151b9bdb121cfb19bba5820d` (directory search styling).
- GitHub Actions run `46252128856` passed install, lint, typecheck and production build for final code commit `78333ca813e807f8151b9bdb121cfb19bba5820d`. Owner-side browser tests remain pending.

- Follow-up self-review expanded the homepage category grid from a curated 12 to all 30 synthetic categories to better match the owner's explicit requirement that categories be prominently visible. Code commit `6539beb8e7a0457a8dd18a856c032790f46945b8`; GitHub Actions run `46252224262` passed install, lint, typecheck and production build.

## Owner-directed product memory and navigation contract update — 2026-11-29
- Re-read the existing Marketplace Product & Operations Blueprint, project spec, manifest, master state, roadmap and self-review protocol after the owner emphasized comprehensive international marketplace planning and durable repository memory.
- Added Blueprint sections 24–25: menu/route registry contract, customer navigation inventory, admin menu management, all-category/all-shop completeness, homepage discovery acceptance, navigation tests, and a mandatory repository-documents-before-planning rule.
- Corrected manifest and master state to reflect the actual merged category browser PR #1 (`d1121d64af6320b81c964d2221360bf3186728ff`) and its real limitations.
- Explicitly recorded that category-page symbols are not the reference product imagery, the full menus are not implemented, and CI/browser verification for the merged PR was not evidenced by the latest check-run query.
- Documentation-only update; no application code, provider connection, secret, paid service or live financial operation changed.
- Self-review: checked current PR metadata (merged), changed-file list and category/header patches; compared documentation against actual merged scope; corrected stale claims instead of marking unfinished menus or visuals complete.
- Verification: GitHub repository files and PR metadata were read. No local lint/typecheck/build or browser test was run for this documentation update. Check-run query for the merge commit returned zero check runs; this is not evidence of a passing CI run.
- Next: inspect current main source and manifest, then propose an exact-path UI/menu batch before code changes.

## UX-3 current-main reconciliation correction — 2026-11-29
- Self-review rechecked the actual recursive tree of current main after documentation updates. GitHub reports PR #1 merged at `d1121d64af6320b81c964d2221360bf3186728ff`, and that merge commit contains `src/app/categories/page.tsx`, the header link change and category CSS.
- Current main is at `8c181e341666541e914bdedda119c0d1546ca08c`, whose tree does not contain the category page. The current header still points Categories to `/#categories`, and the current stylesheet does not include category-browser CSS. The PR merge is therefore not reflected in current main's tree.
- Corrected manifest and master state to avoid falsely claiming that `/categories` is available on main. Do not tell the owner to pull current main expecting this feature until the mismatch is reconciled.
- Check-run query for the PR merge commit returned zero runs; this is not a passing CI result. Visual/browser review remains unverified.
- This is a repository consistency correction; no code was changed in this update.


## Owner source-document incorporation — completion record — 2026-11-29

- Consolidated the owner-supplied `MARKETPLACE_BUILD_ROADMAP_AND_PROMPTS(3).md`, the 18-page *Beginner's Master Build Roadmap — Multi-Vendor AI Marketplace (Complete Edition)* PDF, `Pasted text(2).txt`, and `Screenshot_20261129-160206.png` into `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`.
- Updated the project spec, architecture, architecture decisions, data model, API contracts, dependency map, QA checklist, security checklist, release checklist, roadmap, manifest and master state with cross-references and requirement-level details.
- The PDF pages were reviewed: page 3 layer boundaries; pages 4–6 target root/routes; pages 7–9 feature/server/shared modules; pages 10–13 staged implementation; pages 14–16 execution prompts; pages 17–18 16 mandatory gates. Screenshot visually reviewed for category rail, selected state and image-led subcategory grid.
- Self-review: ensured documentation distinguishes desired scope from current implementation; noted Markdown/PDF stage numbering differences; avoided marking features, tests or browser checks complete.
- No application code, dependencies, credentials or live integrations changed. No lint/typecheck/build/browser tests were run because this was a documentation-only update.


## Website requirements document expansion — 2026-11-29

- Owner reported that the renamed `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` was still missing details.
- Re-read the current 40-section requirements document and compared it with the owner-provided `MARKETPLACE_BUILD_ROADMAP_AND_PROMPTS(3).md`, the 18-page roadmap PDF (including stages 0–12, prompts 1–8 and all 16 gates), `Pasted text(2).txt`, and `ROBUST_MARKETPLACE_ARCHITECTURE_V2.md`. Reviewed the original category screenshot reference via the existing source notes.
- Expanded the requirements file to 40 sections, adding customer journeys/page-level behavior; a larger category/product-type seed; canonical product/variant/SKU/seller-offer distinctions; seller portal and bulk operations; homepage section/source/completeness rules; shared navigation registry and publication validation; admin shell/common workflows and per-module minimum controls; money/promotion rules; deterministic search/ranking/location; API/event/outbox/job contracts; data governance/audit/migrations; accessibility/performance; production reliability; international-market activation and optional B2B; feature readiness/definition of done; requirement traceability and glossary.
- Updated `PROJECT_MANIFEST.md` and `MASTER_STATE.md` to record the expanded document and preserve the distinction between target requirements and implemented functionality.
- Self-review: confirmed the updated file has 40 top-level sections, preserves the existing first 20 sections, removes the old short source inventory in favor of an expanded provenance section, and explicitly states that this change does not implement application features or change current category-page status.
- GitHub content updates succeeded. No application code or dependencies changed. No lint/typecheck/build/browser tests were run for this documentation-only batch.


### Requirements-document numbering self-audit correction — 2026-11-29

- Final heading audit found that the first expansion had replaced the former Section 20 source inventory and began new material at Section 21, leaving a numbering gap despite 39 actual top-level sections.
- Added Section 20, `Source authority, precedence and conflict resolution`, defining owner decision, verified implementation state, manifest, technical contracts and roadmap precedence. This makes the file's 40 top-level sections continuous and clarifies that target trees/provider examples do not authorize implementation.
- Re-fetched the final file and verified 40 sequential top-level section headings (1–40), including the expanded source inventory at Section 40. This correction is documentation-only; application code/tests remain unchanged.


## Operational missing-spec review and addendum — 2026-11-29

- Owner supplied a gap review covering commercial state machines, reservation TTL/late webhooks, accounting, ad billing, database constraints/deletion, AI search contract/budgets, media pipeline, localization, Stage 0 manifest bootstrap, environment/secrets/CI, privacy lifecycle and storefront/cart edge cases.
- Compared those topics against current `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` and found principles but insufficient explicit operational detail.
- Added Section 41 with separate order/payment/fulfillment/return/settlement states; permitted transitions; proposed 15-minute reservation default (requires owner/provider/market approval); late payment no-oversell recovery; webhook idempotency/out-of-order handling; proposed commission base and payout rule pending approval; ad charging models and eligibility; uniqueness/index/soft-delete guidance; allowlisted AI schema and proposed performance targets; image formats/size/processing/orphan cleanup; locale fallback; Stage 0 manifest reconciliation; env/secret categories and CI gates; privacy export/deletion/retention; and cart/checkout race handling.
- Self-review: addendum explicitly labels proposals vs fixed safety requirements; no global tax rate or legally binding retention/payout period was invented; live financial/legal/provider decisions block production activation. Current feature status was not changed.
- Documentation-only changes. No app code/dependencies changed and no application tests/build/browser tests were run.


### Lifecycle actor matrix — 2026-11-29

- Additional self-review: Section 41 described lifecycle states and required explicit transition permissions, but did not give a concrete actor-by-transition table.
- Added Section 42 with baseline allowed transitions and initiators for checkout/payment confirmation, expiry/cancellation, seller processing/fulfillment, delivery evidence, completion, exception handling, returns/refunds and payout; specified preconditions and side effects.
- Clarified that direct status/balance edits are prohibited, partial outcomes are line/fulfillment-group scoped, and admin intervention must use audited supported actions/ledger events.
- Documentation-only. No app code/dependencies/tests changed.


## Wallet feature documented — 2026-11-29

- Owner explicitly requested a wallet feature for the marketplace.
- Added Section 43 to `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`: customer wallet, seller earnings/payout wallet, finance accounts, promotional-credit separation, funding, wallet/split-tender checkout, tender-aware refunds, immutable double-entry ledger, seller payout lifecycle, reconciliation, admin controls, API/security/privacy and legal/provider activation gates.
- Cross-referenced wallet requirements in `PROJECT_MANIFEST.md`, `MASTER_STATE.md`, `DATA_MODEL.md`, `API_CONTRACTS.md`, `SECURITY_CHECKLIST.md`, `QA_CHECKLIST.md` and `DEPENDENCY_MAP.md`.
- Self-review: distinguished customer stored value from seller payable; prohibited direct balance edits; required integer minor units, idempotency, atomicity, append-only ledger, compensating entries, provider verification and market-specific legal/accounting review. Promotional credits are separate from cash/withdrawable funds. No invented legal thresholds, payout periods, tax rates or provider assumptions.
- Documentation-only. No application code, schema, dependencies, wallet UI, payment integration or live-money capability changed. No lint/typecheck/build/browser tests were run.


## Owner full-platform missing-capability inventory — 2026-11-29

- Owner supplied detailed missing functionality for Admin Control Center, Seller Portal, Customer Storefront, international readiness and cross-cutting technical foundations, with a proposed implementation priority.
- Added Section 44 to `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`, preserving the owner's module inventory and ordering while formalizing authorization, tenant isolation, state transitions, bulk operation safety, market readiness and evidence-based feature status.
- Cross-referenced Section 44 in `PROJECT_MANIFEST.md`, `MASTER_STATE.md`, `DATA_MODEL.md`, `API_CONTRACTS.md`, `SECURITY_CHECKLIST.md`, `QA_CHECKLIST.md` and `DEPENDENCY_MAP.md`.
- Self-review: distinguished target requirements from current implementation; preserved existing exact-path manifest and 1–3 file batch rule; linked dependent modules to data/service/security prerequisites; retained Sections 41–43 financial/webhook/wallet controls; made seller/customer isolation explicit; did not claim code or test coverage.
- Documentation-only. No application code, database schema, dependencies, routes, integration or live-money capability changed. No lint/typecheck/build/browser tests were run.



## Additional platform completeness addendum — 2026-11-29

- Re-reviewed the owner's Section 44 Admin/Seller/Customer/International/Cross-cutting inventory for omissions that span multiple modules.
- Added Section 45 to `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`: catalogue identity/provenance/recall; pricing governance; trust/risk case operations; B2B RFQ/quote/PO; support SLAs; safe bulk data and migration jobs; environment/feature/release governance; API versioning and webhook lifecycle; SLO/DR/restore/capacity; event/analytics lineage; seller quality/offboarding; and operational ownership/pilot readiness.
- Cross-referenced Section 45 in manifest, master state, data model, API contracts, security, QA and dependency map.
- Self-review: additions are distinct from Section 44 and preserve existing state-machine, wallet/finance, tenant-isolation, exact-path manifest and 1–3 file code-batch constraints. Proposed operational targets and legal/provider decisions are not invented or treated as approved.
- Documentation-only. No app code, schema, dependencies, routes, integrations or live financial/market capability changed. No application lint/typecheck/build/browser tests were run.



## Detailed owner acceptance scope — Section 46 (2026-11-29)
- Added the owner's detailed Admin shell and 31-module acceptance checklist, Seller Portal workflow/isolation requirements, Customer storefront/category mega-menu/product/cart/wallet edge cases, international market/money/tax/localization/privacy requirements, and cross-cutting data/auth/API/media/reliability/CI/accessibility/traceability criteria as Section 46.
- Cross-referenced Section 46 in manifest, master state, data model, API contracts, security checklist, QA checklist and dependency map.
- Self-review: preserved the owner's terminology and acceptance framing; separated requirements from current implementation; retained exact-path manifest and dependency order; did not claim existing routes, permissions, wallet, integrations, international activation or tests.
- Documentation-only. No app code, schema, dependencies or live services changed. No application lint/typecheck/build/browser test was run.


## Repository-wide reassessment and traceability ledger — 2026-11-29

- Re-fetched the live `main` control documents and confirmed Section 46 and prior cross-references are already present; avoided duplicating the owner's checklist.
- Added `docs/REQUIREMENTS_TRACEABILITY.md`, mapping 31 Admin modules, Seller, Customer, International, cross-cutting foundations, dependency order and the 16 mandatory QA/security gates to acceptance evidence/status.
- Registered the exact new documentation path in `docs/PROJECT_MANIFEST.md` before creating it. Manifest commit: `76e5a2ffb2054f0c226bc12a083809ed9b5543a6`; ledger commit: `217528b9ce75c101c21b49d9e91d6d17a7284395`.
- Status remains requirements-only. No application code, migrations, dependencies, live provider integrations or market activation changed. This batch did not run app lint/typecheck/build because it changed documentation only; CI/browser/security acceptance for the target workflows remains unproven.
- Self-review: preserved Sections 41–46 terminology; did not mark requirements as implemented; distinguished existing synthetic demo routes from production features; retained exact-path and 1–3-code-file batch constraints.


## Repository-wide reassessment — documentation sync and final review — 2026-11-29

- Synchronized the traceability ledger into the project spec, README, project status, roadmap, QA/release checklists, dependency map, architecture/decision records, data model, API contracts, AI Search spec, security checklist, product blueprint and self-review protocol.
- Added AI Search operational acceptance explicitly: provider/model controls, quotas/cost, synonyms/mapping, deterministic ranking, query/no-result/failure analytics, fallback, test console, quality evaluation and abuse controls; AI remains a validated intent parser over deterministic DB-backed search.
- Added release blocking conditions for missing requirement evidence and market/legal/provider approval; reinforced that menu visibility is not authorization and that ledger entries do not authorize schema/code/provider changes.
- Final review: requirements are fully represented in the source checklist and centrally traceable. Implementation status remains honest: target Admin/Seller/Customer/International and production foundations are not implemented; demo catalogue/shop/homepage remains synthetic. Documentation-only changes; no app tests/build were run or claimed.
- New traceability ledger: `docs/REQUIREMENTS_TRACEABILITY.md`. Exact path is registered in the manifest. The ledger enumerates 31 Admin modules, seller/customer/international/foundation requirements and the 16 mandatory QA/security gates, with prerequisites and evidence expectations.


## Live application source audit — 2026-11-29

- Re-fetched current-main sample catalogue, homepage, product list/detail, shops, header, stylesheet and package metadata after the documentation sync.
- Confirmed the current storefront remains synthetic and has no DB-backed catalogue or real checkout/payment flow.
- Reconfirmed the known UX-3 mismatch: category page absent from main; header Categories still links to the homepage anchor; category-browser styles absent. Recorded this in the traceability ledger and master state. No category code was changed in this requirements/documentation batch.
- Next code batch should reconcile/restore the previously approved category-browser work, with exact paths and CI/browser verification, before new production foundations.


## Full repository audit and focused recovery — 2026-11-29
- Audited the recursive tree and tracked source/config/docs on main; observed head 045c4a36b92d67edf7bf434aede762377467e52d.
- Corrected prior status errors: PR #1 is open (merged=false), not merged; /categories is absent from main. Earlier manifest/master/batch statements describing a merge were incorrect. PR #1 head status query returned no checks at audit time.
- Found main footer links to unavailable routes (/seller, /help, /contact, /shipping, /privacy, /terms) and stale CI comment claiming the committed lockfile was missing.
- Branch audit-current-focus-2026-11-29 restores the previously approved category page + responsive styles + header route (3 app files); replaces dead footer links with implemented discovery links and truthful plain-text notices (footer + CSS); changes CI to npm ci with npm cache (lockfile exists).
- Updated README, root project status, master state, manifest, traceability ledger and QA to reflect the full owner scope and current branch truth.
- No new dependency, credential, provider or production commerce capability. Synthetic fixtures remain demo-only. CI and browser checks pending; no tests claimed passed.
- Self-review after CI: inspect full branch diff, verify manifest paths, category URL/filter behavior, footer destinations, keyboard/mobile behavior and lockfile consistency. Do not merge until CI passes; owner browser review remains necessary.


## Focused branch CI result — 2026-11-29
- GitHub Actions run 46261312912 for PR #2 head 06334386d2e0f0a6c367d170fe7c43cb4b8c4196 completed successfully.
- Observed steps: npm ci passed; ESLint passed; TypeScript typecheck passed; Next.js production build passed.
- This verifies compilation/static checks for the focused branch only. Browser click-through, category rail behavior, visual layout, keyboard/mobile testing remain pending; no production/security gate is implied.
- PR #2 is mergeable and open at this log entry. Merge only after review of the exact changed paths; main still unchanged.


## Focused repository audit — merged and verified — 2026-11-29
- PR #2 merged to main (squash) at commit 464b365e87e4869ab3fb7aac8b87fa3064b19ec5.
- Final branch head: 19b1c51739d9e020709ba86da7344c7c86a91704. GitHub Actions run 46261452354 completed successfully: npm ci, lint, typecheck and production build.
- Recursive main tree rechecked after merge: src/app/categories/page.tsx is present; header points to /categories; footer has no links to the absent seller/help/contact/shipping/privacy/terms routes; CI workflow uses npm ci and cache.
- PR #1 remains open but is no longer needed to deliver the category route; PR #2 restored the approved code directly on current main.
- Browser/visual testing in Codespaces remains pending. The category UI is synthetic demo functionality only; no production backend/commerce/security readiness is implied.
- Next focus: database/server foundation, then authentication/session/RBAC/ownership, taxonomy/catalogue/media, seller/shop identity, listings/inventory, deterministic search and AI validated intent, following docs/DEPENDENCY_MAP.md.


## Post-merge documentation reconciliation — 2026-11-29
After PR #2 merge, updated root PROJECT_STATUS.md, docs/MASTER_STATE.md, docs/PROJECT_MANIFEST.md, docs/REQUIREMENTS_TRACEABILITY.md and docs/QA_CHECKLIST.md to remove stale “PR open/main unchanged/category absent” status. Main now contains /categories and the truthful footer/CI changes. CI evidence remains run 46261452354. Browser/visual review is the only outstanding check for this UI slice; production requirements remain unimplemented.


## Section 47 requirements reconciliation — 2026-11-29
- Added owner-provided gaps to WEBSITE_REQUIREMENTS_AND_PROCESS.md Section 47: international customs/Incoterm/DDP vs recipient-paid charges and reverse logistics; local payment rails/mandates and country address/tax-ID schemas; finance period close/lock and reconciliation exceptions; IP/brand/counterfeit/recall; scoped support access; WAF/rate/bot/AI abuse; seller multi-location, carrier label/manifest/RTO, tax documents and staff roles; customer invoices/warranty docs/address continuity/returns/disputes/notification preferences; conditional fleet/dispatch/POD/RTO/tracking; explicit Phase 1 vs Phase 2 vs enterprise target; owner open decisions.
- Synchronized manifest, master state, dependency map, QA, release checklist, roadmap, traceability, project spec, architecture decisions, product operating blueprint, self-review, API contracts, data model and security checklist.
- Documentation-only update. No app source, schema migration, dependency, credential, provider or live feature changed. Requirements are not implementation evidence; open decisions must be resolved before dependent coding.
- Review distinction: DDP vs DDU/DAP terminology is clarified; selected Incoterm/version and responsibility per lane remain owner/legal decisions. Returnless thresholds, payment rails, support elevation and fleet operations are not assumed enabled.


## Section 47.11 compliance gap review — 2026-11-29
- Added high-impact omissions identified during review: export-control/sanctions/restricted-goods screening; product safety certification and lot/batch recall traceability; marketplace consumer disclosures and total-price/paid-placement transparency; chargeback representment deadlines/evidence; seller liability/insurance and market-specific statutory reporting.
- Updated manifest, QA, security and traceability. Requirements-only; no app, schema, provider or live feature changed. Legal source, market scope and responsible owner must be decided before implementation.


## Section 48 owner gap review and documentation sync — 2026-11-29
- Registered the owner's additional requirements: export/import credentials and remittance evidence; order-level seller/MoR and invoice/tax responsibility; lane/category shipping restrictions; new-seller probation/reserves/dispute holds; vacation pause; staged bulk imports and stale price/stock handling; guest-cart merge/session safety; promotion stacking/partial-refund math; consented saved-item alerts; split shipment/partial delivery; address/damage/RTO and seller-vs-platform shipping; scoped/masked support; credential/OTP/coupon/scraping/AI abuse controls; and migration rollback/forward-recovery.
- Synced manifest, master state, dependency map, QA, traceability, security, data model, API contracts, release checklist and roadmap.
- Self-review: requirements only; India IEC/LUT and remittance timing are conditional on applicable market/law; tax/discount order is not universal; no arbitrary reserve percentages/deadlines/provider behavior invented; exact-path and pilot gates preserved.
- No app code, schema, dependency, provider, credentials, route or live financial/market capability changed. No app lint/typecheck/build/browser test run; CI must be checked before merge.


## Section 48 review refinement and documentation sync — 2026-11-29
- Rechecked Section 48 and supporting control documents on PR #3. Added 48.15 cross-border delivery-term/version/named-place, itemized landed-cost quote, FX provenance, quote expiry and buyer re-acceptance requirements; added 48.16 provider-aware checkout partial-failure, idempotency, unknown-outcome reconciliation and safe compensation requirements.
- Corrected refund wording: provider-permitted refund against captured funds is distinct from provider settlement and seller payout; valid refunds after payout require ledger-managed recovery/offset/reserve handling, not direct balance mutation or denial solely due to settlement.
- Synced manifest, master state, QA, security, release, traceability, roadmap, dependency map, API contracts, data model, architecture decisions, self-review and project status.
- Verified authoritative ICC material: DDU was removed from Incoterms 2010; DAP/DDP are current Incoterms 2020 rules with different import-clearance/duty responsibilities. Source: ICC history and Incoterms 2020 pages. Legal/market review still required.
- Documentation only; no app code, schema, provider, credentials or live market/payment capability changed. No app tests are applicable; PR CI status must be checked separately.


## Section 48.17 requirements governance sync
- Added Section 48.17 to the canonical website requirements document: supporting documents must trace to it; implementation requires phase/market, owner, manifest path and decision approval; acceptance evidence and truthful status are mandatory.
- Synced governance references to manifest, master state, QA and requirements traceability. This remains documentation-only and does not authorize app/schema/provider/live-market changes.

## Section 49 operational hardening and documentation sync — 2026-11-29
- Reviewed Sections 1–48 and added Section 49.1–49.7 only for operational acceptance gaps; avoided duplicating marketplace, landed-cost, checkout-recovery, wallet, privacy, AI, accessibility and release requirements.
- Added auditable security assurance/incident, privacy rights/processor, risk-based seller due-diligence, certificate expiry/recall, AI/search evaluation/index freshness, manual accessibility and operational ownership requirements.
- Synchronized manifest, master state, QA, security, architecture decisions, dependency map, release checklist and traceability.
- Self-review: regulatory/provider details remain market-specific; no universal AML obligation, legal deadline, threshold, SLO or provider behavior was invented. Numeric targets require accountable approval.
- Documentation-only; no app code, schema, dependency, provider, credentials or live capability changed. App lint/typecheck/build/browser tests are not applicable; inspect final diff and PR checks before merge.


## Current-domain documentation sync — Sections 50–66 (2026-11-29)
- Reassessed canonical requirements through Section 66; corrected stale authority and phase wording.
- Updated traceability ledger for Sections 50–66; reconciled MASTER_STATE and PROJECT_MANIFEST current-main snapshots.
- Synced QA, security, release, dependency, architecture-decision, API-contract and conceptual data-model controls for grievance, disclosure, consent, safety/reporting, restricted-goods screening and market activation.
- No application code, schema, dependency, provider, credentials or live market capability changed. CI/browser tests are not applicable to this documentation-only batch; each file was fetched before update and final content must be re-fetched to verify commit/blob hashes.


## Second-pass current-domain audit closure — 2026-11-29
- Reassessed the canonical requirements through Section 66; corrected stale scope ranges and clarified Phase 1 mandatory safeguards versus deferred optional features.
- Added restricted-product/sanctions screening, baseline account/session/privacy and incident handling to the market/category activation gate.
- Synced traceability, master state, manifest, QA, security, release, dependency, architecture decisions, API contracts and conceptual data model to Sections 50–66.
- Final canonical requirements closure commit: `688362490fd8e1f89f7c7dd4e6a1feb2bbdc5905`. Final traceability closure commit: `e0df5dba72c27e949edb92d331df2822925b4bc9`.
- Self-review: no unsupported market/provider/legal selection; India amendment controls remain applicability/counsel gated; no feature marked implemented without code evidence. Documentation-only; no app code, schema, dependencies, providers, credentials or live services changed.


## Repository build-start bootstrap — 2026-11-29
- Owner asked to clear pending repository prerequisites so implementation can begin.
- Added `.nvmrc` (Node 24 LTS), `.env.example` (local-only Mongo settings), and `compose.yaml` (MongoDB 8.0 local service; loopback port, healthcheck, named volume).
- Updated `.github/workflows/ci.yml` to read `.nvmrc` and validate Compose configuration before npm ci/lint/typecheck/build.
- CI run `46275994101` passed for commit `7218732d917c9a9d4f1ff4e1dd17bfe303de0d42`.
- Accepted initial technical defaults MongoDB + Mongoose and Zod; production host and external providers remain owner decisions.
- Added `docs/BUILD_START_CHECKLIST.md`; approved exact DB-1/DB-2 paths in the manifest. No backend code or production marketplace feature has yet been implemented.
- Self-review: local credentials are clearly development-only and `.env` is ignored; DB port is loopback-only; volume persists; no dependency lock was hand-edited; current main CI checked and latest head run is being monitored.


## Build-start audit correction — 2026-11-29
- Corrected historical stale records: PR #1 is closed as superseded, not open; `/categories` is present on main; PRs #5/#6 are closed unmerged and relevant requirements are already in the canonical main document.
- Current owner requirements are Sections 1–66; Node 24 + local MongoDB Compose bootstrap is complete and CI run 46275994101 passed.
- DB-1/DB-2 are now explicitly approved exact-path batches. This supersedes older batch-log entries saying no next batch was authorized or the category browser was absent.


## International requirements documentation batch — 2026-11-29

Owner supplied additional operational international-market requirements and asked that they be incorporated directly into the website requirements and maintained going forward.

Documentation updates completed (requirements-only; no application code changed):
- docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md: added Sections 67–68, international operating requirements, Phase 1/Phase 2 boundary, expanded decision register, taxonomy/QA conflict resolution and current-state rule.
- docs/QA_CHECKLIST.md: reconciled current QA count to 17 gates and added Section 67 acceptance checks.
- docs/REQUIREMENTS_TRACEABILITY.md: added Section 67–68 coverage families, acceptance evidence and requirement ID governance.
- docs/PROJECT_MANIFEST.md, docs/MASTER_STATE.md, docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md, docs/PROJECT_SPEC.md, docs/DATA_MODEL.md, docs/ARCHITECTURE.md, docs/SECURITY_CHECKLIST.md, docs/DEPENDENCY_MAP.md, docs/BUILD_ROADMAP_AND_PROMPTS.md, docs/ARCHITECTURE_DECISIONS.md, docs/RELEASE_CHECKLIST.md and docs/API_CONTRACTS.md: synchronized scope, model, dependency, security, API, phase and release requirements.
- Section 51 exists in the current canonical repository and satisfies the Section 22 reference. Older supplied snapshot ending at 48.16 is not the current repository revision.
- Current canonical suite is 17 gates (16 foundational + composite gate 17). The source PDF's older 16-gate wording remains historical provenance only.

Self-review: documentation changes do not implement the listed features. No application lint/typecheck/build/browser/security/market acceptance tests were run by this documentation-only batch. Latest main commit and CI status must be rechecked before claiming verification. Phase 1 owner/legal/provider/accounting decisions remain unresolved where not explicitly signed off. No code paths or providers were activated.


## Final documentation self-audit — 2026-11-29
- Current canonical specification: Sections 1–68; Section 51 is present and the Section 22 reference resolves. Corrected Section 51 subsection order to 51.1–51.6.
- Current QA policy: 17 gates. Section 17 contains 16 foundational checks and gate 17's composite integrity topics. Historical source PDF wording of 16 gates is retained only as provenance.
- Section 47.12 extends the owner decision register for launch market/entity, legal/consumer, grievance, disclosures, pricing/ranking/consent, auth/database, commerce/finance/payment, shipping/customs/FX/locale/privacy/media, seller/warehouse/risk, customer returns, delivery, security, reporting and pilot ownership.
- Added Section 67–68 requirements and synchronized traceability, QA, manifest, master state, blueprint, spec, data model, architecture, security, dependency map, roadmap, architecture decisions, release checklist, API contracts, README, PROJECT_STATUS and self-review protocol.
- No application source code changed. No new app tests, browser checks, security scans or market acceptance tests were run. Requirements are not implemented; Phase 1/Phase 2 decisions remain gated.
- Before next code batch, recheck latest main/commit, latest CI, exact manifest paths, package/lockfile and Section 47.10/47.12 approvals. Keep DB-1 limited to its approved paths and 1–3 files.


## Detailed requirement ID matrix and final audit — 2026-11-29
- Added reserved stable IDs for Section 67 domains in canonical Section 68.6 and detailed rows in REQUIREMENTS_TRACEABILITY.md: EXP, CAT, SHOP, ADM, INT, COM, FIN, ADV, MKT, SEC, OPS, QA-01…QA-17, GRV, MSG, TRU, DISC, CONS, SELLQ, MOB and REG.
- Corrected Section 51 subsection order to 51.1–51.6. Confirmed Section 47.12 decision addendum is present.
- Refreshed historical traceability note to clearly label the former Sections 1–66 commit as a dated prior snapshot, not current scope.
- Self-review performed by fetching the current canonical, QA, traceability, manifest and master-state files after edits. Current requirements headings and references resolve; the 17-gate wording is consistent in current QA controls.
- No application code changed and no new CI/test evidence was generated by these docs commits. A PR-filtered workflow lookup returned no runs for the latest direct-main commit; this is not proof that no push workflow ran. Latest main CI must be checked in Actions before claiming green.


## DOC-INTL-TRACE-2 — unique requirement IDs and individual QA gates (2026-11-29)
- Added manifest approval for exact documentation paths before editing.
- Corrected Section 67 ID collisions in canonical Section 68.7: new market/admin IDs are MKTADM-01/02; new payment/provider IDs are PAYINT-01/02. Existing ADM-01…ADM-31 and INT-01…INT-11 remain unchanged.
- Expanded traceability QA-01 through QA-17 into separate requirement rows with gate-specific acceptance evidence. QA checklist now has an independent gate register and clearly states production tests are not executed.
- Commits: manifest `2d670f0fb477318a6d4e8f6e9c34395db672ca25`; canonical `1edd866770bcdbc32dfa18599055faf5bde10f61`; traceability `722e4e3b55f30d053e353eaadc640ec072185d8e`; QA `12e16bf6ce527b3d523c368013be34b0eecb6acd`.
- Self-audit: verified the exact original collisions before correction; checked the corrected names in canonical and traceability updates. Documentation-only. No application tests, browser tests, security tests or market acceptance tests ran. No new CI result is asserted. Next check latest main and CI before coding.


## DOC-INTL-TRACE-2 follow-up audit — QA-17 duplicate row (2026-11-29)
- Self-review detected QA-17 repeated in a legacy Section 65–66 summary and the detailed gate register. Converted the legacy occurrence to a non-ID scope index; detailed QA-17 is now the sole authoritative row.
- Re-run the duplicate-ID scan and verify all 17 QA IDs are present exactly once in the detailed table before closing this documentation batch. CI was still in progress at the prior check; no pass is claimed until latest run concludes.


## DOC-INTL-TRACE-2 closure self-audit — 2026-11-29
- Verified all 17 detailed QA table rows occur exactly once (QA-01…QA-17).
- Verified no duplicate requirement IDs remain among traceability table rows.
- Verified corrected MKTADM-01/02 and PAYINT-01/02 in canonical requirements and traceability; no old colliding assignments remain.
- Converted the earlier QA-17 occurrence into a scope index; detailed QA-17 is the single authoritative row.
- Marked DOC-INTL-TRACE-2 exact paths complete in manifest (commit `38a0680e2d18239e451f92d6a9a6883a1ae54e34`). Documentation batch closed. Latest CI status must still be checked; no production feature or test pass is inferred.



## DOC-OPS-READINESS-1 — pilot reliability and release evidence (2026-11-29)
- Added exact-path manifest authorization first (commit `4e49fe3965f079d7bb4929df1ad8442ac0382823`).
- Added canonical Section 69 (OPS-04…OPS-09), traceability rows, supplemental QA acceptance, release gates, and roadmap dependency.
- Requirements include restore rehearsal and approved RPO/RTO, incident/runbook/tabletop, redacted observability and approved SLI/SLO, staged release/kill switches/forward recovery, pilot charter/stop/exit criteria, accessibility/performance evidence and evidence retention.
- Self-audit: documentation-only; no source paths authorized or changed. Values requiring owner approval remain unset; no production readiness or pilot acceptance is claimed. CI status for the latest documentation head must be checked separately.


## DOC-OPS-READINESS-1 closure — 2026-11-29
- Added Section 69 and aligned traceability, QA, release checklist and roadmap; approved exact paths first, then marked complete.
- Audited unique IDs: no duplicates; OPS-04 through OPS-09 each appear once. Cross-document checks passed for Section 69 and its required references.
- Manifest completion commit: `9e3b1f199527df7b4a075dd9a8a43a086b69f725`.
- CI run `46278297890` for preceding head `f9128e41d04578a287ebb8b6180a1f32c805795a` was in progress; latest commit CI was not yet checked. No application/operational tests or pilot acceptance were performed.


## DOC-REVISION-2 — owner revision review and remaining acceptance closure (2026-11-29)
- Verified default branch `main` at the start of this batch and checked canonical requirements against the latest owner revision. Most requested operational details were already specified in §§39, 41.7, 43, 46.8, 47.9–47.12, 48.1–48.17, 51 and 67–69; avoided copying them into duplicate sections.
- Approved exact documentation paths in manifest commit `f42e66c37d0b64c08d414d4a41dfab302b600b06`.
- Added canonical Section 70: remaining gaps for canonical product merge/split; spreadsheet formula-injection and file safety; effective-dated price rules; gated B2B procurement/credit; support SLA clocks; feature/API/integration lifecycle; event taxonomy/analytics governance; signed pilot evidence package. Canonical commit `93965ab83899b40e6abf2a79a5d4515651e82bf1`.
- Added unique `REV70-*` traceability rows and corrected active traceability heading to 17 gates (commit `6251c11e6a0ef600b8bcec79dc378ed7f0f9339e`). Added pending QA acceptance (commit `910cf2386b6ede3d530839470c38faa9da96f2df`) and release gates/corrected stale 16-gate wording (commit `7426a4a39e627131cfe4b2eb5e6e3b95523e10d9`).
- Updated roadmap references to current 17 gates and Sections 1–70, preserving source PDF's old 16-gate count as historical provenance (commit `7ab3f4bdf455ef6158bacc4301c643600e5f63ac`). Recorded the audit and implementation boundary in MASTER_STATE (commit `2925182b7ef3f551af846118587e70682c126ba6`).
- Self-audit: Section 70 exists; all eight `REV70-*` IDs appear once in traceability; QA has all revision acceptance topics; release checklist states 17 gates; active 16-gate release/traceability wording is absent; roadmap explicitly labels source PDF's 16 as historical. Section 47.9 remains phase authority and 47.10/47.12 owner decisions remain gated.
- Documentation-only. No application code, schema, migration, provider, market activation or live-money capability changed. No feature/security/browser/operational acceptance tests were run.
- CI for main head `2925182b7ef3f551af846118587e70682c126ba6` was in progress at log preparation: run `46278672102`. Do not claim a green result until this run completes; later documentation commits will also need their own final-head check.


## DOC-REVISION-2B — current-range synchronization (2026-11-29)
- Found stale current-scope references to Sections 1–66 and 1–68 in `README.md`, `PROJECT_STATUS.md`, `docs/PROJECT_SPEC.md` and `docs/BUILD_ROADMAP_AND_PROMPTS.md` after Section 70 was added.
- Updated active summaries to point to canonical Sections 1–70 and describe Section 70's new requirement groups. Historical snapshots remain explicitly historical; they were not rewritten as if they were current.
- Updated exact paths: `README.md`, `PROJECT_STATUS.md`, `docs/PROJECT_SPEC.md`, `docs/BUILD_ROADMAP_AND_PROMPTS.md`, `docs/MASTER_STATE.md`, and `docs/BATCH_LOG.md`. Manifest already includes the relevant documentation authority; no application path changed.
- Self-audit: root README and project status now state Sections 1–70; project spec and roadmap include Section 70; requirements remain target-only; Phase 1/2 authority and owner sign-off gates unchanged.
- CI on the earlier commit `adfb6f6be462e0ff05dd83cbb8d611cd54ac3943` passed (run `46278728031`), but final-head CI must be checked for this follow-up batch.


## DOC-REVISION-2C — final self-review of active scope references (2026-11-29)
- Fresh audit found one current authority line in `docs/MASTER_STATE.md` still pointing to Sections 1–68; corrected it to Sections 1–70 and added a clear note that earlier dated entries are historical snapshots.
- Confirmed the earlier final-head CI run `46278728031` passed for commit `adfb6f6be462e0ff05dd83cbb8d611cd54ac3943`. This does not cover the subsequent documentation synchronization commits.
- Active current-range references in README, PROJECT_STATUS, PROJECT_SPEC and BUILD_ROADMAP now point to Sections 1–70. Remaining 1–66/1–68 mentions in MASTER_STATE/BATCH_LOG are preserved historical records and are labeled as such at the current-state boundary.
- Section 70 exists in canonical requirements; all eight `REV70-*` traceability rows remain unique; the 17-gate QA/release controls remain intact. No application implementation or feature acceptance is claimed.
- Final commit CI is pending and must be checked against the exact final SHA before reporting this documentation batch as CI-verified.


## DB-3A — category model foundation (2026-11-29)
- Authorized exact paths in manifest before code: `src/lib/server/models/category.ts`, `src/lib/server/models/category.test.ts`, `package.json`; separately authorized `.github/workflows/ci.yml` to execute `npm run test:models`.
- Commits: manifest `b7d396d7e3afe397af7dd70f857bd6168a7737c2`; package script `30766e8ac2303ee31a4e400a2260444dab29cd6c`; initial model `167289903dddb93cd02b5b5c4e5a2332222691ac`; test `e467bffb8d81786886dce5422e0f4405f34a9eaa`; CI authorization `862e82e64227920a6fbd5cb94564261bc89a242c`; workflow `8b07c28b7b86d117653e2b8f2b96846475a9776b`; corrected model `4bde889fcf69da406d9410367357a35657b7125e`; async test update `72cb733d104e8cccdc1f7b2301294576b3f4806a3`.
- CI self-review: early runs `46291181183`, `46291184794`, and `46291224713` failed TypeScript due to the initial validator typing. This was not hidden; model was corrected. Run `46291249664` passed all workflow steps for corrected model, with synchronous-test deprecation warnings. Test code was then updated to async validation; run `46291305569` for commit `72cb733` was pending when this log was written.
- Traceability updated to state CAT-01 partial foundation and CAT-02 not implemented. No DB runtime, migrations, recursive service, route/browser, security, or production acceptance is claimed.


## DB-3A closure — 2026-11-29
- Final async category model test commit `72cb733d104e8cccdc1f7b2301294576b3f4806a3` passed CI run `46291305569`: install, lint, 5 isolated model tests, type-check and production build all successful.
- Self-review: earlier validator typing failures were fixed; deprecated synchronous Mongoose test validation was replaced with async validation. Category is inactive by default. Direct self-parent validation is present; indirect cycles and resource/depth safeguards are not.
- Manifest commit `88c66b53a875710b2ce74090d904f4cb42f09274` marks the exact DB-3A paths complete and CI-DB-3A verified. Traceability records CAT-01 as partial and CAT-02 as not implemented.
- No database connection was used by model tests; no schema was persisted, migration created, route switched, or production capability activated. CI for the documentation-only closure commit remains subject to its own latest-head status check.


## DB-3B — safe category tree utility (2026-11-29)
- Manifest authorization commit: `73ba831eb200abae2e1d692f2e64d766a17b49cc`.
- Code commits: package test command `238dbb94e18473174ae5d83efd78de60a05366cc`; initial utility `10840c3cb29ce93e7ca37427fc998d4a9130f784`; tests `c15ff9b2e52524fe4374a4790929a3b3924abe07`; audit fixes `5daa58f4ec263345a82ace65c7a0fc457301aeb2`; server-only boundary `cb28ec07c7ba25a8900e078145415935783dae30`.
- CI on earlier tree-test commit `c15ff9b` passed; its model/tree test step passed and workflow completed successfully. CI run `46291581808` for final code commit `cb28ec07` had lint, tests and type-check passed; production build was in progress when recorded.
- Self-review changed locale-dependent `localeCompare` ordering to deterministic code-point comparisons and removed spread-based child stack insertion to avoid argument-size failure for large sibling sets. No recursion is used by tree construction/cycle checking/sorting.
- Partial CAT-01 utility only; no DB persistence/API or storefront integration. CAT-02 remains not implemented. Final code CI status must be checked before closure.


## DB-3B closure — 2026-11-29
- Final code commit `cb28ec07c7ba25a8900e078145415935783dae30` passed CI run `46291581808`: install, lint, category model/tree tests, type-check and production build.
- Manifest closure commit `11c78209d83255fb1fe860ad6902a5ccc8af1479` marks DB-3B exact paths complete. CAT-01 remains partial; CAT-02 is not implemented.
- No database persistence, API, migration, category admin, public category route or synthetic catalogue replacement was added. The tree utility is only a validated in-memory graph transformation.


## DB-3C — bounded public category read service (2026-11-29)

- Manifest exact-path authorization: `8306a56334922d6c6c26c6e88fa0761e5c3b03c7`.
- Code commits: service `89a2480244382c18007d0431a52a27b763d9344a`; query/visibility tests `e5f03d0ac289ef0fbff311a3aae5780bbd56d5f3`; test script `2f177484499f9f57918806bed319990607bbd2b3`.
- Added a server-only bounded snapshot query using existing Category model and DB-3B tree utility. It fetches at most node budget + 1, rejects overflow/invalid graph and prunes inactive categories plus their descendants.
- Test coverage stubs the Mongoose query chain and verifies projection, deterministic query order, bounded limit, active ancestor visibility and overflow handling. The service tests are included in the existing CI model-test step.
- Self-review: tree construction and active-branch pruning are iterative; no recursive call-stack risk; no unbounded result fetch; no client import, write operation, seed, route/API or change to synthetic page. Query tests are isolated and do not prove actual MongoDB persistence. Need a DB integration/CI service before route integration.
- CI run `46291972210` for final package-script commit `2f177484499f9f57918806bed319990607bbd2b3` passed install, lint, category model/tree/service tests, type-check and production build.
- Documentation commits: traceability `f75952e02f7f981962fb0714a0a494857e72f851`; master state `9342fdb6b37465caf1e21643be4eb9449c6b4c24`. Manifest completion status and final CI evidence to be reconciled after CI completes.
- CAT-01 remains partial; CAT-02 not implemented. Public category route remains synthetic.


## DB-3D — MongoDB category service integration test (2026-11-29)

- Manifest authorization commit: `8456e44a8f30326ac76d71a1a903215d582c59d6`.
- Code/config commits: integration test `2ae54bca11050315ab3f2f72c0a83ae7a72f26a7`; script `0dac3b268103fd40c352b9f16d2af3b0c5c32693`; CI MongoDB service and integration step `33a700c6315ae63dad115d982d14487961fccb39`.
- Added an integration test restricted to loopback and the dedicated `manticore_test` database. It persists a category hierarchy, calls the DB-3C service, verifies active ancestor visibility and hidden inactive branches, and removes its fixture records.
- CI now starts an ephemeral MongoDB 8.0 service using CI-only credentials; no repository secret or production connection is used.
- Self-review: test DB guard is checked before connection or deletion; fixture slugs are unique and cleanup is scoped to those slugs; disconnect occurs after the test. No route/API, migration, seed, admin or public data switch was added.
- CI run `46292255872` passed the complete workflow for commit `33a700c6315ae63dad115d982d14487961fccb39`: Compose validation, install, lint, model tests, MongoDB integration, type-check, production build and container teardown.
- Documentation commits: traceability `6ff2ea949e9defc5dbd75a5c6130fc7dcecec0d2`; master state `6368a1f8e237f014ddd85382c3fd4218d2edcf91`. Manifest completion status to be reconciled in the closure commit.
- CAT-01 remains partial; CAT-02 remains not implemented. Public `/categories` remains synthetic pending a safe publication/seed path.


## DB-4A — guarded local synthetic category seed (2026-11-29)

- Manifest authorization: `14adb5b845409b88e18df8ca854d11f3691ffe60`.
- Code commits: seed command `edb20e9eb08b8337e8e801b3035588e2fa720b4d`; guard/fixture tests `eaa953e1521e9795c169e01e447d9be0b63244ce`; package scripts `c10f0ee2abf75076a0df982e5317f234cea83436`.
- The command upserts the 30 existing synthetic demo categories by slug. It requires `--confirm-demo-seed` and restricts the URI to `mongodb://`, loopback and exact `/manticore` before loading DB modules. It never deletes unrelated categories.
- Self-review: fixture slugs are checked for uniqueness/format; ordering is deterministic; tests cover missing confirmation, missing URI, remote host, wrong database, SRV and accepted loopback target. Only two new script/test files and `package.json` changed in the code batch; no route or production data path changed.
- CI run `46292695682` for package-script commit `c10f0ee2abf75076a0df982e5317f234cea83436` passed the full workflow, including seed guard/fixture tests, MongoDB category integration, type-check, production build and teardown. The seed command's local data mutation remains owner-run and unverified.
- CAT-01 remains partial. This local seed does not complete taxonomy governance or replace the synthetic public page.


## DB-4B — local database category browser integration (2026-11-29)

- Manifest authorization commit: `8f52399505c82b8bf54d2c4b3f144dde5f9d75a7`.
- Code commits: page data helper `3c91d8e8a77fa2dd3f65b4bd3735eab99d9cebf2`; category page integration `71d6d9ca8c52ff948d0f90f8c7d4891a43dce7f3`; guard/fallback tests `e22324fb63d77d277d9507176279a396471d0789`; import-order review `e81c00e3cf9ceb3c84dfdf49187d46d9468e7bf1`; force-dynamic route `4d82f246d4ecabcdc10b6d3c7129ee346a0ce9e0`.
- Self-review: feature flag is checked before DB modules are imported; the URI must be loopback and `/manticore`; service read is bounded to 1,000 nodes; empty/error returns synthetic data; unknown database category does not display another category's product types; the page retains explicit synthetic product/listing disclosure.
- CI run `46293189374` for corrected commit `7cf394e4d9cfbebcea46def5f8a5042d91587e19` passed install, lint, model/page-data tests, MongoDB category integration, type-check, production build and teardown. Earlier CI failures were traced to a duplicate import in the existing test file; corrected and rerun successfully. Manifest DB-4B paths closed in `ac129422f281c4afbc929d1df8f1d7f8624da4ec`. Local seed/browser verification remains owner-run.
- No public production taxonomy, API, migration, admin route, product seed or live marketplace behavior is authorized or implemented.


## NAV-1 — customer header and mobile quick navigation (2026-11-29)

- User pointed out the marketplace menus had not yet been updated. Re-read the customer navigation blueprint and the live header; the earlier DB-4B work did not update the menus.
- Manifest authorization: NAV-1 in docs/PROJECT_MANIFEST.md; exact application paths are src/components/site-header.tsx and src/app/globals.css.
- Updated header labels/links, removed redundant Products top-level destination, added mobile catalogue/seller menu entries and mobile quick navigation with search focus. Only currently functional demo destinations are presented.
- Self-review: no unsupported Offers, Account, Orders or Cart links; no false market selector; keyboard focus and aria attributes; close menu on navigation; safe-area and content padding. Search action focuses the existing input. No new dependency.
- Commits: 6f21deaf2fe69a374b2a9f45973733efe183fcf7, 1a2e9e38cc75b9c6f9daa8b4b96d7e885fa0e70, 41a21076c59a5c48cb6b7247da362ab03944760c, a6084f256eef313a4ecfa2805b2270a7140744da.
- CI run 46293986930 for the latest code commit is pending. Browser/responsive visual verification remains owner-side; no claim of browser-tested success.


## SHOP-DISCOVERY-2 — richer synthetic shop directory (2026-11-29)

- Re-read the owner roadmap, Marketplace Operating Blueprint §7 and CUS-01/CUS-04. Found the current directory showed only shop/seller names and a synthetic listing count; it did not expose location/address or public shop detail fields.
- Added exact-path approval to the manifest before application edits.
- Changed src/lib/sample-products.ts: each of the 45 synthetic shops now has an explicitly fictional demo address/location and description. Added a helper that derives category focus from that shop's published synthetic listings. Added dataset checks for fictional labels.
- Changed src/app/shops/page.tsx: search now includes shop, seller, address, location and description. Cards show seller, demo location/address, description, derived category focus and published synthetic listing count. Search, pagination, empty state and filtered catalogue link are preserved.
- Changed src/app/page.tsx: homepage shop cards show demo location and address, with a clear note that these are not real business or delivery addresses.
- Self-review: reviewed current source after commit; no real phone/hours/ratings/reviews/verified badges are invented; shop identity remains distinct from seller; no unsupported profile/onboarding/checkout routes added; search input remains bounded and React text rendering escapes values.
- GitHub Actions run 46294883207 passed install, lint, model tests, MongoDB integration, type-check and production build for the three-file shop detail code batch. Owner's Codespaces browser/responsive check remains pending.


## SHOP-DISCOVERY-3 — shop detail card readability (2026-11-29)

- Added a separate manifest-approved one-file styling batch in src/app/globals.css after self-review found existing shop tile styles were optimized for short teaser text.
- Added wrapping/readability rules for shop names, demo locations, addresses, descriptions and category focus; prevented avatar/arrow shrink; added mobile spacing and homepage snippet wrapping.
- Presentation only: no routes, data, dependencies or backend behavior changed. CI and owner-side visual check remain pending at this log entry.


## SHOP-DISCOVERY-4 — compact shop directory cards (2026-11-29)

- Owner shared a screenshot showing oversized/tall shop cards. Reviewed the exact current page, CSS and synthetic fixture.
- Removed repeated long generic description from card body; retained description in search. Cards now show name, seller, location, compact full demo address, up to two category focus entries and listing count/action.
- Shortened address label to `Demo address:` while preserving Unit, Test Trade Lane, Demo District, Demo City and India. Updated dataset validation to require that prefix.
- Reduced card padding/gaps and type size; category focus is limited to two lines; avatar and arrow remain stable. No backend, route, dependency or real shop data changes.
- Final head 70cb2bac3dbb1b84b42cf9fba947293638be6b3f CI pending at this log update; browser/responsive visual check pending in owner's Codespace.


SHOP-DISCOVERY-4 verification: final code head `70cb2bac3dbb1b84b42cf9fba947293638be6b3f` passed CI run `46295400348` (install, lint, model tests, MongoDB integration, type-check, build). Manifest paths are marked verified for CI only. Owner browser/responsive and accessibility review remains pending.


## A11Y-SHELL-1 — storefront accessibility baseline (2026-11-29)

- Added a skip-to-main-content link before the site header and a focusable shared content wrapper in `src/app/layout.tsx`.
- Added a semantic main landmark around homepage sections in `src/app/page.tsx`; the shared layout no longer wraps all route children in a main landmark, avoiding nested main landmarks on existing routes.
- Added visible focus styling, skip-link reveal-on-focus, 44px minimum targets for existing header/menu/mobile quick navigation, and header sizing adjustments for tablet and 320px layouts in `src/app/globals.css`. Existing reduced-motion rule retained.
- Reviewed three code diffs; no new dependencies/routes or marketplace functionality added. CI run `46296288773` for final CSS head is queued/in progress. Browser, keyboard-only, screen-reader, contrast and full responsive acceptance remain unverified.


## NAV-2 — storefront navigation registry and recursive category browser (2026-11-30)

- Re-read the full frontend specification Sections 1–4 and navigation specification Sections A–R before planning.
- Manifest authorization commits: e4dcf2867201fa76dead575fc9a9b124767cea29 (NAV-2 storefront registry/menu paths), c7b6d06a35de297274ecc54bc6a3814f1320d4dc (recursive category browser paths).
- Added the shared storefront registry and implemented-only filter. Unimplemented Offers, Account, Orders, Cart, Help and Market selector entries are retained with implemented=false and do not render.
- Updated header and footer to read supported navigation from the registry. Desktop shows Categories, All Shops, Brands and Sell on Manticore alongside search; mobile drawer exposes existing routes and bottom bar contains only Home, Categories and Search. Category chips are generated from the demo taxonomy fixture and scroll within the category row. No dead account/cart/order/seller/admin pages were introduced.
- Recursive category review found parent-child relationships were discarded in page data. Updated the page-data helper to retain the already validated tree with iterative copying and kept the flat list for compatibility. Updated the category page for root-family selection, direct-child drill-down, URL selection, breadcrumb path, back-to-parent and category-filtered catalogue links. No fixed depth cap was added; existing local DB opt-in, loopback /manticore guard and 1,000-node operational budget remain.
- CSS changes support the category row, mobile menu, three-item quick nav and category drill-down. Compact shop cards and fictional full address/location details were not changed.
- Self-review performed by re-fetching final changed code from GitHub. Reviewed registry filter, valid existing destinations, unique stable IDs within the implemented surfaces, header/footer shared registry usage, no hardcoded category-family array, deep category path handling and visible demo disclosures.
- Code commits in order: 61581b317d8dc64d282d98d0190b2e8aef969862, 0f065c9b96b541f46d9a4e9448f5efe57b854cf7, 4ec3b24600be7f0ec532205b2e309d33c0aad94b, 4ff49ce8a396b3c61822d7c69e9742eb9eac8ed9, 690ee7da64ce430699cf50c26384c62be5396058, 0926722da192edc771d945762258c3f1e48d679f, d3b71bff0838de849aedc0c505a15765d124ff21, 01838ee6d56fa0b0328bc171d25add38b2894534, 597c74c6209d5b8b0bbe1e4b3c6a54284630511e.
- Latest code head at this entry: 597c74c6209d5b8b0bbe1e4b3c6a54284630511e. GitHub combined status and commit workflow lookup did not return a NAV-2 run/check result; CI remains unverified, not passed. Owner Codespaces visual/keyboard/screen-reader checks remain pending.
- Separately checked A11Y-SHELL-1 run 46296288773; it passed all CI steps. This prior result is not NAV-2 verification.
- No local browser, seed, production DB, payment, seller, admin or live marketplace workflow was run or claimed.


## NAV-2E — taxonomy source alignment and logo registry follow-up (2026-11-30)

- Rechecked the header category row against the requirement that the menu and category browser use the same taxonomy source. The initial client-side fixture import would have been inconsistent when the existing local database category-read flag was enabled.
- Added the exact-path authorization in manifest commit 40d928ca370b6a206908e3423fa3d6f37018d95b before code changes.
- Updated the server root layout to obtain the existing guarded category page data and pass only root name/slug pairs to the header. Header category chips now use those roots, and the header/footer logo destinations and accessible names come from the navigation registry.
- Self-review: confirmed only public root category labels/slugs are passed to the client; existing local DB read remains opt-in and guarded to loopback MongoDB /manticore; synthetic fallback remains; no private data or new endpoint is introduced.
- Code commits: layout d79998d87456da358316a9a7ae6332576797450c; header 51e73f4f314f80c57e4dd12a1dfde90c178b8d48; footer 885171da98af5c339dd8b3bfd2183b502ed6dc82.
- NAV-2 CI remains unverified from available workflow/status results. Owner browser and accessibility checks remain pending.


NAV-2 category-chip self-review correction: root category chips initially linked directly to catalogue results, which would bypass child navigation for families with descendants. Changed them to the category browser URL with the selected category query parameter so families drill into their children and leaf categories show product types/listings. Commit e4785c174c13019f0d82f80a4043237947be8b7e. CI and browser acceptance remain pending.


## SHOP-DISCOVERY-5 — public synthetic shop profiles (2026-11-30)

### Scope
- Added `src/lib/server/services/shop-profile-data.ts`: server-only mock service; Zod-validated shop slug; deterministic fixture lookup; published-only listings; category focus and brand associations derived from the shop's listings.
- Added `src/app/shops/[slug]/page.tsx`: dedicated profile route with breadcrumb, seller/shop identity, demo location/address, description, category and brand filters, published listing catalogue and URL pagination.
- Updated `src/app/shops/page.tsx`: compact shop directory cards now link to their profile and preserve address/seller/location/focus/count details.
- Added `src/lib/server/services/shop-profile-data.test.ts` and included it in the existing `test:models` script in `package.json`.
- Updated `src/app/page.tsx`: homepage shop cards now link to profiles and outdated “profile not implemented” copy was corrected.
- Updated `src/app/products/[slug]/page.tsx`: shop name links to profile; product detail shows the fictional shop location and address.

### Self-review findings and fixes
- Found an over-escaped slug regex after the first test run. CI run 46299099725 failed at the expected known-shop lookup. Replaced the regex with the unambiguous `[0-9]{2}` digit class in commit 75e05c244d5a57e2fea3f7f3d4ae9658a0c1b450.
- The profile uses only existing fixture fields. No phone, hours, policies, offers, verification, ratings, or contact/follow/cart actions were invented. Draft/suspended listings are filtered out. Invalid/unknown slug uses the proper not-found route.
- All shop addresses remain visibly fictional; the page warns they are not real business or delivery addresses. Directory cards stay compact and do not repeat the long generic description.

### Verification
- CI run 46298982026 passed for the initial profile route commit only.
- CI run 46299099725 failed due to the slug validation defect above; this is recorded rather than hidden.
- Latest final code CI run 46299206198 was in progress when this entry was written. Lint/test/typecheck/build are not yet claimed as passing for the final code.
- Owner Codespace visual checks at 320, 375, 414, 768, 1024, 1280, 1440 and 1920px, keyboard flow and screen-reader checks remain pending.
- Code commits include service 75e05c244d5a57e2fea3f7f3d4ae9658a0c1b450, profile route 3bdea2714820baf2795a2c322a976a504e4911f5, directory link d3c346cbcd3046b6ad0902fabf9c5ea42b162325, homepage link 8678b4bbf328a5eb5faae8b421bff2faaa89e6d4 and product detail 4520db4a96611401d21014bc65845e086964af44. Test and package commits are 6f749975088750ac4499189fdfc2392d9e6c5e86, c83be9fd1aa721f03af3c66fdabda650753951d3 and 1faef55cd1589860b34ccec01732b8e1085833a6.


### Final code review correction
- CI run 46299206198 caught an unterminated JSX attribute in the product-detail price paragraph after the shop location block was inserted. Fixed the missing quote in commit 94eb12dc22a77d80d36197d9b0d618217acc070a.
- The service and model test suite passed CI run 46299108554 after correcting the shop slug pattern. The corrected full code-head run 46299358107 is still in progress; no final lint/typecheck/build claim is made until it completes.


### SHOP-DISCOVERY-5 final verification
GitHub Actions run 46299358107 passed on code commit 94eb12dc22a77d80d36197d9b0d618217acc070a. Confirmed green steps: install, lint, server model tests (including shop-profile tests), MongoDB integration, typecheck and production build. Manifest code paths are marked CI-verified. This is not a browser or accessibility sign-off; owner-side visual/responsive, keyboard and screen-reader review remains outstanding.


### SHOP-DISCOVERY-5B — touch target self-review
- Self-review identified shop-profile breadcrumbs, category/brand chips and some links under 44px. Added `min-h-11` (44px) to these interactive targets, including listing links and pagination.
- Changed only the already-authorized `src/app/shops/[slug]/page.tsx`; commit 96618bbd2e8745a2e67f3fb687f86a33e91f31ae.
- CI run 46299607305 is pending. Previous profile CI run 46299358107 passed before this refinement; do not treat the latest page commit as verified until its run passes.


## NAV-2F — recursive category child pagination (2026-11-30)

- Self-review found that the category browser rendered every direct child tile at once. Added 24-per-page pagination to the existing recursive category browser.
- Validates `childPage` with Zod; invalid/out-of-range values redirect to a canonical page. Category selection, breadcrumbs and back links reset to page 1. Pagination status is announced and previous/next controls meet 44px minimum height.
- No taxonomy depth limit, schema, dependency, route or API was added. Category traversal remains iterative; only the displayed sibling list is paginated.
- Exact code path: `src/app/categories/page.tsx`; commit 6bad62ecc95d5ab242a044cace2b2172351947c4.
- CI pending for this code commit; no verification claim yet.


### SHOP-DISCOVERY-5B verification result
CI run 46299607305 passed for the 44px profile touch-target refinement commit 96618bbd2e8745a2e67f3fb687f86a33e91f31ae. All CI stages succeeded; owner-side visual, keyboard and screen-reader review remains pending.


### NAV-2F final verification
GitHub Actions run 46299760133 passed on commit 6bad62ecc95d5ab242a044cace2b2172351947c4. Install, lint, model tests, MongoDB integration, typecheck and production build all succeeded. The category browser's recursive navigation and 24-item child pagination are CI-verified. Owner browser/accessibility checks remain pending.


## SEARCH-UX-1 — deterministic header search suggestions (2026-11-30)

### Implemented
- Server-only suggestion service ranks deterministic category, published product, shop and brand fixture matches.
- GET endpoint validates query with Zod, returns 400 for invalid query and safe 503 on service failure; response is no-store.
- Header has debounced fetch, typed results with valid route links, visible Demo badges for synthetic records, keyboard ArrowUp/Down/Enter/Escape behavior, and loading/empty/error/offline fallback states.
- CSS positions the panel within the viewport at mobile widths and provides 44px options, focus styling and reduced-motion behavior.
- Service test added to the existing model-test script; no dependency added.

### Self-review / CI
- Service test batch passed CI run 46300196668.
- Early header CI caught (1) React lint against synchronous state updates inside an effect, (2) ungrouped loading-state JSX and (3) duplicate test script entry. These were corrected in commits 50e6bbbd7e11587f2ff24093bad306aa71d9586d, 38d95b181d0881d638ca7bc5a897d7c78350f8c1 and a4973ca29d091dc38d8ceb893b3b949b30409e46.
- Current code head 50e6bbbd7e11587f2ff24093bad306aa71d9586d; CI run 46300450685 pending. No full verification claim until it completes.


### SEARCH-UX-1 final verification
GitHub Actions run 46300450685 passed on code commit 50e6bbbd7e11587f2ff24093bad306aa71d9586d. Install, lint, model tests (including search suggestion service tests), MongoDB integration, typecheck and production build all succeeded. Manifest paths are CI-verified. Browser/responsive, keyboard and screen-reader checks remain owner-side.


## CATALOGUE-UX-1 — separate search from filters; mobile nav bottom (2026-11-30)

### Implementation
- Search listings now has its own GET form and Search button. Current applied filters are carried as hidden fields so search does not discard them.
- Filter controls are in a separate collapsed "Filter catalogue" disclosure with Apply filters and Clear filters. The query is preserved when applying filters.
- "Category filter" is explicitly described as narrowing catalogue results; category cards remain for browsing/discovery.
- Found the mobile quick-nav was nested inside the sticky header with a backdrop-filter, which can create a containing block for fixed descendants. Moved it outside the header as a sibling and explicitly fixed it to viewport bottom; added scroll clearance and safe-area padding.
### Self-review / verification
- Reviewed query and filter state preservation and checked that the category dropdown is not duplicated in the search form.
- Found a type error in the earlier category-tree prop change (CI run 46300893599) and reverted that incomplete menu wiring. All Categories currently uses the implemented /categories route; the recursive mega-menu remains unfinished and is not claimed complete.
- Catalogue and mobile-nav changes are awaiting full CI and owner-side browser check. No claim that the user's local Codespace has been tested.


## HOME-UX-1 — remove redundant homepage category showcase (2026-11-30)

- Owner pointed out that the homepage still showed the large “BROWSE BY CATEGORY / Explore every side of the marketplace” section and confirmed it is not needed.
- Removed that entire category-tile section from `src/app/page.tsx`, including its category-only symbols/tones and unused `demoCategories` import.
- Kept the homepage hero and product/shop/brand discovery sections. Dedicated category browsing remains available through the header/mobile navigation and `/categories`; category filters and taxonomy data are unchanged.
- Self-review: fetched the updated homepage source and confirmed the homepage category section and its local references were removed. No other application file was changed in this batch.
- Code commit: `c2b86d4fbb85dbe7a8484633f1ba545ae9568f39`.
- CI status for the code commit was not surfaced by the GitHub status/workflow lookup; treat CI as pending until the Actions run is checked. Owner-side browser/mobile visual review is also pending. Do not claim verified yet.


## NAV-2G — remove redundant desktop category-family strip (owner correction, 2026-11-30)

- Owner screenshot showed the category-family strip still appearing across desktop below the main header and asked why it had been added.
- Explanation: it had been introduced as a category-family quick-browse row, but duplicated the main All Categories navigation and dedicated category browser. Owner explicitly did not want this additional PC/desktop section.
- Removed the strip markup from `src/components/site-header.tsx`; removed the category-root fetch/pass from `src/app/layout.tsx`; removed obsolete strip CSS from `src/app/globals.css`; removed the unused `header-category-row` surface/item from `src/lib/navigation/registry.ts`.
- Kept the main header's **All Categories** link, existing category page, mobile drawer and mobile bottom navigation. No category taxonomy or category-filter behavior was removed.
- Self-review: fetched the current header and confirmed no `category-family-row` markup remains; fetched layout and confirmed the category-only server fetch/prop is removed; confirmed CSS and registry have no category-family row references. The main navigation registry still has the All Categories item.
- Code commits: `5d8b8ffb629558a407d2c9d3c806b3c72207331a`, `c52acbb1c67532345f88b0817ddedfd77fc6da4a`, `b46b7efbf42ff40342a9b2d929e6dd58a198f3eb`, `606e3923e5aa6ed5cb7b9dcfe150f5b2ba1f7ab1`.
- GitHub CI status was not surfaced for the latest code commit; do not claim CI passed. Owner-side desktop/mobile browser check remains pending.


## CATALOGUE-UX-2 — compact catalogue search and filter icons (owner screenshot correction, 2026-11-30)

- Owner screenshot showed the search form taking a large card with a full-width Search button and the filters taking a second large “Filter catalogue” card. Owner clarified that a search symbol at the right of the text field and a filter symbol immediately outside the field are sufficient.
- Updated `src/app/products/page.tsx`: removed the large “Search listings” label and text Search button; search now uses a compact input with an accessible search-icon submit button at the right. Replaced the large filter summary title/helper/plus card with an accessible funnel-icon `<details>` summary immediately beside the search field. Clicking the funnel opens the existing optional filter controls.
- Updated `src/app/globals.css`: search/filter share one compact toolbar; no full-width stacked search button; filter disclosure uses a small icon control and opens the filter form below. Mobile uses the same compact inline toolbar. Existing mobile bottom-nav pinning rules are retained.
- Preserved hidden query/filter values, the existing category filter label, result/pagination behavior, and all filter fields. No category data or category browsing was removed.
- Self-review: fetched the updated page and CSS; confirmed the large “Filter catalogue” summary is absent, the icon submit/filter controls exist, and the old mobile stacked-search layout is gone. Existing forms remain GET forms to `/products`.
- Code commits: `8176f6e2aad940043e3cadad72098c02f8c3dcaf`, `aeda4cea1ed4621e78a5f382c0afae89f0ef1834`.
- GitHub CI status was not surfaced for the latest application commit; do not claim CI passed. Owner-side desktop/mobile browser check remains pending.

- Follow-up self-review positioned the expanded filter form as an anchored dropdown below the funnel icon so it does not widen the toolbar's grid column; latest CSS commit `6f17264438d368e62e42efd147e15afd8e7dd068`.


## HOME-UX-4 — rethink and redesign Manticore homepage (owner correction, 2026-11-30)

- Owner corrected the previous interpretation: “direct products view/no decorative banners” did not mean redirect `/` to `/products`. The homepage is required by the product blueprint to remain Manticore's primary discovery hub.
- Superseded the approved-but-not-implemented HOME-UX-3 root redirect proposal in `docs/PROJECT_MANIFEST.md`. No redirect was added; `src/app/products/page.tsx` and its breadcrumb were left unchanged.
- Rebuilt `src/app/page.tsx` as a concise marketplace discovery page: small brand/introduction and truthful demo notice; product listings appear before category shortcuts; category shortcuts use the existing guarded category data and link to the recursive category browser; product cards link to product details; demo shops link to existing shop pages; brands link to filtered catalogue results.
- Removed the oversized abstract hero illustration, homepage category tile grid, default seller-promotion banner, decorative shop/brand tile layouts and any implication of a live campaign. No campaign banner is shown because an admin homepage/experience manager is not implemented.
- Updated `src/components/product-card.tsx` to remove the inert heart/favourite affordance and promotional “MANTICORE FIND” overlay. Kept the product detail link, name, shop and demo price.
- Updated `src/app/globals.css` with compact responsive homepage layout; removed old hero-art, category-tile, campaign-banner and inert-favourite selectors. Existing shared header, product card, catalogue, category browser and mobile bottom-navigation styles remain.
- Data honesty: current products, shops, brands and prices are synthetic fixtures and are explicitly labeled. The page does not claim best-selling/popular, verified seller, real stock or live offer status. All categories and complete directories remain available through existing destinations.
- Self-review: fetched current homepage/card/CSS and confirmed (a) no root redirect, (b) products render before category shortcuts, (c) category source uses the existing guarded service, (d) old hero/banner/category-grid CSS selectors are absent, and (e) inert favourite control is absent. Latest application code commit: `5972096a4310486f915db96180f1461ff059813f`.
- CI status lookup for the latest code commit returned no surfaced status/workflow run. Do not claim CI passed. Owner-side live preview, desktop/mobile visual, keyboard and accessibility checks remain pending.

- Final self-review refinement: homepage now displays 12 in-stock published synthetic listings selected across category families (rather than only the four-item starter selection), before category shortcuts. Header/drawer seller links to the removed `#seller-interest` CTA were marked unimplemented and are hidden until seller onboarding has a real destination. Latest application code commit: `2b0def564781ed32e8873e3d6393e28387468307`; registry correction: `a191201dee5c27f6f3e9be8cce0435e86980a64f`.


## NAV-2G — recursive category mega-menu (2026-11-30)
- Implemented approved paths: `src/lib/navigation/registry.ts`, `src/app/layout.tsx`, `src/components/site-header.tsx`, `src/components/category-mega-menu.tsx`, `src/app/globals.css`.
- Header/layout now pass the guarded category tree and compact product-type labels. Menu actions are wired for desktop All Categories, mobile drawer All Categories and bottom Categories; the duplicate desktop Search action is disabled.
- Menu supports family selection, nested category drill-down without a fixed depth, breadcrumbs, back, leaf category links, view-all-family and browse-all. Synthetic flat categories show visibly labeled product-type suggestions. No fabricated imagery or category hierarchy added.
- Self-review caught and fixed a bundle issue before finalizing: the client menu no longer imports the full sample-products fixture; only compact category-slug/item labels are passed from the server.
- Modal focus behavior and keyboard controls were implemented and compared with WAI-ARIA APG modal dialog guidance. CSS provides compact desktop and full-screen mobile panel, scrolling, 44px controls and focus styles.
- Latest code commit: `1888f24cafb7272d6c1e029732ea92ea7424b11c`. Latest manifest commit: `5733707474bc26c5fd6e1a66d6765231d3a4b642`.
- GitHub CI/status lookup did not return a run. CI and owner browser/responsive/accessibility checks are pending; no verification claim.


## NAV-2H — hidden planned menu architecture (2026-11-30)
- Expanded `src/lib/navigation/registry.ts` with distinct Account, Seller Portal, Admin Control Center and footer utility surfaces. Added stable planned entries and group metadata for 11 account destinations, 12 seller modules, 31 core admin modules plus conditional Wallet administration, and footer Shop/Sell/Support/Legal.
- Added registry-vs-visible accessors and parent-group visibility filtering. Planned account/seller/admin/footer utility destinations remain unimplemented and hidden. Offers remains hidden even if active because the destination itself is not implemented.
- Added `src/lib/navigation/registry.test.ts` for ID uniqueness, module/group counts, hidden entries, role/condition checks and preservation of current storefront links. Updated `package.json` test:models command; no dependency or lockfile change.
- Self-review caught and corrected temporal-order access constants, an optional wallet row's metadata, and the offers visibility rule before final documentation. Final static registry check: 113 unique IDs, no duplicate IDs or malformed records.
- Latest registry code commit `a088f6fee1e8`; latest test commit `bfe18f9fada8`; package test command commit `a445ed1bba46`. Manifest authorization/status commit `d55e8c99e8c8`.
- CI/status lookup returned no run. Tests and full build are pending; no CI success claimed.


## NAV-2G owner correction — remove modal category explorer (2026-11-30)
- Owner said the previous category navigation was better and the full-screen modal was unnecessary. Reverted the interaction instead of adding more polish to an unwanted feature.
- Removed `src/components/category-mega-menu.tsx`; stripped modal state/handlers from `src/components/site-header.tsx`; removed modal-only category tree/product-type loading from `src/app/layout.tsx`; deleted modal CSS from `src/app/globals.css`.
- Restored the All Categories/Categories registry entries to direct `/categories` links. The existing category page remains in place.
- Search and filters remain distinct; no large modal/overlay or extra category-card showcase is added.
- Self-review checked changed files and registry destinations; no modal references remain in header/layout/CSS. CI and owner browser check are pending.


## BRAND-DISCOVERY-1 — category-aware brand browsing (2026-11-30)
- Owner requested brands differentiated by product category so a buyer searching/browsing footwear can see footwear brands rather than an unrelated global brand list.
- Added `/brands` category-first directory; category-scoped brand search and listing counts are based on published synthetic listings. Selecting a brand links to the catalogue with both category and brand filters.
- Brand fixture assignment now maps five synthetic brands to each category. Updated header/drawer/footer navigation and replaced homepage's mixed brand tiles with a category-directory entry.
- Catalogue Brand filter now narrows based on the selected Category and ignores mismatched brand slugs.
- Added category-brand fixture tests and included them in `npm run test:models`.
- Reviewed committed diffs and route/filter wiring. No actual brand names or relationships are fabricated. CI/status lookup returned no run; verification pending.


### BRAND-DISCOVERY-1 search-term refinement
- Brand dropdown options now derive from matching published listings for the current query, with category+query combined when a category is selected. A search such as “shoes” therefore narrows brand choices to the shoe-related demo listings even before the user applies an explicit category filter.
- Latest code commit: `63cdc97c9ab0813b98caf0d83d4c38508a040e65`; verification pending.


## BRAND-DISCOVERY-2 — Browse Brands visual redesign (2026-11-30)
- Owner asked for Browse Brands to resemble the category browsing experience shown in their screenshots, or improve on it.
- Redesigned the directory with a category-first title and description, selectable category chips, category overview cards, selected-category brand cards, compact brand search, listing counts and category-preserving product links.
- Category associations continue to come from published synthetic listings. Brand marks are synthetic numeric identifiers, not fabricated logos. The page avoids a large decorative hero and does not display an unrelated global brand list.
- Added responsive 3/2/1-column card grids, horizontal category chips on mobile, keyboard focus visibility and reduced-motion support.
- Static review completed; no CI result returned for latest style commit `fc967b8fda48`. Tests/lint/typecheck/build and owner browser check remain pending.


### MOBILE-DRAWER-UX-1 — redundant catalogue link removed
- Removed only the mobile drawer “Browse catalogue” entry. Kept the product catalogue route and search/filter functionality.
- Code commit: `9e9fe4e0eddc482a7ee6960925ea44a56ed7a811`; CI/browser verification pending.


## HOME-BRAND-FLOW-1 — homepage brand-category path
- Added the actual category selector to homepage Browse by brands; category counts come from distinct brand slugs on published demo listings, not hardcoded counts.
- Flow: `/` → `/brands?category=<slug>` → category-specific brand cards → `/products?category=<slug>&brand=<slug>` → product detail.
- Changed `src/app/page.tsx` and `src/app/globals.css` only. No routes, APIs, dependencies, real brand claims or banners added.
- Code commits: `c2d54294ca2651f1b36f8c6d592433cd806d5c6b`, `a26d3c9bf8198cdad973935888e225bb2b58b62f`. CI and browser verification pending.


## HOME-BRAND-FLOW-2 — dedicated brand product catalogue (2026-11-30)
- Owner clarified that two catalogue-like pages are required: first a category-scoped brand catalogue, then a brand-specific product catalogue.
- Homepage now links into category → brands; /brands lists brands for the chosen category; brand cards navigate to /brands/[slug]?category=...; the new route displays only that brand's products, with optional category, search, sort and pagination. Product cards link to product details.
- Removed the duplicate generic “Browse categories” shortcut section from homepage; kept the dedicated category browser and compact brand-category selector.
- Test coverage extended to verify brand-only and category+brand filtering returns no other brand/category records. Existing npm run test:models already includes the test file; no dependency changes.
- Latest code commit: bbea5b02740245d96b522486eced73a6b6f15bfc. Static review performed. CI status and owner browser/responsive check not confirmed.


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


### Brand catalogue lint correction
- First `/brands` layout commit had one lint error for an unescaped apostrophe in JSX copy; corrected to the HTML entity in `src/app/brands/page.tsx` at commit `1d42bbc56d794009ddaea9884c778ca609652c07`.
- CI for the correction is pending; the earlier failure was lint only and prevented typecheck/build from running. No claim of successful validation until the new run completes.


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



## DYNAMIC-STOREFRONT-REQ-1 — requirements-only update (2026-11-30)

## RECENTLY-VIEWED-1 — browser-local demo history (2026-11-30)
- Manifest-approved exact paths: src/components/recently-viewed-products.tsx, src/app/products/[slug]/page.tsx, src/app/page.tsx.
- Added demo-only local browser history with 8-item cap, 30-day retention, deduplication, validation, safe localStorage failure handling and clear-history control; integrated on published synthetic product detail and homepage.
- Self-review: checked GitHub diff; storage parser bounds raw payload and array processing, validates product slug/art, and uses only internal product links. No auth, cross-device sync, analytics, live prices/stock, purchase or provider added.
- Latest code commit dfe332b3e38e1b30e6ca2018118946f2dfcae8ca. CI in progress; browser acceptance pending.
- Owner supplied a 30-feature dynamic storefront inventory and requested requirements update.
- Added Section 71 to docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md; cross-referenced docs/PROJECT_SPEC.md, docs/DEPENDENCY_MAP.md, docs/PROJECT_MANIFEST.md, docs/MASTER_STATE.md and docs/REQUIREMENTS_TRACEABILITY.md.
- Recorded all 30 feature requirements, Admin configuration lifecycle, server-side feature flags, independent homepage section controls, source-of-truth/privacy safeguards, dependencies and acceptance criteria.
- Scope: documentation only. No code, route, dependency, provider selection or activation. Requirements are not implementation evidence; no feature status was promoted.


## RECENTLY-VIEWED-1 final CI evidence — 2026-11-30
- Rechecked main head `1e61ce1b49bd54d9c8611066e6599ec7ed06f676` and GitHub Actions run 46314339422.
- Full workflow passed: Node 24/Compose validation, install, lint, model/unit tests (including recently-viewed history), MongoDB category persistence/service integration, type-check and production build.
- Corrected the earlier “CI pending” notes for this batch. No local Codespace browser was accessed; owner visual/responsive/keyboard/screen-reader acceptance remains outstanding.
- The current recently-viewed implementation is demo-only. Predictive search already exists over deterministic synthetic fixtures. No additional Section 71 feature is promoted to implemented.


## RELATED-DEMO-LISTINGS-1 — category discovery on product detail (2026-11-30)
- Approved exact paths in `docs/PROJECT_MANIFEST.md` before implementation.
- Batch A: added pure deterministic selector, five behavior tests, and registered the test in existing `test:models` script; no dependencies or lockfile changes.
- Batch B: added a four-card “Explore more in this category” section to the existing product detail page using ProductCard and existing category URL.
- Self-review checked published-only/category filtering, current listing exclusion, same-brand preference, deterministic ordering, result cap, empty category, no fake relevance/social proof, internal links, existing styles and unchanged product detail/purchase behavior.
- Code commit `2709932861596edc916d30022ede85d32b57af70`; CI run 46314783888 passed install, lint, model tests, MongoDB integration, type-check and build. Browser visual/accessibility acceptance is still owner-side.

## RELATED-DEMO-LISTINGS-1 implementation and CI — 2026-11-30
- Manifest approved exact paths before implementation. Batch A: `src/lib/related-demo-listings.ts`, `src/lib/related-demo-listings.test.ts`, `package.json`. Batch B: `src/app/products/[slug]/page.tsx`.
- Self-review: helper is pure and deterministic; only published same-category synthetic listings qualify; current item excluded; same demo brand preferred without relevance claims; results bounded; existing ProductCard and routes reused; no dependency, API, CSS or purchase action added.
- GitHub Actions run 46314783888 passed on exact head `2709932861596edc916d30022ede85d32b57af70`: lint, server tests, MongoDB category persistence/service, type-check and production build.
- Owner-side browser/mobile/keyboard/screen-reader review remains pending. This is demo catalogue navigation only.


## DEMO-VARIANT-SELECT-1 — final CI evidence (2026-11-30)
- Implementation head: `3e34ee0c9bd4ad18f99a3a7ab8256c15e9e2d8d4`; UX correction commits: `31fb8c8389a5` (touch target sizing) and `d21ee93ab5e8` (reset selection per listing).
- Latest main head: `d21ee93ab5e841b55c9ad705c173dba1a4672f7a`. GitHub Actions run [46315088885](https://github.com/anshumansukhija-design/Manticore/actions/runs/46315088885) passed on that exact head: lint, type-check and production build.
- Self-review covered helper validation, tests, selector semantics, touch target and product-key reset. Owner browser/responsive/accessibility acceptance remains pending; no purchase/stock behavior added.

## DEMO-WISHLIST-1 — final CI evidence (2026-11-30)
- Manifest approved exact paths before implementation. Batch A: `src/lib/demo-wishlist.ts`, `src/lib/demo-wishlist.test.ts`, `package.json`; Batch B: `src/components/demo-wishlist.tsx`, `src/app/products/[slug]/page.tsx`, `src/app/page.tsx`.
- Added bounded, versioned browser-local wishlist parsing/toggle/clear; unit tests for malformed/missing/oversized storage, invalid records, dedupe, caps and add/remove. Integrated accessible product detail add/remove toggle and homepage saved-list/clear section.
- Self-review: snapshots contain no price/stock/account/contact/location; storage errors do not break in-session interaction; saved links are internal; no new route/API/dependency, account sync, live catalogue, purchase, cart or checkout behavior. Synthetic/demo disclosure retained.
- Initial UI CI attempts failed React lint because effect-driven state updates were synchronous. Fixed by deferring storage-effect updates and rechecked the final diff.
- Final code head `01fe6be38caa18511ae846865e8a5301d0507755`; GitHub Actions run [46315910093](https://github.com/anshumansukhija-design/Manticore/actions/runs/46315910093) passed exact-head install, lint, server tests, MongoDB integration, type-check and production build.
- Owner-side browser/mobile/keyboard/screen-reader acceptance remains pending. This is not a production account wishlist, alerts, or dynamic wishlist-based merchandising.


## NAV-DISPLAY-1–4 final CI verification — 2026-11-30
- Current `main` at verification: `0b7d4ca41270898094310adadc9a297400cc0007`.
- GitHub Actions run [46316237438](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316237438) completed successfully on that exact repository head. The full workflow passed dependency install, lint, server/model tests, MongoDB category integration, type-check and production build. This verifies the committed menu renderer, customer mobile drawer/bottom navigation, footer menu rendering and mobile Market/Offers menu tests included in that head.
- This is automated CI evidence only. Owner-side browser/responsive/touch/keyboard/screen-reader review remains pending. Cart, Account, Market and unfinished menu destinations remain disabled/Coming soon; no seller/admin portal or authorization was added. Do not infer live functionality from menu visibility.


## DEMO-WISHLIST-HEADER-COUNT-1 — final CI verification (2026-11-30)
- Implementation is on exact code head `303e2c865b44f9855975f5d2eafa20d21eecf253`; the six commits from `99e344c9dbf964ba15f8ac544b6a878d900a57c8` touched only the three manifest-approved paths: `src/lib/demo-wishlist.ts`, `src/components/demo-wishlist.tsx`, and `src/components/site-header.tsx`.
- GitHub Actions run [46316898514](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316898514) passed on exact head `303e2c865b44f9855975f5d2eafa20d21eecf253`: Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Header count uses validated browser-local wishlist snapshots; same-tab custom event and cross-tab storage event update the count. Invalid event payloads fall back to storage; homepage anchor scrolls after hydration. No fake cart count or account sync.
- Static self-review completed. Owner browser/mobile/keyboard/screen-reader acceptance remains pending; no browser test is claimed.


## DEMO-CONTINUE-SHOPPING-HEADER-1 — 2026-11-30
- Approved exact paths: `src/lib/recently-viewed-history.ts`, `src/components/recently-viewed-products.tsx`, `src/components/site-header.tsx`.
- Code commit `d16ee81ad446e17f183cb5f67f59de9827fea892` passed exact-head GitHub Actions run [46317459112](https://github.com/anshumansukhija-design/Manticore/actions/runs/46317459112): install, lint, model tests, MongoDB integration, type-check and production build.
- Self-review: validated history count; same-tab custom event and cross-tab storage event; stable section anchor and hydration-aware anchor scroll; compact mobile header link; no count notification when persistence fails; no cart/account/personalization claims.
- Owner browser/mobile/keyboard/screen-reader acceptance is still pending. No browser test is claimed.


## DEMO-CONTINUE-SHOPPING-HEADER-1 documentation CI — 2026-11-30
- Documentation/evidence commit `c3872629c279c0356e85e172b5b111e38aad675b` passed exact-head GitHub Actions run [46317674685](https://github.com/anshumansukhija-design/Manticore/actions/runs/46317674685): lint, server tests, MongoDB integration, type-check and production build.
- Docs CI is green. Owner browser/mobile/accessibility review remains an outstanding acceptance item.


## WISHLIST-PAGE-1 — 2026-11-30
- Approved Batch A implemented: shared validated browser-local wishlist view now supports standalone \`/wishlist\`, saved listing links, empty state, individual removal and clear-all; shared ProductCard has an accessible save/remove toggle.
- Batch A exact code head \`66b0017717fc914f7c460455ae89e2c22fb93879\` passed GitHub Actions run [46318438033](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318438033): install, lint, model/server tests, MongoDB integration, type-check and production build.
- Approved Batch B implemented: header wishlist count/shortcut targets \`/wishlist\` at zero and nonzero; public Wishlist destinations added to mobile drawer and footer discovery. Account-specific wishlist remains gated/unimplemented.
- Batch B exact code head \`f7c9bf5adf443928f8da333dcc75836abc070395\` passed GitHub Actions run [46318601618](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318601618).
- Static self-review: exact approved paths only per batch; local snapshot contains no price/stock; product navigation is not nested inside save button; clear/remove notify same-tab and storage listeners; empty and error states disclose local demo limitations.
- Outstanding owner browser checks: save/remove from multiple product cards; product detail save; saved page, empty state, clear and reload; storage disabled/corrupt; desktop/mobile responsive layout; keyboard/touch targets and screen-reader labels. No browser tests were run by assistant.


## WISHLIST-PAGE-1 documentation verification closure
- Documentation/evidence commit \`2d922bd325f70807d1666063a37b155a2f9234e0\` passed GitHub Actions run [46318810743](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318810743) on that exact head: install, lint, server/model tests, MongoDB integration, type-check and production build.
- This confirms the wishlist implementation and owner-pending manual QA status were recorded in the project controls. Browser acceptance remains pending.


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


## WISHLIST-AND-MOBILE-SEARCH-UX-2 — 2026-11-30
- Manifest exact-path approval was recorded before code changes. Code paths: `src/app/globals.css`, `src/components/demo-wishlist.tsx`, `src/app/products/[slug]/page.tsx`.
- Refined the product-card heart to remove the enclosing circle/surface while preserving the button's accessible state and minimum touch target; moved mobile search to a lower full-width row; moved and redesigned product-detail save action beside the price.
- Self-review inspected the exact compare diff and caught/corrected a first-pass placement issue so the detail toggle is actually beside the price, not left in the variants section.
- Final code head `a6e95138de7f1bbd44c9c2a9000b899d51153549` passed GitHub Actions run [46321102498](https://github.com/anshumansukhija-design/Manticore/actions/runs/46321102498): Compose validation, install, lint, model/server tests, MongoDB integration, type-check and production build.
- Browser visual/responsive/accessibility review remains owner-pending; no local site or browser acceptance is claimed.


## PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-1 — refinement batch (2026-11-30)
- Applied exact-path manifest authorization to `src/app/globals.css` only: moved product-card heart to 1px top/right inset and changed product detail price-heart row from distributed alignment to compact adjacent alignment (18px gap). Existing detail icon-only control and disabled Add to cart placeholder remain in the already-approved component/page implementation.
- Self-review of compare confirmed exactly one CSS file changed and no wishlist persistence or cart functionality was altered.
- Code head `bcf25a76b779e15216a967ce40bd352966afaf01` passed exact-head GitHub Actions run [46321925033](https://github.com/anshumansukhija-design/Manticore): Compose validation, install, lint, server/model tests, MongoDB integration, type-check and build.
- The preceding run on parent commit `dba276fe45268b9ae78b66b387a2fcc5c8320aff` failed during container initialization; retry on the final code head initialized successfully and passed. Owner browser visual/accessibility review remains pending.


## PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-2 — far-right heart alignment (2026-11-30)
- Owner clarified that the product-detail wishlist heart should sit at the far-right edge of the price row, not immediately beside the amount.
- Updated only `src/app/globals.css`: `.product-price-wishlist-row` now uses `justify-content: space-between` and `width: 100%`; price remains left-aligned, the icon-only heart is flush right within the purchase-summary row, and the disabled “Add to cart — Coming soon” remains below.
- Exact code commit `27c9c5aa9b618eacb4bacf4607ff362e0b3175ac` passed GitHub Actions run [46322572313](https://github.com/anshumansukhija-design/Manticore/actions/runs/46322572313) on the exact head. No wishlist behavior, cart functionality, data, or local browser state was changed.
- Owner visual/responsive/touch/keyboard/screen-reader confirmation remains pending; no local browser update or visual test is claimed.


## CATALOGUE-IDENTITY-1 — canonical product and listing models (2026-11-30)
- **Approval:** Exact code paths recorded in `docs/PROJECT_MANIFEST.md` before implementation; 3-file code batch.
- **Changed paths:** `src/lib/server/models/catalogue.ts`, `src/lib/server/models/catalogue.test.ts`, `package.json`.
- **Implementation:** Separate canonical Product and seller-specific Listing schemas; strict fields; draft defaults; category/product/seller/shop references; unique slug and shop-scoped SKU indexes; integer minor-unit price with explicit ISO currency; no stock or public publication.
- **Self-review:** Confirmed Product cannot accept seller/offer fields and Listing cannot accept canonical product name; model tests cover validation and index declarations. No migration, API, route, seller/shop ownership enforcement or synthetic fixture changes.
- **Verification:** Commit `96b019af25da817f2c3e509e48f606e120ec38fb`; exact-head GitHub Actions run [46323305787](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323305787) passed Compose, install, lint, server/model tests, MongoDB category integration, type-check and build.
- **Limitations:** No local DB/browser work claimed. Database index creation, seller/shop models, listing service/moderation, inventory, variants, API and public database-backed assortment remain future stages.


## SELLER-SHOP-IDENTITY-1 — seller profile and shop identity models (2026-11-30)
- **Approval:** Exact code paths recorded in `docs/PROJECT_MANIFEST.md` before implementation; three-file code batch.
- **Changed paths:** `src/lib/server/models/seller-shop.ts`, `src/lib/server/models/seller-shop.test.ts`, `package.json`.
- **Implementation:** Strict, timestamped SellerProfile and Shop schemas; unique normalized slugs; one Shop references one SellerProfile; draft-first statuses; seven deterministic tests registered in existing model test script.
- **Self-review:** No owner account/user ID or auth provider assumed; no PII/KYC/payout fields; strict schemas reject unknown fields. Confirmed future service must enforce Shop.sellerId ↔ Listing.sellerId/shopId consistency and server authorization. No route/service/API/seed/migration/index deployment.
- **Verification:** Code commit `cdc9ba31db584f0cfdfa6480aedfe085ab298925`; exact-head GitHub Actions run [46323703189](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323703189) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build. Approval commit `ea2bcbc7444b0d851b96280da0c3b0d0037cda46` passed [46323653863](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323653863).
- **Limitations:** No local DB/browser work claimed; no seller onboarding or production shop/listing behavior.


## PRODUCT-VARIANT-IDENTITY-1 — canonical product variant model (2026-11-30)
- **Approval:** Exact two code paths were recorded in `docs/PROJECT_MANIFEST.md` before implementation.
- **Changed paths:** `src/lib/server/models/catalogue.ts`, `src/lib/server/models/catalogue.test.ts`.
- **Implementation:** Strict canonical ProductVariant model, normalized variantKey, descriptive key/value attributes, draft-first status and unique product/key index declaration; Listing.variantId is optional. ProductVariant contains no seller SKU, price, currency, inventory or purchase state.
- **Self-review:** Confirmed backward-compatible product-level Listing, strict boundary, required-field/key/attribute validation, index declaration and cross-document validation explicitly left for the future authorized service. No route, service, API, migration/index deployment, seed or UI was added.
- **Verification:** Code commit `376c99fee5af0babdf40da1205c96f57c92adece`; exact-head GitHub Actions run [46324125819](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324125819) passed Compose, install, lint, server/model tests, MongoDB integration, type-check and production build.
- **Limitations:** No local DB/browser acceptance or real product variants were created. Inventory, seller portal, buyer selector and purchase flows remain unimplemented.


## BRAND-IDENTITY-1 — canonical brand model (2026-11-30)
- **Approval:** Exact three code paths recorded in `docs/PROJECT_MANIFEST.md` before implementation; approval CI [46324406061](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324406061) passed.
- **Changed paths:** `src/lib/server/models/brand.ts`, `src/lib/server/models/catalogue.ts`, `src/lib/server/models/catalogue.test.ts`.
- **Implementation:** Strict, timestamped canonical Brand; normalized unique slug; optional category references; draft-first status; optional Product.brandId; unbranded products remain valid.
- **Self-review:** Confirmed no seller/verification fields, no authenticity claim, strict unknown-field rejection, duplicate category-reference validation and optional product reference. No API, route, seed, migration/index deployment, admin/public brand workflow or UI was added.
- **Verification:** Code commit `4ffa39cf7b5ed68ea42328dcf71fc393a6a458b4`; exact-head GitHub Actions run [46324566201](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324566201) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- **Limitations:** No local DB/browser acceptance or real brand records were created. Brand verification, product moderation, seller authorization, public brand discovery and production catalogue remain unimplemented.


## CATEGORY-ATTRIBUTE-SET-1 — versioned category attribute schema (2026-11-30)
- **Approval:** Exact two code paths recorded in `docs/PROJECT_MANIFEST.md` before implementation; approval CI [46324781186](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324781186) passed.
- **Changed paths:** `src/lib/server/models/category-attributes.ts`, `src/lib/server/models/category.test.ts`.
- **Implementation:** Strict, timestamped versioned CategoryAttributeSet; typed embedded attributes; normalized unique keys; enum value/type and unit validation; draft-first status; unique category/version index declaration. Existing `npm run test:models` already includes the extended category test file.
- **Self-review:** Confirmed no product/listing values, UI, admin, service/API, migration/index deployment, seed or activation. Future product service must validate values against approved version; approved-version immutability is not enforced by schema alone.
- **Verification:** Code commit `13e814b1e75e5183ddeb9a66251628a1370504ec`; exact-head GitHub Actions run [46324953802](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324953802) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- **Limitations:** No local DB/browser acceptance or actual attribute values were created. Product attribute editing, admin taxonomy and search facets remain unimplemented.


## PRODUCT-ATTRIBUTE-VALUE-1 — typed product attribute values (2026-11-30)
- **Approval:** Exact two code paths recorded in `docs/PROJECT_MANIFEST.md` before implementation; approval CI [46325181983](https://github.com/anshumansukhija-design/Manticore/actions/runs/46325181983) passed.
- **Changed paths:** `src/lib/server/models/catalogue.ts`, `src/lib/server/models/catalogue.test.ts`.
- **Implementation:** Product optional CategoryAttributeSet ID/version and strict typed attribute values; normalized unique keys; exactly one matching value field; values require set/version; existing products without attributes remain valid.
- **Self-review:** Confirmed finite numeric values, non-empty text/enum, false boolean handling, strict nested fields and explicit service-level cross-reference limits. No UI, API, seed, migration/index deployment or fixture change.
- **Verification:** Code commit `c399642ce0ea30e5e32d18e6fd4b82b919f55dee`; exact-head GitHub Actions run [46325355429](https://github.com/anshumansukhija-design/Manticore/actions/runs/46325355429) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- **Limitations:** No local DB/browser acceptance or product attribute records were created. Product service, seller auth, attribute-set lookup/validation, product forms and search facets remain unimplemented.


## LISTING-ELIGIBILITY-1 — cross-model listing eligibility validator (2026-11-30)
- **Approval:** Exact three paths recorded in `docs/PROJECT_MANIFEST.md` before implementation; approval CI [46325597429](https://github.com/anshumansukhija-design/Manticore/actions/runs/46325597429) passed.
- **Changed paths:** `src/lib/server/services/listing-eligibility.ts`, `src/lib/server/services/listing-eligibility.test.ts`, `package.json`.
- **Implementation:** Pure fail-closed evaluator returns stable reasons; validates status and cross-references for listing/product/category/seller/shop and optional brand/attribute-set/variant. Registered unit test in existing model test script.
- **Self-review:** Removed unused type, tightened test reason typing, verified exact-path diff. Function performs no database access, auth, mutation, publication or seller permission; caller must provide exact loaded snapshots.
- **Verification:** Code commit `8594ed4f3de8c886ca65b1e1d5739e2f8502d987`; exact-head GitHub Actions run [46325827594](https://github.com/anshumansukhija-design/Manticore/actions/runs/46325827594) passed Compose, install, lint, server/model tests, MongoDB integration, type-check and build.
- **Limitations:** No local DB/browser acceptance or live catalogue records. Public query, seller auth/write service, API/routes, migration/index deployment and storefront integration remain unimplemented.


## PUBLIC-LISTING-READ-1 — public listing detail query (2026-11-30)
- **Approval:** Exact three paths recorded in `docs/PROJECT_MANIFEST.md` before implementation; approval CI [46326205694](https://github.com/anshumansukhija-design/Manticore/actions/runs/46326205694) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, `package.json`.
- **Implementation:** Read-only listing-by-ID query, exact reference loading, eligibility enforcement and sanitized public DTO; registered integration test. Test database guard is loopback-only and database-specific.
- **Self-review/CI fixes:** First exact code CI failed type-check for implicit-any projection callbacks; explicit callback types added. Integration then failed because fixture slugs were unique but assertions expected fixed slugs; assertions now use the same suffix helper. The first integration test used fixed slugs; final fixtures are per-run unique. No private seller SKU/ID in public DTO.
- **Verification:** Final commit `b4a9570607e02290c7f60f64a53e124580528579`; exact-head GitHub Actions run [46326714635](https://github.com/anshumansukhija-design/Manticore/actions/runs/46326714635) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- **Limitations:** No route/UI, list/search/pagination, seller write service, auth/RBAC, migration/index deployment, production records or local browser acceptance.


## PUBLIC-PRODUCT-OFFERS-1 — product slug eligible-offer aggregation (2026-11-30)
- **Approval:** Exact two paths recorded in `docs/PROJECT_MANIFEST.md` before implementation; approval CI [46327110097](https://github.com/anshumansukhija-design/Manticore/actions/runs/46327110097) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`.
- **Implementation:** Approved Product slug lookup; active candidate Listings; reused public detail and eligibility; deterministic price/ID sort; bounded 100-candidate scan; 12 concurrent detail loads; incomplete-candidate indicator.
- **Self-review:** Added bounded fan-out after review; integration tests use unique slugs/SKUs and loopback-only `manticore_test`. No seller SKU/private fields in DTO; no route, UI, API, seed or migration.
- **Verification:** Code commit `c15ba92d327a02afdc7b57c6d732004c45a748d1`; exact-head GitHub Actions run [46327363243](https://github.com/anshumansukhija-design/Manticore/actions/runs/46327363243) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- **Limitations:** No public route/UI, marketplace-wide pagination, auth/RBAC, checkout, production data or local browser acceptance.


## PUBLIC-LISTING-PAGE-1 — bounded public listing cursor (2026-11-30)
- **Approval:** Exact two paths recorded in `docs/PROJECT_MANIFEST.md` before implementation; approval CI [46327639761](https://github.com/anshumansukhija-design/Manticore/actions/runs/46327639761) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`.
- **Implementation:** ObjectId cursor, optional shop filter, active listing scan, eligibility reuse, 100-candidate scan cap, 12-detail concurrency and nextCursor/hasMoreCandidates.
- **Self-review:** Confirmed cursor advances through filtered candidates, returned items are not duplicated, invalid IDs fail closed and integration fixtures are isolated/cleaned. No UI/API route or database migration.
- **Verification:** Code commit `375f81f8eeced4a6e175d02dc7a42a3e204f7962`; exact-head GitHub Actions run [46327862583](https://github.com/anshumansukhija-design/Manticore/actions/runs/46327862583) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- **Limitations:** No local browser acceptance, public route, total count, marketplace search, seller auth/write service, production records or market activation.


## PUBLIC-PRODUCT-DETAIL-UI-1 — implementation and self-review (2026-11-30)
- **Approval:** exact two paths approved in `docs/PROJECT_MANIFEST.md` before coding.
- **Changed paths:** `src/app/products/[slug]/page.tsx`, `src/components/public-product-offers.tsx`.
- **Self-review:** typed public DTO; DB lookup gated by `MONGODB_URI` and lazily imported; real offers never mixed with synthetic items; empty result vs connection failure distinguished; private seller data and seller SKU excluded; no stock or checkout assertion; internal navigation uses Next Link.
- **Verification:** code head `1a31f7d6b88764b1255ed5a0ab134108d931b8eb`; exact-head CI [46328757042](https://github.com/anshumansukhija-design/Manticore/actions/runs/46328757042) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- **Not done:** local browser acceptance, production data/import, seller auth/write flow, inventory, cart, checkout or market activation.


## PUBLIC-CATALOGUE-UI-1 — database-backed public catalogue (2026-11-30)
- **Approval:** Exact 2 code paths were recorded in `docs/PROJECT_MANIFEST.md`; approval CI [46346410200](https://github.com/anshumansukhija-design/Manticore/actions/runs/46346410200) passed.
- **Changed paths:** `src/app/products/page.tsx`, `src/components/public-listing-grid.tsx`.
- **Implementation:** DB-first eligible public listings when configured, sanitized cards, currency-formatted minor-unit prices, optional public attributes/brand/variant, ObjectId cursor continuation and clear synthetic fallback disclosure.
- **Self-review:** Confirmed no DB/demo mixing, no seller-private SKU or stock, no fake ratings/checkout, invalid cursor handling and internal Next Link navigation. Initial CI lint rejected JSX inside try/catch; moved JSX outside catch and reran exact-head checks.
- **Verification:** Final code head `ee734c5dc6d3ecb547604f86d18a08fc309f5491`; exact-head CI [46346971880](https://github.com/anshumansukhija-design/Manticore/actions/runs/46346971880) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- **Not done:** local browser acceptance, production seed/import, migration/index deployment, seller auth/write, inventory, cart, checkout or market activation.


## PUBLIC-SHOP-READ-1 — public shop identity resolver (2026-11-30)
- **Approval:** Exact two paths recorded in `docs/PROJECT_MANIFEST.md`; approval CI [46347383965](https://github.com/anshumansukhija-design/Manticore/actions/runs/46347383965) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`.
- **Implementation:** slug normalization/validation, active Shop lookup, approved linked SellerProfile, sanitized public identity DTO.
- **Self-review:** Unknown slug and suspended seller fail closed; no seller ID/private fields returned; integration fixture cleanup remains isolated.
- **Verification:** Code head `0519d1ac439f37cfc2e8890f1680266a96ed16f6`; exact-head CI [46347605614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46347605614) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- **Next approval:** `PUBLIC-SHOP-UI-1` exact three paths approved in manifest; no code started until this documentation commit passes CI.


## PUBLIC-SHOP-UI-1 — persisted shop profile (2026-11-30)
- **Approval:** Exact three paths recorded in manifest; approval CI [46347866945](https://github.com/anshumansukhija-design/Manticore/actions/runs/46347866945) passed.
- **Changed paths:** `src/app/shops/[slug]/page.tsx`, `src/components/public-shop-profile.tsx`, `src/components/public-listing-grid.tsx`.
- **Implementation:** persisted shop profile, resolved Shop ID scoping, cursor-preserving shop navigation and disclosed synthetic fallback.
- **Self-review:** no arbitrary shop ID accepted, no demo/DB listing mix, public-only shop/seller details, route-aware empty/continuation links. Initial lint caught unescaped apostrophe; corrected.
- **Verification:** final code head `2556f1ed8dc5643b3613d3edaf4d12e5421482ab`; exact-head CI [46348253866](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348253866) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- **Next approval:** `PUBLIC-SHOP-DIRECTORY-READ-1` exact two service/test paths approved in manifest.


## PUBLIC-SHOP-DIRECTORY-READ-1 — public shop directory query (2026-11-30)
- **Approval:** Exact two service/test paths recorded in manifest; approval CI [46348497713](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348497713) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`.
- **Implementation:** Active Shop scan, approved SellerProfile join, public DTO, bounded ObjectId cursor pagination.
- **Self-review:** Suspended seller excluded; invalid cursor fails closed; no seller ID/private fields or listing count; integration fixture cleanup preserved.
- **Verification:** Code head `85a3917707c226c9841c90885cf33051a483c6e0`; exact-head CI [46348727016](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348727016) passed full CI.
- **Next approval:** `PUBLIC-SHOP-DIRECTORY-UI-1` exact two route/component paths approved in manifest.


## PUBLIC-SHOP-DIRECTORY-UI-1 — persisted shop directory (2026-11-30)
- **Approval:** Exact two paths recorded in manifest; approval CI [46348967965](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348967965) passed.
- **Changed paths:** `src/app/shops/page.tsx`, `src/components/public-shop-directory.tsx`.
- **Implementation:** DB-first public shop directory, sanitized cards, cursor continuation, no demo address/search/count claims in DB mode.
- **Self-review:** no demo/DB mixing; invalid cursor fails closed; synthetic fallback disclosed; no private seller fields.
- **Verification:** code head `424142c0b680384e48013abdfb95eeb8a6e02a8e`; exact-head CI [46349184537](https://github.com/anshumansukhija-design/Manticore/actions/runs/46349184537) passed full CI.
- **Next approval:** `WISHLIST-SOURCE-METADATA-1` exact two wishlist model/component paths approved in manifest.


## PUBLIC-CATALOGUE-CATEGORY-FILTER-1 — category-filter persisted public listings (2026-11-30)
- **Approval:** Exact three code paths recorded in `docs/PROJECT_MANIFEST.md`; approval documentation CI [46351890302](https://github.com/anshumansukhija-design/Manticore/actions/runs/46351890302) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, `src/app/products/page.tsx`.
- **Implementation:** Category slug is normalized/validated and resolved only within the bounded active public category tree. A MongoDB aggregation joins active listing records to approved products in the selected category; each candidate still passes the existing complete public eligibility service. Cursor links retain category scope and category-filtered failures/empty results never mix demo items.
- **Self-review corrections:** Initial CI caught missing route block brace; fixed. Integration exposed that a test-only other-category listing changed the existing shop pagination fixture; isolated it to the second test shop. Final diff contains only the approved three paths.
- **Verification:** Final code head `5d5dd5d274826ae554426b37db7eaef9358a9c11`; exact-head CI [46352459677](https://github.com/anshumansukhija-design/Manticore/actions/runs/46352459677) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- **Not done:** Local browser acceptance, production index deployment, seller auth/write, inventory, cart, checkout or market activation.
- **Next approval:** `PUBLIC-OFFER-SHOP-LINKS-1` exact two UI paths approved in manifest.


## PUBLIC-OFFER-SHOP-LINKS-1 — public shop profile navigation (2026-11-30)
- **Approval:** Exact two component paths recorded in `docs/PROJECT_MANIFEST.md`; approval documentation CI [46352689911](https://github.com/anshumansukhija-design/Manticore/actions/runs/46352689911) passed.
- **Changed paths:** `src/components/public-listing-grid.tsx`, `src/components/public-product-offers.tsx`.
- **Implementation:** Public shop names on catalogue cards and persisted product offer headings link to `/shops/[slug]` using encoded public slugs and Next Link. Product navigation and wishlist heart controls remain separate.
- **Self-review:** no seller private fields, no new route/API/dependency, and no purchase/selected-offer claim. Internal links use existing public shop profile route.
- **Verification:** Exact-head CI [46352866422](https://github.com/anshumansukhija-design/Manticore/actions/runs/46352866422) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build on `1ee3b123e93348d5b46f5cc27995c4d07fa60faf`.
- **Not done:** Owner browser/mobile/keyboard acceptance or seller write capability.
- **Next approval:** `PUBLIC-PRODUCT-TEXT-INDEX-1` exact two model/test paths approved in manifest.


## PUBLIC-PRODUCT-TEXT-INDEX-1 — product text index declaration (2026-11-30)
- **Approval:** Exact two model/test paths recorded in `docs/PROJECT_MANIFEST.md`; approval documentation CI [46353093829](https://github.com/anshumansukhija-design/Manticore/actions/runs/46353093829) passed.
- **Changed paths:** `src/lib/server/models/catalogue.ts`, `src/lib/server/models/catalogue.test.ts`.
- **Implementation:** Added the single Product text index on `name` and `description`; test asserts exact keys/index name and that no second Product text index is declared.
- **Self-review:** Existing canonical indexes and model fields preserved; no production index deployment, migration or search route was added.
- **Verification:** Exact-head CI [46353294555](https://github.com/anshumansukhija-design/Manticore/actions/runs/46353294555) passed Compose, install, lint, model tests, MongoDB integration, type-check and build on `3143c0c4f83ca0a6c154baed22f7311c4902c5b2`.
- **Next approval:** `PUBLIC-CATALOGUE-TEXT-SEARCH-1` exact three service/test/page paths approved in manifest.


## PUBLIC-CATALOGUE-TEXT-SEARCH-1 — deterministic public product search (2026-11-30)
- **Approval:** Exact three code paths recorded in `docs/PROJECT_MANIFEST.md`; approval documentation CI [46353525510](https://github.com/anshumansukhija-design/Manticore/actions/runs/46353525510) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, `src/app/products/page.tsx`.
- **Implementation:** `q` is normalized to Unicode letter/number terms and capped at 100 characters; Product text index matches approved names/descriptions; category filter and shop scope can be combined; returned listings are rechecked for complete public eligibility; pagination retains `q` and category.
- **Self-review correction:** MongoDB text search ORs terms by default. A draft exclusion test initially used the generic word `product` and therefore matched other approved products; the assertion now searches unique term `hidden`, proving the draft product itself is excluded.
- **Verification:** Final code head `2ff1f65e334b6c6c6ecaabff03e535091156f5ab`; exact-head CI [46353939711](https://github.com/anshumansukhija-design/Manticore/actions/runs/46353939711) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- **Boundaries:** No AI/semantic search, suggestions, production index deployment, price/sort/stock/count features, seller write/auth, inventory, cart or checkout.
- **Next approval:** `PUBLIC-DB-SEARCH-SUGGESTIONS-1` exact service/route/integration-test paths approved in manifest.


## PUBLIC-DB-SEARCH-SUGGESTIONS-1 — persisted predictive suggestions (2026-11-30)
- **Approval:** Exact service/route/integration paths recorded in `docs/PROJECT_MANIFEST.md`; approval documentation CI [46354268996](https://github.com/anshumansukhija-design/Manticore/actions/runs/46354268996) passed.
- **Changed paths:** `src/lib/server/services/public-search-suggestions.ts`, `src/app/api/search/suggest/route.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`.
- **Implementation:** DB mode returns active public categories, eligible public product suggestions deduplicated by slug, and public shops from the bounded shop directory page. DB suggestions are marked non-synthetic and link to existing public routes. Demo suggestions are used only when `MONGODB_URI` is absent; DB errors do not fall back to demo.
- **Self-review corrections:** Fixed a type-only category tree import. Build then exposed eager DB module import during static route collection without `MONGODB_URI`; moved DB service import into the runtime configured branch.
- **Verification:** Exact-head CI [46354849286](https://github.com/anshumansukhija-design/Manticore/actions/runs/46354849286) passed Compose, install, lint, model tests, MongoDB integration, type-check and build on `d5dc9d1e3b129d8c44a89be55bee55324c8f1b1d`.
- **Boundaries:** No AI/semantic search, personalized/trending analytics, DB brand suggestions, full shop-search completeness or production index deployment.
- **Next approval:** `PUBLIC-CATALOGUE-PRICE-FILTER-1` exact three service/test/page paths approved in manifest.


## PUBLIC-CATALOGUE-PRICE-FILTER-1 — persisted listing price range (2026-11-30)
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, `src/app/products/page.tsx`.
- **Implementation:** Inclusive rupee min/max values validate up to two decimal places and convert to integer paise; filters combine with category/text/shop scope before bounded pagination and eligibility recheck.
- **Self-review correction:** CI caught an over-escaped decimal validation pattern; corrected in `3b829b0d198d25e6c3e3f6d1b8b64695c9dee706`.
- **Verification:** Exact-head CI [46355385963](https://github.com/anshumansukhija-design/Manticore/actions/runs/46355385963) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- **Limitations:** No price sorting at that batch; no production index deployment, seller write/auth, inventory or checkout.

## PUBLIC-CATALOGUE-BRAND-FILTER-1 — persisted public brand filter (2026-11-30)
- **Approval:** Exact three code paths approved in `docs/PROJECT_MANIFEST.md`; approval CI [46355640990](https://github.com/anshumansukhija-design/Manticore/actions/runs/46355640990) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, `src/app/products/page.tsx`.
- **Implementation:** Approved brand options capped at 100; validated brand slug resolves to approved Brand ID; category, text, shop and price scopes combine with brand; database UI selector preserves brand through pagination and never falls back to synthetic data for filtered DB results.
- **Self-review:** Reviewed service aggregation, cursor key, option projection, filter form/hidden parameters, unavailable-brand behavior and integration cleanup. Only public name/slug are returned.
- **Verification:** Exact-head CI [46355900490](https://github.com/anshumansukhija-design/Manticore/actions/runs/46355900490) passed Compose, install, lint, model tests, MongoDB integration, type-check and build on `4576b99a3db2cea596cfff3bb0dac8fcbb88178c`.
- **Not done:** Browser/mobile/keyboard/screen-reader acceptance; no production brand moderation, seller write/auth, inventory, checkout or market activation.
- **Next approval:** `PUBLIC-CATALOGUE-SORT-1` exact service/test/page paths approved in manifest.


## PUBLIC-CATALOGUE-SORT-1 — persisted public catalogue sorting (2026-11-30)
- **Approval:** Exact three code paths recorded in manifest; approval CI [46356170284](https://github.com/anshumansukhija-design/Manticore/actions/runs/46356170284) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, `src/app/products/page.tsx`.
- **Implementation:** DB catalogue supports newest, price ascending and descending. Versioned base64url cursor stores sort key plus listing ID; cursor validation binds to selected sort. Existing shop-profile queries retain ID-based pagination.
- **Self-review corrections:** CI caught test fixtures that no longer matched the added equal-price listing: fixed the exact-price set assertion and expanded category cursor test to include the additional same-price offer. No production logic was weakened.
- **Verification:** Exact-head CI [46356805977](https://github.com/anshumansukhija-design/Manticore/actions/runs/46356805977) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- **Not done:** Browser/mobile/keyboard/screen-reader acceptance; no AI ranking, stock/count, seller write/auth, inventory, checkout or market activation.
- **Next approval:** `PUBLIC-CATALOGUE-SHOP-FILTER-1` exact service/test/page paths approved in manifest.


## PUBLIC-CATALOGUE-SHOP-FILTER-1 — persisted public shop filter (2026-11-30)
- **Approval:** Exact three code paths recorded in manifest; approval CI [46357037493](https://github.com/anshumansukhija-design/Manticore/actions/runs/46357037493) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, `src/app/products/page.tsx`.
- **Implementation:** Added bounded public shop options from active shops with approved sellers; catalogue filters by normalized public shop slug resolved to Shop ID. Existing shop-profile ID-based query/cursors remain compatible.
- **Self-review:** Checked public DTO fields, seller approval, direct and aggregate query filters, combined filters, URL/cursor preservation, suspended seller and empty/error fail-closed behavior.
- **Verification:** Exact-head CI [46357272286](https://github.com/anshumansukhija-design/Manticore/actions/runs/46357272286) passed Compose, install, lint, model tests, MongoDB integration, type-check and build on `322425c1c10294c016a64398400b83ff8eaf5a47`.
- **Not done:** Browser/mobile/keyboard/screen-reader acceptance; no shop editing/verification, seller auth, inventory, checkout or market activation.
- **Next approval:** `PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1` exact service/test/page paths approved in manifest.


## PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1 — active descendant category filtering (2026-11-30)
- **Approval:** Exact service/test/page paths recorded in manifest; approval CI [46357509741](https://github.com/anshumansukhija-design/Manticore/actions/runs/46357509741) passed.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, `src/app/products/page.tsx`.
- **Implementation:** Parent category filter now uses IDs from its active public subtree; iterative traversal is cycle-safe and respects the existing public tree node budget. Category UI discloses inclusion of active subcategories.
- **Self-review corrections:** CI caught test assumptions after adding descendant listings; corrected broad text-search term and updated price-high/category pagination expectations. No production logic bypassed.
- **Verification:** Exact-head CI [46358255116](https://github.com/anshumansukhija-design/Manticore/actions/runs/46358255116) passed full CI on `f5f87ea5a3cde87fb8780ee4395c882c418b8e5b`.
- **Not done:** Category management/activation, browser/mobile/keyboard/screen-reader acceptance, seller write/auth, inventory, checkout or market activation.
- **Next approval:** `PUBLIC-CATALOGUE-CONDITION-FILTER-1` exact service/test/page paths approved in manifest.


## PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1 — final test correction
- CI exposed two fixture issues after adding the child category: a broad text query matched the child product, and price-high expected the parent-only highest price. Replaced the search term with unique `DISTINCTIVE` and updated the price-high expected order to include the child listing.
- Final exact-head CI [46358810168](https://github.com/anshumansukhija-design/Manticore/actions/runs/46358810168) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- Category subtree service behavior remained unchanged during these test-only corrections.


## PUBLIC-CATALOGUE-CONDITION-FILTER-1 — persisted listing condition filter (2026-11-30)
- **Approval:** Exact service, integration-test and catalogue-page paths approved in `docs/PROJECT_MANIFEST.md`.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`, `src/app/products/page.tsx`.
- **Implementation:** Database public listings filter by allowlisted `new`, `refurbished`, or `used` condition. The condition combines with existing category subtree, brand, shop, query, price and sort filters and is retained in cursor URLs. Demo mode explicitly reports `used` as unavailable rather than misrepresenting unrelated fixture results.
- **Self-review:** Inspected direct Listing and Product/Listing aggregation conditions, invalid value handling, filter URL preservation, cursor continuity and demo fallback behavior. Latest corrective commit makes unsupported demo condition fail closed.
- **Verification:** Exact-head CI [46359329210](https://github.com/anshumansukhija-design/Manticore/actions/runs/46359329210) passed Compose, install, lint, model tests, MongoDB integration, type-check and build on `3888b7a79c365395b862b77d790832f9069def61`.
- **Not done:** Browser/mobile/keyboard/screen-reader acceptance; no seller editing/auth, inventory, cart, checkout, production index deployment or market activation.
- **Next approved batch:** `PUBLIC-BRAND-DIRECTORY-READ-1` is approved for the existing public catalogue service and its MongoDB integration test only; route/UI is separate.


## PUBLIC-BRAND-DIRECTORY-READ-1 — approved brand identity pagination (2026-11-30)
- **Approval:** Exact service and MongoDB integration-test paths approved in `docs/PROJECT_MANIFEST.md`.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`.
- **Implementation:** Added `listPublicBrands` with approved-only status filtering, stable ObjectId cursor pagination, max 24 per page and a sanitized name/slug/description projection.
- **Self-review:** Verified malformed cursor fail-closed, stable ordering, page continuation, no duplicate page entries, no ID/status leakage, and draft/suspended exclusion. Added 25 approved fixture records to force pagination and scoped cleanup to fixture IDs.
- **Verification:** Exact-head CI [46360706765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46360706765) passed Compose, install, lint, model tests, MongoDB integration, type-check and build on `308299fcb54f6543c490fc8f0664ba5a12ae26c3`.
- **Not done:** Brand authenticity verification, brand route/UI DB integration, product counts/availability, moderation writes, seller auth/write, inventory, checkout or market activation.
- **Next approved batch:** `PUBLIC-BRAND-DIRECTORY-FILTERS-1` adds safe name search and active category subtree filtering to the existing service and integration test.


## PUBLIC-BRAND-DIRECTORY-FILTERS-1 — approved service filter batch (2026-11-30)
- Approval: Exact two code paths approved in docs/PROJECT_MANIFEST.md.
- Changed paths: src/lib/server/services/public-catalogue.ts, src/lib/server/services/public-catalogue.integration.test.ts.
- Implementation: Added trimmed/case-insensitive literal-safe brand-name search (80-character cap) and active category-subtree filtering. Invalid/inactive category and malformed/overlong inputs fail closed; approved-only status, public DTO projection and stable ObjectId cursor pagination remain in force.
- Test additions: case-insensitive matching; regex-special query literal; query length cap; invalid/inactive category; active child brand inclusion; inactive-category brand exclusion; combined query/category cursor pages without duplicates.
- Self-review correction: A malformed escape expression introduced by scripted editing was detected in diff review and replaced by explicit character-by-character regex escaping before final head. A category fixture assertion was also corrected to check the second page because the child brand falls beyond the first 24 results.
- Final code head: 20ab79f6b3d16c05a09d9227394a542c67ac1b0e; latest test commit 2c102c5a44ed360c9b949bb4208e04e4f5952b8c.
- Verification: CI/status checks are not exposed by the current connected workflow-run/status view for this push commit; lint/model/integration/typecheck/build are therefore pending evidence, not passed. Owner browser/mobile/accessibility acceptance remains pending.
- Next: verify exact head; then approve/implement separate brand directory route/UI. No brand creation/moderation, authenticity verification, product counts, seller write/auth, inventory, checkout or market activation.


## PUBLIC-BRAND-DIRECTORY-FILTERS-1 — final verification (2026-11-30)
- **Approval:** Exact service and MongoDB integration-test paths approved in `docs/PROJECT_MANIFEST.md`.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`.
- **Implementation:** Added bounded case-insensitive literal-safe brand name search and active public category subtree filtering. Approved-only records, sanitized DTOs and ObjectId cursor continuation are preserved.
- **Self-review corrections:** Initial scripted insertion was malformed and caught before completion; the service function was rewritten, regex escaping changed to explicit character handling, duplicate test identifiers were renamed, and child-brand assertions were targeted beyond the first page. An existing brand with literal special characters is asserted as a match.
- **Verification:** Final exact-head CI [46361644353](https://github.com/anshumansukhija-design/Manticore/actions/runs/46361644353) passed Compose, install, lint, model tests, MongoDB integration, type-check and build on `bc508e37cbfb4da276a35e2f232114c7e17cfab5`. Earlier intermediate commits failed; this final result supersedes them.
- **Not done:** Browser/mobile/keyboard/screen-reader acceptance; no brand CRUD/authenticity, product counts, seller write/auth, inventory, checkout or market activation.
- **Next approved batch:** `PUBLIC-BRAND-PROFILE-READ-1` adds the approved-brand slug resolver in the existing service and integration test.


## PUBLIC-BRAND-PROFILE-READ-1 — approved brand resolver (2026-11-30)
- **Approval:** Exact service and MongoDB integration-test paths approved in the manifest.
- **Changed paths:** `src/lib/server/services/public-catalogue.ts`, `src/lib/server/services/public-catalogue.integration.test.ts`.
- **Implementation:** Added normalized, validated `getPublicBrandBySlug` for approved Brand identities. DTO exposes only name, slug and description; internal ID/status/category associations are excluded.
- **Self-review:** Checked uppercase normalization, slug bounds/syntax, approved-only query, null handling for draft/suspended/unknown/malformed inputs and public-field projection.
- **Verification:** Exact-head CI [46361932078](https://github.com/anshumansukhija-design/Manticore/actions/runs/46361932078) passed Compose, install, lint, model tests, MongoDB integration, type-check and build on `0960008700c55d11d7d112b669f2b1d021028923`.
- **Not done:** Brand profile UI, authenticity verification, product counts, brand CRUD/moderation, seller write/auth, inventory, checkout or market activation.
- **Next approved batch:** `PUBLIC-BRAND-PROFILE-UI-1` modifies only `src/app/brands/[slug]/page.tsx` to render persisted brand identity and eligible public listing cards in DB mode.


## PUBLIC-BRAND-PROFILE-UI-1 — database-backed brand profile (2026-11-30)
- **Approval:** Exact route path `src/app/brands/[slug]/page.tsx` approved in the manifest.
- **Changed path:** `src/app/brands/[slug]/page.tsx`.
- **Implementation:** Database mode resolves only approved brand profiles, shows eligible public listing cards, and supports query/category/sort/cursor. Category and query/sort state is preserved in navigation. Unknown/unapproved slug returns notFound; database error is distinct and never falls back to synthetic products. Synthetic behavior remains when no database URI is configured.
- **Self-review:** Checked no-demo-mixing in DB mode, no count/stock/authenticity claims, bounded cursor handling, category-tree flattening and safe public listing grid use.
- **Verification:** Exact-head CI [46362550265](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362550265) passed Compose, install, lint, model tests, MongoDB integration, type-check and build on `11aac2913b1b8af1ac2bb4ecb73638727817d2da`.
- **Not done:** Owner browser/mobile/keyboard/screen-reader acceptance; no brand authenticity, product counts, inventory, reviews, wishlist sync or checkout claims.

## CI-INTEGRATION-ENV-FILE-1 — workflow environment fix (2026-11-30)
- **Approval:** Exact workflow path `.github/workflows/ci.yml` approved in the manifest.
- **Changed path:** `.github/workflows/ci.yml`.
- **Implementation:** Added a deterministic copy of `.env.example` to ignored `.env` before test execution. The integration step explicitly supplies `MONGODB_URI`, which overrides template values.
- **Self-review:** Verified no secret or production configuration was committed; the previous failure was the missing file required by Node's `--env-file=.env` option.
- **Verification:** Exact-head CI [46362550265](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362550265) passed, including MongoDB integration, type-check and build.


## PUBLIC-BRAND-DIRECTORY-UI-1 — database-backed brand directory (2026-11-30)
- **Approval:** Exact route path `src/app/brands/page.tsx` approved in the manifest.
- **Changed path:** `src/app/brands/page.tsx`.
- **Implementation:** Database mode uses approved-brand pagination and active category tree; supports bounded name search, category subtree filtering and cursor continuation. Brand cards link to database-backed brand profiles. No counts or authenticity claims; DB errors/empty results do not mix synthetic records.
- **Self-review:** Checked query/cursor bounds, invalid category fail-closed behavior, filter preservation, category tree traversal, DB-mode fallback boundary and no synthetic brand counts.
- **Verification:** Exact-head CI [46362840612](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362840612) passed env preparation, Compose, install, lint, model tests, MongoDB integration, type-check and build on `3e9945caff24a53745516f0de3c95e3f80b3bca8`.
- **Not done:** Owner browser/mobile/keyboard/screen-reader acceptance; no authenticity, product count, inventory, checkout or market activation claims.
- **Next approved batch:** `HOME-BRAND-DISCOVERY-DATABASE-1` modifies only the homepage brand-discovery section to use public category names in DB mode without synthetic brand counts.


## Public brand discovery and wishlist state — 2026-11-30

- Brand directory UI `src/app/brands/page.tsx` and brand profile UI `src/app/brands/[slug]/page.tsx` are database-backed when `MONGODB_URI` is configured; only approved brand identities and eligible public listings are shown. DB errors do not mix in synthetic fallback data.
- Homepage brand discovery uses active database categories and clearly distinguishes approved brand identities from synthetic featured products, shops and prices.
- Public listing cards and public product detail already use the shared browser-local wishlist heart with `source: "public"`; the wishlist page and header count use source-neutral snapshot wording. No account sync, current stock/price, reservation or checkout is implied.
- Exact-head full CI [46362840612](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362840612) passed on `3e9945caff24a53745516f0de3c95e3f80b3bca8`: Compose, install, lint, 100 model tests, MongoDB integration, type-check and production build. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.

## PUBLIC-DB-BRAND-SUGGESTIONS-1 — implementation; CI pending (2026-11-30)

- Added bounded approved-brand suggestions to the DB predictive search using the existing `listPublicBrands` service. Suggestions use public name/slug, `isSynthetic: false`, and the existing brand filter URL.
- MongoDB integration coverage verifies approved brand result and excludes draft/suspended identities.
- Current code head `8c8fb15d798e3f1dd108218adec40625d42ff6d1`; exact-head CI [46363278765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363278765) is pending at time of log entry. Do not claim full verification until it passes.


## PUBLIC-DB-BRAND-SUGGESTIONS-1 — final verification (2026-11-30)

- Final code head `8c8fb15d798e3f1dd108218adec40625d42ff6d1` passed exact-head GitHub Actions [46363278765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363278765): Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Integration verifies approved brand suggestion identity and destination, `isSynthetic: false`, and excludes draft/suspended brands.
- Earlier provisional run/fixture-query correction was superseded by this final successful run. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## HOME-BRAND-DISCOVERY-DATABASE-1 — database homepage brand links (2026-11-30)
- **Approval:** Exact homepage path `src/app/page.tsx` approved in the manifest, including the demo-notice clarification.
- **Changed path:** `src/app/page.tsx`.
- **Implementation:** Database-backed category tree supplies brand discovery links; synthetic brand counts are omitted in database mode. Demo mode retains synthetic brand category counts. Homepage notice now distinguishes synthetic featured products/shops/prices from approved database brand identities.
- **Self-review:** Verified only brand discovery and its data notice changed; featured product, shop and wishlist sections remain unchanged.
- **Verification:** CI [46363278765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363278765) passed env preparation, Compose, install, lint, model tests, MongoDB integration, type-check and build on `8c8fb15d798e3f1dd108218adec40625d42ff6d1`.


## HOME-PUBLIC-LISTINGS-1 — final verification (2026-11-30)

- Final code head `3f3b5fe42072e40868b788c37719f2b29468d953` passed exact-head CI [46363680392](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363680392): Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Homepage DB mode renders 12 newest eligible persisted public listings through the existing public listing grid; newest cursor is retained. Database errors and empty results do not fall back to synthetic products. No DB URI retains the synthetic product cards.
- Self-review caught an incomplete initial grid replacement; the final diff was corrected and reviewed before the successful exact-head run. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## LINT-UNUSED-DECLARATIONS-1 / CI-LINT-CORRECTION-1 — final verification (2026-11-30)

- Removed unused `walletAccess` and unused Mongoose `Types` import; removed the unused brand directory local and redundant integration-test import.
- Corrected the category breadcrumb JSX and the synthetic-only category branch's unreachable database-source comparisons. Existing database category catalogue branch returns before the synthetic branch; URLs and visible synthetic behavior are preserved.
- Final full CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed lint, model tests, MongoDB integration, type-check and production build on review head `9a76486c13e543e86f6117bced3217fc52b349b7`. ESLint reported no warnings; upstream Node/npm deprecation notices remain.
- The prior cleanup runs failed due the category page's parser/type issues and were superseded by this final successful run. Owner browser acceptance remains pending.


## PUBLIC-CATEGORY-CATALOGUE-UI-1 — final verification (2026-11-30)

- Category page database mode now shows eligible persisted listings for an active category and descendants, with query/sort/cursor continuity and no synthetic product-type or listing fallback. Synthetic category tiles remain in the synthetic source branch.
- Self-review caught and corrected a malformed breadcrumb JSX expression and unreachable `local-database` comparisons in the synthetic-only branch; brand page and test unused declarations were also removed in the separate corrective batch.
- Final full CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed on review head `9a76486c13e543e86f6117bced3217fc52b349b7`, including lint (no ESLint warnings), model tests, MongoDB integration, type-check and build. Owner browser/responsive/accessibility acceptance remains pending.


## PUBLIC-CATEGORY-CATALOGUE-UI-1 — database category listings (2026-11-30)
- **Approval:** Exact path `src/app/categories/page.tsx` approved in the manifest.
- **Changed path:** `src/app/categories/page.tsx`.
- **Implementation:** DB category pages query eligible public listing snapshots for selected active category/subtree and render `PublicListingGrid`. Supports query, newest/price sort, cursor continuation and subcategory pagination. DB mode has no synthetic product-type or demo listing fallback.
- **Self-review/corrections:** CI first caught a breadcrumb JSX parser error and then unreachable `pageData.source` comparisons in the synthetic branch after DB-mode early return. Corrected the breadcrumb expression and narrowed the synthetic-only copy. Lint correction also removed approved unused declarations/imports without changing behavior.
- **Verification:** Final review CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed env preparation, Compose, install, lint with zero warnings, model tests, MongoDB integration, type-check and build on `9a76486c13e543e86f6117bced3217fc52b349b7`.
- **Not done:** Owner browser/responsive/accessibility acceptance; no seller write/auth, inventory, cart, checkout, payment, production index deployment or market activation.


## HOME-PUBLIC-SHOPS-1 — final verification (2026-11-30)

- Final code head `139a5a90d485a2b54eed2aa0f6ce2fdc84606a19` passed exact-head CI [46364713889](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364713889): Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Database mode shows up to four active shops linked to approved sellers, using public shop-profile links. Empty/error states do not mix in demo shops. Product and shop queries have independent error states.
- No seller rating/address/count/availability or checkout claim. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## AUTH-PROVIDER-DECISION-1 — implementation stop point (2026-11-30)
- Public discovery/catalogue work has reached the read-only boundary: public product listings, categories, brand/shop identity and catalogue routes, homepage public listings/shops, search suggestions and wishlist snapshots are implemented in approved batches and CI-verified. See individual batch entries for exact paths and run evidence.
- The next roadmap stage requires customer/seller/admin authentication, private dashboards and RBAC. ADR-006 and the project specification explicitly require owner provider selection first.
- **No auth code/dependency/configuration was added.** Recommended default for owner approval: Auth.js. Clerk or another provider remains an alternative.
- Work is paused at this provider decision; seller verification and role-policy details can be defined after the provider is selected.


## HOME-PUBLIC-BRANDS-1 — final verification (2026-11-30)

- Final code head `6344b8335a66b671726681adc7d03e8746cd5641` passed exact-head CI [46365046972](https://github.com/anshumansukhija-design/Manticore/actions/runs/46365046972): Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Database mode shows up to eight approved public brand identities linking to existing brand profiles. Empty/error states do not mix synthetic brand cards; disclosure distinguishes synthetic category shortcuts/counts when local category reads are disabled.
- No product totals, authenticity badge, brand CRUD or seller/commerce behavior. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATEGORY-BRAND-DISCOVERY-1 — final verification (2026-11-30)

- Final code head `b60368aba146000e501f60215d130156041e2220` passed exact-head CI [46365381804](https://github.com/anshumansukhija-design/Manticore/actions/runs/46365381804): Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Database category pages show up to eight approved brands associated with the selected active category/subtree, with profile links. Brand lookup runs concurrently with listings and has an independent error state; it does not hide eligible listings.
- No synthetic brand mix, product counts or authenticity claims. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## AUTH-PROVIDER-DECISION-1 — owner approval recorded (2026-11-30)
- Owner replied “continue” to the proposed Auth.js default. The manifest and ADR-014 now record Auth.js / NextAuth.js as the selected framework.
- This is a decision/documentation batch only. No dependency, lockfile, auth route, user schema, login provider, secrets or private workflow was changed.
- Self-review: preserves the distinction between selecting Auth.js and selecting an actual sign-in method/provider. Least-privilege role assignment and security requirements are explicitly recorded.
- Next: install via npm in the project workspace and commit its real lockfile; continue with tested auth foundation only after exact files are approved and generated package metadata is available.


## PUBLIC-SHOP-DIRECTORY-SEARCH-1 — UI final verification (2026-11-30)

- Final UI code head `91b14f61cc32bd7c80606d311681c294de46a00d` passed exact-head CI [46366285976](https://github.com/anshumansukhija-design/Manticore/actions/runs/46366285976): Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Persisted `/shops` search now applies the bounded shop/seller query and preserves it through cursor pagination. DB mode always returns persisted results or an explicit empty/error state; it never falls through to demo shops. Synthetic directory remains only without `MONGODB_URI`.
- Search UI does not promise address/location search. Owner browser/responsive/keyboard/screen-reader acceptance remains pending.


## AUTH-FRAMEWORK-SCAFFOLD-1 — approved planning batch (2026-11-30)
- Reconciled the stale framework-choice stop with the owner approval of Auth.js. ADR-014 records the framework decision and security constraints.
- Added exact manifest paths for a provider-free Auth.js configuration, App Router handler and configuration test. No provider or account flow is selected or activated.
- Dependency remains owner-side: install next-auth@beta with npm and commit the generated package-lock.json. No lockfile was manually edited and no code/test/build verification is claimed for this documentation batch.
- Next implementation is blocked until the package and generated lockfile are pushed from the Codespace.

## AUTH-FRAMEWORK-SCAFFOLD-1 — implementation submitted; verification pending (2026-11-30)
- Dependency commit `994d1858f09ad375403c26e5cc1ff134dd923f00` added `next-auth@beta` and the npm-generated lockfile.
- Implemented the three exact manifest-approved paths: provider-free Auth.js configuration, standard App Router GET/POST handler, and a configuration test asserting no provider, adapter, callbacks or events.
- No AUTH_SECRET value, provider credentials, user model, registration, roles, seller/admin privileges or private dashboards were added.
- Review boundary: this creates the Auth.js API scaffold only; it does not protect routes or enable a sign-in method. CI and the dedicated test command must be checked on the final code head before marking verified.


## AUTH-FRAMEWORK-SCAFFOLD-1 — verification failure and test-isolation correction (2026-11-30)
- Owner Codespace output: ESLint passed; all 100 model tests passed. The dedicated auth test initially failed at runtime because importing `src/auth.ts` loaded Next.js navigation modules under Node's `react-server` condition (`React.createContext is not a function`). Typecheck/build also caught an inferred narrow config type that did not expose optional `callbacks`, `adapter`, and `events` properties.
- MongoDB integration tests were blocked by the existing safety guard because the active `MONGODB_URI` was not a loopback host using database `manticore_test`. This is an environment configuration failure; the guard was not weakened.
- Approved a pure config module in the manifest, moved the typed provider-free config to `src/lib/server/auth/auth-config.ts`, and changed the runtime entrypoint and test to use it. Correction commits: `a086b0c` (manifest), `388f222` (pure config), `3a27297` (runtime import), `2610de6` (test import).
- Verification after correction: pending exact-head CI and owner rerun. No auth method, account model, role or production login was enabled.


## AUTH-FRAMEWORK-SCAFFOLD-1 — final verification (2026-11-30)
- Exact-head CI run [46367807910](https://github.com/anshumansukhija-design/Manticore/actions/runs/46367807910) passed on `38eaae8a75ba7b04bc463019a4da6bb146230670`, including lint, model tests, loopback MongoDB integration tests, type-check and production build.
- Owner independently ran `node --conditions=react-server --import=tsx --test src/lib/server/auth/auth-config.test.ts`; output confirmed 1 pass and 0 failures.
- Status upgraded from verification pending to verified for the provider-free Auth.js scaffold only. No login provider, account/role flow, route protection or production authentication was added.
## ACCOUNT-IDENTITY-MODEL-1 — exact-head CI verified (2026-11-30)
- Added strict Mongoose `UserAccount` identity/lifecycle model and validation/index tests. Email is trimmed/lowercased; account status is active/suspended/closed; public account fields cannot set admin/seller roles, passwordHash or sellerId.
- Added the model test to the explicit `test:models` script so it is included in CI.
- Corrected the email pattern after reviewing the submitted diff.
- Exact-head CI [46369174906](https://github.com/anshumansukhija-design/Manticore/actions/runs/46369174906) passed on `5f757cd9fdfd1ad3519864c16c70fb1652e99f2f`: install, lint, model tests, isolated MongoDB integration, type-check and production build.
- Status: account data foundation verified; no registration/sign-in, Auth.js adapter, role assignment, route protection, migration or production index deployment. Email uniqueness is declared in schema; database index deployment still requires an explicit migration/ops step.
- Next dependency-safe batch: a separate controlled access-grant model and tests. Login method/provider and production session behavior remain owner/provider gates.

## ACCESS-GRANT-MODEL-1 — approved implementation batch (2026-11-30)
- Exact scope: strict access grant model and schema tests only.
- Approved paths: `src/lib/server/models/access-grant.ts`, `src/lib/server/models/access-grant.test.ts`.
- No self-service grants or effective authorization until server-side policy/guards are implemented.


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


## SELLER-APPLICATION-INPUT-1 — exact-head CI verified (2026-11-30)
- Added strict applicant allowlist validation for businessName and sellerType only; unknown privilege, identity, status, reviewer, profile, grant and owner fields are rejected.
- Exact-head CI [46372970464](https://github.com/anshumansukhija-design/Manticore/actions/runs/46372970464) passed: Compose validation, dependency install, lint, model/policy tests, isolated MongoDB integration, type-check and production build on `a724dc75e17d8d0feabd8cacd057506a96e78868`.
- Lifecycle audit corrected earlier wording: applicationVersion is not immutable revision history; no resubmission mutation service exists. Keep application lifecycle non-live until trusted auth/session mapping and safe atomic mutation are implemented.

## SELLER-APPLICATION-SUBMISSION-COMMAND-1 — exact-head CI verified (2026-11-30)
- Added `src/lib/server/auth/seller-application-submission-command.ts`, a pure builder for draft/needsInformation submission, and its unit test. Added the test to the explicit `test:models` script.
- Strict input is re-parsed; status and timestamp are server-supplied; reviewer, review timestamp, decision note and SellerProfile reference are cleared. The returned expectedStatus documents the required compare-and-set filter.
- Self-review: confirmed no request-provided identity/role/status reaches the update, invalid state/input/time returns null, and applicationVersion is not changed. No DB write, session, owner check, transition-policy call or route exists; future service must enforce these and check matchedCount.
- Exact-head CI [46374383376](https://github.com/anshumansukhija-design/Manticore/actions/runs/46374383376) passed on `183b70024145d757df3fd6fe49f418003337d594`: Compose, install, lint, model/policy/command tests, isolated MongoDB integration, type-check and production build.
- Owner browser acceptance remains pending. Seller application is still not a live workflow.

## SELLER-APPLICATION-REVIEW-COMMAND-1 — exact-head CI verified (2026-11-30)
- Added `src/lib/server/auth/seller-application-review-command.ts` and its test; included the test in `test:models`. Manifest exact paths were approved in the review-command batch.
- Self-review inspected the command and test boundaries: trusted reviewer/applicant IDs and grant/profile context are inputs; applicant/profile owner must match; only active platform-admin grant may review; support/revoked/missing grants fail closed; required reason rules and status precondition are enforced; update is narrow and returns expectedStatus. No DB, session, API or UI behavior is claimed.
- Initial CI found a missing `SellerApplicationStatus` import after an attempted correction. Restored the import and reran exact-head CI.
- Exact-head run [46376421667](https://github.com/anshumansukhija-design/Manticore/actions/runs/46376421667), commit `9a14a670445de0fb7e069f3ad1f62d601be4232e`, passed Compose validation, install, lint, model tests, isolated MongoDB integration, type-check and production build.
- Remaining: owner/provider sign-in decision, trusted session-to-account mapping, database-backed review service with atomic update/matchedCount, admin UI, SellerProfile creation/binding, seller grant issuance, KYC and seller portal.


## AUTH-METHOD-SETTINGS-MODEL-1 — type correction and exact-head verification (2026-11-30)
- Self-review found three implicit-any callback parameters in `src/lib/server/models/auth-method-settings.test.ts`; fixed by narrowing the model's methods array to its test shape. No runtime code or TypeScript configuration changed.
- CI run [46379979863](https://github.com/anshumansukhija-design/Manticore/actions/runs/46379979863) passed on `fc957d04abf86056546053cbe0d42c13ea69f06d`: Compose validation, install, lint, model tests, isolated MongoDB integration, type-check and production build.
- The preceding attempt failed only at type-check; its logs identified the exact test typing issue. The retry after correction passed all checks. Do not treat the failed intermediate run as current verification evidence.


## AUDIT-EVENT-MODEL-1 — implementation and exact-head verification (2026-11-30)
- Added `src/lib/server/models/audit-event.ts`, strict model tests, and registered the test in `test:models`.
- Self-review found the first test expected automatic timestamps before save. Corrected it to assert the timestamp schema paths; no runtime model change was needed for that correction.
- Exact-head CI [46380759203](https://github.com/anshumansukhija-design/Manticore/actions/runs/46380759203) passed on `71b2e7028742ea19438557e5d2380eb0b58bfcee`: Compose, install, lint, model tests (158 pass), isolated MongoDB integration, type-check and production build.
- Scope remains a model only. Mongoose immutability is not a complete append-only guarantee; ordinary update/delete guard, writer service and database least-privilege policy are still required.


## AUDIT-EVENT-MUTATION-GUARD-1 — implementation and exact-head verification (2026-11-30)
- Added model middleware and `src/lib/server/models/audit-event.integration.test.ts`; registered the integration test in `test:integration`.
- First integration attempt failed because a test mutated an immutable field and Mongoose validation rejected it before the `save` guard. Self-review removed that mutation so the test exercises the existing-document save middleware directly. The event's persisted outcome/reason are then checked unchanged.
- Exact-head CI [46381339594](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381339594) passed on `f1b4287854f39c81d0fa29039abcac5b78c3ce02`: Compose, install, lint, model tests, isolated MongoDB integration, type-check and production build.
- Ordinary Mongoose mutation APIs are guarded. Native collection/database-owner bypass remains; no production append-only/least-privilege guarantee is claimed.


## AUDIT-EVENT-WRITER-1 — implementation and exact-head verification (2026-11-30)
- Added `src/lib/server/services/audit-event.ts` with strict Zod validation and server-only append; extended `src/lib/server/models/audit-event.integration.test.ts` to exercise the writer.
- The service accepts unknown input at its boundary, rejects unknown keys and invalid actor/scope metadata before DB connection, normalizes trusted user ID to ObjectId, inserts only, and returns the event ID.
- Exact-head CI [46381809607](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381809607) passed on `e7e0a8d0e61c5ffb74e5b0a253d749f34fecddbe`: Compose, install, lint, model tests, isolated MongoDB integration, type-check and build.
- No route, auth, admin grant or privileged business mutation was added; callers must be trusted and handle audit/state atomicity.


## AUTH-METHOD-READINESS-1 — implementation and exact-head verification (2026-11-30)
- Added `src/lib/server/auth/auth-method-readiness.ts` and tests; registered the test in `test:models`.
- Readiness checks use injected environment values for deterministic tests, return missing variable names only, and never include credentials/URLs in output. OTP readiness includes generic sender/provider/API-key configuration while still reporting the adapter as unimplemented.
- Exact-head CI [46382522120](https://github.com/anshumansukhija-design/Manticore/actions/runs/46382522120) passed on `51d458ea1bc5c37f01bdd4a2d409b4106d6a3743`: Compose, install, lint, model tests, isolated MongoDB integration, type-check and build.
- No provider or OTP delivery implementation, admin settings mutation or sign-in behavior was added.


## AUTH-METHOD-SETTINGS-COMMAND-1 — implementation and exact-head verification (2026-11-30)
- Added `src/lib/server/auth/auth-method-settings-command.ts` and `.test.ts`; registered the tests in `test:models`.
- Review found and fixed a readiness-validation gap: all four readiness records are now validated for exact shape, uniqueness and consistency, not only the method being enabled. Added regression coverage.
- Exact-head CI [46383373614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383373614) passed on `df6a42b4238776099c41837f7fd4bbcbf7c6fd9d`: Compose, install, lint, model/command tests, isolated MongoDB integration, type-check and build.
- No endpoint, persisted mutation, session resolver or audit coupling was added.


## AUTH-IDENTITY-MODEL-1 — implementation and exact-head verification (2026-11-30)
- Added `src/lib/server/models/auth-identity.ts` and model tests; registered tests in `test:models`.
- The model stores only provider, opaque provider subject and canonical UserAccount ID. Unique indexes prevent subject takeover/duplicate mapping and more than one account identity per provider. Test confirms case-sensitive subject preservation and strict token/email/role rejection.
- Exact-head CI [46383830621](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383830621) passed on `2889616f1edefcab571f6514abb2ca829402fea9`: Compose, install, lint, model tests, isolated MongoDB integration, type-check and build.
- No provider callback, account link/unlink, session or private route was added.


## AUTH-OAUTH-IDENTITY-POLICY-1 — implementation and exact-head verification (2026-11-30)
- Added `src/lib/server/auth/oauth-identity-policy.ts` and `.test.ts`; registered in `test:models`.
- Policy self-review confirmed existing identity may not require repeated email claim (e.g. provider only returns email at first consent), while new account creation must require verified email. Existing email account is explicitly denied rather than silently linked.
- Exact-head CI [46384315892](https://github.com/anshumansukhija-design/Manticore/actions/runs/46384315892) passed on `1597ba9bcb8c35c6df759231742ad7769dbed34b`: Compose, install, lint, model/policy tests, isolated MongoDB integration, type-check and build.
- No persistence or Auth.js runtime code added.


## AUTH-OAUTH-ACCOUNT-SERVICE-1 — implementation and exact-head verification (2026-11-30)
- Added `src/lib/server/services/oauth-account.ts` and `.test.ts`; registered service tests in `test:models`.
- Self-review/CI corrections: lazy-load DB connection module so pure service tests do not require `MONGODB_URI`; annotate Mongoose `lean()` method list for strict TypeScript; validate bounded email candidate before conflict query; stop before identity lookup when method is disabled; protect cleanup if identity was persisted before an error.
- Exact-head CI [46385754452](https://github.com/anshumansukhija-design/Manticore/actions/runs/46385754452) passed on `c3fe32e1fc69e06a60e1b36335766e4bdb281c28`: Compose, install, lint, model/service tests, isolated MongoDB integration, type-check and build.
- No provider callback, session, endpoint or production sign-in added.


## AUTH-OAUTH-PROVIDER-WIRING-1 — implementation and exact-head verification (2026-11-30)
- Updated `src/lib/server/auth/auth-config.ts` and tests to conditionally configure Google/Apple, resolve callback identity through the canonical account service, and set canonical JWT/session subject.
- Self-review fixed a malformed test type annotation and nullable JWT callback result; exact-head lint, tests, type-check and build passed.
- Exact-head CI [46386833941](https://github.com/anshumansukhija-design/Manticore/actions/runs/46386833941) passed on `65f4dc036432561cfb2ceabd1a0fca091a64aca0`.
- OAuth readiness remains false until the next gated update; no provider credential or operational login added.


## AUTH-OAUTH-READINESS-1 — implementation and exact-head verification (2026-11-30)
- Updated OAuth readiness to integration-available after provider wiring and account resolver were verified. Credential presence remains separate from integration status; OTP methods remain blocked.
- Updated tests for missing/complete OAuth env and secret/URL non-disclosure; self-review removed duplicate assertions.
- Exact-head CI [46387479942](https://github.com/anshumansukhija-design/Manticore/actions/runs/46387479942) passed on `debb4248f25a345d17c99f8ea4557b2cefad1888`: Compose, install, lint, model/auth tests, isolated MongoDB integration, type-check and build.


## LOCAL-MONGO-REPLSET-KEYFILE-1 — replica set startup correction (2026-11-30)
- Owner's replica-set change initially failed because authenticated replica sets require a keyFile. CI diagnostics exposed a shell-command argument issue and missing keyfile mount; corrected by generating the keyfile in a named Docker volume with MongoDB ownership/mode.
- Compose now has separate keyfile preparation and idempotent replica initialization services; CI waits for healthy MongoDB and records diagnostics on failure.
- Exact-head CI [46389567526](https://github.com/anshumansukhija-design/Manticore/actions/runs/46389567526) passed on `80e9b011f170c4daff6f3d24a3fd4c1f15ddbc36` through lint, model/integration tests, type-check and production build.


## AUTH-CURRENT-ACCOUNT-1 — implementation and exact-head verification (2026-11-30)
- Added `src/lib/server/auth/current-account.ts` and tests; registered tests in `test:models`.
- Self-review: only Auth.js session ID is used as account pointer; account status and grants are reloaded from DB; foreign, revoked, malformed and invalid-scope grants are filtered; all DB failures return null.
- Exact-head CI [46390366050](https://github.com/anshumansukhija-design/Manticore/actions/runs/46390366050) passed on `2b303b70b16576505b95df5b2ab3682c1d96bc3a` through lint, model tests, MongoDB integration, type-check and production build.


## AUTH-METHOD-SETTINGS-SERVICE-1 — implementation and unit verification (2026-11-30)
- Added `src/lib/server/services/auth-method-settings-service.ts` and unit tests; registered in `test:models`.
- Service uses MongoDB session transaction, rechecks active admin, initializes the singleton, applies revision CAS and writes audit event within the same transaction. Failure/transaction errors fail closed.
- Self-review corrected eager database env import, null-session test injection and strict Mongoose result typing.
- Exact-head CI [46391477075](https://github.com/anshumansukhija-design/Manticore/actions/runs/46391477075) passed on `ea37defa6c5129470bc9bd8e9710a2e54368aef5`.
- Integration against actual MongoDB transaction and audit collection is the next test batch; no route or method activation.


## AUTH-METHOD-SETTINGS-TRANSACTION-TEST-1 — implementation and exact-head verification (2026-11-30)
- Added MongoDB integration test for settings mutation and audit atomicity using the real repository and authenticated rs0; test is restricted to loopback `manticore_test`.
- Verified audit failure rollback, success commit with revision/audit, and stale revision conflict. Restores singleton and cleans test account/grant/audit rows.
- A prior CI run failed at type-check due to inferred lean result type; corrected with explicit typed projection. Exact-head CI [46392189389](https://github.com/anshumansukhija-design/Manticore/actions/runs/46392189389) passed on `c61d985d6cde93e216230aa635f8fa11577fe754` through lint, model tests, all integration tests, type-check and build.


## FIRST-ADMIN-OAUTH-BOOTSTRAP-POLICY-1 — implementation and exact-head verification (2026-11-30)
- Added pure policy and unit tests; registered tests in `test:models`.
- Self-review confirms this helper does not create accounts, bypass Auth.js itself, issue grants or trust request-supplied admin state. Caller must supply trusted admin-state result.
- Exact-head CI [46394903746](https://github.com/anshumansukhija-design/Manticore/actions/runs/46394903746) passed on `f8e8bc03e23aaf37267326bbcc9d7d94332557bf`: lint, tests, MongoDB integration, type-check and production build.


## FIRST-ADMIN-OAUTH-RESOLVER-INTEGRATION-1 — implementation and exact-head verification (2026-11-30)
- Updated `src/lib/server/services/oauth-account.ts` and its tests to query active platform-admin state from trusted MongoDB AccessGrant + active UserAccount records and apply the already-tested configured verified-email policy only when the selected OAuth method is disabled.
- The exception is limited to Google/Apple, exact normalized configured/provider-verified email match, and explicitly absent active-admin state. It returns/creates only a normal canonical account and provider identity; it does not create grants or enable methods.
- Exact-head CI [46395383970](https://github.com/anshumansukhija-design/Manticore/actions/runs/46395383970) passed on `3ea02f55ba14c0aaae3b92d82968f368f361194b`: Compose/rs0, install, lint, model/service tests, MongoDB integration, type-check and production build.
- Next: approved `FIRST-ADMIN-BOOTSTRAP-SERVICE-1` service + deterministic tests + loopback MongoDB transaction integration. The owner-run CLI is a later separate batch.

## FIRST-ADMIN-BOOTSTRAP-SERVICE-1 — implementation and exact-head verification (2026-11-30)
- Added src/lib/server/services/first-admin-bootstrap-service.ts and deterministic unit tests. Service resolves the owner only from MANTICORE_BOOTSTRAP_ADMIN_EMAIL, requires an active canonical account with verified email and persisted selected Google/Apple identity, and fails closed for existing active admins, malformed settings, disabled/unready provider credentials or CAS conflict.
- In one MongoDB transaction it enables exactly the selected ready OAuth method, creates the first unscoped platform-admin AccessGrant with the owner as grantor, and appends the immutable audit event. No public endpoint or user-ID input exists.
- Added a loopback-only MongoDB rs0 integration test for success, audit-failure rollback and repeat invocation denial. Then extended it to race two concurrent attempts and verify exactly one admin grant and audit event.
- First CI attempts surfaced implicit-any errors in Mongoose lean-result test/service paths; explicit narrow types fixed them. Exact-head CI [46399771365](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399771365) passed on 1a9551af094335dd02a97e11f42c983af19a4e86: lint, model/unit tests, serialized MongoDB integration, type-check and build.

## FIRST-ADMIN-BOOTSTRAP-CLI-1 — implementation and exact-head verification (2026-11-30)
- Added src/lib/server/scripts/bootstrap-first-admin.ts and bootstrap:first-admin package script. It requires a supported provider plus --confirm-first-admin-bootstrap, invokes only the verified service, emits non-secret status and returns nonzero on denial.
- Added argument guard tests for missing confirmation, unsupported provider and extra/missing arguments; registered in test:models.
- Integration tests are serialized because they share the loopback manticore_test database. No production DB is targeted by tests.
- Exact-head CI [46399965213](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399965213) passed on 6d6894de26282cf53ad9ed9098a2d6dc7677670d: Compose/rs0, lint, all model/unit tests, MongoDB integration, type-check and production build.
- Owner action remains: configure private OAuth/database environment, sign in once through the verified provider callback, then explicitly run the command. The assistant did not execute the bootstrap or access credentials.


## DOC-RECON-72-1 — current-state docs reconciliation (2026-11-30)
- Documentation-only update to `docs/PROJECT_MANIFEST.md`, `docs/MASTER_STATE.md` and `docs/REQUIREMENTS_TRACEABILITY.md`; reconciles current backend evidence to canonical requirements Sections 1–72 while retaining older records as history.
- No application code, dependencies, schema, route handlers, canonical requirements, provider activation or first-admin bootstrap changed.
- PR #9: [documentation reconciliation](https://github.com/anshumansukhija-design/Manticore/pull/9), open and draft; not merged.
- Initial exact-head CI [46406628239](https://github.com/anshumansukhija-design/Manticore/actions/runs/46406628239) passed on the then-current head `bed033f3a784e504f9f57f19c137787df7036c17`. Later commits changed the PR head; this earlier run is not evidence for the latest head.

## DOC-RECON-SUPPORT-1 — supporting control-doc reconciliation (2026-11-30)
- Added current branch/Codespaces/local-change/duplicate-dev-server guidance to `docs/BUILD_START_CHECKLIST.md`; clarified existing vs future API surface in `docs/API_CONTRACTS.md`; reconciled backend dependency sequence in `docs/DEPENDENCY_MAP.md`.
- Exact-path scope approved in `docs/PROJECT_MANIFEST.md`. Preserved historical entries and the user's local uncommitted `package.json` and `next-env.d.ts` changes; they are not included in remote commits.
- PR #9 remains open/draft and owner-controlled. No merge, provider activation, bootstrap or live-money operation performed.
- Latest known CI run [46407303310](https://github.com/anshumansukhija-design/Manticore/actions/runs/46407303310) was triggered for head `6b9989025ff65ac2149d8b6eca46de69deb88790`; at the time this log was authored it was still in progress. Check the final status against the current PR head before claiming verification.

## DOC-RECON-BATCHLOG-1 — batch log update (2026-11-30)
- Added these append-only records to make the two completed documentation batches auditable. This update is documentation-only and does not certify CI, production readiness or owner browser acceptance.


## AUTH-METHOD-ADMIN-API-1 — implementation and verification record (2026-11-30)

- Implemented read-only snapshot support with revision-1 disabled defaults and strict complete-catalogue validation; implemented admin GET/PATCH handlers with canonical active-admin authorization, strict request/response validation, safe readiness and errors, and delegation to the existing transactional update service.
- Added route tests for authorization, full response shape, malformed/strict inputs, duplicate methods, service delegation, conflicts, safe failure handling, default snapshots, persisted snapshots and corrupt/extra-field snapshots. Registered the route test in `package.json` (Batch B); no dependency or package-lock change.
- Source commits: snapshot service `60f2bae9e0e0d226c93f41acfa616aa9b30ac912`; route `11e2ba3fc1c11dec84008503b7a2d5c2fb16b598`; route tests `13ed68edcb949fe3d053608014b8cb4f9ab489a3`; package registration `d09816220ff36dad2b2243801180ad5d0eddeb97`; response hardening `8513c6932dca0dcb1a55f0975f4754c49b0d3054`; added snapshot/readiness tests `7155c239e5abf69f5fc5e0e68b2ddb789c7034cf`.
- Contract documented in `docs/API_CONTRACTS.md`; manifest path/status updated. Account B files, new providers, database schema, dependencies, package lock, provider activation and first-admin bootstrap were not changed.
- CI on code head `8513c6932dca0dcb1a55f0975f4754c49b0d3054` passed run [46408719729](https://github.com/anshumansukhija-design/Manticore/actions/runs/46408719729). Additional test commit `7155c239e5abf69f5fc5e0e68b2ddb789c7034cf` has run [46408900324](https://github.com/anshumansukhija-design/Manticore/actions/runs/46408900324); docs/API contract commit `a92cf1c8818e78d256e4bf16fadea63976e2b6c9` has run [46408966293](https://github.com/anshumansukhija-design/Manticore/actions/runs/46408966293). Both were still in progress when this log entry was authored. Verify exact final branch head before marking the batch verified.
- No owner-side browser/provider/bootstrap or production deployment acceptance is claimed.


### AUTH-METHOD-ADMIN-API-1 — exact-head CI completed
- Exact-head GitHub Actions run [46409081684](https://github.com/anshumansukhija-design/Manticore/actions/runs/46409081684) succeeded on `f5bdb8b7ea14dd823f936dbea4b993825c6b78cd`.
- Observed successful stages: install; lint; server-side model/unit suite including the admin auth-method route tests; serialized MongoDB integration suite including auth-method settings transaction/audit tests; TypeScript type-check; production build.
- This supersedes the earlier entry noting that the run was still in progress when that entry was written. The current manifest records the verified code and API contract evidence; a final docs-only commit's own CI is checked separately.


## ADMIN-ROUTE-FOUNDATION-1 — existing route audited and verified (2026-11-30)

- The approved `src/app/admin/page.tsx` already existed on the branch and matches the manifest: server-side `getCurrentPlatformAccount("admin")`, fixed local sign-in callback on denied/unknown access, authorized account email only, and a non-interactive planned-module roadmap.
- Reviewed the canonical loader `src/lib/server/auth/current-account.ts`: it reloads active account and persisted grants; session ID is an identity pointer only; database/loader errors deny access.
- Exact-head CI [46409531148](https://github.com/anshumansukhija-design/Manticore/actions/runs/46409531148) passed on `e227a0b0236822cc466913777f86f15f2a1cede0` (lint, model/unit tests, MongoDB integration, type-check and production build).
- No route code change was needed. No admin action, auth-method settings UI, role/grant management, seller moderation or financial operation was added. Owner browser acceptance and first-admin bootstrap remain pending.


## FIRST-ADMIN-OAUTH-ATOMIC-BOOTSTRAP-1 — implementation and verification (2026-11-30)
- Owner-approved manifest entry: `docs/PROJECT_MANIFEST.md` (commit `b7fb9ea7a1c278213e48e158d967a5907a940bec`).
- Implemented atomic first-admin callback service and unit/integration coverage in `src/lib/server/services/first-admin-oauth-transaction.ts`, `src/lib/server/services/first-admin-oauth-transaction.test.ts`, and `src/lib/server/services/first-admin-oauth-transaction.integration.test.ts`.
- Integrated the verified first-owner exception in `src/lib/server/services/oauth-account.ts`; updated `src/lib/server/services/oauth-account.test.ts`; registered suites in `package.json`. No dependency or lockfile change.
- Self-review added transaction-abort handling for settings CAS conflict and explicit denial of dangling provider identities. Account/identity/grant/settings/audit writes share one MongoDB transaction; provider readiness and exact configured verified email are server-checked.
- Exact code-head CI [46425237222](https://github.com/anshumansukhija-design/Manticore/actions/runs/46425237222) passed on `cb154001c3d11c8f6b60d229ca19bf7a401cc6ef`: lint, model/unit tests, loopback MongoDB integration, TypeScript type-check and production build.
- No local command was executed by the assistant. No bootstrap CLI, provider credential setup, PR merge or live browser acceptance was performed.


## FIRST-ADMIN-OAUTH-ATOMIC-BOOTSTRAP-1 — final self-review and CI (2026-11-30)
- Final reviewed code head: `64699d289ded5525283e04b6b3ba24f63a57eaa7`; exact-head CI [46426392267](https://github.com/anshumansukhija-design/Manticore/actions/runs/46426392267) passed: lint, model/unit tests, loopback MongoDB integration, TypeScript type-check and production build.
- Final review addressed: selected OAuth provider may already be enabled; settings revision is bounded below `Number.MAX_SAFE_INTEGER`; dangling provider identity cannot create a replacement account; settings CAS failure aborts account/identity writes; immutable bootstrap audit permanently blocks callback and guarded CLI replay after grant revocation.
- Test-suite corrections were made after failed intermediate CI attempts: fake repositories now implement the audit-marker query; MongoDB CLI integration tests exercise audit failure before the first successful bootstrap and then test concurrent one-time attempts. The exact final code-head CI passed.
- Final test cleanup removes the audit record using the actual canonical account ID returned by the database, not a separately generated test fixture ID.
- No local Codespace commands were run by the assistant. No CLI bootstrap, credential changes, PR merge or owner browser acceptance occurred.


## AUTH-SECURITY-SINGLE-BRANCH-INTEGRATION-1 — combined verification (2026-12-01)

- Backend final rollback head `cf19887e0ac4f355ded471bf143a70e44a9e36cb` passed CI 46646880028. The prior failed type-check concerned two test assertion casts, not a runtime failure.
- Frontend source `4adf42634b30558f9aeae63575990d44cd9801eb` was copied into the current backend branch without merging or rewriting either branch. Manifest `d3c2fa7329f232ee6e44ccd02cd54d03c4cf68c1` authorized precisely four UI files and the test:admin-ui script. Five changed files verified; all backend scripts/dependencies and security code preserved.
- Combined SHA `1a258a049135346a174948b768c3a0b543b14a8b`, [CI 46647519535](https://github.com/anshumansukhija-design/Manticore/actions/runs/46647519535): lint, model/unit, admin UI regression, loopback MongoDB integration, type-check and production build all successful. No local commands, live provider tests, provider activation, bootstrap, production DB access or merge.
- Single active branch, PR #9 draft/unmerged. PR #11 superseded; retain its source history. Remaining live security gates described in MASTER_STATE and API_CONTRACTS.


## WHOLE-SITE-BASELINE-RECONCILIATION-1 — 2026-12-01
- Owner requested a careful full-site gap review and then continuation. Read canonical §§1–72 and relevant phase/acceptance sections, ledger/current-state/manifest, non-truncated 220-entry tree and selected application/auth sources at `136452029bccc3f22ecf63664bb9d8f4dca88682`; observed exact-head CI [46652779743](https://github.com/anshumansukhija-design/Manticore/actions/runs/46652779743) success and earlier combined authentication CI [46647519535](https://github.com/anshumansukhija-design/Manticore/actions/runs/46647519535).
- Scope record committed at `4797d0270cf491dee1772e3b5e715f2f821a8e57`. Reconcile traceability, master state, dependencies, QA and this log without deleting historical records. Distinguish partial DB-backed public reads from synthetic UX, and implemented auth foundation from actual live readiness.
- Audit is module-level, not exhaustive independent security or requirement-by-requirement acceptance testing; do not invent completion percentage. New documentation commit needs its own exact-head CI verification. No local Codespace commands, app changes, dependencies, main merge, provider activation or live bootstrap. Next: focused auth review and seller onboarding operational milestone per current handoff.


## AUTH-SECURITY-CALLBACK-COOKIE-REVIEW-1 — 2026-12-01
- Previous whole-site reconciliation head `f363e4fdd211034e7913dce3410d9d203fe87599`: observed CI [46655212377](https://github.com/anshumansukhija-design/Manticore/actions/runs/46655212377) success.
- Focused source review found callback attempt cookie lookup could collapse duplicates, unlike PATCH proof lookup. Commit `09a1443c9ed018baf1f0bdae21ce48d9f691f478` modifies exactly the two existing authorized step-up handler/test files: reject duplicate, malformed and oversized attempts; regression tests cover both identical/distinct duplicates and ordinary unrelated cookies. Compared exact changed-file scope. New code CI not observed at first check; no local test claim.
- Recorded remaining §72 release blockers and proposed provider-independent seller service batch. Existing seller application commands are pure; no transactional submission/review service or protected seller workflow currently exists. Audit writes must be in the same transaction (existing general writeAuditEvent does not accept a session).
- No dependencies, secrets, production data, provider activation, bootstrap or main merge.


## SELLER-APPLICATION-TRANSACTION-1 — implementation (2026-12-01)
- Owner continuation scope recorded at `43d106af8f4f7e6a8ab7469357e25dd248257e61`. Source/test commit `5b6c949762f7d9605bb235c5d2a5cade065397f9` adds three approved files under src/lib/server/services: seller-application-service.ts, seller-application-service.test.ts and seller-application-service.integration.test.ts. Separate test-registration commit `990347d6bb3f1ef202ef4af317028be4b9fae144` changes only package.json scripts; no dependency or lockfile changes. Compared changed paths against approved scope.
- Internal submitSellerApplication: strict applicant input, server session identity, transaction-local active account/owner lookup, transition policy, exact status/updatedAt CAS, monotonic timestamp, full-document validation, same-transaction AuditEvent, bounded safe result. Unit tests cover identity, injection, ownership/state/conflict and audit error; loopback-only integration tests cover foreign/suspended users, rollback, concurrent submission, stale replay and resubmission metadata clearing.
- Prior auth code CI 46657031309 and docs CI 46657257814 passed. New seller test registration head CI not yet observed. No local Codespace tests or live acceptance claimed. Concurrent account revocation ordering and future monotonic token discipline remain pre-live obligations; no public route or approval/grant issuance.


## WHOLE-SITE-REQUIREMENTS-EXPANSION-1 — 2026-12-01
- Owner continuation after full document scan and section review; authorized scope commit `61b3b0a8851578c9ad88ffaf84fc0cea1919e423`. Canonical requirements commit `58cfb3bcb010364b51e35c5d5957361b6af087af`: 12 new sections (73–84), 40 unique extension IDs with phase, requirements and acceptance, 16 targeted replacements (scope, excluded auth workflows and historical state). Original audit was a full programmatic line scan plus targeted passage review, not an independent manual/legal certification.
- Recorded candidate commerce models without approving implementation/activation; mandatory safety/market controls preserved. Mapped all 40 IDs to domains, dependencies and canonical acceptance. Previous seller implementation CI 46657778726 and docs CI 46658003665 succeeded; no new application code/tests in this docs batch. New documentation exact-head CI not yet observed. Next: seller draft creation and owned read. No main, merge, provider, secrets or production changes.


## SELLER-APPLICATION-DRAFT-READ-1 — 2026-12-01
- Scope commit `c15dcb55ab1b438d29c0f8c7d6b0bbb76d213873`; implementation `bb24a6469a932c2c964d4d064ce782d344295ba1` modifies exactly existing service and unit/integration test files; no dependency/schema/routes. Compared exact changed paths. Prior 84-section baseline CI 46661335574 success.
- Added createSellerApplicationDraft and readLatestSellerApplication; strict input, trusted session actor, transactional active account, latest-owned query, safe applicant-only DTO, unique active/version constraints, same-transaction audit; first version or next after withdrawal, duplicate insert conflict, no approved/rejected reapplication. Reuse existing test registration.
- Tests authored for injection, invalid/inactive actor, owner isolation, safe projection, duplicate/concurrent create, audit rollback, version increment and blocked lifecycle states. Corrected prior fixture arithmetic for monotonic timestamp. Integration fixtures simulate states only, do not claim actual withdrawal/review implementation. New CI 46662072889 in progress at first check. Before live operations verify deployed indexes, revocation ordering, applicant-facing feedback, KYC/agreements and full authorization/UI. Next owned save/withdrawal, review flow. No merge, activation or production changes.


## SELLER-APPLICATION-EDIT-WITHDRAW-1 — 2026-12-01
Manifest scope 8cdf4ccffc1e55bb6cb22603a9ef09cc69d86651. Prior source CI 46662072889 and docs CI 46662294201 successful. Three existing source/test paths updated through a8881340181e246e9b672960ac3af2c36f7b5634; new tests written, CI unverified at record creation. Existing withdrawal policy retained; no schema or dependency changes. No local tests, live operation, bootstrap, main merge or provider activation.


### SELLER-APPLICATION-REVIEW-START-1 — 2026-12-01
Manifest scope commit 36c7f91ec294761c4df469b63733952150631022; source 6197b9baf97b6794064ceb469a76ffa1209af05e; unit tests 6236cb0f92b4e03c6cf873ac993dbfa834b43b8d; integration tests 2a92d52a1ae488db6cfecfdbe7fbff0ce21edb86. Compared source range: only three approved service/test paths changed. Prior edit/withdraw CI 46663035872 success. New source exact-head CI pending observation; no local test execution claim. Implementation is internal review-start only, no grants/approval or live operation. Next inspect CI, then scope decisions and evidence retention. No merge or activation.


### SELLER-APPLICATION-REVIEW-DECISION-1 — 2026-12-01
Manifest 9921eb205d136f92b139e288a579b946b14dddf0; service 658234fa95d6f42afc357b0b2d8cadad46244edf; unit 23d81b684cd5bb9e2817dd130dbe64f43b06dcf8; integration dcfec5dfa2d7b9669b6f37b1a3cf9d26adceb731. Exact scope compared, three source/test paths. Previous review-start CI 46663728939 succeeded; new exact-head CI pending observation. Implemented non-approval decision with atomic reason history, self-review prevention, private projection, status/token CAS. Reason limited to existing audit schema 8–500 characters; no applicant feedback contract or KYC policy invented. Tests written for rollback, race, note persistence and no seller grant. No local run claim, merge or activation.


## SELLER-APPLICATION-REVIEW-DECISION-1 — CI correction verified

- Verified code head: 207475561a1e826c786d2e492f4aa4a11190fbb6.
- CI run 46696481567 completed successfully:
  https://github.com/anshumansukhija-design/Manticore/actions/runs/46696481567
- Fixed integration test dependency mismatch between
  review-start and review-decision repositories.
- No production authorization policy or assertion weakened.
- Review decision and resubmission transaction coverage verified.
- Canonical requirements Sections 1–84 remain authoritative.
- Next: reconcile seller approval dependencies, evidence
  requirements, profile creation and scoped access grants.
- Concurrent account revocation ordering and live acceptance
  remain outstanding.
- No provider activation, bootstrap execution, deployment
  or main merge.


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


## SELLER-AGREEMENTS-MANAGEMENT-1 — test correction

Initial local verification: 544/545 passed.
The bounded history privacy assertion failed because
a synthetic ObjectId was a substring of an allowed
SHA-256 fingerprint.

Corrected assertions to check complete serialized
values and exact response-field allowlists.

No production implementation or authorization rule
was changed to resolve the failed test.

Targeted agreement regression suite, TypeScript,
ESLint and the complete registered model/server
unit suite passed after correction.

Exact-head full CI verification remains required.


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

### ADMIN-SELLER-REVIEW-INTERFACE-1

Baseline `b8dcba0239c266433a2356c691f1e836fe4ce259` was green in exact-head CI [46723203475](https://github.com/anshumansukhija-design/Manticore/actions/runs/46723203475). Implemented the gated administrator queue, detail and validated decisions, and connected owner-safe correction codes in the applicant workspace. Changed paths are enumerated in the manifest entry. Local lint, TypeScript, production build, 570 model/unit tests, 16 UI tests, six focused seller MongoDB integration tests and diff checks passed. The full local MongoDB run passed 20/21: the agreement workflow returned a conflict at the second acceptance assertion (line 961). The identical focused failure reproduced on an untouched baseline checkout with the same isolated MongoDB. No agreement test or implementation was changed. Local Chromium verified the disabled-test-gate view with no mutation controls and no horizontal overflow at 390/768/1366px, and the applicant route. The first smoke script failed due to a timer name shadowing Node's global, corrected in the passing rerun. Full authenticated HTTPS browser acceptance and live activation remain open. Published-head CI is tracked on the consolidated branch.

### SELLER-ONBOARDING-CONNECTED-WORKFLOW-1

Baseline `2d401812d97ade5d6bf3049f6dcde4ae0ddaf558` passed the exact-head checks with 570 unit/model, 16 UI and 21 MongoDB integration tests, plus ESLint, TypeScript and the production build. The manifest records the authorized source paths. [CI 46726411252](https://github.com/anshumansukhija-design/Manticore/actions/runs/46726411252)

The earlier second-agreement-acceptance conflict correlated with reuse of a synthetic MongoDB database across development branches. Inspection found the legacy unique `applicationId_1_key_1_version_-1` index alongside the current acceptance index. Current records have no legacy key or version, so two different acceptances for the same application collide under the legacy index. Three consecutive agreement-focused runs and the full 21-test suite passed on a fresh authenticated loopback replica set. The agreement test now detects an incompatible unique index before exercising the workflow. Recreating the legacy index shape in a separate disposable database reproduced the diagnostic. The older database was preserved.

Connected isolated applicant submission and receipts, owner-safe correction and resubmission, permitted withdrawal and a new version. The administrator review form resets with the persisted revision and supports reload after a conflict. The shared account loader denies a missing platform scope, and the Sellers & Verification navigation group now includes its implemented workspace. Browser testing identified early native form submissions before hydration and a mobile navigation overlap. Hydration guards and page spacing resolved them. Administrator queue detail links use normal browser navigation to support keyboard activation during startup.

Local verification passed with 572 unit/model tests, 16 UI tests, ESLint, TypeScript, a production build and diff checks. Authenticated Chromium on loopback HTTPS with a separate synthetic replica set exercised draft creation, reload, submission, administrator review and corrections, applicant-safe feedback, resubmission, renewed review and rejection, and a second applicant's withdrawal and new version. Browser requests also verified stale-token recovery, duplicate submission denial, cross-origin denial, denial of another applicant's mutation, an empty queue and unavailable verification and agreement states.

SEL-EXT-01 and the associated administration and security requirements remain partial. Both interfaces explicitly report unavailable verification and agreements and blocked approval when trusted dependencies are absent. Historical acceptance and current acceptance requirements need authorized evidence before they can be displayed. The next batch should address governed verification and agreement presentation, protected document storage, material-change notices, genuine signer authorization and concurrent revocation ordering before enabling seller approval. Seller dashboard and shop foundations can follow the approved dependency order.

### SELLER-VERIFICATION-AGREEMENTS-CONNECTED-1

The baseline was `40cac34406f24de767f03a35f4488a88be96a826`. The owner brief independently verified 572 registered unit/model tests, 16 UI tests, 21 MongoDB integration tests, ESLint, TypeScript and the production build. The previous Chromium result and legacy agreement-index diagnosis are local evidence from that batch. [Exact-head CI 46730687447](https://github.com/anshumansukhija-design/Manticore/actions/runs/46730687447)

Connected the existing verification services through both seller routes. The workspace uses the reserved fictional market, one approved policy fixture per seller type and server-derived evidence sample references. Administrators review each requirement using a private fixed reason and the existing exact subject, evidence and publication checks. Applicants see assessment status, expiry, correction guidance and allowable replacements. The public in-browser synthetic demonstration retains its separate storage and controls.

Connected existing agreement authoring, independent publication, withdrawal, preparation and acceptance for the same fictional market. Every agreement and fee document is non-binding synthetic text. Both the server and browser compute SHA-256 fingerprints. Presentation issuance persists the exact actor, application, subject, publication and document binding with a 15-minute validity window. A separate affirmative action records assent and presents a receipt. Replacement versions preserve prior acceptance history.

Provisioning uses the exact development test gate and two distinct, already established test administrators. On a fresh isolated replica set, use `NODE_ENV=development`, `MANTICORE_SELLER_APPLICATION_TEST_UI=1` and `MONGODB_URI=mongodb://127.0.0.1:27017/manticore_test?directConnection=true` for the fixture process. Run the following with the two synthetic actor IDs. The browser test server uses the same gate and an explicit loopback HTTPS `AUTH_URL`. The fixture approval expires after 24 hours. The script preserves an existing policy and requires a fresh QA database if the previous test policy is invalid or expired.

```sh
node --conditions=react-server --env-file-if-exists=.env --import=tsx src/lib/server/scripts/seed-seller-test-verification.ts AUTHOR_ID PUBLISHER_ID
```

Local registered results were 572 unit/model, 16 UI and 22 MongoDB integration tests. Targeted regressions, ESLint, TypeScript, a production build and exact-path diff checks also passed. The connected regression checks the denied gate under ordinary CI configuration. A separate invocation with the exact opted-in loopback URI and `NODE_ENV=development` exercised the positive workflow, concurrent evidence writes, invalid market and asset inputs, foreign access, missing scope, self-publication denial, explicit assent and evidence replacement.

Authenticated Chromium over loopback HTTPS verified independent agreement authorship/publication, evidence submission and attributable review, treated an expired synthetic fixture as requiring replacement, replaced rejected and expired samples, and exercised correction and resubmission. It verified both document fingerprints before assent, denied stale presentation acceptance after publication of a replacement, accepted the new version, retained historical receipts, and displayed agreement withdrawal without erasing history. It also checked denied foreign/application and cross-site requests, missing and revoked administrator grants, blocked seller approval, and applicant and administrator layouts at 390, 768 and 1366 pixels. The harness used ephemeral signed Auth.js test sessions and the real canonical server authorization. A focused authenticated browser run also exercised keyboard subject setup, a wrong-market form value and two simultaneous evidence mutations using the same token. Only one mutation persisted. Initial reruns identified a disk capacity problem and a verification decision label that was ambiguous in browser automation. Clearing disposable artifacts and explicitly associating labels resolved those issues.

The next milestone is the governed approval boundary, followed by seller profile and seller dashboard/shop foundations. Before enabling that boundary, establish protected document storage and retention, actual market and policy governance, valid signer authority, material-change notice delivery, and transactional revocation ordering.

### SELLER-APPROVAL-GOVERNANCE-1

Baseline `472e877c5af24b56b83a7dafce4dc2e97754b831` passed 572 unit/model, 16 UI and 22 MongoDB tests, ESLint, TypeScript and production build. Counts were independently verified in the owner brief. The predecessor browser journey was locally verified. [Exact-head CI 46886442361](https://github.com/anshumansukhija-design/Manticore/actions/runs/46886442361)

Hardened append-only presentation writes and persisted binding validation against existing issuance IDs, full dates and document fingerprints. Current agreement status checks an exact persisted acceptance independently of bounded history, then validates owner, subject, identity, agreement, publication, synthetic signer and attributable presentation. Valid history is retained through withdrawal. Both protected routes use a common bounded readiness snapshot and keep approval blocked after test data requirements are satisfied.

The enrolled agreement and verification publication writers advance the same market/entity fence inside their state-and-audit transaction. The positive integration regression races a real agreement withdrawal with a stale conditional claim and checks that competing claims cannot both win. An injected publication audit failure rolls back the fence and leaves the agreement effective. These are contention and rollback checks for enrolled writers. Approval-specific step-up, authoritative signer and notice records, protected storage, and governed account/session, grant and policy-approval revocation paths are still missing. No approval transition or profile issuance path is exposed.

The positive flow has a dedicated CI job on a separate runner with a disposable MongoDB replica bound to loopback. The existing authenticated integration job retains gate-denial coverage. The positive test explicitly fails if the expected isolated gate is absent. To reproduce against a fresh local replica listening only on port 27017:

```sh
NODE_ENV=development MANTICORE_SELLER_APPLICATION_TEST_UI=1 MANTICORE_REQUIRE_POSITIVE_SELLER_WORKSPACE=1 \
MONGODB_URI='mongodb://127.0.0.1:27017/manticore_test?directConnection=true' \
node --conditions=react-server --env-file=.env.example --import=tsx --test \
  --test-name-pattern='isolated workspace binds synthetic fixtures' \
  src/lib/server/services/seller-verification-workflow.integration.test.ts
```

Authenticated HTTPS Chromium verified the applicant and administrator readiness panels from incomplete to satisfied test evidence and a current agreement. Approval controls remained absent. It also exercised expired and rejected evidence replacement, stale agreement denial, historical acceptance, agreement withdrawal and grant denial. The first model run caught an eager database-environment import in the fence; the import is now deferred until the transactional operation. The cloud worker ran out of Docker layer storage during local container startup, so the local isolated integration verification used a native loopback replica instead.

Local final verification passed 572 unit/model tests, 16 UI tests, 22 isolated MongoDB integration tests with the gate denied and the separate positive gated regression. ESLint, TypeScript, the production build and exact-path and diff checks passed. The production build was rerun after clearing the disposable test database and generated cache.

Next dependency is the complete governed approval boundary, followed by `SELLER-DASHBOARD-SHOP-MANAGEMENT-1`. The existing SellerProfile owner uniqueness, Shop ownership link and shop-scoped seller grants remain the foundation. Public discovery requires an active shop and an approved seller.

### SELLER-APPROVAL-AUTHORITY-COMPLETION-1

Baseline `2a78e72036d7ade180eaf4b0984c24184ecd91bc` passed 572 unit/model, 16 UI, 22 MongoDB and one positive isolated workspace test, plus ESLint, TypeScript and the production build. This is the independently reviewed predecessor checkpoint. [Exact-commit CI 46894738089](https://github.com/anshumansukhija-design/Manticore/actions/runs/46894738089)

Auth.js fresh login now registers a hashed canonical session binding and records the current account epoch. Every subsequent protected session resolution requires the same persisted active binding. The isolated writer supports suspension, targeted session revocation, revoke-all, eligible platform grant revocation and verification approval revocation. It uses the existing proof store for exact normalized action authorization and an independent immutable decision record. Prior unbound JWTs require a fresh login. The existing provider challenge remains dedicated to authentication settings.

The default authentication-settings writer and governed actions recheck session authority under one platform fence. Evidence submission, review and agreement acceptance use the market/entity fence before the application CAS. Verification approval revocation uses the same market fence and the existing unique revocation record. The integration test pauses real evidence submission across a revocation, verifies retry observes the revoked policy, and confirms no evidence commits. It also checks concurrent suspension against a stale platform transaction, simultaneous proof use, action/session and command substitutions, expiration, audit rollback, malformed platform grants, recovery denial and legacy restore safety.

The positive isolated MongoDB job runs the existing workspace and governed authority regressions serially. The standard integration job exercises disabled-gate behavior. Authenticated loopback HTTPS Chromium proved access to a saved draft and the authorized administrator workspace, then replayed the identical signed seller JWT after internal revoke-all. That JWT was denied by Auth.js and the protected applicant view. A freshly bound session reopened the saved draft and the older cookie remained denied. An initial browser harness run needed an explicit database connection before writing its synthetic decision fixture. The standard integration suite was rerun on a clean replica after browser fixtures tripped the first-admin empty-database guard.

Local verification passed 23 targeted regressions, 572 registered unit/model tests, 16 UI tests, 23 clean-replica MongoDB integrations and both positive isolated cases, along with ESLint, TypeScript, production build and exact-path diff checks.

Production proof and decision issuance for these new actions, verified administrator recovery, actual signer and notice authority, protected storage, and remaining in-flight authority ordering are still required. Approval, linked profile creation and public eligibility remain blocked. The next milestone can advance the private seller dashboard and draft shop workflow with isolated owner fixtures and separate visibility controls.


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

## SELLER-CATALOGUE-LISTING-MANAGEMENT-1 — private draft creation

The private shop page accepts a product ID, optional variant ID, SKU, price
in minor units, currency and condition. The server derives ownership from
the governed session and writes the draft listing and audit event in one
transaction. The shop page reads its ten most recent draft SKUs.

Codespaces verification passed TypeScript, ESLint, the production build,
the registered model and UI suites, 24 standard database tests and four
positive seller-workspace tests. Database coverage includes foreign-owner
denial, mismatched variants, duplicate SKUs, rollback on audit failure
and newest-first reads. Authenticated browser acceptance remains open.

## Private seller catalogue picker

Shop owners can search approved products by name and browse or filter
approved variants of the selected product. Results use batches of 20.
The existing creation service rechecks the chosen product and variant at save.
The isolated integration suite checks product matching, variant scoping
and foreign-owner denial. Model tests, admin UI tests, lint, typecheck,
build and isolated database verification passed. Browser acceptance is open.

## Public storefront navigation

Desktop and mobile navigation link to Products, and the seller application
links to the seller dashboard. Both shop directory layouts provide a main
landmark. Chromium followed the public journeys against the production
build at 390px and 1440px. Registry tests, TypeScript and ESLint passed.

## Seller dashboard sample listing preview

The public dashboard fallback displays fictional listing details. Chromium
verified product selection, variant selection and reset at 390px and 1440px
against the production build. TypeScript, lint and build passed.
