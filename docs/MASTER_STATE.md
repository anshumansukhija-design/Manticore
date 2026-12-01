# Manticore — Master State

Last updated: 2026-11-30

Current requirements snapshot: canonical Sections 1–72; dated entries below preserve historical snapshots and may mention earlier ranges/statuses. Use the latest dated current-state and PR #9 owner-review entries below for present status. Sections 71–72 are requirements/controls, not a claim that every feature is implemented. Exact implementation and CI evidence must be tied to the live branch/head.

## Repository identity and historical main baseline

The following bullets record an earlier main/storefront snapshot. They are retained as baseline history; they do not describe current PR status. See the dated PR #9 owner-review preparation entry at the end of this file for live backend review status.

- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: main
- Focused feature merge commit: 464b365e87e4869ab3fb7aac8b87fa3064b19ec5
- PR #2 from audit-current-focus-2026-11-29 is merged
- PR #1 (ux-category-browse) is closed as superseded; category-browser functionality is present on main through PR #2. No open PRs or issues were found in the current build-start audit.
- Current main routes: /, /categories, /products, /products/[slug], /shops.
- Footer removes unavailable seller/help/contact/shipping/privacy/terms links and presents limitations as plain text.
- package-lock.json exists. CI now uses npm ci on the focused branch.

## Section 47 owner scope update
Section 47 adds international customs/DDP and reverse logistics; regional payment rails/mandates and country address/tax-ID validation; financial close/period locks/reconciliation exceptions; IP/brand/recall; scoped support access and WAF/bot controls; seller multi-location/carrier/tax/staff operations; customer documents/returns/preferences/notifications; conditional fleet/POD/RTO/tracking; Phase 1 vs gated Phase 2; and an Open Decisions Checklist. This is requirements-only; main remains a synthetic non-purchasable demo.

## Product direction and source authority
The durable product/operations authority is docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md, alongside the detailed docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md Sections 1–70. The implementation/evidence index is docs/REQUIREMENTS_TRACEABILITY.md.

Manticore is intended to be a robust, international-ready multi-vendor marketplace. Homepage-led discovery; complete category/catalogue/shop/brand discovery; separate canonical products, variants, seller offers, sellers, shops and brands; secure Admin Control Center; full Seller Portal and customer account/commerce; operational finance; and market activation gates are all part of the target.

AI Search is a typed intent parser over deterministic search. The database and eligibility services supply product/shop facts. No OCR or TTS. AI must not invent catalogue facts or bypass permissions, filters or ranking.

## Current synthetic storefront
- Fixture in src/lib/sample-products.ts: 720 listing records (600 published, 60 draft, 60 suspended), 30 categories, 45 fictional shops, 30 synthetic sellers, 24 demo brands.
- /: homepage discovery and all 30 demo categories.
- /products: URL-driven synthetic catalogue search/filter/sort/pagination.
- /products/[slug]: published synthetic listing detail.
- /shops: searchable/paginated directory; cards filter catalogue, no individual shop profile.
- No purchase action or real marketplace data. Variants are display-only; stock/price are synthetic.

## Current focused branch changes
- Restores src/app/categories/page.tsx from the prior owner-approved category-browser patch.
- Adds responsive category-browser CSS and changes header Categories to /categories.
- Removes footer links to unavailable destinations; labels future seller/support/policy capability as unavailable rather than clickable.
- Makes CI use npm ci and npm cache with the committed lockfile.
- Exact paths are recorded in docs/PROJECT_MANIFEST.md; no dependencies or secrets were added.

Status: PR #2 merged to main. Final-head CI run 46261452354 passed install, lint, typecheck and production build. Main now contains /categories. Browser/visual review remains pending.

## Production implementation gaps
No production managed DB deployment/migrations. Local MongoDB/Mongoose, domain models/services and authenticated replica-set CI tests exist. Google/Apple OAuth callbacks, canonical account mapping, current-account/grant loading, auth-method settings/audit services and one-time first-admin bootstrap exist; public login UI, protected routes, recovery/session revocation, full RBAC management, seller/customer ownership and tenant isolation remain incomplete. Real seller/shop workflows, Admin Control Center, production AI search, inventory reservation, cart/checkout/orders/payments, shipping/returns/refunds/settlements/payouts, wallet, ads, integrations, analytics, tax/legal workflows and international market activation remain unimplemented or gated. The full owner requirements are recorded but not implemented.

## Required development sequence (historical; current build-start checklist below)
1. Reconcile current branch/manifest/control docs and verify focused UI branch.
2. Database/server and migration/deployment decision.
3. Auth/session/RBAC/ownership and tenant isolation.
4. Taxonomy, canonical product/variant/listing/offer schemas and media.
5. Seller/shop onboarding and verification.
6. Seller listings and inventory ledger/reservations.
7. Deterministic search, filters, sort and pagination.
8. AI search as validated intent over deterministic search.
9. Customer account, address and cart.
10. Checkout, immutable order snapshots, reservations, payments and signed/idempotent webhooks.
11. Admin moderation, finance, reports, configuration and audit alongside domain readiness.
12. Shipping, returns, support and notifications.
13. Security, accessibility, performance, backup/restore, legal review and limited pilot.
14. Wallet, advertising, integrations, B2B and international activation only after core and legal/provider/accounting gates.

## Verification boundaries
Earlier CI runs passed for their specific commits: DEMO-1 46250986602, UX-1 46251963051, UX-2 46252128856, and homepage category expansion 46252224262. They do not verify the focused branch. Final focused-head CI run 46261452354 passed; browser review remains pending. No browser review in the owner's Codespace has been performed by the assistant.

## Working rules
- Read blueprint, project spec, manifest, master state, architecture/decisions, dependency map, batch log, traceability and self-review protocol before planning.
- Exact-path manifest authority; 1–3 code files per batch; inspect diff and self-review each batch.
- Preserve local Codespaces changes; no destructive reset.
- Never mark CI/browser/security tests passed without observed evidence.
- Owner approval required for credentials, paid services, live money, legal/tax, provider activation, market launch and irreversible/high-risk actions.


## Owner scope update — Section 47 (2026-11-29)
Section 47 added to WEBSITE_REQUIREMENTS_AND_PROCESS.md. It expands international customs/landed cost and reverse logistics; regional payment/address/tax-ID compliance; finance period lock/reconciliation; IP/brand/recall; scoped support access/WAF/abuse; seller multi-location/carrier/tax/staff; customer documents/returns/preferences/notifications; conditional fleet dispatch/POD/RTO/tracking; Phase 1 vs gated Phase 2; and a pre-code owner decision checklist. Requirements only; no implementation or production readiness claim. Main remains a synthetic demo.


## Owner scope update — Section 47 (2026-11-29)
Section 47 added to WEBSITE_REQUIREMENTS_AND_PROCESS.md. It expands international customs/landed cost and reverse logistics; regional payment/address/tax-ID compliance; finance period lock/reconciliation; IP/brand/recall; scoped support access/WAF/abuse; seller multi-location/carrier/tax/staff; customer documents/returns/preferences/notifications; conditional fleet dispatch/POD/RTO/tracking; Phase 1 vs gated Phase 2; and a pre-code owner decision checklist. Requirements only; no implementation or production readiness claim. Main remains a synthetic demo.


Section 47.11 adds export/sanctions screening, product safety certification and recall traceability, marketplace consumer disclosures, chargeback representment, and seller liability/statutory reporting. These are requirements-only, market/legal gated; no production capability is implied.


Section 47.11 additionally requires export/sanctions and restricted-goods screening, product safety certificates and lot/recall traceability, marketplace consumer disclosures, chargeback representment and seller liability/statutory reporting. All are legal/market/provider gated requirements; not implemented in the demo.


## Section 48 — newly registered owner requirements (2026-11-29)
Section 48 of `WEBSITE_REQUIREMENTS_AND_PROCESS.md` adds cross-border exporter/remittance records and order-level seller/MoR responsibility; lane/category shipping eligibility; new-seller payout reserves and dispute holds; seller vacation mode; safe bulk imports and stale-price/stock concurrency; guest-cart merge/session security; promotion/partial-refund allocation; consented wishlist alerts; package-level split shipment; address/damage/RTO and seller-vs-platform shipping; scoped/masked support access; anti-abuse/AI quotas; and migration rollback/forward-recovery plans. These are requirements, not implemented capabilities. No application paths or live services were changed. Phase 1 must constrain unsupported workflows and pass the approved acceptance gates before launch.


## Section 48 review refinement — 2026-11-29
Section 48 was rechecked on PR #3. Added explicit cross-border delivery-term/version/named-place and itemized landed-cost quote requirements, quote expiry/re-acceptance and DDP lane gating; added checkout/payment partial-failure, idempotency and reconciliation cases. Refund accounting now distinguishes capture, provider settlement and seller payout. These are requirements only; production commerce remains unimplemented.


## Section 48.17 governance addition
Section 48.17 makes the website requirements document the canonical source for Section 48 and requires supporting documents to remain aligned. A documentation update or green CI check does not mean a feature is implemented, legally approved or production-ready. Future implementation needs phase/market approval, owner, exact manifest paths, decisions and acceptance evidence.

## Section 49 operational hardening — 2026-11-29
Section 49 of docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md adds operational assurance for security testing/remediation/incidents; privacy rights and processor/transfer operations; risk-based seller due diligence and applicable financial-crime escalation; product evidence expiry/revalidation and recall; measurable AI/search evaluation and index freshness; manual accessibility evidence; and accountable owners/decision records. Requirements only. The live application remains a synthetic demo; no production capability, legal approval or market activation is implied.

Repository reconciliation: PR #2 and PR #3 are merged. PR #1 was closed as superseded because its category-browser functionality was already represented on main; it was not merged. This supersedes older historical entries that described PR #1 as open. Recheck current main and CI before the next implementation batch.


## Second-pass current-domain requirements and status snapshot — 2026-11-29

Canonical requirements source: `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 1–68. This supersedes older scope summaries that referenced only Sections 1–47 or 41–49; those entries are historical change notes, not the current complete requirements range.

- Latest canonical requirements commit at this update: `c6dde88cacb2d02a4b3596282f4a73b7eb4d4bec` (document blob `cd97c8dca1f8986d4400d7267ffba4dddebd5715`).
- Second-pass audit corrected stale authority/traceability ranges, clarified Phase 1 mandatory safeguards versus deferred optional features, and tied restricted-product screening, baseline account/session/privacy and incident handling to market/category activation.
- `docs/REQUIREMENTS_TRACEABILITY.md` was extended to Sections 50–66 at commit `867a70e33852542f9a7017b2c535b9e34f36001f`. This ledger records new requirements as specified/not implemented and identifies the current Phase 1 blockers.
- Current app remains a synthetic demo storefront; no production database/auth/RBAC, real seller/customer/admin workflows, commerce/payment/fulfillment, grievance/consent/compliance workflows or market activation is verified. Prior CI runs cover only the named UI commits; browser/visual review remains pending.
- Documentation synchronization is complete for the current Sections 1–66 scope across requirements, traceability, manifest, master state, architecture decisions, API/data contracts, dependency map, QA/security/release checklists and batch log. Before the next code batch, inspect the actual current branch/tree and tests, then select exact manifest-approved paths and update implementation status only from observed evidence. Do not add broad application code from this requirements update.



## Current-domain supporting-document synchronization completed — 2026-11-29

The second-pass audit synchronized current Sections 65–66 into QA, security, release, dependency, architecture-decision, API-contract, conceptual data-model and batch-log docs. Latest canonical requirements closure commit: `688362490fd8e1f89f7c7dd4e6a1feb2bbdc5905`; traceability closure commit: `e0df5dba72c27e949edb92d331df2822925b4bc9`. All changes are documentation-only. Production marketplace features remain unimplemented; next step is current-code inspection and a small approved implementation batch.


## Build-start snapshot — 2026-11-29 (authoritative current state)

- Canonical requirements: `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 1–66. Exact paths/batches: `docs/PROJECT_MANIFEST.md`.
- Current main head at audit start: `82e025439999e4720bd72c0a6902b57c7834b8bd`; subsequent bootstrap and documentation commits are on main. Current route tree includes `/`, `/categories`, `/products`, `/products/[slug]`, `/shops`.
- GitHub repository audit found zero open pull requests and zero open issues. Closed unmerged PRs #1/#5/#6 are not pending merge actions; relevant code/spec content was checked against main.
- Bootstrap: `.nvmrc` Node 24, `.env.example`, `compose.yaml` MongoDB 8.0 local service. CI uses `.nvmrc` and validates Compose. Run `46275994101` passed for commit `7218732d917c9a9d4f1ff4e1dd17bfe303de0d42`.
- Initial DB/ODM default accepted: MongoDB + Mongoose; Zod accepted for runtime validation. Production managed host/region/cost/backup and external providers remain owner decisions.
- `docs/BUILD_START_CHECKLIST.md` is the beginner run guide. DB-1 and DB-2 are exact-path-approved next batches in the manifest. No backend service/model/production marketplace capability is implemented yet.


## Section 67–68 requirements update — 2026-11-29
- Canonical specification: Sections 1–68 in docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md. Added the owner’s international marketplace operating detail, explicit Phase 1/Phase 2 scope, and documentation conflict reconciliation.
- QA gate count is 17: Section 17 has 16 numbered foundation gates and a composite gate 17. Older “16 gates” source references are historical; QA checklist was aligned. Section 51 is present on current main and is the referenced recursive taxonomy specification.
- Requirements and traceability are target-only. Latest documentation updates do not implement DB/auth/RBAC, seller/customer/admin workflows, payments, shipping, compliance or international launch.
- Current verified app baseline remains the synthetic demo documented above. The latest repository documentation commits require their own CI status check; do not imply app tests ran as part of doc edits.
- Next work remains the manifest-approved DB-1 batch only after checking current branch/commit, package files and exact approved paths. Phase 1 market/entity/legal/provider/financial decisions remain owner gates.


## Latest requirements update status
- Canonical Sections 67–68 and aligned QA, traceability, manifest, master state, blueprint, project spec, data model, architecture, security, dependency map, roadmap, architecture decisions, release checklist, API contracts, batch log, self-review, README and PROJECT_STATUS were updated on 2026-11-29.
- Latest code CI evidence remains the previously recorded run for the app code. These documentation commits did not execute app tests; check current GitHub Actions status for latest main before asserting a new CI result.
- Requirements coverage expanded; production implementation status unchanged.


## Final requirements/traceability audit — 2026-11-29
- Canonical target scope is Sections 1–68. Section 67 captures the owner’s new international operational requirements; Section 68 reconciles references, gate count, decision sign-off and stable ID governance.
- Section 51 is present and recursively specifies unlimited taxonomy depth; its subsection numbering was corrected to 51.1 through 51.6. Section 22's cross-reference resolves.
- Section 17 and QA controls consistently use 17 gates: 16 foundational numbered checks plus expanded gate 17. Historical 16-gate source wording remains provenance only.
- Section 47.12 extends the owner decision register; traceability includes detailed reserved IDs and acceptance evidence expectations for all requested families.
- Latest requirements updates are documentation-only. Production database/auth/RBAC/tenant isolation, real marketplace operations, payment/shipping/compliance workflows, international launch and all Section 67 capabilities remain unimplemented unless later verified in source and tests.
- Latest documentation commit before this master-state update: 1b88fc4fcb46b953e98ec72123d302face8d23bb. No new CI result is asserted for these docs-only commits. Check current Actions status before the next implementation batch.
- Next implementation remains DB-1 only after current branch/commit, manifest, package files and lockfile are rechecked. Section 47.10/47.12 owner decisions gate dependent coding and activation.


## International traceability correction — 2026-11-29
- Follow-up audit detected four duplicated new planning identifiers: `ADM-01/02` and `INT-01/02` overlapped existing Admin and International readiness IDs. Canonical Section 68.7 now corrects the new IDs to `MKTADM-01/02` and `PAYINT-01/02`; existing ID assignments are unchanged.
- Traceability now contains individual QA-01 through QA-17 rows with gate-specific acceptance evidence. QA-17's composite topics require separate evidence artifacts.
- This is a documentation/control correction only. No app source, schema, migration, provider or live-market feature changed. Production gates remain not executed/not implemented; no new app CI or security/market acceptance is claimed.
- Manifest batch DOC-INTL-TRACE-2 approves the exact documentation paths for this correction. Latest commit in this batch: `12e16bf6ce527b3d523c368013be34b0eecb6acd`.


## QA-17 traceability uniqueness correction — 2026-11-29
- A second self-audit found QA-17 had been listed both in the Section 65–66 scope summary and in the detailed 17-gate register. The summary is now explicitly a scope index; the detailed QA-17 row is authoritative.
- The initial collision audit now covers both the market/admin and payment/provider ID namespaces and duplicate QA gate rows. No app implementation or test status changed.


## Final DOC-INTL-TRACE-2 self-audit — 2026-11-29
- Corrected new Section 67 identifiers to MKTADM-01/02 and PAYINT-01/02; existing ADM and INT identifiers remain reserved to their original modules.
- Removed the duplicate QA-17 table assignment by converting the older Section 65–66 row to a scope index. QA-01 through QA-17 now each occur exactly once as a detailed traceability table row.
- Rechecked all traceability table IDs: no duplicate IDs remain. QA checklist contains 17 independently listed gate rows. Manifest DOC-INTL-TRACE-2 exact-path entries are marked complete.
- Latest manifest completion commit: `38a0680e2d18239e451f92d6a9a6883a1ae54e34`. CI is not yet asserted for the latest main head; no application, browser, security or market tests were run.



## DOC-OPS-READINESS-1 — pilot operational readiness requirements (2026-11-29)
- Added canonical Section 69 covering service/environment ownership, backup/restore and owner-approved RPO/RTO, incident response/runbooks, observability/SLI/SLO, staged release/kill-switch/forward recovery, pilot charter/stop/exit criteria, accessibility/performance and evidence register.
- Added OPS-04…OPS-09 traceability and pending QA/release/roadmap checks. These are documentation requirements, not implementation evidence.
- Current app remains synthetic; no restore rehearsal, production incident exercise, live monitoring/SLO, pilot acceptance or market launch is claimed. CI success verifies only configured build checks for its commit.


## DOC-OPS-READINESS-1 — pilot operational readiness requirements (2026-11-29)
- Canonical Section 69 adds service ownership/environment separation, backup/restore and owner-approved RPO/RTO, incident response/runbooks, observability and owner-approved SLI/SLO, staged release/kill switches/forward recovery, pilot charter/stop/exit criteria, accessibility/performance and evidence register.
- Added unique OPS-04…OPS-09 traceability rows and aligned QA checklist, release checklist and roadmap. Manifest exact paths marked complete at `9e3b1f199527df7b4a075dd9a8a43a086b69f725`.
- Self-audit found no duplicate traceability table IDs; each OPS-04…OPS-09 row occurs once. Requirements are documentation only. No production backup/restore, incident exercise, monitoring, SLO, pilot or launch evidence is claimed.
- CI run `46278297890` for code/documentation commit `f9128e41d04578a287ebb8b6180a1f32c805795a` was in progress at last check; manifest completion commit has its own CI pending. Check latest Actions before asserting a result.


## DOC-REVISION-2 — owner revision reconciliation and remaining requirement closure (2026-11-29)
- Rechecked the live default branch and canonical requirements. Main head at this snapshot: `7ab3f4bdf455ef6158bacc4301c643600e5f63ac` (roadmap/gate-count reconciliation). The latest commit's CI check was in progress at the time of this snapshot: run `46278646048`; no pass is claimed here.
- Review disposition: the owner's detailed requirements are already substantially present in Sections 39, 41.7, 43, 46.8, 47.9–47.12, 48.1–48.17, 51 and 67–69. Section 47.9 remains the single Phase 1/Phase 2 authority; Sections 47.10/47.12 remain unresolved owner decisions where not signed.
- Added canonical Section 70 for remaining gaps: canonical product merge/split, spreadsheet formula-injection protection, effective-dated price-rule versions, gated B2B procurement/credit, support SLA clocks, server-enforced feature/API lifecycle controls, event taxonomy/analytics governance and the signed pilot evidence package.
- Corrected active traceability and release checklist wording from 16 to 17 mandatory QA/security gates; roadmap now treats the PDF's 16-gate count as historical source provenance and references current Sections 41–70/1–70.
- Documentation-only. No application source, schema, migration, provider or live-market capability changed. No marketplace acceptance, security, browser or operational test is claimed. Requirements remain target-only until code and evidence are verified.
- Next safe action: finish this documentation batch, check CI for the final documentation head, then re-audit exact manifest and DB-1 dependencies before any backend implementation. Do not proceed to live-market or financial coding while relevant owner decisions are unsigned.


## DOC-REVISION-2 follow-up — specification/status synchronization (2026-11-29)
- Section 70 is now reflected in `docs/PROJECT_SPEC.md`, root `README.md`, `PROJECT_STATUS.md` and `docs/BUILD_ROADMAP_AND_PROMPTS.md`; stale current-range references to Sections 1–66/1–68 in those active summaries were corrected to Sections 1–70.
- Section 70 content is summarized as target requirements only. No application feature, DB schema, provider, market, or live transaction status changed.
- CI for the preceding manifest closure commit `adfb6f6be462e0ff05dd83cbb8d611cd54ac3943` passed (run `46278728031`). The subsequent documentation commits require final-head CI verification; do not reuse the earlier green result as evidence for later commits.


## DB-3A — initial category model foundation (2026-11-29)
- Manifest authorization added before implementation for `src/lib/server/models/category.ts`, `src/lib/server/models/category.test.ts`, `package.json`, and the related traceability/state/log/CI paths.
- Added a server-only Mongoose Category model with required name, normalized slug validation and unique slug index, optional parent reference, description, non-negative integer display order, active flag defaulting to false, timestamps, and query indexes.
- Added five model-validation tests and a dedicated `npm run test:models` command; CI now runs it without requiring MongoDB or a local `.env` file.
- Scope is deliberately partial: no database repository/service, migration, category API, public DB-backed route, recursive tree traversal, indirect cycle/resource safeguards, category attributes/inheritance, seller eligibility, SEO or sitemap implementation. Existing public category pages remain synthetic.
- Self-review caught an initial TypeScript failure in the parent validator; it was corrected. The corrected model commit `4bde889fcf69da406d9410367357a35657b7125e` passed CI run `46291249664` (lint, model tests, type-check, build). The tests were then changed from deprecated synchronous validation to async validation in commit `72cb733d104e8cccdc1f7b2301294576b3f4806a3`; final-head CI run `46291305569` was pending at this note. Do not treat the earlier run as verification of that final test edit.


