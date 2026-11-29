# Manticore — Master State

Last updated: 2026-11-29

## Repository and current branch
- Repository: https://github.com/anshumansukhija-design/Manticore
- Branch: main.
- GitHub reports category browser PR #1 as merged at commit `d1121d64af6320b81c964d2221360bf3186728ff`.
- Important reconciliation finding: current main is at `8c181e341666541e914bdedda119c0d1546ca08c`, but its tree does not contain `src/app/categories/page.tsx`; the current header still links Categories to `/#categories`, and the category-browser CSS is absent. The PR merge commit contains those changes, but they are not in the current main tree.
- Do not tell the owner that pulling current main will show the category page. Reconcile the PR/main history or safely restore the approved files before proceeding.
- The PR description said CI/browser checks were pending; the merge commit returned zero check runs in the latest query. Do not mark UX-3 verified without new evidence.
- Earlier CI evidence remains: DEMO-1 run `46250986602`; UX-1 run `46251963051`; UX-2 run `46252128856`; all-category homepage run `46252224262`. Those runs cover their respective earlier code commits, not automatically the merged category browser.

## Durable product direction
Read `docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md` before planning work. It is the owner-directed product and operations source of truth and covers customer navigation, homepage discovery, complete categories/shops, seller/business distinctions, comprehensive Admin Control Center, integrations, ads, payments, international markets, security and functional completion standards.

The owner specifically requires repository documents to act as durable project memory. Before deciding the next task, read the blueprint, project spec, manifest, master state, architecture/decisions, dependency map, batch log and self-review protocol, then inspect current code and CI. Update these documents when status or decisions change.

## Current storefront foundation
- `src/lib/sample-products.ts` has deterministic synthetic data: 30 categories, 45 fictional shops, 30 synthetic sellers, 24 demo brands; 720 listings (600 published, 60 draft, 60 suspended).
- `/products` supports demo catalogue search, filters, sorting and pagination; `/products/[slug]` shows published synthetic listing details.
- Homepage shows all 30 synthetic categories plus selected demo products, shops and brands. It is not yet a dynamic production homepage builder.
- `/shops` searches and paginates all 45 synthetic shops. Shop cards currently filter the catalogue; individual shop storefront profiles and a separate business directory are not implemented.
- Category browser implementation exists in PR #1's merge commit, but it is currently missing from the main branch tree. It uses symbolic marks rather than product imagery and needs further visual work; do not call it completed.
- Current main header Categories still points to `/#categories`; Shops points to `/shops`. The full customer menu and admin-configurable navigation system are not implemented.

## Known limitations / unfinished requirements
- Synthetic in-memory fixtures only; no production database or real marketplace records.
- Homepage content is not fully admin-managed or data-driven.
- Category taxonomy is fixture-based; not yet admin-managed, hierarchical/persisted or market-localized.
- Category page visuals require further work to approach the supplied reference; menus need a comprehensive route/action audit and redesign.
- No dedicated shop storefront/business profile pages, seller onboarding, authentication, customer account, seller portal or admin control center.
- No real wishlist, cart, checkout, order, inventory mutation, payment, payout, shipping, returns or refund workflows.
- Production AI search, integrations center, Google/Meta connections, advertising, analytics and international market activation are not implemented.
- No live ratings, reviews, verification, offers or popularity claims are fabricated.

## Self-review and verification boundaries
- Earlier DEMO-1/UX-1/UX-2 CI results passed their recorded install/lint/typecheck/build checks.
- PR #1 was merged, but its merge commit did not return check-run evidence in the latest inspection. Check Actions/CI before claiming the category page is verified.
- Browser visual review of category layout, menus, mobile behavior and full navigation remains pending in Codespaces.
- Do not ask the owner to inspect code. Provide concise commands for environment/browser checks and diagnose pasted output.

