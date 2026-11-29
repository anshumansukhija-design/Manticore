# Manticore — Master State

Last updated: 2026-11-29

## Repository identity and current snapshot
- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: main
- Main head observed during full audit: 045c4a36b92d67edf7bf434aede762377467e52d
- Focused work branch: audit-current-focus-2026-11-29
- Previous category PR #1 (ux-category-browse) is open, not merged. Its category page/header/CSS were absent from the recursive main tree. Earlier records calling it merged were incorrect; the current manifest and batch log correct that error.
- Current main routes: /, /products, /products/[slug], /shops. Category page is being restored on the focused branch.
- Current main footer links to unavailable seller/help/contact/shipping/privacy/terms pages; the focused branch removes them instead of adding empty routes.
- package-lock.json exists. CI now uses npm ci on the focused branch.

## Product direction and source authority
The durable product/operations authority is docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md, alongside the detailed docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md Sections 1–46. The implementation/evidence index is docs/REQUIREMENTS_TRACEABILITY.md.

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

Status: branch changes committed; CI install/lint/typecheck/build passed in run 46261312912. Browser/visual checks pending. PR #2 is open; main remains unchanged until merge. Do not tell the owner that main already contains the category route.

## Production implementation gaps
No production DB/schema/migrations, authentication/session/RBAC/tenant isolation, real catalogue/shop/seller records, seller onboarding/portal, customer account, Admin Control Center, production AI search, inventory reservation, cart/checkout/orders/payments, shipping/returns/refunds/settlements/payouts, wallet, ads, integrations, analytics, tax/legal workflows or international market activation exist. The full owner requirements are recorded but not implemented.

## Required development sequence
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
Earlier CI runs passed for their specific commits: DEMO-1 46250986602, UX-1 46251963051, UX-2 46252128856, and homepage category expansion 46252224262. They do not verify the focused branch. Current branch checks are pending. No browser review in the owner's Codespace has been performed by the assistant.

## Working rules
- Read blueprint, project spec, manifest, master state, architecture/decisions, dependency map, batch log, traceability and self-review protocol before planning.
- Exact-path manifest authority; 1–3 code files per batch; inspect diff and self-review each batch.
- Preserve local Codespaces changes; no destructive reset.
- Never mark CI/browser/security tests passed without observed evidence.
- Owner approval required for credentials, paid services, live money, legal/tax, provider activation, market launch and irreversible/high-risk actions.