DB-3A final verification update (2026-11-29): final category test commit `72cb733d104e8cccdc1f7b2301294576b3f4806a3` passed CI run `46291305569` including install, lint, `test:models` (5/5), type-check and production build. The manifest records DB-3A paths complete and CI-DB-3A verified. This is schema-level validation only; public category pages remain synthetic and no DB persistence/migration/service is implemented.


## DB-3B — category tree utility (2026-11-29)
- Added a server-only pure tree builder over a complete bounded snapshot; iterative graph processing avoids recursive call-stack depth limits. It rejects duplicate IDs, missing parents, self-parenting and ancestor cycles, sorts deterministically, and enforces a caller-provided node budget without imposing a fixed depth/sibling cap.
- Tests include a 3,000-node chain plus invalid graph, budget and sorting cases. CI run for the final code commit `cb28ec07c7ba25a8900e078145415935783dae30` was in progress at this note; final build status must be checked before marking DB-3B verified.
- Public category pages remain synthetic. This utility does not read/write MongoDB or implement category APIs, migrations, admin taxonomy, recursive attributes, seller eligibility, SEO or sitemap behavior.


DB-3B final verification update (2026-11-29): CI run `46291581808` passed install, lint, category model/tree tests, type-check and production build for final code commit `cb28ec07c7ba25a8900e078145415935783dae30`. The manifest marks the DB-3B exact paths complete. CAT-01 remains partial and CAT-02 remains not implemented; no database/API/storefront integration is claimed.


## DB-3C — bounded public category read service (2026-11-29)

- Added `src/lib/server/services/category-service.ts`: server-only read service queries a bounded category snapshot, validates it through the DB-3B tree utility and returns only active branches with active ancestors.
- Added isolated query-chain tests and included them in `npm run test:models` (`src/lib/server/services/category-service.test.ts`, `package.json`). The tests mock the Mongoose query and do not establish MongoDB persistence.
- CI run `46291972210` for package-script commit `2f177484499f9f57918806bed319990607bbd2b3` passed install, lint, category model/tree/service tests, type-check and production build.
- Current public `/categories` page remains synthetic and unchanged. No API, route integration, category write/admin, migration, seed or production taxonomy is implemented.
- Next dependency: add a real MongoDB integration test and CI database service, then connect the route only after persistence behavior is verified. CAT-01 remains partial; CAT-02 remains not implemented.


## DB-3D — real MongoDB category service integration (2026-11-29)

- Added `src/lib/server/services/category-service.integration.test.ts` and `npm run test:integration`. The test persists a root/child/leaf plus an inactive branch, then verifies the DB-3C read service against actual MongoDB.
- GitHub Actions now starts a temporary MongoDB 8.0 service with CI-only credentials and runs the integration test against loopback `manticore_test`. The test guard rejects non-loopback hosts or any other database name; test records are removed afterward.
- CI run `46292255872` for workflow commit `33a700c6315ae63dad115d982d14487961fccb39` passed install, lint, model tests, MongoDB integration, type-check and production build; teardown was completing when this note was prepared.
- No production database, migration, seed, category API, admin taxonomy or public category route was added. The public `/categories` page remains synthetic. CAT-01 remains partial; CAT-02 remains not implemented.
- Next safe step: add the minimal server route/read integration only after exact-path authorization, and preserve the synthetic fallback/notice until a category seeding or admin publication path exists. Do not switch the public page to an empty database tree.


## DB-4A — guarded local synthetic category seed (2026-11-29)

- Added `src/lib/server/scripts/seed-demo-categories.ts` and tests. It maps the existing 30 synthetic category fixtures to active local development records and idempotently upserts by known demo slug; it does not delete other categories.
- Safety checks run before importing the database connection/model: explicit `--confirm-demo-seed`, a present MongoDB URI, `mongodb://`, loopback hostname and exact database path `/manticore`. The script rejects production/remote, SRV and `manticore_test` targets.
- Usage from the project terminal after the local MongoDB service is running: `npm run seed:demo-categories -- --confirm-demo-seed`. The project's `.env` must point to the local `manticore` database. This command changes local category records sharing the demo slugs to the synthetic fixture values.
- `npm run test:models` now includes seed fixture/guard tests. Public `/categories` remains synthetic and unchanged; no API, migration, admin interface, production seed or products/orders seed was added.
- CI run `46292695682` for package-script commit `c10f0ee2abf75076a0df982e5317f234cea83436` passed install, lint, model/seed tests, MongoDB category integration, type-check, production build and service teardown. The owner has not yet run the seed command against the local development database.


## DB-4B — local database category browser integration (2026-11-29)

- Added a server-side category page data helper with explicit opt-in `MANTICORE_CATEGORY_DB_READS=true`; URI guard restricts reads to loopback and exact `manticore` database. The helper uses the bounded DB-3C tree service and falls back to synthetic fixture categories when disabled, empty or unavailable.
- The category page renders database category names/order when local reads are enabled and populated. The page is force-dynamic so the development switch is evaluated per request. Product-type tiles and product listings remain synthetic; the UI identifies local DB categories and synthetic product types separately.
- Tests cover the feature flag, URI restrictions and deterministic synthetic fallback. No production DB, API, migration, admin workflow, category publication or live product data is enabled.
- CI run `46293189374` passed the full workflow, including category page-data tests, MongoDB integration, type-check and production build. DB-4B paths are complete in the manifest. Owner still needs to run the guarded local seed and verify the browser in Codespaces; no local data mutation is claimed.


## NAV-1 — customer header and mobile quick navigation (2026-11-29)

- Updated the desktop header to the blueprint's homepage-led navigation: All Categories, All Shops, Brands, global catalogue search and Sell on Manticore. Removed the redundant top-level Products link; catalogue remains reachable through search and the mobile menu.
- Added a mobile dropdown shortcut to Browse catalogue and Sell on Manticore, plus a fixed five-item quick bar: Home, Categories, Search, Shops and Sell. Search focuses the header search input. The bottom bar accounts for mobile safe-area inset and adds page bottom space so it does not cover content.
- Offers are not shown because no active campaign workflow exists. Account, Orders and Cart are not shown because those workflows are not implemented; no dead links were added. Market/delivery selector remains owner-decision-gated.
- Code commits: header menu 6f21deaf2fe69a374b2a9f45973733efe183fcf7; responsive styles 1a2e9e38cc75b9c6f9daa8b4b96d7e885fa0e70; mobile quick-nav interaction 41a21076c59a5c48cb6b7247da362ab03944760c; bottom-bar styles a6084f256eef313a4ecfa2805b2270a7140744da.
- Self-review checked keyboard focus, aria-expanded/controls, menu close behavior, mobile search focus, safe-area padding and honest omission of unimplemented destinations. CI run 46293986930 is still in progress; do not mark NAV-1 verified until it passes. Browser/visual review in the owner's Codespace remains required.


## SHOP-DISCOVERY-2 — enriched synthetic shop details (2026-11-29)

The owner asked to re-examine requirements and show shop addresses and other details. Re-read the roadmap and Marketplace Operating Blueprint §7 plus customer storefront CUS-01/CUS-04. The current main branch now adds clearly fictional demo address/location and description fields to all 45 synthetic shop fixtures; shop directory cards display seller identity, location, address, description, category focus derived from published synthetic listings and listing count. Search now matches shop/seller/address/location/description. Homepage shop cards also show demo location/address.

Safety and scope: every address uses an explicit fictional demo/test label and Demo City/Demo District. It is not a real business or delivery address. No phone, hours, rating, review, verification or actual business profile is fabricated. Shop cards still open filtered synthetic catalogue listings. There is no real database shop model, seller onboarding or individual shop profile route.

Self-review reviewed the changed fixture, directory and homepage source on GitHub. CI run 46294883207 passed install, lint, model tests, MongoDB integration, type-check and production build. Owner-side browser/responsive check remains pending. Owner-side browser/responsive check remains pending.


## SHOP-DISCOVERY-3 — responsive shop card styling (2026-11-29)

Approved and implemented a one-file CSS follow-up for the enriched shop directory: shop addresses/descriptions/category-focus text wrap and remain readable; the avatar and arrow retain their size; mobile spacing is adjusted; homepage shop snippets wrap. This is presentation-only. CI for the shop detail code batch is still being monitored, and the styling commit has its own CI run pending. Browser/responsive visual acceptance in the owner's Codespace remains required.


## SHOP-DISCOVERY-4 — compact shop cards (2026-11-29)

Owner screenshot feedback: directory cards were too tall due to a repeated generic multi-sentence description and verbose synthetic address. Reduced the card content to shop name, seller, location, compact but complete demo address, up to two category-focus entries, and demo listing count/action. Description remains indexed by search and is not repeated on every card. The fixture address now begins `Demo address:` and keeps the unit, Test Trade Lane, Demo District, Demo City and India. The page-level notice still states these are fictional and not real businesses/delivery addresses. CSS tightens padding/gaps and limits category focus to two lines.

Self-review: verified changed code via GitHub; updated the existing dataset validator to check the compact address disclosure prefix. Search, pagination, empty state and shop-to-filtered-products links remain unchanged. CI for final compact-card head 70cb2bac3dbb1b84b42cf9fba947293638be6b3f is pending; owner browser check still required.


## SHOP-DISCOVERY-4 verification (2026-11-29)

Compact shop-card batch is CI-verified at `70cb2bac3dbb1b84b42cf9fba947293638be6b3f`. GitHub Actions run `46295400348` passed dependency install, lint, server model tests, MongoDB category integration, type-check and production build. This is CI verification only; owner-side visual checks at the required responsive widths and keyboard/screen-reader checks remain outstanding. The shop directory remains synthetic and cards still link to filtered catalogue listings; dedicated public shop profiles are not implemented.


## A11Y-SHELL-1 — storefront accessibility baseline (2026-11-29)

Approved and implemented a narrow Phase 0 shell batch: layout skip link with focusable `#main-content` wrapper; homepage now has a semantic `<main>` landmark (avoiding nested main landmarks from the shared layout); global `:focus-visible` styling; visible skip-link styling; 44px minimum for existing header search/menu and mobile quick-nav targets; tablet and narrow-screen header spacing/search adjustments for 701–900px and ≤380px widths. Existing reduced-motion CSS remains in place.

Self-review confirmed the skip link is before the header, all page routes retain their existing content and the homepage has a main landmark, and the changed scope is limited to the three manifest-approved files. CI run `46296288773` for head `014ee1da39d8766197a1841f87b5122f6b529839` is queued/in progress; do not claim checks passed until completion. Owner-side keyboard, responsive at all required widths, screen-reader and contrast checks remain pending.


## NAV-2 — storefront navigation registry and recursive category browsing (2026-11-30)

- Re-read the owner's frontend specification Sections 1–4 and complete Navigation Menus Specification Sections A–R. Applied the single-registry, implemented-only, no-dead-link rules to the currently available synthetic storefront.
- Added `src/lib/navigation/registry.ts` with stable IDs, surfaces, destinations, enabled/implemented flags, auth/role/market/locale/condition/schedule visibility fields and a shared filter. Items for Offers, Account, Orders, Cart, Help and Market selector are retained as unimplemented records and filtered out.
- Updated `src/components/site-header.tsx` to consume registry items for desktop links, mobile drawer and bottom navigation. The mobile bottom bar follows the specification with Home, Categories and Search only; Cart and Account are hidden because their workflows do not exist. Added a horizontally scrollable category-family row from the existing synthetic taxonomy, not a hardcoded family list.
- Updated `src/components/site-footer.tsx` to use the same registry for implemented discovery links. Unsupported seller/support/legal pages remain non-clickable demo disclosures.
- Re-examined category navigation: the safe category service already builds an unlimited-depth tree, but `category-page-data.ts` flattened it before the UI could drill into descendants. Updated the page-data helper to preserve the tree using iterative copying/traversal while retaining the flat lookup list and guarded synthetic fallback.
- Updated `src/app/categories/page.tsx` with root-family navigation, unlimited-depth drill-down through direct children, URL-synchronized selection, ancestor breadcrumbs, back-to-parent, and valid category-filtered catalogue links. Traversal is iterative and has no fixed depth cap; the DB service's existing 1,000-node operational bound and cycle validation remain unchanged.
- Styling in `src/app/globals.css` adds the category row, responsive drawer/bottom bar and recursive category navigation controls. Existing compact shop cards, compact full fictional address, seller/location/category-focus/listing details and Demo data disclosure are preserved.
- Self-review: fetched and reviewed the final registry/header/footer/category page-data/category page/CSS. Checked that disabled/unimplemented registry items are filtered, links target existing routes/anchors, root families are data-driven, child category navigation keeps parent relationships, query selection/breadcrumb/back links align, and mobile bottom-nav items are limited to implemented destinations. No new dependency, route, account/cart/order/seller/admin workflow or real business data was added.
- Code commits: registry `61581b317d8dc64d282d98d0190b2e8aef969862`; brands registry `4ec3b24600be7f0ec532205b2e309d33c0aad94b`; header `0f065c9b96b541f46d9a4e9448f5efe57b854cf7`, `4ff49ce8a396b3c61822d7c69e9742eb9eac8ed9`; footer `690ee7da64ce430699cf50c26384c62be5396058`; CSS `0926722da192edc771d945762258c3f1e48d679f`; tree helper `d3b71bff0838de849aedc0c505a15765d124ff21`; category page `01838ee6d56fa0b0328bc171d25add38b2894534`; category CSS `597c74c6209d5b8b0bbe1e4b3c6a54284630511e`.
- Current main code head: `597c74c6209d5b8b0bbe1e4b3c6a54284630511e`. CI status for NAV-2 is not yet confirmed by the available GitHub status response; do not mark verified until the workflow result is observed. Owner-side browser/keyboard/screen-reader/responsive review remains pending.
- Seller portal, admin sidebar/command palette, full account menu, category mega-menu overlay, admin navigation editor and menu publish validation remain unimplemented; no dead or pretend links were added for them.

## A11Y-SHELL-1 verification correction (2026-11-30)

GitHub Actions run `46296288773` for commit `014ee1da39d8766197a1841f87b5122f6b529839` has now been observed as successful for install, lint, model tests, MongoDB integration, type-check and build. This verifies the prior shell baseline only, not the NAV-2 changes or owner-side browser accessibility checks.


## NAV-2E — taxonomy source alignment and logo registry follow-up (2026-11-30)

- Re-examined the category row against the requirement that it use the same taxonomy source as the category browser. The first NAV-2 header implementation used the demo fixture directly in the client component; this would mismatch the local category browser when guarded local DB reads were enabled.
- Updated the server root layout to call the existing guarded category page-data service and pass only root category name/slug values to the client header. The header now renders category chips from these server-provided roots and obtains the logo destination/accessible name from the shared registry. Footer logo also uses the registry.
- Existing local category read remains opt-in, restricted to loopback MongoDB and exact /manticore; the category page-data helper retains synthetic fallback. No database credentials or private shop/category fields are sent to the client.
- Additional commits: layout d79998d87456da358316a9a7ae6332576797450c; header taxonomy/logo 51e73f4f314f80c57e4dd12a1dfde90c178b8d48; footer logo 885171da98af5c339dd8b3bfd2183b502ed6dc82.
- Latest application code head is 885171da98af5c339dd8b3bfd2183b502ed6dc82. NAV-2 CI still has no observed run/check result in the GitHub status response. Owner-side browser verification remains pending.


## NAV-2 category-chip route correction (2026-11-30)

Self-review found that category-family chips should drill into the category browser rather than bypass child navigation by linking directly to catalogue results. Updated the header chips to use /categories?category={slug}; leaf categories then expose product types and the explicit category-listings link. Code commit e4785c174c13019f0d82f80a4043237947be8b7e. CI and owner browser checks remain pending.


## SHOP-DISCOVERY-5 — synthetic shop storefront profiles (2026-11-30)

- Added a mock shop-profile service and route `/shops/[slug]`, using existing deterministic synthetic shop/listing fixtures only.
- Profiles display the shop name, seller identity, fictional demo location/address, fixture description, categories and brands derived from published listings, and a paginated list of published demo listings.
- Directory cards now open the profile. Homepage shop discovery cards and product-detail seller links also open the profile; product detail includes the fictional shop location/address.
- Unknown shop slugs return not-found. Draft and suspended listings are excluded from public profile catalogue. No phone, hours, policies, verification, offers, ratings or contact/follow/cart actions were fabricated or exposed.
- The shop cards remain compact; long description is not repeated in the directory cards. All addresses are explicitly demo/test and not usable delivery addresses.
- CI observed: initial shop profile page run 46298982026 passed for that commit; later service-test run 46299099725 failed because the slug validation pattern was over-escaped. Corrected to an explicit digit class in commit 75e05c244d5a57e2fea3f7f3d4ae9658a0c1b450. Latest final code CI run 46299206198 is in progress; not yet verified.
- Owner-side Codespace browser, responsive, keyboard and screen-reader checks remain pending.


### SHOP-DISCOVERY-5 verification correction (2026-11-30)
- The service and deterministic shop-profile tests passed CI run 46299108554.
- CI run 46299206198 failed lint because the product-detail JSX price paragraph lost its closing quote during insertion. Corrected in commit 94eb12dc22a77d80d36197d9b0d618217acc070a.
- Corrected-head CI run 46299358107 is in progress. Browser review remains owner-side.


### SHOP-DISCOVERY-5 final CI result (2026-11-30)
- GitHub Actions run 46299358107 passed on code commit 94eb12dc22a77d80d36197d9b0d618217acc070a: install, lint, model tests (including shop profile tests), MongoDB integration, typecheck and build.
- The earlier JSX parse failure was corrected before this passing run.
- Code/CI acceptance is verified. Owner-side visual/responsive, keyboard and screen-reader review remains pending; the shop data is still synthetic and addresses are not real delivery locations.


### Shop profile accessibility refinement (2026-11-30)
- Self-review found the profile's category/brand chips and some text links were below the frontend specification's 44px touch-target minimum.
- Updated breadcrumbs, category/brand links, product listing links, view-all and pagination links to have at least 44px target height.
- Latest profile page commit 96618bbd2e8745a2e67f3fb687f86a33e91f31ae; CI run 46299607305 is pending. The prior profile CI run 46299358107 passed the code before this small refinement.


## NAV-2F — large category child-list pagination (2026-11-30)

- Category browser now paginates direct child categories at 24 tiles per page, with a validated `childPage` query parameter, visible result range and accessible previous/next navigation.
- Category selection and breadcrumb/back links omit pagination so a new selection starts at page 1. Out-of-range/invalid page values are normalized through a redirect.
- Traversal remains iterative and taxonomy depth remains uncapped; this is sibling-list pagination, not a depth limit.
- Code commit 6bad62ecc95d5ab242a044cace2b2172351947c4. CI pending; browser/keyboard review remains owner-side.


### Shop profile accessibility CI result
The 44px touch-target refinement passed CI run 46299607305 on commit 96618bbd2e8745a2e67f3fb687f86a33e91f31ae (install, lint, model tests, MongoDB integration, typecheck and build). Owner-side visual/keyboard/screen-reader acceptance is still pending.


### NAV-2F final CI result (2026-11-30)
GitHub Actions run 46299760133 passed on category pagination commit 6bad62ecc95d5ab242a044cace2b2172351947c4. Full workflow succeeded: install, lint, model tests, MongoDB integration, typecheck and build. Recursive category browsing and direct-child pagination are CI-verified. Owner-side visual/responsive, keyboard and screen-reader review remains pending.


## SEARCH-UX-1 — typed header search suggestions (2026-11-30)

- Added server-only deterministic mock suggestion service and GET endpoint for category, published product, shop and brand suggestions. Query is Zod-validated to 1–100 characters; results have explicit type, valid destination and synthetic disclosure.
- Header search now fetches suggestions with a short debounce, shows loading skeleton/empty/error states, and supports arrow-key selection, Enter navigation and Escape dismissal. Search submit remains a safe fallback to the existing catalogue route.
- Suggestion result details do not display full fictional shop addresses; the shop profile is the destination for full demo address information.
- Service test run 46300196668 passed. Early header commits had lint/JSX failures and were corrected; current code head 50e6bbbd7e11587f2ff24093bad306aa71d9586d is under CI run 46300450685. Do not claim the header batch verified until it passes.


### SEARCH-UX-1 final CI result (2026-11-30)
GitHub Actions run 46300450685 passed on code commit 50e6bbbd7e11587f2ff24093bad306aa71d9586d. Confirmed successful steps: install, lint, model tests (including the new search-suggestion tests), MongoDB integration, typecheck and build. Search suggestions are CI-verified; owner-side visual/responsive and keyboard/screen-reader checks remain pending.


## CATALOGUE-UX-1 — distinct catalogue search and filters (2026-11-30)

- Text search is now a separate form/action above an optional "Filter catalogue" disclosure. Search retains currently applied filters; applying filters retains the query.
- Category discovery tiles navigate the category browser. The catalogue's "Category filter" is a separate optional narrowing control, with helper copy clarifying its purpose.
- Mobile quick navigation moved outside the sticky/backdrop-filter header. It is explicitly fixed to the viewport bottom and the page reserves scroll clearance.
- Current code commits: catalogue form d3f6e13160b8; styles 16da2f56ad63; mobile nav structural fix 3ffd02c55e4a and bottom-position override 3a3500724b7e. Full CI pending; no local browser/mobile check claimed.


