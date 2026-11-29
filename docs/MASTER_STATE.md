# Manticore — Master State

Last updated: 2026-11-29

## Repository and verification
- Repository: https://github.com/anshumansukhija-design/Manticore
- Branch: main
- Latest DEMO-1 code commit: `39ec1b8649f9a22fe4239cc289b140efc9d97abd`.\n- UX-1 frontend commits: homepage `6756dfb5b756ecf0e152bf2bdda0b2cb46759a02`; header `b36ca51236b32afaf7e0b80ce39b348a45f09252`; responsive styles `cac4fe05486e8b6ee5117a9a656a0b7b8fae8662`. CI status for these commits must be checked before marking verified.
- GitHub Actions run `46250986602` passed dependency install, lint, typecheck and production build for that commit. Build output confirmed `/products` and `/products/[slug]`.
- Earlier CI lint failures were caught and fixed. Final code run passed all steps; the lint step had no ESLint warnings/errors. Upstream npm/Next/Actions deprecation and build-cache notices remain unrelated.
- The assistant did not run the owner's Codespace or browser. Browser interaction testing remains pending.

## Product direction
The durable owner-directed source is `docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md`.

- Homepage is the primary discovery experience; avoid redundant top-level Discover/Products pages.
- Products, categories, shops, brands and supported business profiles must be clearly discoverable.
- All eligible products and approved active shops remain accessible through search and complete directories, not only homepage selections.
- Taxonomy is dynamic and admin-managed with category-specific attributes and filters.
- Admin is the marketplace control center for homepage/content, theme/fonts, navigation, catalogue, shops/sellers, customers, orders, finance, shipping, promotions, advertising, search/AI, Google/Meta/other integrations, markets, analytics, support, trust/safety and platform health.
- Admin configuration must be permissioned, validated, audited and reversible/versioned where appropriate.
- International readiness is market-specific and operationally gated.
- Every menu/action must have a real workflow; no dead controls or fabricated marketplace facts.

## DEMO-1 implemented
- `src/lib/sample-products.ts` deterministically generates 720 synthetic records: 600 published, 60 draft and 60 suspended.
- Fixture contains 30 categories (12 item templates each), 45 fictional shops, 30 fictional sellers and 24 demo brands.
- Each listing includes synthetic SKU, price, stock, condition, variant display values and category-specific attributes.
- Integrity checks cover counts, unique IDs/slugs/SKUs and taxonomy/shop/seller/brand references, shop-seller ownership, category attributes and coverage, stock/condition states, search/no-results, SKU search, category/shop/brand/condition/price/stock filters, sorting, pagination fixture and non-public listing visibility.
- Four homepage featured products are selected from published synthetic records with positive demo stock.
- `/products` has URL-based search, category/shop/brand/stock/condition/price filters, sort, 24-per-page pagination, result counts and empty state.
- `/products/[slug]` displays published synthetic listing details, generated attributes, variant display values and stock. Draft/suspended or unknown slugs use notFound.
- No purchase/cart action, real ratings/reviews, verified badges or real offers are fabricated.

## Known limitations
- Homepage and header search submit to the functional `/products` catalogue.
- Header navigation is task-based; Categories now opens `/categories`, Shops opens `/shops`, and search submits to `/products`.
- Product-card heart icon is decorative and not a working wishlist; remove or implement later.
- Shop directory exists at `/shops`; cards filter the catalogue. Dedicated shop profile routes are not implemented.
- Variants are display-only; no selection, cart, checkout or inventory mutation.
- Data is generated in-memory, not database-backed.
- Authentication, seller/customer/admin workflows, production search/AI, payments, shipping, returns, settlements, integrations, advertising and international market activation remain unimplemented.

## Self-review performed
- Read current manifest, master state, roadmap/product blueprint and self-review protocol before changes.
- Reviewed all changed code and diff; checked 30 category definitions, 12 item templates each, unique category slugs and attribute-pool keys.
- Identified and corrected duplicate attribute keys, unused variables, an unescaped apostrophe, and featured products initially selecting out-of-stock records.
- CI was used as an independent lint/typecheck/build check; final DEMO-1 code run passed.
- Build route output confirmed both catalogue and dynamic detail route.
- Runtime browser behavior, responsive interaction and hidden-listing 404 are not verified by CI; owner-side Codespace check is required.

## Next step
1. Pull latest main into Codespaces and run the browser smoke test.
2. Category browser UX-3 is implemented on the feature branch; verify CI and merge. Then continue with database-backed catalogue/shop/seller domains.
3. Then build database-backed catalogue and shop/seller domains in dependency order.

## Working rules
- User runs commands in Codespaces; provide copy/paste instructions.
- Never commit secrets.
- Require owner action for credentials, paid services, live financial actions, legal/tax decisions, market activation and irreversible/high-risk changes.
- Record exact commits, checks and limitations in the batch log.


## UX-3 — Category browser (2026-11-29)
- Added `/categories` with a left-side vertical category rail and selected-category product-type tile grid inspired by the owner's reference screenshot.
- The selected category is query-string driven (`?category=<slug>`) and validated against the existing 30-category synthetic fixture; invalid or absent values fall back to the first fixture category.
- Each of the 12 existing item templates links to `/products` with both category and exact item query. The destination results are existing synthetic listing records; no new catalogue facts or real product imagery were invented.
- Category navigation now opens `/categories`. Desktop uses a sticky scrollable rail and 3/4-column tile grid; mobile uses a horizontally scrollable category picker and 2-column tiles.
- Demo taxonomy and synthetic listing status are disclosed. Focus-visible styles and semantic navigation/headings were added.
- Code is on branch `ux-category-browse`; CI and browser visual verification are pending. Data analysis was unavailable in this turn, so no local screenshot rendering was performed. The owner must pull/merge the branch and visually review in Codespaces after CI.