## Next work — documentation first, then one coherent UI batch
1. Keep the menu/route contract in `docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md` as the source of truth.
2. Reconcile PR #1 with current main: inspect merge history, compare the exact approved category page/header/CSS and restore only missing intended changes without destructive operations.
3. Confirm category route exists in current tree, header links to it, styles are present, and run CI before claiming the category page is available.
4. Then prepare a small, exact-path, manifest-approved menu/navigation batch: functional destinations only, no dead/duplicated items, all categories and all shops accessible, responsive and keyboard usable, with honest demo disclosures.
5. Improve category page imagery/layout against the supplied reference without fabricating product assets; use approved assets or clearly designed category illustrations until real catalogue media exists.
6. Run self-review, lint, typecheck, production build and available route/browser checks; record actual results and update this state.

## Working rules
- At most 1–3 code files per implementation batch; inspect and review the full diff.
- Preserve local user changes; never use destructive reset/restore without inspecting and obtaining approval.
- Never commit secrets or claim tests/browser checks passed without observed evidence.
- Owner approval is required for credentials, paid services, live financial actions, legal/tax decisions, market activation and irreversible/high-risk actions.

## Repository reconciliation note
- The category PR is marked merged in GitHub, but its code is not present in the current main branch tree. This was discovered by checking the recursive current-main Git tree and fetching the current header. The source-of-truth status above is updated to reflect this mismatch.


## Owner-provided documents incorporated — 2026-11-29

New required reading: `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`. It consolidates the owner-provided roadmap Markdown, complete 18-page technical playbook PDF, pasted international marketplace/Admin Control Center requirements, and the category-navigation screenshot.

The following documentation was updated with relevant additions and cross-links: PROJECT_SPEC, ARCHITECTURE, ARCHITECTURE_DECISIONS, DATA_MODEL, API_CONTRACTS, DEPENDENCY_MAP, QA_CHECKLIST, SECURITY_CHECKLIST, RELEASE_CHECKLIST, BUILD_ROADMAP_AND_PROMPTS and PROJECT_MANIFEST.

Key additional requirements: target route and feature boundaries; strict UI/server/module import rules; dynamically managed category hierarchy and category-specific attributes; separate Seller/Shop/Brand/BusinessProfile concepts; full homepage/theme/menu administration; 31 Admin Control Center modules; official, consent-aware integrations; sponsored ad labels and billing controls; finance/payment/idempotency; market activation gates; 16 mandatory QA/security gates; and category page visual acceptance based on the uploaded screenshot.

The uploaded PDF and Markdown differ in stage numbering/order. Do not silently reconcile by changing existing completed stages; use current manifest and dependency order. These documents define target requirements only and do not change implementation status.

Documentation update only. No application code was changed and no app tests/build/browser verification were run for this documentation batch.


## Website requirements document expanded — 2026-11-29

`docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` now contains 40 sections (expanded from the prior 20-section version) with detailed customer journeys, product/variant/listing distinctions, seller portal workflows, category seed taxonomy and attribute governance, homepage/menu/admin operations, finance and promotion integrity, search/location, API/events/jobs, data lifecycle, accessibility, production operations, market activation/B2B, feature readiness and requirement traceability. It incorporates the supplied roadmap Markdown, 18-page PDF, owner marketplace brief, category screenshot and the prior robust architecture document.

This was a documentation-only update. No application code, dependencies, routes or integrations changed. No lint/typecheck/build/browser tests were run. Current implementation status and category-page/main-branch discrepancy remain unchanged; future implementation must read the expanded requirements before planning.


## Operational specification gaps addressed — 2026-11-29

Requirements Section 41 was added to `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`, covering order/payment state machines; inventory reservation TTL and late webhook recovery; idempotency; commission/tax/refund/payout accounting; ad charging and invalid traffic; database uniqueness/index/deletion policy; AI search schema and budgets; media validation/variants/orphan cleanup; localization fallback; Stage 0 manifest bootstrap; env/secrets/CI; privacy retention/export/deletion; and storefront/cart/checkout edge cases. It distinguishes fixed safety rules from proposed defaults and market/provider decisions. Target requirements only; current implementation status is unchanged.