## Homepage redesign status — HOME-UX-4 (2026-11-30)
- Root `/` remains the primary discovery homepage; it does not redirect to `/products`. HOME-UX-3 was an approved-but-not-implemented redirect proposal and is superseded by the owner correction.
- Homepage now presents product listings first, followed by compact category shortcuts, demo shop discovery and brand links. The oversized abstract hero, category tile grid, default seller banner and inert product-card favourite/marketing overlay were removed.
- No campaign banner is rendered because an admin homepage/experience manager is not implemented. Demo products, prices, shops and brands are synthetic and labeled. Full catalogue, category browser and shop directory remain separate functional destinations.
- Latest application code commit: `2b0def564781ed32e8873e3d6393e28387468307`. The homepage displays 12 in-stock published synthetic listings across categories before compact category shortcuts. Dead header/drawer seller links are hidden until onboarding has a real destination. GitHub CI status was not surfaced; CI and owner-side live browser/responsive/accessibility checks are pending. Do not claim verified until evidence is available.


## NAV-2G — category mega-menu implementation (2026-11-30)
- Added the real desktop category dialog and mobile full-screen category panel. Desktop All Categories, mobile drawer All Categories and bottom Categories now open the menu; there is no separate desktop category strip. The duplicate desktop Search nav action is hidden; global search remains in the header and Search remains in mobile bottom navigation.
- The menu uses the same category tree/source as the category browser via the existing guarded `getCategoryPageData()` service. It supports arbitrary-depth traversal, root rail, path breadcrumbs, back-one-level, view-all-family and browse-all links.
- Existing synthetic taxonomy has flat category families, so it shows explicitly labeled synthetic product-type shortcuts when a family has no children. Product-type fixture labels are passed compactly from the server; the entire demo catalogue is not imported into the client bundle.
- Accessibility implementation: modal dialog, initial focus, Escape close, Tab/Shift+Tab containment, focus return, root-rail arrow/Home/End, native Enter/Space activation, visible focus and mobile safe-area handling.
- Code head: `1888f24cafb7272d6c1e029732ea92ea7424b11c`; manifest update: `5733707474bc26c5fd6e1a66d6765231d3a4b642`.
- GitHub status/workflow lookup did not surface CI evidence. CI and owner-side desktop/mobile/responsive/keyboard/screen-reader checks remain pending. Do not claim verified.
- Next: owner pulls latest `main`, tests category menu on desktop and 320/375px mobile, then report screenshot/console issues. Continue with next exact-path approved batch only after this review.


## NAV-2H — planned menu registry surfaces (2026-11-30)
- Extended the registry with distinct customer-account, seller-portal, admin-control-center and footer shop/sell/support/legal surfaces, stable item/group IDs and parent grouping.
- Registered 11 customer-account items (including Security & Sessions and conditional Wallet), 12 seller items, 31 core Admin modules plus conditional Wallet administration, and footer utility targets. The six Admin groups, five Seller groups and two Account groups remain unimplemented/hidden.
- All account/seller/admin entries and footer Sell/Support/Legal destinations remain `implemented: false`; no pages were created. Footer Shop exposes only existing category/shop/brand destinations; Offers remains hidden even if its condition is true because its route is not implemented.
- Added registry query helpers for all registered records versus currently visible records. Visible child entries require their parent group to be implemented and visible. Menu visibility is not authorization; server RBAC/ownership remains required.
- Added registry integrity/visibility tests to `test:models` without new dependencies. Static review found 113 unique item/group IDs, 31 Admin core entries plus Wallet, and no malformed item rows.
- Code commits: registry `a49d751613c4`, correction `6428ab3c8b50`, wallet metadata `3193770dadf3`, offers guard `05d9e6ece451`, final cleanup `a088f6fee1e8`; test `4e6af39e77db` and `bfe18f9fada8`; package script `a445ed1bba46`.
- GitHub CI/status lookup did not surface a run. Registry tests, lint, typecheck and build remain pending; no verification claim.
- Next: pull latest `main`, run `npm run test:models`, `npm run lint`, `npm run typecheck`, and `npm run build`. Do not expose planned items until corresponding route/action and server authorization are implemented.


## NAV-2G owner correction — restore direct category navigation (2026-11-30)
- Owner clarified that the prior category browsing version was already sufficient; the full-screen modal category explorer was unnecessary and made the experience worse.
- Removed the category mega-menu component, modal state/handlers, modal CSS and layout-only category tree/product-type props.
- Restored header All Categories, mobile drawer All Categories and mobile bottom Categories to direct links to the existing `/categories` page. The category page remains the single category browsing experience; no duplicate overlay.
- Search remains a search action; catalogue filters remain separate controls. Do not reintroduce the modal unless explicitly requested.
- Application changes: `2e1c6a927c4f`, `fe4f1a0ac9f9`, `a06467272baf`, `f7ca0d523805`, deletion `d8b7704c3293`.
- Static self-review confirms no category mega-menu import/state/render, no modal CSS, no category-tree data loaded in root layout, and category registry entries point to `/categories`.
- CI and owner browser verification pending; no successful build claimed.


## BRAND-DISCOVERY-1 — category-specific brands (2026-11-30)
- Added `/brands`: select a category (e.g. Footwear), then search/choose only brand fixtures linked to published listings in that category. Brand cards show listing counts and preserve category+brand in the catalogue destination.
- Synthetic listing brand assignment now gives each category five associated brand fixtures instead of almost every brand appearing in every category. These remain generic synthetic brands, not real brand data.
- Header/drawer/footer Brands links point to `/brands`; homepage brand discovery now points to the category-first directory instead of showing a mixed generic brand list.
- Catalogue Brand filter is category-dependent: selecting a category limits available brands to that category's published listing associations. Invalid category/brand combinations are cleared.
- Added brand-category dataset tests to `test:models`.
- Static diff self-review: checked route destinations, query preservation, category-based association derivation, and synthetic disclosure. No real-world brand associations were invented.
- Latest code commit: `c464e8c1ebaf2ca37714a8b61b4ef6beb30473f8`. GitHub status/workflow response was empty; tests, lint, typecheck, build and browser checks remain pending.


### BRAND-DISCOVERY-1 search-term brand filtering
- Refined the catalogue Brand options: when a buyer searches a product term (e.g. “shoes”), brand choices are derived from published listings matching that query. If a category is also selected, the matching listings must satisfy both category and query.
- This avoids presenting unrelated brands in the filter even when the user has not explicitly chosen a category. No brand identity is inferred from the search phrase.
- Latest brand-filter code commit: `63cdc97c9ab0813b98caf0d83d4c38508a040e65`. CI and browser verification remain pending.


## BRAND-DISCOVERY-2 — visual brand directory (2026-11-30)
- Redesigned `/brands` to match the category browser's visual language: category-first heading, category chip rail, selected-category state, compact search, and responsive brand cards.
- Category overview cards show associated demo brand counts; a category selection reveals only brands backed by published demo listings in that category. Each brand card shows a small synthetic number mark, listing count, and a direct “Browse products” action.
- Kept the page functional and restrained: no campaign banner, no fabricated brand logos, no global mixed-brand grid, and no unfinished destinations. Brand links preserve category and brand filters.
- CSS supports 3-column desktop, 2-column tablet, 1-column mobile, horizontal category chips on narrow screens, keyboard focus, and reduced-motion preferences.
- Code commits: page `6b148f1c23fb`; styles `fc967b8fda48`.
- Static self-review checked the page markup, category/listing association logic, URL preservation, responsive rules and focus styles. GitHub CI/status lookup returned no runs for the latest style commit; lint, typecheck, build and visual browser check remain pending.


### MOBILE-DRAWER-UX-1 — remove redundant catalogue shortcut
- Removed the mobile drawer's “Browse catalogue” link. The product catalogue remains reachable through search, Categories and product cards; its route and filters are unchanged.
- Code commit: `9e9fe4e0eddc482a7ee6960925ea44a56ed7a811`. CI and live browser verification not yet confirmed.


## HOME-BRAND-FLOW-1 — homepage Browse by brands (2026-11-30)
- Owner clarified the required sequence: homepage Browse by brands → choose product category → see category-associated brands → choose a brand → catalogue shows matching products with category+brand filters → open product detail.
- Added visible homepage category shortcuts under “Browse by brands”; each count is derived from distinct brands on published synthetic listings. Each category links to `/brands?category=...`; “All brand categories” links to `/brands`.
- The existing brand directory already presents brands for the selected category; brand cards preserve both category and brand in the catalogue URL. Product results/detail routes remain existing functionality.
- Code commits: homepage `c2d54294ca2651f1b36f8c6d592433cd806d5c6b`; styles `a26d3c9bf8198cdad973935888e225bb2b58b62f`.
- Self-review confirmed the homepage section exists, category links route to the brand directory, brand cards carry category+brand query values, and catalogue reads those filters. CI and live browser visual verification not yet confirmed.


## HOME-BRAND-FLOW-2 — two-stage brand catalogues (2026-11-30)
- Corrected the owner interpretation: this is a dedicated browsing journey, not a homepage-only category list and not a redirect to the general product catalogue.
- Homepage Browse by brands now shows compact category shortcuts (counts from published demo listings) and “Browse all brands”; removed the redundant separate homepage category-shortcut section.
- Page 1: /brands → select category → brand cards from listings in that category. Search remains category-scoped.
- Page 2: /brands/[slug] → dedicated catalogue for that brand. Brand products are filtered by brand, optionally category, with search, sort and pagination; product cards open their product details. The general /products catalogue is unchanged and still available.
- Brand card links preserve the selected category in the URL. Invalid brand slugs return not-found; brand product results cannot include other brand slugs.
- Latest code commit: bbea5b02740245d96b522486eced73a6b6f15bfc. Static self-review completed; CI, actual Codespace browser/responsive and owner visual checks are pending.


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



## DYNAMIC-STOREFRONT-REQ-1 — 30 owner-requested capabilities registered (2026-11-30)

## RECENTLY-VIEWED-1 — demo browser history implementation (2026-11-30)
- Added client component at src/components/recently-viewed-products.tsx and integrated it with published synthetic product detail and homepage.
- Behavior: stores up to 8 recently viewed demo listings in browser localStorage, deduplicates by slug, expires entries after 30 days, validates bounded stored data, and provides a clear-history action. It does not sync to an account, track location, send analytics or enable purchase.
- Code commit currently on main: dfe332b3e38e1b30e6ca2018118946f2dfcae8ca. Static self-review done; latest GitHub Actions CI is still running. Owner-side Codespace/browser acceptance has not been performed.
- Section 71 feature #12 is demo-only partial implementation; real customer history and the other 29 dynamic storefront features remain unimplemented/gated.
- Added canonical Section 71 to docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md and cross-referenced product specification, dependency map, manifest and traceability.
- All 30 features are accepted into target requirements: header/navigation (1–6), promotional/hero/category (7–11), personalized sections (12–17), merchandising/inventory (18–23), engagement (24–26), and social/content (27–30).
- Required foundation: secure Admin Control Center with server RBAC, persistent versioned storefront configuration, draft/preview/validate/publish/schedule/rollback, independent section controls, audited server-enforced feature flags, consent/privacy, authoritative catalogue/order/inventory/pricing/event sources and safe fallbacks.
- Categories and Browse by brands remain independently configurable, preserving the category/product catalogue and category → brand → brand products journey.
- Status: requirements recorded only. No application code, provider, dependency or live activation was added/approved. All 30 remain unimplemented unless separately evidenced. Section 47.9, exact-path manifest and 1–3 code-file batch rule remain active.


## Current-head reconciliation — 2026-11-30
- Current main: `1e61ce1b49bd54d9c8611066e6599ec7ed06f676`.
- RECENTLY-VIEWED-1 code and its pure history tests are included on this head. GitHub Actions run 46314339422 passed the full CI workflow: install, lint, server-side tests, MongoDB category integration, type-check and production build. Earlier pending/failure notes for the same batch are historical.
- Recently viewed remains a browser-local synthetic demo, not account history or production personalization. Owner-side browser/responsive/accessibility acceptance is still pending.
- Predictive search is already implemented in the header and `/api/search/suggest`, with deterministic synthetic category/product/shop/brand suggestions and service tests. It is not a live catalogue search.
- Section 71 remaining features and Admin Experience Manager remain gated by secure authentication/RBAC, persistent versioned configuration/audit and authoritative catalogue/market/event sources. Do not expose Admin/Seller routes before server-side protection.


## RELATED-DEMO-LISTINGS-1 — product-detail category exploration (2026-11-30)
- Added a deterministic selector and product-detail section titled “Explore more in [category]”.
- Returns up to four published synthetic listings in the same category, excludes the current listing, prefers same demo brand, and sorts deterministically. It uses existing ProductCard and catalogue routes.
- Code commit: `2709932861596edc916d30022ede85d32b57af70`; GitHub Actions run 46314783888 passed lint, model tests, MongoDB integration, type-check and production build.
- This is a synthetic category-navigation aid, not personalized/AI recommendations, live offers or Admin-managed content. Owner browser/responsive/keyboard/screen-reader review remains pending.

## RELATED-DEMO-LISTINGS-1 current evidence — 2026-11-30
- Product-detail category exploration is implemented at main commit `2709932861596edc916d30022ede85d32b57af70`.
- GitHub Actions run 46314783888 passed lint, server-side tests, MongoDB category integration, type-check and production build on this exact head.
- It selects only published synthetic demo listings in the same category, excludes the current item, prefers same synthetic brand deterministically, and is capped. UI discloses that these are not personalized recommendations or live offers.
- Owner browser/responsive/accessibility acceptance remains pending. No production recommendation or Admin feature is implemented.