Section 42 now provides a baseline transition actor matrix for order/payment-related workflows, including customer requests vs accepted cancellation, verified payment confirmation, seller fulfillment, carrier/support delivery evidence, return/refund roles, finance payout actions and restricted admin exception handling. Partial outcomes remain line/fulfillment-group based.


## Wallet feature added to target scope — 2026-11-29

Owner requested a wallet feature. Section 43 of `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` now specifies customer wallet, seller earnings/payout wallet, promotional-credit separation, immutable double-entry ledger, funding and wallet checkout, tender-aware refunds, seller payouts, finance reconciliation, admin controls, idempotency, access control and market-specific legal/provider gates.

Status: **planned/documented, not implemented**. No wallet UI, database schema, API, payment integration or live-money capability is claimed. No application code or dependencies changed in this documentation batch.


## Full platform scope inventory added — 2026-11-29

Section 44 of `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` now registers the owner's detailed Admin Control Center, Seller Portal, Customer account/storefront, international-market and cross-cutting foundation requirements, plus the owner's suggested implementation priority.

Status remains **target requirements, not implemented**. Current app limitations remain: synthetic in-memory catalogue, no production database/auth/RBAC, no real seller/customer/admin workflows, no live commerce or market activation. Documentation was updated only; no application code, dependencies or tests changed.



## Additional platform completeness gaps — 2026-11-29

Section 45 of `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` adds requirements beyond the owner's Section 44 inventory: canonical product/offer governance and traceability; price integrity/history; case-based fraud/risk controls; B2B RFQ/quote/PO and organization permissions; support SLAs/escalations; safe resumable bulk import/export and migration; environment/feature-flag/release/rollback governance; API versioning and controlled webhook replay; SLO/DR/restore/load-test requirements; event/analytics lineage and reconciliation; seller quality/offboarding; and production operational ownership/pilot gates.

Status: requirements only, not implemented. No application paths or dependencies were added, and no code/test/build/browser verification is claimed. Decisions requiring owner, legal, market or provider approval remain gated.



## Detailed owner checklist recorded — Section 46 (2026-11-29)
Section 46 expands the Section 44/45 scope with admin-shell acceptance states and 31 detailed Admin modules; seller onboarding/listing/inventory/order/settlement workflows; customer browse/mega-menu/product/shop/account/cart/wallet edge cases; international market, money, tax, payment, localization and privacy gates; and cross-cutting data/auth/API/media/reliability/CI/a11y/traceability criteria.

Status: requirements and acceptance criteria only, not implementation. No app paths, schemas, dependencies or integrations were added. Current implementation status remains governed by the live repository and prior verified state.


## Repository-wide requirements reassessment — 2026-11-29

Rechecked current `main` and the owner checklist in Section 46. The detailed requirements were already present; this reassessment adds the central `docs/REQUIREMENTS_TRACEABILITY.md` ledger and aligns implementation status. The ledger maps all 31 Admin modules, Seller, Customer, International, cross-cutting foundations and 16 mandatory QA/security gates to required evidence. Status is requirements-recorded, not production-implemented. Existing storefront remains synthetic demo-only; no live DB/auth/RBAC/tenant isolation/commerce/wallet/ads/integrations/market activation is claimed. No app code, schema, dependency or provider configuration changed in this documentation batch.

Next: use the ledger with the manifest and live repository to select one dependency-ready, exact-path-approved 1–3-file batch. Do not attempt to implement the full target scope at once.


## Live-main code audit update — 2026-11-29

A fresh source fetch confirms the current app remains synthetic-only (`sample-products.ts`, homepage, catalogue/detail, shop directory); there is no DB-backed catalogue or real checkout/payment flow. `src/app/categories/page.tsx` is still absent from main, the header Categories item still points to the homepage anchor, and category styles are absent. This known UX-3 reconciliation issue remains unresolved. The requirements ledger does not fix it; next code work should first restore/reconcile the approved category-browser route in a small exact-path batch and verify it before moving into backend foundations.