## DEMO-VARIANT-SELECT-1 — current verified state (2026-11-30)
- Current main head: `d21ee93ab5e841b55c9ad705c173dba1a4672f7a`.
- Display-only product option selection is implemented. Touch targets were enlarged (`31fb8c8389a5`), and the component is keyed by product slug to reset selection when the user navigates to a different listing (`d21ee93ab5e8`).
- GitHub Actions run [46315088885](https://github.com/anshumansukhija-design/Manticore/actions/runs/46315088885) passed on exact head: lint, type-check and production build.
- Static review complete; owner-side browser/responsive/keyboard/screen-reader acceptance remains pending. This does not enable purchasable SKU variants or affect price/stock/cart.

## DEMO-WISHLIST-1 — current verified state (2026-11-30)
- Wishlist helper/tests and homepage/product-detail UI are on main code head `01fe6be38caa18511ae846865e8a5301d0507755`.
- GitHub Actions run [46315910093](https://github.com/anshumansukhija-design/Manticore/actions/runs/46315910093) passed on the exact head: install, lint, server-side/model tests, MongoDB category persistence/service integration, type-check and production build.
- The first UI CI attempts exposed a React lint issue with synchronous state updates inside effects; it was corrected and the final exact-head run is green.
- Wishlist is a synthetic browser-local convenience feature. Snapshots omit price/stock and do not affect cart, checkout, SKU or inventory. No account sync or live wishlist/alerts.
- Owner-side browser/mobile/keyboard/screen-reader acceptance remains pending. The next development step must not treat CI as browser acceptance.


## NAV-DISPLAY-1–4 final CI verification — 2026-11-30
- Current `main` at verification: `0b7d4ca41270898094310adadc9a297400cc0007`.
- GitHub Actions run [46316237438](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316237438) completed successfully on that exact repository head. The full workflow passed dependency install, lint, server/model tests, MongoDB category integration, type-check and production build. This verifies the committed menu renderer, customer mobile drawer/bottom navigation, footer menu rendering and mobile Market/Offers menu tests included in that head.
- This is automated CI evidence only. Owner-side browser/responsive/touch/keyboard/screen-reader review remains pending. Cart, Account, Market and unfinished menu destinations remain disabled/Coming soon; no seller/admin portal or authorization was added. Do not infer live functionality from menu visibility.


## DEMO-WISHLIST-HEADER-COUNT-1 — final CI verification (2026-11-30)
- Implementation is on exact code head `303e2c865b44f9855975f5d2eafa20d21eecf253`; the six commits from `99e344c9dbf964ba15f8ac544b6a878d900a57c8` touched only the three manifest-approved paths: `src/lib/demo-wishlist.ts`, `src/components/demo-wishlist.tsx`, and `src/components/site-header.tsx`.
- GitHub Actions run [46316898514](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316898514) passed on exact head `303e2c865b44f9855975f5d2eafa20d21eecf253`: Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Header count uses validated browser-local wishlist snapshots; same-tab custom event and cross-tab storage event update the count. Invalid event payloads fall back to storage; homepage anchor scrolls after hydration. No fake cart count or account sync.
- Static self-review completed. Owner browser/mobile/keyboard/screen-reader acceptance remains pending; no browser test is claimed.


## DEMO-CONTINUE-SHOPPING-HEADER-1 — current verified state (2026-11-30)
- Implementation is on main code head `d16ee81ad446e17f183cb5f67f59de9827fea892`; GitHub Actions run [46317459112](https://github.com/anshumansukhija-design/Manticore/actions/runs/46317459112) passed on that exact SHA.
- Recently viewed header shortcut and count are browser-local, validated and linked to the homepage history section. Same-tab/cross-tab updates are implemented; storage write failure does not fabricate a persisted count.
- No account history, cart behavior, live recommendations or personalized merchandising was added. Owner browser/responsive/accessibility review remains pending.


## DEMO-CONTINUE-SHOPPING-HEADER-1 documentation CI — 2026-11-30
- Documentation/evidence commit `c3872629c279c0356e85e172b5b111e38aad675b` passed GitHub Actions run [46317674685](https://github.com/anshumansukhija-design/Manticore/actions/runs/46317674685).
- The exact documentation head passed lint, server-side model tests, MongoDB category integration, type-check and production build. This closes the documentation CI pending note for this batch; owner browser/accessibility acceptance remains pending.


## WISHLIST-PAGE-1 — verified implementation (2026-11-30)
- Dedicated public \`/wishlist\` route with metadata, breadcrumb, browser-local synthetic-data disclosure, empty state, catalogue link, saved listing links, per-item removal and clear-all.
- Shared product cards now include accessible Save/Saved controls. Product links remain separate from the toggle; product detail save control remains available.
- Wishlist view and controls synchronize using the existing validated browser-local storage key, same-tab custom event and cross-tab storage event. Storage failures are nonfatal and disclosed; no price or stock is stored.
- Batch A exact code head \`66b0017717fc914f7c460455ae89e2c22fb93879\` passed run [46318438033](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318438033).
- Batch B exact code head \`f7c9bf5adf443928f8da333dcc75836abc070395\` passed run [46318601618](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318601618). Header always links to \`/wishlist\`; public Wishlist links added to mobile drawer and footer.
- A first Batch A CI attempt at \`4991dd554305f8b09a18a17a473f564acccf4476\` failed lint because the initial breadcrumb used a plain anchor. Replaced with Next Link in \`66b0017717fc914f7c460455ae89e2c22fb93879\`; corrected exact-head CI passed. No failure is hidden.
- Owner browser/responsive/keyboard/screen-reader acceptance remains pending; no browser acceptance is claimed.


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


## WISHLIST-AND-MOBILE-SEARCH-UX-2 — verified code state (2026-11-30)
- Owner-requested visual refinement is implemented on exact code head `a6e95138de7f1bbd44c9c2a9000b899d51153549`: no enclosing circle around the product-card heart; mobile search sits in a separate full-width row beneath the brand/header actions; product-detail save action appears directly below the product price.
- The product-card control remains a separate button from the product link and retains accessible Save/Remove naming, `aria-pressed`, focus behavior, and existing browser-local synchronization. Detail CTA remains a demo wishlist only; no purchase flow was introduced.
- Exact-head GitHub Actions run [46321102498](https://github.com/anshumansukhija-design/Manticore/actions/runs/46321102498) succeeded: Compose validation, install, lint, server/model tests, MongoDB integration, type-check and production build.
- Owner browser visual/responsive/touch/keyboard/screen-reader acceptance remains pending. The assistant did not claim to update or test the owner's local browser.


## PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-1 — placement refinement verified (2026-11-30)
- Product-card heart moved from 7px inset to 1px top/right inset. Product detail has only a heart icon (accessible label and pressed state retained) aligned directly to the right of the price, not a large Save text button. The disabled “Add to cart — Coming soon” placeholder is immediately below the price/heart row.
- Cart remains unavailable; no click action, inventory, payment or checkout was implemented. Existing demo wishlist storage/events/routes remain unchanged.
- Exact code commit `bcf25a76b779e15216a967ce40bd352966afaf01` passed GitHub Actions run [46321925033](https://github.com/anshumansukhija-design/Manticore), including Compose validation, install, lint, server/model tests, MongoDB integration, type-check and build. Owner visual/device/accessibility review remains pending.


## PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-2 — far-right heart alignment (2026-11-30)
- Owner clarified that the product-detail wishlist heart should sit at the far-right edge of the price row, not immediately beside the amount.
- Updated only `src/app/globals.css`: `.product-price-wishlist-row` now uses `justify-content: space-between` and `width: 100%`; price remains left-aligned, the icon-only heart is flush right within the purchase-summary row, and the disabled “Add to cart — Coming soon” remains below.
- Exact code commit `27c9c5aa9b618eacb4bacf4607ff362e0b3175ac` passed GitHub Actions run [46322572313](https://github.com/anshumansukhija-design/Manticore/actions/runs/46322572313) on the exact head. No wishlist behavior, cart functionality, data, or local browser state was changed.
- Owner visual/responsive/touch/keyboard/screen-reader confirmation remains pending; no local browser update or visual test is claimed.


## CATALOGUE-IDENTITY-1 — verified model foundation (2026-11-30)
- Main code head: `96b019af25da817f2c3e509e48f606e120ec38fb`.
- Added separate canonical Product and seller-owned Listing Mongoose models with strict schemas, draft defaults, category/product/seller/shop ObjectId references, SKU and currency validation, integer minor-unit price and query/uniqueness indexes.
- Added seven model tests and registered them in `npm run test:models`; no dependency or lockfile change.
- Exact-head GitHub Actions run [46323305787](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323305787) passed Compose validation, install, lint, model tests, MongoDB category integration, type-check and production build.
- Models do not create or publish records. Seller/shop models and ownership/RBAC, listing service/moderation, inventory, variants, API and database migration/index deployment remain unimplemented. The storefront continues to use synthetic demo data.


## SELLER-SHOP-IDENTITY-1 — verified seller/shop model foundation (2026-11-30)
- Added strict SellerProfile and Shop Mongoose models in `src/lib/server/models/seller-shop.ts`, plus seven deterministic validation/index tests registered in `npm run test:models`.
- SellerProfile is draft-first with unique slug and display name; Shop is draft-first, references one SellerProfile and has a unique public slug. One SellerProfile may have multiple Shops by design.
- Exact code commit `cdc9ba31db584f0cfdfa6480aedfe085ab298925` passed GitHub Actions [46323703189](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323703189): Compose, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Exact-path approval commit `ea2bcbc7444b0d851b96280da0c3b0d0037cda46` passed CI [46323653863](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323653863).
- Authentication/account binding remains undecided and absent. Models do not authorize seller actions or activate public shops. No service, API, migration/index deployment, seed, seller portal or local DB mutation was performed. Current storefront remains synthetic demo data.


## PRODUCT-VARIANT-IDENTITY-1 — verified model foundation (2026-11-30)
- Main code head `376c99fee5af0babdf40da1205c96f57c92adece`; exact-head CI [46324125819](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324125819) passed Compose, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Added canonical ProductVariant model with Product reference, label, normalized variantKey, descriptive attributes, draft default and unique `(productId, variantKey)` index declaration. Listing.variantId is optional and preserves existing product-level offers.
- Variant tests validate required fields, normalized key, attribute-key uniqueness, listing reference shape, index declaration and strict separation from seller price/stock.
- Model-only: no migration/index deployment, records, variant selector, listing service, inventory, API, storefront, purchase capability or local DB/browser verification. Listing-to-variant/product consistency remains a future service invariant.


## BRAND-IDENTITY-1 — verified model foundation (2026-11-30)
- Exact code head `4ffa39cf7b5ed68ea42328dcf71fc393a6a458b4`; exact-head CI [46324566201](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324566201) passed Compose, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Added strict, timestamped canonical Brand model: name, normalized unique slug, description, optional category references and draft-first lifecycle. Product.brandId is optional; no existing Product requires a brand.
- Tests cover required fields, slug, category reference uniqueness, index declaration, optional product reference and rejection of seller/verification fields.
- Model-only; no records, migrations/index deployment, brand verification, seller/admin workflow, public brand page, API, or local DB/browser acceptance. The storefront still uses synthetic demo data.


## CATEGORY-ATTRIBUTE-SET-1 — verified model foundation (2026-11-30)
- Exact code head `13e814b1e75e5183ddeb9a66251628a1370504ec`; exact-head CI [46324953802](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324953802) passed Compose, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Added versioned CategoryAttributeSet with typed text/number/boolean/enum definitions, flags, optional numeric unit, enum values, duplicate-key/value validation and draft-first lifecycle. Unique category/version index declaration.
- Category model tests now cover the new schema; no test script/dependency change was needed because category.test.ts was already registered.
- Schema-only: no product attribute values, admin UI, publication/rollback service, migration/index deployment, records or local DB/browser acceptance. Current storefront remains synthetic.


## PRODUCT-ATTRIBUTE-VALUE-1 — verified model foundation (2026-11-30)
- Exact code head `c399642ce0ea30e5e32d18e6fd4b82b919f55dee`; exact-head CI [46325355429](https://github.com/anshumansukhija-design/Manticore/actions/runs/46325355429) passed Compose, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Product optionally stores CategoryAttributeSet ID/version and typed values with unique normalized keys and exactly one matching value field; boolean false is preserved. Products without attributes remain valid.
- Future authorized service must validate against the referenced approved set and enforce category, required keys, enum values and unit rules.
- No records, product editor, dynamic forms, search facets, service/API, migration/index deployment or local DB/browser acceptance. Current storefront remains synthetic.


## LISTING-ELIGIBILITY-1 — verified cross-model validator (2026-11-30)
- Exact code head `8594ed4f3de8c886ca65b1e1d5739e2f8502d987`; exact-head CI [46325827594](https://github.com/anshumansukhija-design/Manticore/actions/runs/46325827594) passed Compose, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Added pure, fail-closed eligibility evaluator with stable reason codes for listing/product/category/seller/shop statuses and identity, Shop-to-Seller ownership, optional Brand category/status, CategoryAttributeSet version/category/status and ProductVariant/product/status consistency.
- Unit tests cover eligible simple/variant records, missing snapshots, inactive/unapproved records and mismatched references. No dependencies added.
- It does not query DB, authenticate, authorize seller actions, publish records or expose a route. No local DB/browser acceptance; storefront remains synthetic.


## PUBLIC-LISTING-READ-1 — verified database-backed detail service (2026-11-30)
- Final exact code head `b4a9570607e02290c7f60f64a53e124580528579`; exact-head CI [46326714635](https://github.com/anshumansukhija-design/Manticore/actions/runs/46326714635) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Added read-only listing-by-ID service using exact related records and cross-model eligibility. Ineligible or incomplete graph returns null. DTO is sanitized and excludes seller SKU/private seller fields.
- Integration covers valid linked graph, hidden draft Product, shop/seller mismatch, missing Brand, wrong ProductVariant and invalid ID; fixture slugs/SKUs are unique per run and cleaned.
- CI initially exposed two defects (implicit-any projection callbacks and static expected fixture slugs); both were corrected, and the final exact-head run passed. No route/UI or local browser acceptance; current storefront remains synthetic.


## PUBLIC-PRODUCT-OFFERS-1 — verified eligible-offer aggregation (2026-11-30)
- Exact code head `c15ba92d327a02afdc7b57c6d732004c45a748d1`; exact-head CI [46327363243](https://github.com/anshumansukhija-design/Manticore/actions/runs/46327363243) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Added product-slug offer aggregation: approved Product only, active Listing candidates, reused eligibility validator, deterministic price/ID ordering, bounded candidate scan and 12-at-a-time detail loading.
- Integration confirms eligible offers sorted by minor-unit price and invalid/mismatched offers excluded. `hasMoreCandidates` warns when candidate scan may be incomplete.
- Read-only service only; no product route/UI, checkout, seller write service, auth/RBAC, production data, migration/index deployment or local browser acceptance.


## PUBLIC-LISTING-PAGE-1 — verified bounded cursor pagination (2026-11-30)
- Exact code head `375f81f8eeced4a6e175d02dc7a42a3e204f7962`; exact-head CI [46327862583](https://github.com/anshumansukhija-design/Manticore/actions/runs/46327862583) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Added stable ObjectId cursor listing query, optional shop scope, active candidate scan, reused eligibility validator, bounded scan and 12-concurrent detail batches.
- Integration verifies two eligible shop listings across pages, ineligible records skipped, cursor progression, no duplicate IDs and invalid input fail-closed.
- Service-only; no route/UI, search/facets, total count, seller authorization, production migration/index deployment or local browser acceptance.


## PUBLIC-PRODUCT-DETAIL-UI-1 — completed (2026-11-30)
- Exact code head `1a31f7d6b88764b1255ed5a0ab134108d931b8eb`; exact-head CI [46328757042](https://github.com/anshumansukhija-design/Manticore/actions/runs/46328757042) passed Compose, install, lint, server model tests, MongoDB integration, type-check and production build.
- Product detail now prefers eligible DB-backed public offers when configured; empty/error states remain clearly separated from the labeled synthetic fallback.
- Read-only offer component displays only sanitized public product/offer fields; no stock or checkout is asserted.
- Owner browser/responsive/keyboard/screen-reader acceptance remains pending; no production records or seller write flow added.


## PUBLIC-CATALOGUE-UI-1 — database-backed public catalogue (2026-11-30)
- Code head `ee734c5dc6d3ecb547604f86d18a08fc309f5491`; exact-head CI [46346971880](https://github.com/anshumansukhija-design/Manticore/actions/runs/46346971880) passed Compose, install, lint, server/model tests, MongoDB integration, type-check and production build.
- `/products` now prefers eligible DB-backed public listings when configured. Cards show sanitized public fields and cursor continuation; no seller-private SKU, stock, ratings or checkout claims.
- DB results are never mixed with demo records. Invalid cursors are rejected; empty DB results and DB failures disclose the synthetic fallback. Search/filter/sort and total count remain demo-only/unavailable in DB mode.
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending. No production records, seller write/auth flow, inventory, checkout, migration/index deployment or market activation.
- Next safe storefront step: connect public shop profiles to persisted shop identity and eligible shop-scoped listings, with explicit demo fallback; do not add seller editing before auth/RBAC.


## PUBLIC-SHOP-READ-1 — public shop identity service (2026-11-30)
- Exact code head `0519d1ac439f37cfc2e8890f1680266a96ed16f6`; exact-head CI [46347605614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46347605614) passed full CI including MongoDB integration.
- Added slug-based resolver for active Shop + approved SellerProfile. DTO exposes public shop name/slug/description and seller display name/slug only.
- Integration proves case-normalized lookup, unknown shop and suspended seller fail closed.
- Next approved batch: database-backed public shop profile page with shop-scoped cursor listings; seller write/auth/inventory/checkout remain blocked.


## PUBLIC-SHOP-UI-1 — persisted shop profile (2026-11-30)
- Final code head `2556f1ed8dc5643b3613d3edaf4d12e5421482ab`; exact-head CI [46348253866](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348253866) passed full CI.
- `/shops/[slug]` resolves persisted public shop identity and loads listings only through the resolved Shop ID; cursor continuation preserves shop scope.
- DB shop pages never mix synthetic listings; if no persisted shop is found, the synthetic profile fallback is explicitly disclosed. Listing errors for a persisted shop show a separate error state.
- Owner browser/responsive/keyboard/screen-reader acceptance remains pending. No seller write/auth, inventory, checkout, production seed/import, migration/index deployment or market activation.
- Next: build the read-only persisted public shop directory service; directory UI follows after service verification.


## PUBLIC-SHOP-DIRECTORY-READ-1 — paginated public shop query (2026-11-30)
- Exact code head `85a3917707c226c9841c90885cf33051a483c6e0`; exact-head CI [46348727016](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348727016) passed full CI including MongoDB integration.
- Added bounded ObjectId cursor query for active Shops whose linked SellerProfile is approved. Public DTO excludes seller IDs/private fields and no listing counts are calculated.
- Integration covers cursor progression, distinct pages, invalid cursor and seller suspension filtering.
- Next: connect the public `/shops` directory route to this service; search/address matching remains synthetic-only.


## PUBLIC-SHOP-DIRECTORY-UI-1 — persisted shop directory (2026-11-30)
- Final code head `424142c0b680384e48013abdfb95eeb8a6e02a8e`; exact-head CI [46349184537](https://github.com/anshumansukhija-design/Manticore/actions/runs/46349184537) passed full CI.
- `/shops` now displays persisted public shops when available, using approved-seller-filtered cursor results. Database mode hides synthetic address search and listing-count/category-focus data.
- Empty/error fallback is separately disclosed; no DB/demo mixing or private seller fields.
- Owner browser acceptance pending. Next: make browser wishlist records source-aware so persisted public listings can be saved without being mislabeled as synthetic demo items.


## PUBLIC-CATALOGUE-CATEGORY-FILTER-1 — verified (2026-11-30)
- Code head `5d5dd5d274826ae554426b37db7eaef9358a9c11`; exact-head CI [46352459677](https://github.com/anshumansukhija-design/Manticore/actions/runs/46352459677) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Public database catalogue category filtering is now supported through `/products?category=<slug>`, with active-tree validation, product-category join, eligibility recheck and category-preserving cursor continuation. Category-filtered DB errors/empty results remain DB-only and do not mix synthetic listings.
- Next approved UI batch: `PUBLIC-OFFER-SHOP-LINKS-1` links public listing and seller-offer shop names to the persisted public shop profile route.
- Local browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-OFFER-SHOP-LINKS-1 — verified (2026-11-30)
- Code head `1ee3b123e93348d5b46f5cc27995c4d07fa60faf`; exact-head CI [46352866422](https://github.com/anshumansukhija-design/Manticore/actions/runs/46352866422) passed full CI.
- Public listing-card shop names and persisted seller-offer shop headings link to the existing public shop profile route using public slugs. No new route or seller write capability was added.
- Next approved batch: `PUBLIC-PRODUCT-TEXT-INDEX-1` declares and tests a Product name/description text index as preparation for deterministic public catalogue search; production index deployment remains gated.


## PUBLIC-PRODUCT-TEXT-INDEX-1 — verified (2026-11-30)
- Code head `3143c0c4f83ca0a6c154baed22f7311c4902c5b2`; exact-head CI [46353294555](https://github.com/anshumansukhija-design/Manticore/actions/runs/46353294555) passed full CI.
- Product name/description text index declaration is covered by a model test. Production index deployment remains gated.
- Next approved batch: `PUBLIC-CATALOGUE-TEXT-SEARCH-1` connects the existing search query to deterministic public Product text search, combined with category filters and eligible listing checks. This is not AI search.


## PUBLIC-CATALOGUE-TEXT-SEARCH-1 — verified (2026-11-30)
- Code head `2ff1f65e334b6c6c6ecaabff03e535091156f5ab`; exact-head CI [46353939711](https://github.com/anshumansukhija-design/Manticore/actions/runs/46353939711) passed full CI.
- Database `/products?q=...` now uses Product name/description text index, combines with category filtering and stable listing-ID cursor, and re-checks public listing eligibility. Filtered empty/error results remain database-only. This is conventional text search, not AI.
- Next approved batch: `PUBLIC-DB-SEARCH-SUGGESTIONS-1` connects header predictive suggestions to active public categories, eligible persisted products and public shops when database mode is configured; synthetic suggestions remain demo-only.


## PUBLIC-DB-SEARCH-SUGGESTIONS-1 — verified (2026-11-30)
- Code head `d5dc9d1e3b129d8c44a89be55bee55324c8f1b1d`; exact-head CI [46354849286](https://github.com/anshumansukhija-design/Manticore/actions/runs/46354849286) passed full CI.
- Header predictive suggestions use persisted public categories, eligible/deduplicated products and public shops in database mode; synthetic suggestions remain demo-only. DB brand suggestions are omitted until brand filtering is persisted.
- Next approved batch: `PUBLIC-CATALOGUE-PRICE-FILTER-1` connects inclusive minimum/maximum price range to active persisted listing prices, preserving query/category/cursor.


## PUBLIC-CATALOGUE-BRAND-FILTER-1 — verified (2026-11-30)
- Final code head `4576b99a3db2cea596cfff3bb0dac8fcbb88178c`; exact-head CI [46355900490](https://github.com/anshumansukhija-design/Manticore/actions/runs/46355900490) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Database `/products?brand=<slug>` filters only through approved persisted Brand identity and eligible active listings. Brand selector is bounded to 100 approved options; selected brand is preserved across category, query, price and cursor navigation.
- No synthetic/database mixing for filtered brand requests; unknown/unapproved brand fails closed. No brand editing/moderation, seller write/auth, inventory, cart, checkout or production index deployment.
- Previous price filter final head `3b829b0d198d25e6c3e3f6d1b8b64695c9dee706`; exact-head CI [46355385963](https://github.com/anshumansukhija-design/Manticore/actions/runs/46355385963) passed.
- Next approved batch: `PUBLIC-CATALOGUE-SORT-1` adds newest and price ascending/descending with stable compound cursors; exact paths and boundaries are in the manifest.
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATALOGUE-SORT-1 — verified (2026-11-30)
- Final code head `1f786102b81655e5884f91f6b2d6afbce8970d80`; exact-head CI [46356805977](https://github.com/anshumansukhija-design/Manticore/actions/runs/46356805977) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- DB catalogue supports newest, price low-to-high and price high-to-low. Stable compound cursors encode the active sort key and listing ID; malformed or sort-mismatched cursors fail closed. Existing shop-profile callers retain ID cursors.
- Tests cover price ordering, equal-price tie-breaking, newest order, continuation without duplicates and unchanged shop-profile cursor behavior.
- Sorting is read-only and does not provide AI relevance, stock indicators, total counts or production index deployment.
- Next approved batch: `PUBLIC-CATALOGUE-SHOP-FILTER-1` adds bounded public shop options and shop-slug filtering; see manifest.
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATALOGUE-SHOP-FILTER-1 — verified (2026-11-30)
- Final code head `322425c1c10294c016a64398400b83ff8eaf5a47`; exact-head CI [46357272286](https://github.com/anshumansukhija-design/Manticore/actions/runs/46357272286) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- DB catalogue shop slug filtering resolves active Shop + approved SellerProfile and applies the resolved ID. Public shop selector is bounded to 100 and returns only shop name/slug plus seller display name.
- Shop filter combines with brand/category/query/price/sort and preserves cursor. Unknown or suspended shops fail closed; no DB/demo mixing for filtered results.
- Next approved batch: `PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1` includes active descendants when filtering a parent category; exact paths and tests are in the manifest.
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1 — verified (2026-11-30)
- Final code head `f5f87ea5a3cde87fb8780ee4395c882c418b8e5b`; exact-head CI [46358255116](https://github.com/anshumansukhija-design/Manticore/actions/runs/46358255116) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Public category filter resolves active category subtree from the public tree using iterative cycle-safe traversal. Parent filter includes active descendants; inactive descendants are excluded. Product query uses category ID set.
- Integration tests cover parent/child scope, inactive child, pagination without duplicates and existing price/brand/shop/sort combinations.
- Next approved batch: `PUBLIC-CATALOGUE-CONDITION-FILTER-1` connects persisted Listing condition to DB catalogue filters; see manifest.
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## PUBLIC-CATALOGUE-CATEGORY-TREE-FILTER-1 — final verification
- Final code head `dfeb6de6b1067cb90e41640cb235fc1a01050fb0`; exact-head CI [46358810168](https://github.com/anshumansukhija-design/Manticore/actions/runs/46358810168) passed full CI.
- Active descendant category filtering, inactive child exclusion and parent/child pagination are implemented and tested.
- Next approved batch: `PUBLIC-CATALOGUE-CONDITION-FILTER-1` adds persisted Listing condition filtering for new/refurbished/used; no schema change.


## PUBLIC-CATALOGUE-CONDITION-FILTER-1 — verified (2026-11-30)
- Final code head `3888b7a79c365395b862b77d790832f9069def61`; exact-head CI [46359329210](https://github.com/anshumansukhija-design/Manticore/actions/runs/46359329210) passed full CI including Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- Persisted catalogue condition filtering supports `new`, `refurbished`, and `used` across direct and aggregate listing queries and combines with existing filters/sorting/cursors. Demo mode explicitly refuses unsupported `used` condition instead of showing unrelated demo listings.
- No seller write/auth, inventory, checkout, production index deployment or market activation. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.
- Next approved batch: `PUBLIC-BRAND-DIRECTORY-READ-1` adds bounded cursor pagination over approved public Brand identities in the existing catalogue service and integration test; exact paths and boundaries are recorded in the manifest. It will not claim brand verification or product counts.


## PUBLIC-BRAND-DIRECTORY-READ-1 — verified (2026-11-30)
- Code head `308299fcb54f6543c490fc8f0664ba5a12ae26c3`; exact-head CI [46360706765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46360706765) passed full CI including MongoDB integration and production build.
- Added `listPublicBrands` for approved Brand records with sanitized name/slug/description DTO and bounded ObjectId cursor pagination (24 per page). Draft and suspended records are excluded; IDs/status are not exposed in returned items.
- The existing `/brands` and `/brands/[slug]` routes remain synthetic at this point; directory query does not claim products, counts or brand authenticity.
- Next approved batch: `PUBLIC-BRAND-DIRECTORY-FILTERS-1` extends the query with safe name search and active category subtree filters; exact service/test paths are recorded in the manifest.


## PUBLIC-BRAND-DIRECTORY-FILTERS-1 — implementation committed; CI evidence pending (2026-11-30)
- Current feature code is on main; final corrective code head: 20ab79f6b3d16c05a09d9227394a542c67ac1b0e; latest integration-test assertion correction: 2c102c5a44ed360c9b949bb4208e04e4f5952b8c.
- listPublicBrands now accepts bounded query and categorySlug. Search is case-insensitive and literal-safe; category scope resolves active public category descendants; invalid/inactive categories and malformed/overlong input fail closed. Approved-only filtering, safe DTO projection and ObjectId cursor order are preserved.
- Integration tests cover literal metacharacters, case-insensitive matching, active child and inactive category behavior, and filtered pagination.
- The service/test diff was self-reviewed and a malformed escaping line found during review was replaced with explicit character-by-character escaping. Exact-head CI has not been observed in the current connected tool view; do not mark verified until evidence is available.
- Next: confirm CI on final code head (or run lint, model tests, MongoDB integration, type-check and build in Codespaces). After CI, the brand directory route/UI is a separate manifest-authorized batch. No browser acceptance, brand moderation/authenticity, product counts, seller write/auth, inventory, checkout or market activation is claimed.


## PUBLIC-BRAND-DIRECTORY-FILTERS-1 — verified (2026-11-30)
- Final code head `bc508e37cbfb4da276a35e2f232114c7e17cfab5`; exact-head CI [46361644353](https://github.com/anshumansukhija-design/Manticore/actions/runs/46361644353) passed full CI including MongoDB integration and production build.
- `listPublicBrands` supports bounded case-insensitive literal-safe name search (80 characters maximum) and active category subtree filtering. Inactive/unknown categories and malformed/overlong inputs fail closed; filters preserve approved-only status and ObjectId cursor pagination.
- Next approved batch: `PUBLIC-BRAND-PROFILE-READ-1` adds a read-only approved-brand slug resolver and integration coverage; exact paths and privacy projection are recorded in the manifest.
- Brand directory/profile UI remains synthetic until its separate approved route batches; no brand authenticity, product-count or live-availability claim is made.


## PUBLIC-BRAND-PROFILE-READ-1 — verified (2026-11-30)
- Code head `0960008700c55d11d7d112b669f2b1d021028923`; exact-head CI [46361932078](https://github.com/anshumansukhija-design/Manticore/actions/runs/46361932078) passed full CI including MongoDB integration and production build.
- Added approved-brand slug resolver with normalized/validated slug and sanitized name/slug/description DTO. Draft, suspended, unknown and malformed brand slugs resolve to null.
- Next approved batch: `PUBLIC-BRAND-PROFILE-UI-1` connects `/brands/[slug]` to the verified resolver and eligible public listing query; exact page path and no-demo-mixing boundaries are in the manifest.


## CI-INTEGRATION-ENV-FILE-1 — implemented; final-head verification pending (2026-11-30)
- The CI workflow now copies the checked-in `.env.example` to the ignored `.env` required by the integration-test Node command. The integration step's explicit `MONGODB_URI` remains authoritative over template values.
- Exact workflow path: `.github/workflows/ci.yml`; implementation commit `f35c37e4c1e4f057f33eeb5a48237e74ffcb7085`.
- The brand profile UI commit `abcfb800ce84a6bd23d96aaba3cd7dfcc2a2bc37` did not reach integration tests because the old workflow lacked the env-file preparation. Final-head verification must run after the workflow fix; do not mark the UI batch complete until that run passes.


## PUBLIC-BRAND-PROFILE-UI-1 — verified (2026-11-30)
- Final verification head `11aac2913b1b8af1ac2bb4ecb73638727817d2da`; exact-head CI [46362550265](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362550265) passed full CI including MongoDB integration and production build.
- `/brands/[slug]` now uses approved persisted brand identity and eligible public listings in DB mode; supports category subtree, query, supported sort and cursor. Unknown/unapproved brands return notFound; DB errors do not show synthetic products. No DB URI retains explicitly synthetic demo route.
- CI integration environment fixed: workflow copies `.env.example` to ignored `.env`; CI-provided database URI remains authoritative. Exact-head CI confirms integration tests run successfully.
- Next approved batch: `PUBLIC-BRAND-DIRECTORY-UI-1` connects `/brands` to the paginated approved-brand service and active category tree; exact page path and no-demo-mixing requirements are in the manifest.


## PUBLIC-BRAND-DIRECTORY-UI-1 — verified (2026-11-30)
- Final code head `3e9945caff24a53745516f0de3c95e3f80b3bca8`; exact-head CI [46362840612](https://github.com/anshumansukhija-design/Manticore/actions/runs/46362840612) passed full CI including MongoDB integration and production build.
- `/brands` now reads approved persisted brand identities with search, active category subtree filtering and cursor pagination in DB mode; cards link to the DB-backed brand profile. DB errors/empty results do not show synthetic brands. No DB URI retains the labeled synthetic directory.
- Next approved batch: `HOME-BRAND-DISCOVERY-DATABASE-1` changes only `src/app/page.tsx` so homepage brand category links use the active public category tree without synthetic brand counts in DB mode.


## Current implementation snapshot — 2026-11-30

- Current main includes database-backed public product catalogue, public shop directory/profile, public brand directory/profile, brand/category/shop/price/condition filters, stable sorting/cursors, and DB-backed predictive search for categories/products/shops. Brand suggestion integration and homepage public listing discovery are CI-verified.
- Public brand directory/profile pages use approved persisted Brand identity and eligible listings in DB mode. Homepage brand discovery uses active public categories and clearly distinguishes approved brand identities from synthetic featured products/shops/prices.
- Public listing cards and product detail include browser-local wishlist hearts; public and synthetic snapshots are source-tagged in the validated local store. Wishlist is not account-synced and does not reserve stock, refresh price/availability or enable checkout.
- Latest fully verified code head: `91b14f61cc32bd7c80606d311681c294de46a00d`; full CI [46366285976](https://github.com/anshumansukhija-design/Manticore/actions/runs/46366285976) passed Compose, install, lint, model tests, MongoDB integration, type-check and production build.
- User-run local verification on the prior head: 100 model tests passed, 2 MongoDB integration tests passed with isolated `manticore_test` URI, typecheck and production build passed; lint had two non-blocking unused-variable/import warnings.
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending. No seller write/auth, moderation, inventory, cart, checkout, payment, production seed/import or market activation is implemented by these discovery batches.


## PUBLIC-DB-BRAND-SUGGESTIONS-1 — final status correction

The provisional pending status above is superseded: exact-head CI [46363278765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363278765) completed successfully on `8c8fb15d798e3f1dd108218adec40625d42ff6d1`. Public brand predictive suggestions are implemented and CI-verified; owner browser/accessibility acceptance remains pending.


## HOME-BRAND-DISCOVERY-DATABASE-1 — verified (2026-11-30)
- Code head `8c8fb15d798e3f1dd108218adec40625d42ff6d1`; CI [46363278765](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363278765) passed full CI including MongoDB integration and production build.
- Homepage brand-discovery links now use active public database categories without synthetic brand counts when category data is database-backed. Demo mode retains synthetic category counts. Featured product/shop/wishlist behavior is unchanged.
- Next approved batch: `PUBLIC-CATEGORY-CATALOGUE-UI-1` connects `src/app/categories/page.tsx` to eligible public listing results in DB mode; exact path and fail-closed/no-demo-mixing requirements are in the manifest.


## HOME-PUBLIC-LISTINGS-1 — verified status correction

Exact-head CI [46363680392](https://github.com/anshumansukhija-design/Manticore/actions/runs/46363680392) passed on `3f3b5fe42072e40868b788c37719f2b29468d953`. Database mode now renders persisted eligible homepage listings; synthetic product cards remain only in no-database demo mode. Owner browser acceptance remains pending.


## LINT / category page correction — verified status (2026-11-30)

Full CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed on review head `9a76486c13e543e86f6117bced3217fc52b349b7`. The two previously reported unused declarations/imports, the unused brand page local, and the redundant test import are removed. Category breadcrumb JSX and TypeScript source narrowing are corrected. ESLint has no warnings; owner browser/responsive/accessibility acceptance remains pending.


## PUBLIC-CATEGORY-CATALOGUE-UI-1 — verified (2026-11-30)
- Final review head `9a76486c13e543e86f6117bced3217fc52b349b7`; exact-head CI [46364272073](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364272073) passed lint (zero ESLint warnings), model tests, MongoDB integration, type-check and production build.
- Category browser now renders eligible persisted public listings for active category subtrees in database mode; supports bounded search, newest/price sort, cursor continuation and subcategory navigation. No synthetic product-type tiles/demo listings in DB mode; errors and invalid filters fail closed.
- Synthetic category browser remains when category data source is demo. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## HOME-PUBLIC-SHOPS-1 — verified status (2026-11-30)

Exact-head CI [46364713889](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364713889) passed on `139a5a90d485a2b54eed2aa0f6ce2fdc84606a19`. Homepage DB mode shows up to four eligible public shops and approved seller display names; no synthetic shop fallback is shown. Owner browser acceptance remains pending.


## Current implementation snapshot — 2026-11-30
- Public discovery/catalogue scope is complete at read-only CI-verified level: database-backed public product listings, category filters/pages, brand directory/profile, shop profile/directory, homepage public listings/shops, brand/search suggestions and wishlist snapshots are implemented in their approved scopes. Exact evidence is recorded in the manifest, batch log and traceability ledger.
- Latest verified homepage public-shop code head `139a5a90d485a2b54eed2aa0f6ce2fdc84606a19`; exact-head CI [46364713889](https://github.com/anshumansukhija-design/Manticore/actions/runs/46364713889) passed full CI. Subsequent docs-only trace commit `97d3bc1795eab8117906944f8424cf46d98c5f05` records the evidence.
- Owner browser/mobile/keyboard/screen-reader acceptance remains pending. Production database seeding/index deployment, seller/customer/admin auth/RBAC, seller onboarding, private dashboards, inventory mutations, cart/order/checkout/payment and market activation remain incomplete.

## AUTH-PROVIDER-DECISION-1 — STOP / owner input required
- ADR-006 and the project specification explicitly leave authentication provider selection to the owner. The next roadmap stage depends on a provider decision before account/session models, sign-in routes, RBAC and seller onboarding can be implemented safely.
- Recommended default: Auth.js for this Next.js project. No auth provider has been installed or selected.
- Await owner confirmation before continuing into authentication or private seller/customer workflows.


## HOME-PUBLIC-BRANDS-1 — verified status (2026-11-30)

Exact-head CI [46365046972](https://github.com/anshumansukhija-design/Manticore/actions/runs/46365046972) passed on `6344b8335a66b671726681adc7d03e8746cd5641`. Homepage database mode displays a bounded set of approved public brand identities linking to brand profiles, with no product counts or authenticity claims. Owner browser acceptance remains pending.


## PUBLIC-CATEGORY-BRAND-DISCOVERY-1 — verified status (2026-11-30)

Exact-head CI [46365381804](https://github.com/anshumansukhija-design/Manticore/actions/runs/46365381804) passed on `b60368aba146000e501f60215d130156041e2220`. Database category pages now show approved brands associated with the active category subtree, with independent brand-query errors and no synthetic brand fallback. Owner browser acceptance remains pending.


## Auth framework decision — 2026-11-30
- Owner's “continue” response accepted the proposed Auth.js / NextAuth.js framework choice; see manifest `AUTH-PROVIDER-DECISION-1` and ADR-014.
- Auth.js framework decision is now recorded. No auth package, lockfile, route, user model, sign-in method, secrets or private account workflow has been implemented yet.
- Next implementation must install the official Next.js package with npm and commit the generated lockfile (never manually synthesize it), then proceed in small reviewed batches. Login method, verification/recovery and provider secrets must be configured safely before any real account flow is enabled.
- Latest public shop directory search UI head `91b14f61cc32bd7c80606d311681c294de46a00d` is awaiting its exact-head CI run [46366285976](https://github.com/anshumansukhija-design/Manticore/actions/runs/46366285976); do not mark it verified until complete.


## PUBLIC-SHOP-DIRECTORY-SEARCH-1 — verified status (2026-11-30)

Exact-head CI [46366285976](https://github.com/anshumansukhija-design/Manticore/actions/runs/46366285976) passed on `91b14f61cc32bd7c80606d311681c294de46a00d`. Persisted shop search now matches public shop/seller names and descriptions, preserves query cursors, and does not fall back to synthetic shops in database mode. Owner browser acceptance remains pending.


## AUTH-FRAMEWORK-SCAFFOLD-1 — next action (2026-11-30)
- Auth.js / NextAuth.js is the approved framework, as recorded in the owner approval section and ADR-014.
- The former AUTH-PROVIDER-DECISION-1 stop requiring owner framework choice is superseded. The actual login method remains undecided; no credentials, email, OAuth or social provider is selected.
- Manifest now approves only a provider-free Auth.js scaffold: src/auth.ts, src/app/api/auth/[...nextauth]/route.ts and src/lib/server/auth/auth-config.test.ts.
- Blocked until the owner generates package.json and package-lock.json through npm install next-auth@beta in the Codespace and pushes the result. The assistant cannot execute npm inside that Codespace.
- No authentication, registration, user model, role claims, private dashboard or production login is enabled by this framework scaffold. AUTH_SECRET stays in the user's environment and must not be shared in chat.

## AUTH-FRAMEWORK-SCAFFOLD-1 — implementation submitted; verification pending (2026-11-30)
- Auth.js dependency and npm lockfile were pushed at `994d1858f09ad375403c26e5cc1ff134dd923f00`.
- Added the manifest-approved `src/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts` and `src/lib/server/auth/auth-config.test.ts`. Configuration uses an empty provider list; no callbacks, adapter or account/role claims are configured. The route only exports Auth.js GET/POST handlers.
- `AUTH_SECRET` remains an environment-only value; no secret was generated, shared or committed. No registration, login method, account model, seller/admin access or private route protection is enabled.
- This status is implementation submitted, not verified. Check exact-head CI and run the dedicated auth test with the repository's Node/tsx test conventions. Browser acceptance of the disabled-provider endpoint is not yet claimed.


## AUTH-FRAMEWORK-SCAFFOLD-1 — local verification findings (2026-11-30)
- Owner ran lint successfully and reported 100/100 model tests passing.
- Dedicated auth test initially failed because it imported the Auth.js runtime entrypoint, which loads Next.js modules incompatible with the Node test runner's `react-server` condition. Typecheck and production build also exposed config-type inference errors for optional properties.
- Integration tests correctly refused the configured MongoDB URI because it was not loopback + `manticore_test`; do not weaken the safety guard or run integration tests against a remote/production database.
- Corrective commits split pure typed config into `src/lib/server/auth/auth-config.ts`, made the runtime import it, and made the test import the pure module. Manifest updated with the exact new path. Exact-head CI/rerun remains pending; scaffold is not marked verified until then.


## AUTH-FRAMEWORK-SCAFFOLD-1 — final verification (2026-11-30)
- Exact-head GitHub Actions CI run [46367807910](https://github.com/anshumansukhija-design/Manticore/actions/runs/46367807910) passed on `38eaae8a75ba7b04bc463019a4da6bb146230670`: dependency install, lint, model tests, isolated MongoDB integration tests, type-check and production build.
- Owner ran `node --conditions=react-server --import=tsx --test src/lib/server/auth/auth-config.test.ts`; result: 1 test passed, 0 failed.
- The provider-free Auth.js framework scaffold is verified. This does not enable sign-in: provider/login method, account model, registration, roles/RBAC, route protection and private customer/seller/admin workflows remain unimplemented.
- Next work: reconcile stale status summaries, then proceed through the manifest-approved identity/authentication and seller workflow dependencies. Do not implement private account features before authentication method and authorization design are approved.
## ACCOUNT-IDENTITY-MODEL-1 — exact-head CI verified (2026-11-30)
- Added strict Mongoose `UserAccount` identity/lifecycle model and validation/index tests. Email is trimmed/lowercased; account status is active/suspended/closed; public account fields cannot set admin/seller roles, passwordHash or sellerId.
- Added the model test to the explicit `test:models` script so it is included in CI.
- Corrected the email pattern after reviewing the submitted diff.
- Exact-head CI [46369174906](https://github.com/anshumansukhija-design/Manticore/actions/runs/46369174906) passed on `5f757cd9fdfd1ad3519864c16c70fb1652e99f2f`: install, lint, model tests, isolated MongoDB integration, type-check and production build.
- Status: account data foundation verified; no registration/sign-in, Auth.js adapter, role assignment, route protection, migration or production index deployment. Email uniqueness is declared in schema; database index deployment still requires an explicit migration/ops step.
- Next dependency-safe batch: a separate controlled access-grant model and tests. Login method/provider and production session behavior remain owner/provider gates.

## ACCESS-GRANT-MODEL-1 — approved next batch (2026-11-30)
- Exact approved paths: `src/lib/server/models/access-grant.ts`, `src/lib/server/models/access-grant.test.ts`.
- Role grants will be separate from UserAccount, server-controlled and ineffective until authorization guards are implemented.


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
- Audit correction: `applicationVersion` is a numeric field on each application record with a unique user/version index; it does **not** retain immutable revisions or a revision timeline. The current schema can represent separate version-numbered application records, but no revision/archive model or history service exists.
- The transition policy permits `needsInformation → submitted`, but no trusted mutation service exists yet. A future resubmission operation must clear `reviewedBy`, `reviewedAt`, and `decisionNote`, preserve/advance the intended version semantics, update submission timestamps, and perform the write with ownership checks and concurrency protection. No such operation or endpoint is live.
- Current seller application work remains model + pure policy + strict input validation only; sign-in/session mapping, database mutation service, route guards, admin review UI, SellerProfile binding and seller grants remain unimplemented.
- Seller input validator exact-head CI [46372970464](https://github.com/anshumansukhija-design/Manticore/actions/runs/46372970464) passed on `a724dc75e17d8d0feabd8cacd057506a96e78868`, including Compose validation, install, lint, model tests, MongoDB integration, type-check and production build.

## SELLER-APPLICATION-SUBMISSION-COMMAND-1 — exact-head CI verified (2026-11-30)
- Added a pure, strict submission-command builder for draft and needs-information applications. It uses only parsed businessName/sellerType plus server-provided submittedAt/status, clears stale reviewer/decision/profile fields, and returns expectedStatus for a future atomic update.
- Exact-head CI [46374383376](https://github.com/anshumansukhija-design/Manticore/actions/runs/46374383376) passed on `183b70024145d757df3fd6fe49f418003337d594`: Compose validation, install, lint, model/policy/command tests, isolated MongoDB integration, type-check and production build.
- This is a command builder only: no database mutation, authentication, owner lookup, session mapping, API/route or reviewer workflow. The future caller must filter atomically by application ID, trusted userId and expectedStatus and verify the matched update.
- Next: provider-independent session/account mapping design is blocked until a real sign-in method supplies a verified stable identity; no private seller application endpoint is enabled.

## SELLER-APPLICATION-REVIEW-COMMAND-1 — exact-head CI verified (2026-11-30)
- Added a pure admin-review command builder and tests. It validates the trusted review context through the existing transition policy and returns a narrow compare-and-set update for applications currently underReview.
- Exact-head CI [46376421667](https://github.com/anshumansukhija-design/Manticore/actions/runs/46376421667) passed on `9a14a670445de0fb7e069f3ad1f62d601be4232e`: Compose validation, install, lint, model/policy/command tests, isolated MongoDB integration, type-check and production build.
- Self-review correction: a missing `SellerApplicationStatus` type import caused two intermediate CI failures; it was restored, and the corrected exact head passed all checks. The builder remains pure; it does not load authenticated sessions, application/grant/profile records, mutate MongoDB or expose a route.
- Caller contract: resolve verified Auth.js identity to UserAccount, load active admin grant/application/profile from trusted storage, validate profile ownership, atomically filter application ID + trusted applicant + expected `underReview` status, and verify matchedCount. No seller application/review workflow is live.
- Next blocking owner decision remains the sign-in method/provider and secure credential setup; do not paste credentials into chat.

## AUTH-METHODS-ADMIN-POLICY-1 — owner direction recorded (2026-11-30)
- Owner directed that Manticore support Google, mobile/phone and other common sign-in methods, while only authorized admins decide which methods are enabled/offered. Customers can choose only from the admin-enabled methods.
- Section 72 and ADR-006 record admin-only method governance and provider readiness/security gates.
- Owner-approved planned catalogue: Google OAuth, phone/SMS OTP, email OTP and Apple OAuth. Removed by owner: email magic link, email/password, passkeys, Microsoft and Facebook.
- Auth.js remains provider-free; the disabled-by-default method settings model is storage only. No provider is operational; admin mutation service/UI, readiness checks, audit writer, account linking and active login remain unimplemented.
- This is a product/architecture decision, not app-code authorization. Exact provider integrations, method policy model/service, admin UI, callback/session configuration and security tests must be separately manifest-approved. Do not activate methods before verified delivery/credential setup, abuse controls and server-side admin RBAC.


## AUTH-METHOD-SETTINGS-MODEL-1 — exact-head verification (2026-11-30)
- Current main contains the strict singleton auth-method settings model and catalogue tests. Allowed methods: Google OAuth, phone/SMS OTP, email OTP and Apple OAuth; each defaults disabled. Owner-removed methods remain excluded.
- A strict-TypeScript test typing defect was corrected by explicitly narrowing the Mongoose methods array in the test only.
- Exact-head CI [46379979863](https://github.com/anshumansukhija-design/Manticore/actions/runs/46379979863) passed on `fc957d04abf86056546053cbe0d42c13ea69f06d`: Compose, install, lint, model tests, MongoDB integration, type-check and build.
- No provider integration, operational login, admin method-setting service/UI, verified identity linking or secure admin enforcement is live. All methods remain disabled; this is not a login-ready site.


## AUDIT-EVENT-MODEL-1 — exact-head CI verified (2026-11-30)
- Added a strict audit-event Mongoose model and tests for trusted user/system actor shape, normalized bounded action/target identifiers, scope pairing, outcome, reason, request correlation and changed-field names. No arbitrary before/after payload, credential, OTP, document content, raw IP/user-agent or client privilege fields are accepted.
- Core fields are marked immutable in Mongoose; this is not yet append-only storage or an audit writer.
- Corrected the timestamp test to check schema paths because automatic timestamps are applied on save, not construction.
- Exact-head CI [46380759203](https://github.com/anshumansukhija-design/Manticore/actions/runs/46380759203) passed on `71b2e7028742ea19438557e5d2380eb0b58bfcee`: lint, 158 model tests, MongoDB integration, type-check and production build.
- No audit writer, mutation/deletion guard, admin workflow or database permission strategy exists yet; next approved batch is Mongoose mutation guard + integration tests.


## AUDIT-EVENT-MUTATION-GUARD-1 — exact-head CI verified (2026-11-30)
- AuditEvent now rejects ordinary Mongoose document saves after insert, update/replace/delete query methods and bulkWrite. Insert and read remain allowed.
- Isolated MongoDB integration confirms attempted update/delete/save/bulkWrite are rejected and the stored event remains unchanged. Cleanup deletes only the test-owned record using native collection access in the test's finally block.
- Exact-head CI [46381339594](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381339594) passed on `f1b4287854f39c81d0fa29039abcac5b78c3ce02`: lint, model tests, MongoDB integration, type-check and production build.
- Limitation: Mongoose middleware can be bypassed through native collection access or privileged database credentials. No production write-only database role, audit append service, admin RBAC or privileged workflow is live.


## AUDIT-EVENT-WRITER-1 — exact-head CI verified (2026-11-30)
- Added a server-only strict audit append helper using Zod; it rejects unknown/sensitive fields and inconsistent user/system actor or scope data before connecting to MongoDB. It appends through the guarded AuditEvent model and returns only the event ID.
- Integration verifies persisted allowed fields, rejects injected `accessToken` and missing user actor, and removes only its test-owned record.
- Exact-head CI [46381809607](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381809607) passed on `e7e0a8d0e61c5ffb74e5b0a253d749f34fecddbe`: lint, model tests, MongoDB integration, type-check and production build.
- No auth/admin caller exists. The helper does not authenticate, authorize or make a separate privileged mutation atomic with the audit event. Production database least-privilege controls remain pending.


## AUTH-METHOD-READINESS-1 — exact-head CI verified (2026-11-30)
- Added a secret-safe readiness diagnostic for Google, phone/SMS OTP, email OTP and Apple. It returns only missing environment variable names and non-secret blockers, never values.
- Distinguishes credentials/configuration present from integration available; `canEnable` remains false for all methods while Auth.js provider/account mapping and OTP delivery/verification adapters are absent.
- Exact-head CI [46382522120](https://github.com/anshumansukhija-design/Manticore/actions/runs/46382522120) passed on `51d458ea1bc5c37f01bdd4a2d409b4106d6a3743`: lint, model tests, MongoDB integration, type-check and production build.
- Next authentication work requires provider wiring and trusted account mapping; phone/email additionally require delivery provider selection and abuse/security controls. No method is active.


## AUTH-METHOD-SETTINGS-COMMAND-1 — exact-head CI verified (2026-11-30)
- Added a pure admin settings command builder with trusted active-admin grant checks, strict method catalogue and readiness validation, optimistic revision match, unique order positions, bounded reason and narrow update payload.
- Tests cover active/suspended account, admin/support/revoked/wrong-user grants, stale/invalid revision, duplicate/missing/unsupported/extra method data, invalid reason and readiness contradictions.
- Exact-head CI [46383373614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383373614) passed on `df6a42b4238776099c41837f7fd4bbcbf7c6fd9d`: lint, model/command tests, MongoDB integration, type-check and production build.
- This is a pure command, not an endpoint or persistence layer. Auth.js session-to-UserAccount resolution, settings compare-and-set service, atomic audit coupling, admin UI and provider integration remain pending. All methods remain disabled/not enableable.


## AUTH-IDENTITY-MODEL-1 — exact-head CI verified (2026-11-30)
- Added strict server-only AuthIdentity provider-subject mapping for Google and Apple to canonical UserAccount. Provider subject is opaque/case-sensitive; no email, access/refresh/id token, scopes or roles are persisted.
- Tests cover model validation, strict-field rejection and unique provider-subject/account-provider indexes.
- Exact-head CI [46383830621](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383830621) passed on `2889616f1edefcab571f6514abb2ca829402fea9`: lint, model tests, isolated MongoDB integration, type-check and build.
- No callback, account creation/linking service, auth session resolver, index rollout, provider integration or login is live. Never auto-link an existing account solely by email.


## AUTH-OAUTH-IDENTITY-POLICY-1 — exact-head CI verified (2026-11-30)
- Added pure OAuth identity decision policy. Existing identity requires active UserAccount; new account requires verified provider email, normalized valid email and no existing email account; existing email matches are never auto-linked.
- Tests cover disabled methods, malformed subjects, missing/inactive identity account, unverified/invalid email, email conflict and missing conflict lookup.
- Exact-head CI [46384315892](https://github.com/anshumansukhija-design/Manticore/actions/runs/46384315892) passed on `1597ba9bcb8c35c6df759231742ad7769dbed34b`.
- No DB writes/callbacks/session/provider/login. Next is a race-safe persistence service plus trusted callback/account lifecycle, with explicit audit and index-deployment design.


## AUTH-OAUTH-ACCOUNT-SERVICE-1 — exact-head CI verified (2026-11-30)
- Added a server-only OAuth account resolution service using trusted method settings/readiness, AuthIdentity and UserAccount. Existing identities require active accounts; new accounts require provider-verified email and no email conflict; existing email accounts are never silently linked.
- Handles duplicate provider identity race by resolving the winning mapping and cleaning only a newly created unlinked account. Tests cover existing/disabled/suspended, new account, conflict, unverified email, cleanup and post-write error race.
- Exact-head CI [46385754452](https://github.com/anshumansukhija-design/Manticore/actions/runs/46385754452) passed on `c3fe32e1fc69e06a60e1b36335766e4bdb281c28`.
- Service is not connected to Auth.js callback/session. All methods remain not enableable; no actual login or private route is live. Database unique indexes must be deployed before production use.


## AUTH-OAUTH-PROVIDER-WIRING-1 — exact-head CI verified (2026-11-30)
- Added conditional Google and Apple Auth.js providers using environment secrets; no provider is registered unless shared AUTH_SECRET and both provider credentials exist.
- Auth.js signIn callback routes only Google/Apple through `resolveOAuthAccount`; callback sets canonical UserAccount ID, JWT sub and session user ID. Dangerous email linking is not enabled.
- Exact-head CI [46386833941](https://github.com/anshumansukhija-design/Manticore/actions/runs/46386833941) passed on `65f4dc036432561cfb2ceabd1a0fca091a64aca0`.
- Still not operational: readiness intentionally reports OAuth integration unavailable until its separate verification update; methods disabled by default; no admin method mutation route, login page, OTP adapter, account recovery/rate limit or private route.


## AUTH-OAUTH-READINESS-1 — exact-head CI verified (2026-11-30)
- Google/Apple readiness reflects implemented provider wiring and canonical account resolution; complete environment values are required before an admin may enable them. Diagnostic never returns secrets/URLs.
- Phone/email OTP remain blocked because delivery/verification adapters and abuse controls are not implemented.
- Exact-head CI [46387479942](https://github.com/anshumansukhija-design/Manticore/actions/runs/46387479942) passed on `debb4248f25a345d17c99f8ea4557b2cefad1888`.
- Methods remain disabled in stored settings. Admin settings mutation/route, bootstrap admin, real credentials, login UI, recovery/rate limits and private-route RBAC are not live.


## LOCAL-MONGO-REPLSET-KEYFILE-1 — exact-head verified (2026-11-30)
- Local/CI MongoDB is an authenticated single-node replica set for transaction testing. Internal keyfile is generated in a named Docker volume and mounted read-only; no keyfile material is committed.
- CI prepares keyfile, starts MongoDB, verifies health, initializes rs0 and runs full verification.
- Exact-head CI [46389567526](https://github.com/anshumansukhija-design/Manticore/actions/runs/46389567526) passed on `80e9b011f170c4daff6f3d24a3fd4c1f15ddbc36`, including MongoDB integration, lint, model tests, type-check and build.
- Local Codespace setup instructions include initialization commands; existing named data volumes are preserved.


## AUTH-CURRENT-ACCOUNT-1 — exact-head CI verified (2026-11-30)
- Added `loadCurrentAccount`, `getCurrentAccount`, `getCurrentPlatformAccount` and `hasCurrentPlatformRole`. Each session-backed lookup rechecks canonical UserAccount status and trusted active AccessGrant records; roles are never accepted from request/session claims.
- Tests cover malformed ID, missing/mismatched/inactive account, foreign/revoked/invalid grants, role mismatch and database failures.
- Exact-head CI [46390366050](https://github.com/anshumansukhija-design/Manticore/actions/runs/46390366050) passed on `2b303b70b16576505b95df5b2ab3682c1d96bc3a` including authenticated MongoDB integration and build.
- Admin bootstrap, settings persistence/UI and route protection remain next dependencies.


## AUTH-METHOD-SETTINGS-SERVICE-1 — exact-head CI verified (2026-11-30)
- Added server-only auth-method settings mutation service. It obtains actor ID from Auth.js session, reloads active admin account/grant in transaction, validates through the pure command builder/readiness, performs revision compare-and-set, and writes append-only audit within the same transaction.
- Unit tests passed for stale/conflicting updates, non-admin/unauthenticated denial, readiness/input validation and rollback on audit failure. Strict TypeScript review fixed Mongoose lean-result inference; DB connection import is lazy so tests do not require database env.
- Exact-head CI [46391477075](https://github.com/anshumansukhija-design/Manticore/actions/runs/46391477075) passed on `ea37defa6c5129470bc9bd8e9710a2e54368aef5`.
- Pending: DB-backed transaction/audit integration test, initial admin bootstrap, API route/UI and browser acceptance. All auth methods remain disabled.


## AUTH-METHOD-SETTINGS-TRANSACTION-TEST-1 — exact-head CI verified (2026-11-30)
- Real MongoDB integration test now proves auth-method settings and append-only audit commit/abort together on authenticated local/CI rs0. It verifies injected audit failure rollback, successful update/audit and stale revision conflict.
- Fixed a strict TypeScript test-result inference issue after an initial CI type-check failure.
- Exact-head CI [46392189389](https://github.com/anshumansukhija-design/Manticore/actions/runs/46392189389) passed on `c61d985d6cde93e216230aa635f8fa11577fe754` through Compose/keyfile/rs0, lint, model tests, MongoDB integration, type-check and build.
- No admin bootstrap, route/UI, provider credentials or enabled sign-in method is live. Production database transaction topology remains a deployment gate.


## FIRST-ADMIN-OAUTH-BOOTSTRAP-POLICY-1 — exact-head CI verified (2026-11-30)
- Added and tested the pure first-admin OAuth bootstrap predicate. It permits only configured verified Google/Apple email when trusted admin state is absent; present/unknown admin state denies.
- Exact-head CI [46394903746](https://github.com/anshumansukhija-design/Manticore/actions/runs/46394903746) passed on `f8e8bc03e23aaf37267326bbcc9d7d94332557bf` through lint, tests, MongoDB integration, type-check and build.
- The predicate is not integrated into callback/account resolution. No initial admin grant or sign-in method is activated; bootstrap remains incomplete.


## FIRST-ADMIN-OAUTH-RESOLVER-INTEGRATION-1 — exact-head CI verified (2026-11-30)
- The Auth.js Google/Apple callback now invokes the canonical OAuth account resolver. The resolver permits the narrow first-owner exception only when no active platform admin exists and the verified provider email exactly matches the server-configured bootstrap email.
- Active platform-admin state is queried from MongoDB grants joined to active canonical accounts; normal methods remain gated by persisted settings/readiness. The exception creates/resolves only a normal UserAccount + AuthIdentity and never grants a role.
- Exact-head CI [46395383970](https://github.com/anshumansukhija-design/Manticore/actions/runs/46395383970) passed on `3ea02f55ba14c0aaae3b92d82968f368f361194b`: Compose/keyfile/rs0, install, lint, server/model tests, MongoDB integration, type-check and production build.
- Still not implemented: first-admin AccessGrant, owner-run bootstrap command, method activation, login UI, route protection and owner-side provider credentials/configuration. No admin exists by virtue of this callback.
- Next approved batch is the transaction-safe first-admin bootstrap service and unit/MongoDB integration tests, as listed in the manifest.

## First-admin OAuth bootstrap and owner command — 2026-11-30
- Google/Apple Auth.js callbacks resolve only verified provider identities to canonical active UserAccount records. The narrow first-owner exception requires a provider-verified email matching MANTICORE_BOOTSTRAP_ADMIN_EMAIL and trusted evidence that no active platform admin exists. Callback integration is exact-head CI verified on [46395383970](https://github.com/anshumansukhija-design/Manticore/actions/runs/46395383970).
- Added transaction-safe bootstrapFirstAdmin: owner account is resolved from server configuration, requires verified email and persisted provider identity, refuses any existing active platform admin or non-default auth settings, then atomically creates the first unscoped admin grant, enables exactly one readiness-approved Google/Apple method, and appends an audit event.
- Real MongoDB rs0 integration verifies success, audit-failure rollback, replay denial and two concurrent attempts yielding exactly one grant/audit. Exact-head CI [46399771365](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399771365) passed on 1a9551af094335dd02a97e11f42c983af19a4e86.
- Added guarded owner CLI npm run bootstrap:first-admin -- google --confirm-first-admin-bootstrap (or apple), plus argument-guard tests. It is never invoked by app startup/build/CI and does not accept user IDs or credentials.
- Exact-head CI [46399965213](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399965213) passed on 6d6894de26282cf53ad9ed9098a2d6dc7677670d: Compose/rs0, lint, model/unit tests, MongoDB integration, type-check and production build.
- Owner still must configure private environment values, complete the first verified OAuth sign-in, and explicitly run the CLI once. The assistant has not run the command. No public login UI, protected account/admin routes, recovery, OTP, seller/customer workflows or production database topology are live.


## Current verified state — supersedes earlier snapshot (2026-11-30)

Canonical owner requirements are Sections 1–72 in `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`. Earlier route/requirement status notes in this file are historical; use this block and the latest PR #9 owner-review record below as current status, retaining prior records for audit history.

### Repository and CI
- Main baseline from the latest repository audit: `94c7525479ab04e39e983bab3ac80e9d0c9f07cc`; latest main CI run [46400821233](https://github.com/anshumansukhija-design/Manticore/actions/runs/46400821233) passed.
- Account A backend branch: `feature/account-a-platform`; Account B frontend branch: `feature/account-b-experience`. Do not commit directly to `main`.
- PR #9 (backend) and PR #10 (frontend auth-method settings UI) are both open, draft and unmerged. PR #9 must be reviewed/merged before PR #10; owner approval is required.
- Local Codespace changes to `package.json` and `next-env.d.ts` are uncommitted and are not included in this remote branch.

### Backend foundations
Canonical account identity and OAuth provider identity, trusted AccessGrant role checks, server authorization, auth-method settings/readiness and audit, first-admin bootstrap service/CLI, audit-event protections, seller application/profile/shop, product/variant/listing/brand/category/attributes, public eligibility/catalogue/category/shop services, deterministic search suggestion route, and a protected admin landing shell are present in the audited codebase. Relevant exact-head CI records include [46390366050](https://github.com/anshumansukhija-design/Manticore/actions/runs/46390366050), [46392189389](https://github.com/anshumansukhija-design/Manticore/actions/runs/46392189389), [46395383970](https://github.com/anshumansukhija-design/Manticore/actions/runs/46395383970), [46399771365](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399771365) and [46399965213](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399965213). These verify the recorded focused code heads, not production deployment.

### Owner action still pending
No provider secrets were inspected or configured by the assistant. Owner must prepare the selected provider, complete the first verified OAuth sign-in, review the command/environment, and explicitly run the guarded first-admin CLI. Until then, no active platform admin or enabled sign-in method is assumed. Do not run bootstrap automatically.

### Current product status
The public storefront still includes synthetic demo fixtures. Production database-backed catalogue, approved real seller/shop profiles, customer/seller/admin operational portals, OTP, inventory ledger/reservations, cart/checkout/orders, payment/webhook/refund/settlement, shipping/returns/support, production AI search, production migrations/deployment and complete privacy/tenant-isolation evidence remain incomplete. The `/admin` page is only a protected roadmap landing page. Browser/visual acceptance is owner-side and pending unless separately evidenced.

### Next dependency sequence
1. Owner reviews and, after exact-head CI succeeds, explicitly approves/merges backend PR #9; then review frontend PR #10 against the merged backend contract. No assistant merge.
2. Complete owner launch market/entity/marketplace-role decisions and provider setup only when ready.
3. Continue server foundation, identity/session/RBAC/ownership and seller/shop approval.
4. Complete canonical catalogue/offers/media, moderation and deterministic search.
5. Implement inventory/reservations, customer account/cart, checkout/order snapshots and one approved payment integration.
6. Add webhook reconciliation, refunds/ledger/settlement, shipping/returns/support/notifications and operational admin controls.
7. Demonstrate security, accessibility, performance, backup/restore, monitoring, rollback and limited-pilot evidence.
8. Keep wallet/live funds, international market activation, ads billing, B2B credit, fleet and other phase-gated features disabled until required legal/provider/owner gates pass.


## PR #9 backend owner-review preparation — current snapshot (2026-11-30)

This entry supersedes the earlier PR #9 snapshot that called the PR documentation-only and cited older heads. Preserve that earlier entry as historical evidence; it does not describe the current PR contents.

- PR #9 title: backend auth-method settings API and atomic first-admin OAuth callback bootstrap. Branch `feature/account-a-platform` → `main`; open, draft, unmerged.
- Last verified backend implementation head before these documentation-only corrections: `8dc45e49f00b8f27065b5fbf9a91801d14716ed1`; exact-head CI [46426718072](https://github.com/anshumansukhija-design/Manticore/actions/runs/46426718072) passed lint, model/unit tests, MongoDB integration, type-check and production build.
- Documentation corrections trigger fresh CI. Exact latest PR head and its live CI result are intentionally tracked on PR #9 rather than frozen in this historical log; do not treat run 46426718072 as verification of the documentation commits.
- Current PR file list: 19 paths — 7 documentation/control files (`API_CONTRACTS.md`, `BATCH_LOG.md`, `BUILD_START_CHECKLIST.md`, `DEPENDENCY_MAP.md`, `MASTER_STATE.md`, `PROJECT_MANIFEST.md`, `REQUIREMENTS_TRACEABILITY.md`), `package.json`, and 11 backend source/test files. This is not a documentation-only PR.
- Current manifest authority: `docs/PROJECT_MANIFEST.md` entries `AUTH-METHOD-ADMIN-API-1` and `FIRST-ADMIN-OAUTH-ATOMIC-BOOTSTRAP-1`, with approved supporting-document reconciliation paths. Complete diff and changed paths were rechecked against these entries.
- Review timeline: no unresolved inline review threads were returned. The PR has an owner discussion comment describing the OAuth admin redirect loop and the requested first-admin grant; the implementation now addresses that request. Draft status means final owner review/approval is still outstanding.
- Security boundary remains: canonical active-admin authorization; strict four-method API and server-derived readiness; no secrets in API responses; revision CAS and audit atomicity; callback bootstrap requires verified configured owner email, no active admin and no prior immutable bootstrap audit; transaction protects account/identity/settings/admin grant/audit; fail-closed and one-time behavior.
- No provider secrets were inspected or changed. No auth method was enabled by this review, no bootstrap CLI was run, and no PR was merged. Owner live-provider/browser acceptance remains pending.
- Owner action: review the complete final diff and exact-head CI after the documentation corrections; then explicitly approve/merge PR #9. Do not merge PR #10 first.



## FIRST-ADMIN-OAUTH-ATOMIC-BOOTSTRAP-1 — callback bootstrap implemented (2026-11-30)
- The first verified Google/Apple OAuth callback now invokes the atomic first-admin callback service when the normalized provider email matches `MANTICORE_BOOTSTRAP_ADMIN_EMAIL` and no active platform admin exists. This exception applies even if the selected OAuth method was already enabled.
- Within one MongoDB transaction, the service creates/resolves the canonical active verified owner account and provider identity, serializes against competing attempts through the auth-method-settings singleton revision, enables only the selected readiness-approved OAuth method, creates the first active platform-wide admin AccessGrant and appends immutable audit evidence.
- Existing owner identity from an earlier callback is upgraded; inactive, unverified, mismatched or dangling identities fail closed. A settings conflict, transaction failure or audit failure aborts all bootstrap writes. Replay is denied once an active platform admin exists.
- Added unit and loopback-only MongoDB integration tests for success, email mismatch, unverified provider email, existing admin/replay, existing/dangling identity, readiness/settings conflicts, transaction/audit rollback and concurrent attempts.
- Exact-head CI run [46425237222](https://github.com/anshumansukhija-design/Manticore/actions/runs/46425237222) passed on code head `cb154001c3d11c8f6b60d229ca19bf7a401cc6ef`: lint, model/unit tests, MongoDB integration, type-check and production build.
- This is remote CI evidence; no local Codespace commands were executed by the assistant. PR #9 remains draft/unmerged. No provider secret was inspected, no CLI bootstrap was run, and owner live-browser acceptance remains pending.


## FIRST-ADMIN-OAUTH-ATOMIC-BOOTSTRAP-1 — final security review (2026-11-30)
- Callback bootstrap now also accepts the selected Google/Apple method if it was already enabled, while refusing any other enabled method. This addresses the existing owner flow where OAuth could be working before an admin grant existed.
- Both the OAuth callback bootstrap service and the existing guarded owner CLI check the immutable `auth.first_admin.bootstrapped` audit marker in their transactions. A historical bootstrap remains one-time even if the active admin grant is later revoked.
- MongoDB integration coverage was aligned with this permanent marker: injected audit failure runs before the successful one-time bootstrap; concurrent attempts for the first owner yield exactly one success; grant revocation does not permit replay.
- Exact-head CI [46426392267](https://github.com/anshumansukhija-design/Manticore/actions/runs/46426392267) passed on `64699d289ded5525283e04b6b3ba24f63a57eaa7`: lint, model/unit tests, MongoDB integration, type-check and production build.
- PR #9 remains draft/unmerged. No first-admin CLI command was run, no secrets were inspected, and live provider/browser acceptance remains owner-side.


## CURRENT STATE — single-branch full-stack authentication (2026-12-01)

This entry supersedes earlier branch coordination and review status. Single active implementation branch: `feature/account-a-platform`. PR #9 is the consolidated full-stack milestone candidate, still draft/unmerged. Former parallel frontend PR #11 is superseded; its source branch is retained as an archive. No account handoff, parallel frontend branch work or separate PR required. New coherent milestones use the same development branch and automated CI; owner approval remains required for main integration, production activation, provider secrets and live bootstrap.

Verified combined implementation SHA `1a258a049135346a174948b768c3a0b543b14a8b`: [CI 46647519535](https://github.com/anshumansukhija-design/Manticore/actions/runs/46647519535) completed success, including lint, model/unit, admin UI regression, loopback MongoDB integration, type-check and production build. Backend step-up and proof consumption, controlled first-admin arming and system attribution, signed Google acceptance verification, read-only preview, append-only version history and recorded rollback are implemented. Frontend consumes the consolidated API. These tests are not an independent penetration test or actual OAuth acceptance.

BLOCKED FOR LIVE USE: all four methods still canEnable=false. Google acceptance verification is not activation; valid evidence alone does not enable it. Live fresh Google authentication is unverified and may fail closed. Apple step-up and OTP adapters are not implemented. Provider/domain/secret configuration, owner-approved actual signed evidence, non-production bootstrap/acceptance, lockout and recovery safeguards, session revocation, abuse and monitoring review, privacy/legal and accessibility acceptance remain outstanding. Never execute live bootstrap or deploy this as a working sign-in system based only on CI. Main remains unchanged.

NEXT: final security and integration review, resolve code-level blockers without enabling providers, then continue marketplace seller onboarding/catalogue operational tooling in coherent batches as permitted by requirements. Track live provider acceptance separately; do not keep expanding isolated auth scaffolding merely to imply readiness. Only request owner intervention when a concrete approval, secret-management action or live acceptance is necessary.


## Owner direction — durable continuity (2026-12-01)
Read root `AGENTS.md` as the short entry point for every resumed development session. The owner requests complete delivery of the extensive marketplace without having to remember chats or supervise technical tasks. Approved requirements are the minimum standard; proactively identify and prioritize overlooked engineering/UX needs and acceptance gaps, maintain evidence-based traceability, and preserve material owner approval and security boundaries. The canonical requirements/process remain authoritative. Current single-branch development and live acceptance limitations above remain unchanged. Do not confuse implementation, automated verification and actual release readiness.


## CURRENT HANDOFF — whole-site baseline reconciliation (2026-12-01)
Owner asked for complete requirements coverage and continuation without technical supervision. Read `AGENTS.md` and the newest whole-site baseline in `docs/REQUIREMENTS_TRACEABILITY.md`. The latest audited code/control baseline `136452029bccc3f22ecf63664bb9d8f4dca88682` passed CI [46652779743](https://github.com/anshumansukhija-design/Manticore/actions/runs/46652779743); combined authentication implementation has its separate CI evidence. Scope remains §§1–72. No reliable percentage or launch readiness established. Earlier entries remain historical; public catalogue/brand/shop reads are partially database-backed, not solely synthetic, but no live marketplace purchase journey exists. PR #9 remains draft/unmerged; #10/#11 closed unmerged; no new account coordination.

NEXT: review exact current auth source and integration/security gates against §72, including fail-closed behavior, step-up, session/recovery/abuse and controlled bootstrap. Record code-level findings and implement only manifest-approved corrections; do not activate any provider, run bootstrap, or require live credentials just to advance independent work. Then inspect existing seller application commands/models/authorization and propose the smallest complete tenant-safe submission/review milestone with negative tests, transactional audit and protected UI/API as separate approved batches. Follow §47.9 dependency order in the updated dependency map; phase-gated modules remain in the full backlog. End every batch with evidence, open criteria and next action. No Codespace action required for this documentation-only reconciliation.


## CURRENT HANDOFF — authentication source review (2026-12-01)
Previous documentation head `f363e4fdd211034e7913dce3410d9d203fe87599` passed CI [46655212377](https://github.com/anshumansukhija-design/Manticore/actions/runs/46655212377). Reviewed readiness, signed evidence, Auth.js configuration and canonical account checks, Google step-up adapter/flow, HTTP route handlers, PATCH and existing seller commands/model. Confirmed readiness remains explicitly false; current OAuth callback guards prevent live sign-in/step-up/bootstrap. Corrected a defense-in-depth inconsistency: the callback now denies ambiguous duplicate/malformed attempt cookies before provider exchange, consistent with PATCH proof-cookie ambiguity handling. Code commit `09a1443c9ed018baf1f0bdae21ce48d9f691f478`; new regression tests written, not yet observed passing.

Outstanding §72 release blockers: default Auth.js provider list is credential-driven and must not be exposed as the customer-facing allowed-method selector; implement server-derived effective availability and a controlled sign-in UX before rollout. Google fresh auth_time issuance, session revocation and recovery, lockout-safe activation/recovery, Apple/OTP adapters, abuse monitoring, signed non-production/live evidence remain unverified or missing. This focused review is not a complete security sign-off. No provider activated, no bootstrap executed, no merge.

NEXT: advance provider-independent seller application transactional service using existing models/policies; proposed exact paths and tests are in manifest SELLER-APPLICATION-TRANSACTION-1. Obtain scope authorization under the existing manifest rule before new files. Keep all live sign-in and seller operations disabled until dependencies are accepted. Do not let blocked live provider acceptance stall safe development.


## CURRENT HANDOFF — seller submission transaction implemented (2026-12-01)
Prior auth correction code CI [46657031309](https://github.com/anshumansukhija-design/Manticore/actions/runs/46657031309) and subsequent documentation CI [46657257814](https://github.com/anshumansukhija-design/Manticore/actions/runs/46657257814) completed successfully. Seller application submission/resubmission internal service and tests committed at `5b6c949762f7d9605bb235c5d2a5cade065397f9`; test registration at `990347d6bb3f1ef202ef4af317028be4b9fae144`. Actual latest seller CI not observed at this record's creation. No route, UI, draft creation, seller approval, grant, KYC, provider activation, deployment or merge. The service checks canonical actor, active account and owned application within a transaction, enforces status and monotonic timestamp CAS, validates resulting document and commits audit atomically. Concurrent account revocation serialization remains an explicit pre-live gap; every subsequent application writer must advance the concurrency token strictly. NEXT: inspect exact-head CI, fix any failures within scope, then prepare draft creation and owned application read (safe applicant projection, one active application, version allocation and concurrency), review lifecycle and protected UI/API in dependency order. Preserve §72 live-provider gates; no need for credentials to develop/test the internal service.


## CURRENT HANDOFF — canonical requirements expansion (2026-12-01)
Owner continued after the missing-requirements audit. Canonical target scope now §§1–84, 40 new stable extension IDs, exact requirements revision `58cfb3bcb010364b51e35c5d5957361b6af087af`. Earlier scope counts are historical. See newest register in REQUIREMENTS_TRACEABILITY. Section 47.9 phase authority, Section 72 four-method catalogue and no-merge/no-activation/no-live-bootstrap restrictions unchanged. Candidate commercial features require separate decisions; no market/provider/legal choices inferred. Mandatory safety/market-applicable controls and routine engineering quality are requirements. Documentation only, not application delivery. Previous seller submission registration head `990347d6bb3f1ef202ef4af317028be4b9fae144` CI 46657778726 success; prior combined doc head `1e35648cc066c23dd4abda53d400deff15899e2f` CI 46658003665 success. New documentation CI pending observation. NEXT: resume seller draft creation and owned read (SEL-01/SEL-EXT-01), inspect existing application model and requirements, authorize smallest exact service/test paths; preserve one-active constraint, safe version allocation, monotonic concurrency and audit; follow review, KYC/agreements, grants and protected UI/API in order. Do not repeat the whole-site audit or let optional features block the pilot. No Codespace action needed for documentation.


## CURRENT HANDOFF — seller draft creation and owned retrieval (2026-12-01)
Requirements baseline `2f942ddda7e35661bfd8e4a92d9aaed0e947ad20` CI [46661335574](https://github.com/anshumansukhija-design/Manticore/actions/runs/46661335574) passed. Canonical §§1–84 remain in force. Seller draft create/read internal operations committed at `bb24a6469a932c2c964d4d064ce782d344295ba1`, exact source CI [46662072889](https://github.com/anshumansukhija-design/Manticore/actions/runs/46662072889) in progress at first observation. Strict input, canonical actor, active account and latest-owned lookup, safe projection, atomic audit and one-active/version uniqueness. First draft or new version after withdrawal only; rejected/approved/active status blocks creation. Rejection reapplication policy still gated; no grant or approval bypass. No route or UI yet. NEXT: verify exact-head CI and fix failures within scope. Then implement owned draft save/edit and allowed withdrawal with expectedUpdatedAt monotonic CAS, atomic audit, negative ownership and conflict tests, and prepare review start/decision separately. Full evidence, agreements, applicant-safe feedback and concurrent revocation ordering SEC-EXT-03 remain outstanding before live onboarding. No provider activation, bootstrap, merge or deployment.


## CURRENT HANDOFF — seller draft editing and submitted withdrawal (2026-12-01)
Previous source CI 46662072889 and documentation CI 46662294201 passed. New internal edit/withdraw implementation and unit/integration tests committed through `a8881340181e246e9b672960ac3af2c36f7b5634`. Existing policy preserved: draft edits only, submitted withdrawal only before review, previous version retained. Strict actor/owner, state/token CAS, monotonic updatedAt, full document validation and atomic audit; tests cover invalid and foreign requests, stale races and rollback. New exact-head CI not yet observed; no local test claim. NEXT: verify latest CI, correct failures within scope, then implement admin review start and needs-information/rejection decisions in small authorized batches; approval remains separately gated on evidence/agreements, profile/grant and revocation ordering. No routes, live providers, bootstrap, merge or deployment.


## CURRENT HANDOFF — administrator seller review start (2026-12-01)
Previous edit/withdraw CI [46663035872](https://github.com/anshumansukhija-design/Manticore/actions/runs/46663035872) passed all steps. Review start implemented and tests committed through `2a92d52a1ae488db6cfecfdbe7fbff0ce21edb86`; compare against manifest head 36c7f91ec294761c4df469b63733952150631022 confirms precisely three authorized source/test paths. Internal submitted → underReview only; canonical session identity, transaction-local active account/unscoped active admin, policy and exact status/token CAS, monotonic updatedAt, full validation and immutable audit. Unit and loopback integration tests written; exact source CI not yet observed at recording. No review decision, approval, new grant, route, live seller operation, activation, bootstrap, main merge or deployment. NEXT: verify exact CI and correct failures before needs-information/rejection internal decision batch, including preservation of prior review evidence (resubmission clears current decision metadata), applicant-safe feedback and no approval bypass. SEC-EXT-03 account/grant revocation ordering, reviewer assignment/conflict-of-interest, evidence/agreements, protected UI/API and operational acceptance remain pre-live gaps. Canonical §§1–84 continue to govern.


## CURRENT HANDOFF — seller non-approval review decisions (2026-12-01)
Previous review-start source CI [46663728939](https://github.com/anshumansukhija-design/Manticore/actions/runs/46663728939) succeeded. New needsInformation/rejected internal decisions and tests committed through `dcfec5dfa2d7b9669b6f37b1a3cf9d26adceb731`; comparison from manifest 9921eb205d136f92b139e288a579b946b14dddf0 confirms exactly three approved service/test paths. Deny self-review at start and decision. Strict reason 8–500 trimmed characters, no control characters; existing audit model preserves non-sensitive internal rationale and actor when resubmission clears current review metadata. No raw note or reviewer identity in applicant view. Exact-head CI pending observation. NEXT: verify CI, then implement bounded protected administrator application queue/read and explicit applicant-facing safe feedback/evidence categories; do not expose internal notes, invent KYC requirements, or approve applicants yet. Outstanding: privacy/retention and restricted audit access, reviewer assignment/conflicts beyond direct self-review, SEC-EXT-03 concurrent account/grant revocation ordering, evidence/agreements, approval/profile/grant, appeal/reapplication policy, protected UI/API and operational acceptance. No merge, live activation, bootstrap or deployment; canonical §§1–84 remain authoritative.

## CURRENT HANDOFF — MANTICORE-CODEX-001 seller administration

Baseline `2698137413891c33869e10b0fda3e699359d0d3b` failed CI 46664780657. Corrected the review-start integration dependency and implemented a read-only administrator application queue, version details, and an internal status-only applicant feedback read on draft PR #12 against `feature/account-a-platform`. See the manager review immediately below for exact verified checkpoints and remaining work. ChatGPT is the permanent development manager. Codex checkpoints are optional accelerators and the repository is the source for the owner's Continue request.

Next: verify final PR CI, then complete authorized browser/accessibility and workload acceptance. Before providing actionable evidence requests or agreement handling, confirm approved rules and record exact paths. Before exposing review mutations, establish the shared SEC-EXT-03 revocation ordering described in the dependency map. Activation, approval and grants remain gated.


## CURRENT HANDOFF — MANTICORE-CODEX-001 manager review (2026-12-01)
Manager review of published submission `fd3bafdc50832a491a736c976bae9a18750a9017`: exact-head CI [46669923868](https://github.com/anshumansukhija-design/Manticore/actions/runs/46669923868) succeeded, including lint, model/unit tests, admin auth UI regression, MongoDB integration, type-check and build. Compared against canonical baseline 2698137413891c33869e10b0fda3e699359d0d3b: 14 changed paths, including temporary handoff; existing 84-section requirements unchanged. Inspected service additions, model indexes, integration assertions, admin pages, manifest and continuity records. Fixture correction uses review-start dependency, retaining original assertions. Codex reports local model tests 307, admin auth UI tests 16, integration tests 16, lint/typecheck/build and isolated HTTP smoke passed; these local counts/smoke are agent-reported, not independently rerun by manager. Earlier implementation CI 46669500480 on cde0338590ee99c2ac2f2fe113d3dc918bc01966, fixture checkpoint CI 46668586257 on c53caa66eac68b4f79330245994912bfbba00a4a. Queue/details read only, private drafts excluded, projected DTO excludes private notes, account/reviewer/profile IDs; feedback is status-only. No live acceptance or independent penetration test. Browser keyboard/mobile/focus and seller-specific UI tests, realistic query plans/index rollout, offset pagination consistency and silent 100-page ceiling, URL search/identifier privacy and log redaction, default Auth.js sign-in selector readiness, restricted audit access/retention and SEC-EXT-03 shared account/grant/session revocation ordering remain pre-live gaps. No seller approval/grants, activation, deployment, bootstrap or merge. PR #12 remains draft, not integrated into canonical feature branch. Do not bypass no-merge rule with ref manipulation. Next assignment may build on this reviewed submission only while canonical integration remains gated; no competing branch writes.
NEXT: SEC-EXT-03 shared authorization ordering design and tested provider-independent foundation, seller-specific UI/accessible browser evidence and bounded query improvements; then independent agreement/evidence foundations only within approved rules. Use existing draft submission PR #12 / codex/manticore-001 as the sole work-in-progress candidate; canonical feature branch and main remain unchanged. Temporary handoff may be deleted after permanent records are reconciled. Next Codex assignment uses the same reviewed submission and a new temporary handoff, or manager resumes directly when Codex unavailable.

## CURRENT HANDOFF — MANTICORE-CODEX-002 authorization and seller onboarding

Continued draft PR #12 on `codex/manticore-001` from manager-reviewed `6f9a6cf6bcef633bf72e71895cbf84547eb03355`. Added shared account/grant transaction ordering, seller workspace quality improvements and an internal owner-only onboarding progress snapshot. See the manager review immediately below for verified commits, evidence and the scope of the remaining session-wide revocation requirements. Keep seller approval, review mutations in the workspace, live providers and agreement/evidence workflows gated. Next provider-independent work is durable session invalidation design and validation across relevant actors and writers, then safe evidence and agreement foundations when requirements and exact paths are approved.


## CURRENT HANDOFF — MANTICORE-CODEX-002 manager review (2026-12-01)
Manager reviewed Assignment 002 at `24de8319486bc9efba4effa8715d652fe4a81543`. Exact-head GitHub CI [46673086182](https://github.com/anshumansukhija-design/Manticore/actions/runs/46673086182) completed successfully: lint, model/unit, admin UI tests, MongoDB integration, type-check, production build. Compared against reviewed baseline 6f9a6cf6bcef633bf72e71895cbf84547eb03355: 20 changed paths (12 source/test/config, 8 docs including temporary handoff), all within recorded assignment scope; canonical requirements unchanged. Inspected transactional-authorization helper, user/grant model additions, mutation/read repository wiring, race tests, onboarding read, seller UI/focus source and tests. Account/grant conditional writes touch same persisted records without changing domain timestamps; seller application writes and auth settings mutation use ordering; read defaults are read-only. Test evidence supports suspension, closure, grant revocation and denial rollback for covered paths; does not establish full session revocation or all sensitive writers. Codex reports local UI tests 20, integration tests 17, lint/models/typecheck/build/diff check and Chromium synthetic browser flows at 390/1366px (focus verified after fix); isolated 9,000-row query plans: first filtered page 21 keys/docs, page 100 2,001 keys/21 docs, prefix 2,100 keys/docs for 21 rows. These browser and workload results are Codex-reported, not independently rerun by manager. Overlapping fixture run caused bootstrap precondition failure, sequential rerun passed; overlapping build refused second process, standalone passed. Prior checkpoint CI 46671774993 and 46672452634 passed as reported; latest exact-head CI independently verified. Remaining: durable per-session/account-wide invalidation, no stale-session revival after reactivation/recovery, proof issuance/consumption and callback coverage, explicit read/write repository boundaries (current mode argument exposes same mutation interface), audit/privacy/retention, queue search URL/log privacy, cursor consistency and pilot index plans, same-page filter keyboard focus regression, approved evidence and agreement rules and applicant-safe actionable feedback. No live provider acceptance, seller approval/grants, exposed seller mutations, deployment or merge. PR #12 remains draft; canonical feature branch and main unchanged.
NEXT: on existing PR #12 branch, design and implement dependency-ready durable session authority/invalidation foundation with a coverage matrix and fail-closed session lifecycle, then independently advance provider-independent evidence/agreement structures only within approved rules, protected applicant journey and queue improvements. Do not activate providers or expose mutations before required gates. Continue on this submission only; no merge or competing writes. Temporary handoff consumed after records are reconciled.

## CURRENT HANDOFF — MANTICORE-CODEX-003 durable session foundation

Continued existing draft PR #12 from `fe617a61017378b1166bf19f62b713ea7f99ea70`. Internal session authority stores a digest and absolute expiry; audited revocation and rotation order with account and session writes. Settings mutations participate and the read-only applicant workspace requires a matching authority. See coverage in the dependency map. Next wire transaction-level session checks into seller mutations, then trusted post-authentication issuance, lifecycle invalidation and step-up. Continue evidence and agreement work only where rules and paths are approved. No live providers, operational activation, grants or merges.


## CURRENT HANDOFF — MANTICORE-CODEX-003 manager review (2026-12-01)
Manager review of Assignment 003 at `a92dfd7c18461d4fb2e47197de65a8c546c7d088`: exact-head GitHub CI [46675385186](https://github.com/anshumansukhija-design/Manticore/actions/runs/46675385186) passed lint, model/unit tests, admin UI tests, MongoDB integration, type-check and build. Compared with baseline fe617a61017378b1166bf19f62b713ea7f99ea70: 16 changed paths, including 9 source/test/config paths and 7 documentation paths including temporary handoff; all within recorded scope, canonical §§1–84 unchanged. Reviewed session authority model and transaction primitives, session and settings integration assertions, seller read/write repository split, read-only applicant page and coverage matrix. Digest-only binding, unique index, absolute expiry, rotation and single/all invalidation primitives are implemented; session authority fence participates in auth settings mutation with account and grant fences. Seller mutations, admin read surfaces, real provider issuance, step-up issuance and recovery/reactivation lifecycle still lack full coverage. Codex reports local lint/model tests, 20 admin UI tests, 18 integration tests, type-check/build/diff check and synthetic HTTP smoke (authorized, revoked and anonymous, no-store, no private rationale); manager independently checked remote CI and source, not local smoke. Initial integration fixture hung after assertions; disconnect cleanup and rerun passed. Latest implementation checkpoint 89e96a1bbb133c54488066b4f55dc6abe5eba4d3. Manager findings: settings authorization denial returns normally inside transaction after possible account/session token writes; change to transactional denial/rollback and test no token changes. Applicant page checks authority separately from owner read; centralize active-session authorization and read consistency. Revocation helpers currently attribute target user as audit actor; distinguish authenticated actor/system vs target before administrative/recovery use. Require atomic lifecycle invalidation with suspension/closure/reactivation and credential recovery, no stale JWT fallback, safe issuance/rotation and client binding minimization, robust revoked digest retention, explicit expiry and index validation. Read-only applicant status and guidance not full executable onboarding/history; UI regression and browser acceptance remain open. Stable pagination, log privacy, evidence/agreements and approved actionable feedback remain open. No real sessions issued, live providers activated, seller approval/grant, exposed seller writes, deployment or merge. PR #12 remains draft; canonical branch/main untouched.
NEXT: on same submission, wire existing seller mutations and protected reads to durable session authority, correct denial rollback and revocation attribution, complete provider-independent lifecycle/step-up ordering tests. Then advance executable applicant journey and neutral evidence/agreement models only within approved policies; keep live operations disabled. Preserve all gates. Temporary handoff consumed after permanent record reconciliation.

## CURRENT HANDOFF — MANTICORE-CODEX-004 session enforcement and applicant history

Continued existing draft PR #12 from `1eacf38b8428a3ad009f258ea29f5af5385d04c4`. Settings denial rolls back authorization touches; seller and administrator service paths check persisted session authority, step-up challenge/proof issue fences current authority, and lifecycle transitions pair status CAS with audited invalidation. The applicant workspace displays a submission timestamp and bounded, content-safe history of the current owned version. Next wire trusted provider-independent issuance/recovery and secure inventory under approved scope, then consider applicant mutations and evidence/agreement policies. Live provider and operational activation remain gated. See the dependency map and manager review below for coverage and verification.


## CURRENT HANDOFF — MANTICORE-CODEX-004 manager review (2026-12-01)
Manager reviewed Assignment 004 at `fddabbdac5d60a5b6c0b084b52b3f3b6206c6259`: exact-head CI [46679401457](https://github.com/anshumansukhija-design/Manticore/actions/runs/46679401457) succeeded in lint, models/unit, UI, MongoDB integration, type-check and build. Compared against baseline 1eacf38b8428a3ad009f258ea29f5af5385d04c4: 22 changed paths (15 code/test/config and 7 docs including temporary handoff) match manifest scope; no canonical requirement edits. Inspected authority/lifecycle implementation, session tests, settings denial path, seller service authorization/history, current account and step-up source, applicant rendering and dependency matrix. Settings authorization rejection now throws to roll back touches; seller protected reads use a common account/session snapshot and writes fence account/session (and admin grant on review); internal lifecycle status CAS invalidates sessions with audit; applicant history projects only allowlisted event labels/dates. Latest code checkpoint 64f635c1ad1b1a8a0c440d5711bfb02899ea2bbc. Codex reports local 307 model, 22 UI, 19 integration tests and lint/typecheck/build/diff pass, isolated Chromium privacy/authorization/390px/1366px/focus pass, initial schema error/disk exhaustion/disconnect fixed, RAM-backed isolated MongoDB 8 used locally, CI uses standard replica set. Manager independently inspected remote CI and source, did not rerun Chromium or local environment. Remaining security gates: trusted provider issuance must bind fresh verified identity to current lifecycle generation and not resurrect pre-recovery attempts; actual provider identity unlink/recovery must order with challenge/proof and issuance; session binding minimization, inventory/retention, audited account lifecycle actor/trigger evidence (current transition helper is system-only and assumes trusted caller), public recovery/credential change/activation remain unimplemented. Verify no stale proof usable after unlink or recovery and no legacy-JWT issuance fallback. No exposure of applicant writes; current-version history only, actionable feedback, evidence and agreements still pending. Canonical SEL-EXT-01 explicitly supports neutral requirement/version/acceptance structures and tests without choosing jurisdiction, fee, documents or legal text; next assignment must deliver structural implementation, not merely defer all work for policy. Keep pilot configuration fail-closed. Stable queue pagination/search privacy and full browser acceptance remain gaps. PR #12 draft only; no merge, real provider activation, bootstrap, deployment or seller grants.
NEXT: prioritize provider-independent seller verification/evidence requirements and versioned agreement/acceptance foundations under SEL-EXT-01 in parallel dependency order with narrow trusted session issuance/recovery contract. Inspect existing models first; implement neutral schema and internal validated operations using synthetic policy fixtures only, no live activation or invented business/legal terms. Add fail-closed eligibility, applicant safe requirement/status projection and tests; preserve current security gates. Resume on same draft PR #12 branch; no competing writes or merge. Temporary handoff consumed after reconciliation.

## CURRENT HANDOFF — MANTICORE-CODEX-005 seller verification and agreement foundations

Continued draft PR #12 from `aafc5cbe6400842ee955aa867dc09bddfeb1b52b`. Added versioned market/seller-type policies with trusted application scope, evidence metadata and append-only review events, versioned agreement digests and signer-attributed acceptance records, and fail-closed applicant/admin evaluation. The protected applicant page renders safe verification and agreement status with no write controls. A bounded session batch binds synthetic linked-account issuance attempts to the account generation. Configuration, legal terms, collection, delegated signers, provider and seller activation remain gated. Next establish trusted policy publication/configuration and artifact handling, then connect approved applicant commands. See the manager review below and coverage records.


## CURRENT HANDOFF — MANTICORE-CODEX-005 manager review (2026-12-01)
Manager review of Assignment 005 at `8023b02116625cff9012a72b2694902b8ec07d82`: exact-head CI [46685363383](https://github.com/anshumansukhija-design/Manticore/actions/runs/46685363383) succeeded for lint, models/unit, UI, MongoDB integration, type-check and build. Compared against aafc5cbe6400842ee955aa867dc09bddfeb1b52b: 22 changed paths (12 code/test/config and 10 docs including temporary handoff); paths match manifest; canonical §§1–84 unchanged. Inspected verification models, strict policy content parsers, command and eligibility services, integration assertions, applicant panel and linked-attempt generation code. Evidence metadata and append-only revision events, current policy-head fence, exact agreement digests/version/owner acceptance, expiry and fail-closed operational eligibility implemented; no artifact collection or policy publication. Codex reports 307 model, 23 UI, 21 integration tests, lint/typecheck/build/diff pass and synthetic Chromium 390/1366px privacy/authorization/focus/no-store; manager inspected remote CI and source, did not independently rerun local/Chromium. Latest implementation checkpoint c71280782d8aabc176171579e45d80ac3a9b21d0; baseline CI 46682426679 and implementation CI 46685084331 reported. Manager findings: reviewer eligibility read currently allows any application status including private draft; reconcile with existing admin queue exclusion and test denial. Validate historical acceptance policy/scope, exact applicable seller type/market and signer authorization before allowing carry-forward; current acceptance lookup ignores policyId and sellerType changes; policy publication must enforce monotonic head/version and reacceptance semantics. Require explicit approved applicability and artifact-backed verification; raw caller-supplied digests are metadata only, not proof of actual documents or informed consent. Validate stored evidence/event/acceptance invariants and immutable writes, explicit policy version validation at publication, audit actor/target and database privilege controls. Two separately authorized applicant page snapshots can display mismatched lifecycle/verification state; compose a consistent view or fail closed on changed version. Linked attempt is process-local, only safe with trusted verifier, generation-coordinated identity lifecycle and durable one-time redirect transport; no live callback. Remaining scope: neutral policy publication and trusted market assignment, authorized agreement artifact/ingestion contracts, safe feedback and application mutation activation gates, independent shop/profile/scope foundations, stable pagination/privacy, production indexes/retention and operational acceptance. No real provider, seller approval, grants, legal terms, shop activation, deployment or merge. PR #12 remains draft; canonical branch and main unchanged.
NEXT: correct verification review privacy and historical acceptance scope first; implement validated internal policy publication and market binding with synthetic policies and atomic head CAS, trusted artifact contract and consistent applicant snapshot. Independently advance existing seller profile/shop management authorization, lifecycle and scoped read/edit foundations with synthetic pre-existing profiles/grants only; do not create real grants or activate shops. Continue toward catalogue/inventory in dependency order. Narrow session work only as necessary. Resume on same draft PR #12 branch, no merge or competing writes. Temporary handoff consumed after reconciliation.


## CURRENT HANDOFF — MANTICORE-DIRECT-006A (2026-12-01)
Owner reported Codex unavailable; ChatGPT resumed direct implementation on the existing sole work-in-progress branch codex/manticore-001, draft PR #12. Codex Assignment 006 published only its manifest and initial in-progress handoff at 4ac1003e545f7276d3f7ad3703ef766b665c3d82 (exact-head CI 46686591697 succeeded); no implementation was published in that assignment before direct takeover. Unpublished Codex work is not assumed recoverable. Direct source commit c6b049a035fac665eb8581a8869f96ad4fa79a0c and regression-test commit 746c52f0d78ff66a76fd0bcd5fd3691b434f9913 implement the first SEL-EXT-01 correction batch. Compared with 4ac1003e545f7276d3f7ad3703ef766b665c3d82: exactly two authorized paths changed, src/lib/server/services/seller-verification-service.ts and src/lib/server/services/seller-verification-service.integration.test.ts. Reviewer reads/writes deny draft visibility and reject missing/invalid submission timestamps; historical agreement evidence must reference an existing valid policy whose effective date predates acceptance and whose agreement list contains the accepted exact version. Carry-forward counts only within the same market and seller-type scope and no newer policy version than the current head; existing owner, exact historical digest, agreement version ID and timestamp checks remain. Added regression assertions for private draft denial, seller-type scope changes, same-scope restoration, corrupt historical policy reference; no existing assertions removed. Source CI [46687912368](https://github.com/anshumansukhija-design/Manticore/actions/runs/46687912368) was in progress at observation; no local execution or success claim. Scope change may still require a new agreement version or an explicitly approved scope-specific acceptance uniqueness design: current uniqueness is application/key/version, so a differently scoped same-version acceptance cannot be silently overwritten or counted. Keep eligibility false and operational gates closed. Remaining: coherent applicant lifecycle/verification snapshot, validated configuration and publication, artifact-backed proof, stored evidence consistency, safe feedback, seller/shop authorization and management, and later catalogue/inventory. No real terms, providers, seller approval/grants, shop activation, merge or deployment. No further Codex assignment while unavailable; direct ChatGPT continuation on this branch. Canonical feature branch and main unchanged.
NEXT: verify exact source CI 46687912368 first and correct failures. Complete remaining Assignment 006 verification correction (one authorized snapshot for applicant lifecycle plus verification, stored evidence/acceptance validation) within existing manifest; then implement trusted market binding and versioned policy publication with synthetic fixtures, and seller/shop management authorization/read/edit batches. Preserve no-merge and activation restrictions; do not depend on Codex or request owner copy-paste unless a real tool/environment limitation requires it.


## CURRENT HANDOFF — MANTICORE-DIRECT-006B (2026-12-01)
Previous direct correction 746c52f0d78ff66a76fd0bcd5fd3691b434f9913 passed exact-head CI [46687912368](https://github.com/anshumansukhija-design/Manticore/actions/runs/46687912368) including lint, models/unit, UI, MongoDB integration, type-check and build. New SEL-EXT-01 coherent overview batch manifest 6fb66a405f324448bde5aaba0bce4235481340d4; source commits 1d68a5022f52ff92c4cfee0177e11001eff75e3c, a8f265581b7bb75f1d83d378abc13d4fb5fd15ed, e7ead543cac5e8abdc2b2f5de6daa3d40a45c63e; regression checkpoint b9a40821abfaac5af6028bcaa9ba4dd8aa1a3f30. Compared from manifest: exactly four authorized paths across source and test sub-batches. Server-only owner projection composes application, history and verification in the existing snapshot transaction, using one validated session identity and owner. Existing standalone APIs remain unchanged; missing/invalid policy returns explicit configuration state without a second read, unexpected errors reach the transaction boundary. Added tests for unconfigured overview, foreign account isolation, concurrent seller-type change during snapshot and revoked session denial. Source CI 46688767436 in_progress  at observation; no local test execution or new green claim. No new mutation, provider, policy, agreement, seller/shop activation, merge or deployment. Remaining: stored evidence/event consistency validation, configuration publication/market assignment with synthetic fixtures, artifact verification and scoped acceptance uniqueness, seller/shop authorized management, catalogue/inventory. Next verify exact source CI and correct failures; continue remaining verification/configuration and shop management in authorized small batches.


## CURRENT HANDOFF — MANTICORE-DIRECT-006C (2026-12-01)
Previous coherent applicant overview source b9a40821abfaac5af6028bcaa9ba4dd8aa1a3f30 passed exact-head CI 46688767436 (lint, models/unit, UI, integration, type-check, build). Direct batch 006C implements server-only controlled verification configuration under SEL-EXT-01. Manifest commit 39a0df281e85d7d315aaac1deb58c9c1e5fd3dec; service commit 559fd06d27f48f4a865a3cfcc055789e4fd76dda; test checkpoint b95e2129b6eee10798dc5e7163fb2018fccd5a2d. Comparison from manifest confirms exactly two approved paths: seller-verification-configuration.ts (new) and seller-verification-service.integration.test.ts. Publication requires active persisted administrator session and platform grant, explicit trusted server-side approval dependency (absent by default), strict bounded policy contents and existing effective agreement versions, current-head CAS, consecutive immutable policy version and atomic audit. Retained agreement keys cannot downgrade version or reacceptance floor. Initial market assignment requires owner of draft, exact updatedAt, applicable valid policy, separate trusted approval, immutable assignment and application/head fences plus audit. Synthetic tests cover missing approval, wrong role/owner, malformed duplicates, missing agreement/policy, stale application/head, duplicate binding, audit rollback, competing publication and revoked admin. CI 46689627845 in_progress  at observation; no local execution or unverified test success claim. Technical decisions: no scheduled publication yet; effectiveAt is server time; market binding is initial-only and owner-draft-only; trusted approvals are integration contracts, not real policy/legal approval; no public routes. Remaining publication limitations: agreement artifact verification and actual authorization/approval records (including step-up/dual control where required), policy rollback/reintroduction history beyond retained keys, approval of required-item removals, applicability changes and scope-specific reacceptance, metadata/event consistency, real market and legal configuration remain gates. No real agreement publication, provider activation, seller approval/grants, shop activation, merge or deployment. Next verify exact source CI, correct failures, then advance seller/shop management using existing models and synthetic profiles/grants, keeping verification gates tracked.


## CURRENT HANDOFF — MANTICORE-DIRECT-006D (2026-12-01)
Direct 006C source b95e2129b6eee10798dc5e7163fb2018fccd5a2d passed CI 46689627845, including lint, model/unit, UI, integration, type-check and build. New 006D seller/shop management read foundation maps SELLER-IDENTITY-01, SHOP-IDENTITY-01, SEL-01/03, QA-01 and SEC-EXT-03. Manifest 5f550a17b4fdf18708e3127cf5c4a365a6fdc7cb; service 8a85a9a40c6b933f518e0764aa935db10ef15bfc; integration test ecabdefe08db02a9cbd53a7249f99ede633f6f5d; registered source checkpoint 982cc41c320b14a1c6cd7ec13692400ed950566b. Compared with manifest: exactly three approved paths (seller-shop-management.ts, seller-shop-management.integration.test.ts, package.json). Owner-only profile projection uses persisted active session and exact owner binding. Shop detail and list require current exact active seller-scoped grant plus approved linked seller and active owner; no inferred legacy owner or platform admin override. Minimal DTO excludes owner/seller account identifiers, internal grant records and private verification data. Bounded 20-candidate cursor supports multi-shop access, explicitly permits short/empty pages with next cursor. Synthetic tests cover owner/staff/foreign/admin roles, unbound legacy seller, multiple pages, revoked grant/session and suspension. New source CI 46690416547 in_progress  at observation; no local run or passing claim. Decisions: read-only service first; existing coarse seller grant authorizes only minimal shop metadata, not profile ownership or write permissions; no scope auto-grant. Query work is bounded but sequential (up to 20 shop/parent/owner lookups), query/index performance and corrupted grant edge cases still require verification before pilot. Remaining: owner-only safe profile metadata CAS, shop draft metadata CAS with parent lifecycle and exact-grant fences, staff fine-grained permissions, draft creation/grant issuance/approval lifecycle governed separately, protected management UI, remaining verification/artifact gates and catalogue/inventory. Next confirm new CI, correct failures, then implement tightly scoped owner profile and shop edits using synthetic pre-existing records, preserving parent/account/session/grant revocation ordering; no public writes or live activation. No merge/deployment; same draft PR #12.


## CURRENT HANDOFF — MANTICORE-DIRECT-006E (2026-12-01)
Direct 006D source 982cc41c320b14a1c6cd7ec13692400ed950566b CI 46690416547 failed integration (22 passed, one failed); synthetic shop slug incorporated the seller ObjectId, so the privacy string assertion failed although the DTO excluded sellerId. Corrected fixture independently randomized slug and retained existing privacy assertions plus exact DTO key assertion. Correction commit 12d13e124e3013168491e7c95bef40165802522c, CI 46690992243 observed lint, model/unit, UI, integration, type-check and build success; workflow teardown still in progress at observation. New 006E draft editing under manifest 29987afac3da728a3e599be5ee99d6604eb54d99: model fence 308fec2d1d2e8ae304dad978b7b9403b9d28730f, service 3bf823b89514b39a94329cb35529615d8bff280d, test cfc4ef3d61ec16c0f72e35275e4837f6db162d49, source checkpoint 219c7700b487dd262fd805d57ae6b33bf6d4c87d. Compared from manifest exactly three approved paths: seller-shop.ts, seller-shop-management.ts, seller-shop-management.integration.test.ts. Internal owner-only draft seller profile display name edit and draft shop name/description edit; strict inputs, persisted account/session write fence, exact current shop grant plus owned approved seller parent write fence, monotonic timestamp CAS, audit atomic with mutation; no slug/owner/status edits or staff writes. Added tests for invalid fields, stale edits, missing grants, foreign staff/admin, audit rollback, competing writes, concurrent parent suspension, active-shop denial, revoked grant/session. CI 46691307380 in_progress  at observation, not locally executed or verified. Technical decision: draft-only changes until public identity/content moderation and policy; no-op edits return conflict; current coarse shop grants alone cannot authorize writes. No public write endpoints, live seller approval, actual grants, lifecycle activation, merge or deployment. Next verify correction and exact new source CI, correct failures, then implement protected seller management UI, governed draft shop creation/lifecycle prerequisites and catalogue/variant/listing management. Remaining query plan, finer staff roles, live provider/config/verification gates and operational acceptance tracked; parent lifecycle writers must update same seller document.


## CURRENT HANDOFF — MANTICORE-DIRECT-006F (2026-12-01)
Direct 006D fixture correction 12d13e124e3013168491e7c95bef40165802522c CI 46690992243 and 006E source 219c7700b487dd262fd805d57ae6b33bf6d4c87d CI 46691307380 both completed successfully (lint, model/unit, UI, integration, type-check, build). Direct 006F seller management workspace under manifest e28bd65ffd01502ab6a35a2683e3af098024efac: service 2697b8b36414144ba306dd028ad33e37a1821a72, UI d87a33953390e05e53d4543e7e47ccd47824796c, route 68f436ddeba6cb164a2ecb138b47a386a3117444, integration tests 1c109b9d3d5eb51d29b564028fdc43d4e60c88fb, UI tests a1e71e3465682fd33c0146ad314e96f4a8b60015, runner 5b751a9261a6cf567afc43dcbfa00b8d354d8b20, source checkpoint 794ee5fea20dab716ecf3fba7e573f840ac52997. Comparison against manifest exactly seven authorized paths across source/test/navigation sub-batches. Reuses existing owner and shop grant projections in one session-authorized snapshot; dynamic /sell/manage route with noindex and no-referrer metadata, responsive read-only status view, bounded candidate cursor navigation, explicit unavailable/empty/denied states; no fabricated commerce metrics or edit controls. Links to existing applicant workspace and back after authorized read; no global nav activation. Tests cover session resolution once, owner/staff/foreign/admin isolation, revoked/anonymous and malformed access, escaping, status, identifier omission from rendered markup, pagination recovery. CI 46692384762 in_progress  at observation; no local run, browser acceptance or new green claim. Decisions: use previously approved /sell/manage path rather than enabling planned /seller/dashboard route; read-only until activation/moderation and mutation entry-point gates. Cursor may expose a granted shop scope ID in URL even when filtered out, requires privacy/log and query plan review pre-pilot; server component render tests are not browser keyboard/mobile evidence. No actual seller or provider activation, new grants, merge or deployment. NEXT: confirm exact source CI and fix failures, then implement governed initial draft shop creation and lifecycle commands with explicit policy/approval gates, parent/account/session/grant ordering and synthetic tests; advance catalogue/listing drafts independently where dependencies are ready. Preserve remaining evidence/agreements and provider gates, staff permissions, seller dashboard metrics and global navigation acceptance. Same draft PR #12.


## CURRENT HANDOFF — MANTICORE-DIRECT-006G (2026-12-01)
Direct 006F source 794ee5fea20dab716ecf3fba7e573f840ac52997 CI 46692384762 completed successfully (lint, models/unit, UI, integration, type-check, build). Direct 006G governed draft shop creation and review lifecycle: manifest be9978d12577ba44dd952a71997edb727e3f3bdd, source 5a42de980a84506ad18f213f3b5c9719b1e6f6e5, test checkpoint 872f8bbd728eb198f17bfffb1d58357ab0bfcdda. Compared from manifest exactly two approved paths: seller-shop-management.ts and seller-shop-management.integration.test.ts. Internal createOwnedDraftShop requires active owner session, approved bound seller, exact parent timestamp, explicit trusted creation-policy decision returning maximum total shop records, normalized unique slug, parent fence before quota count and atomic audit. Does not issue grants or expose new draft through existing grant-gated reads. Internal transitionOwnedShopReview supports only draft→pendingReview and pendingReview→draft; active session, exact seller grant, approved owned parent fence, current shop CAS and separate trusted policy approval; audit atomic. Both approval contracts default deny and are not wired into public mutation endpoints. Synthetic test covers no approval, corrupt quota, invalid extra fields/slug, stale parent, staff/admin denial, audit rollback, duplicate slug, concurrent quota contention, no grant creation, explicit synthetic grant, submission/withdrawal, stale review, editing denial during review, revoked grant/session and suspended parent. New source CI 46693386208 in_progress  at observation; no local tests executed or passing claim. Decisions: quota counts all shop records including closed, no actual limit selected; draft creation does not create access grants (controlled grant provisioning and retry/recovery workflow remain required before exposing it); no shop approval/activation/suspension/closure without separate policy and order/payment impact safeguards; trusted approval resolvers must be transactionally current and retry-safe. NEXT: confirm exact source CI and correct failures; move to seller catalogue/listing draft services using existing canonical product/variant/category/listing models and tenant fences, then inventory/location foundations. Continue tracking grant provisioning, market/verification/evidence, published-content moderation, shop governance/operational gates and complete UI/browser acceptance. No actual approval, grant issuance, live activation, merge or deployment. Same draft PR #12.


## CURRENT HANDOFF — MANTICORE-DIRECT-007A (2026-12-01)
Direct 006G source 872f8bbd728eb198f17bfffb1d58357ab0bfcdda CI 46693386208 completed successfully (lint, models/unit, UI, integration, type-check, build). Direct 007A seller listing management under manifest c20a02ff74272d6c5244a15ff82d7b8662eae9f4: shop lifecycle fence 02fc26a75fcdfebff367826c361c91230e6a3552, service d593521daaddfece45dac378b8338c5134bae91e, integration test 44f1ff47e024b89b73fb8def2710da496954b655, runner d8426e6ca7e37c461c682f3092e0381d2a990485, retry assertion checkpoint 4ea9f05fb5725dab947b78314f8a7e1d6bdea3c7. Compared from manifest through runner exactly four authorized paths across two sub-batches; last checkpoint only strengthens authorized integration test. Internal owner-only listing list, create draft and draft edit reuse shared Product/ProductVariant/Listing models; exact active shop grant, approved owned seller parent, persisted account/session fences, parent and shop same-record fences for writes; shop must be draft or active to write. Approved existing canonical product, active category and matching approved variant when supplied; strict SKU, integer minor price, currency and condition; default-deny trusted server-only listing approval, duplicate shop-SKU conflict, monotonic timestamp CAS and atomic audit. Edits cannot change product/variant/seller/shop/status; no canonical mutation. Bounded 20-row cursor, safe owner projection; corrupt cross-seller listing link excluded. Synthetic tests cover missing policy, staff/foreign/admin isolation, malformed values, wrong variant, duplicate SKU, cross-shop edit, competing edits, rollback, pagination, inactive category, concurrent shop suspension/retry, revoked grant/session and no publication. CI 46694551128 in_progress  at observation; no local execution or passing claim. Decisions: owner-only reads/writes until staff capability policy; reuse existing approved products only, no matching/new-product requests yet; draft category checks are snapshot-level and do not constitute complete eligibility; currency syntax is not approved market configuration. Full ancestry/brand/attribute/variant rules, required variant selection, transactional catalogue-change ordering, listing moderation/review/publication, actual policy, quota/idempotency, query plan and UI/browser acceptance remain pending. NEXT: verify source CI and correct failures; implement dependency-ready canonical product and variant proposal/validation foundations (no seller direct shared-catalogue edit), then seller listing review workflow and inventory location/ledger foundations. Preserve open seller verification, grants, shop governance, provider and commerce gates. No actual product/shop activation, live grant, merge or deployment. Same draft PR #12.
