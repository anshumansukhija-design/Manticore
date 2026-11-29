# Manticore — Master State

Last updated: 2026-11-29

## Repository and verified milestone
- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: main
- Current implementation head at last inspection: `f9a3cfa451c1f6a60973f25c7756e92e387a6ef9`.
- Foundation: Next.js App Router, TypeScript and Tailwind CSS v4.
- `package-lock.json` is committed.
- Latest previously successful CI for application foundation: run `46246881941`, commit `260d35a332070073e4c41368ca77d1d745488281`, success for install, lint, typecheck and build.
- DEMO-1 CI: an initial lint run found one unescaped apostrophe and one unused variable. Both were corrected in commits `c7998fa4113e6893271ff5862c63f4aea039987c` and `f9a3cfa451c1f6a60973f25c7756e92e387a6ef9`. Latest CI was in progress at the time of this update; do not mark final lint/typecheck/build passed until it completes.
- Assistant has not run the owner's Codespace/browser. Browser interaction testing remains pending.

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

## Current implementation
### Synthetic catalogue DEMO-1
- `src/lib/sample-products.ts` deterministically generates 720 synthetic records: 600 published, 60 draft and 60 suspended.
- Fixture includes 30 categories (12 item templates each), 45 fictional shops, 30 fictional sellers and 24 fictional brands.
- Listings contain generated SKUs, price, stock state, condition, variant display values and category-specific attributes.
- A module-level integrity/self-check validates fixture counts, uniqueness, references, shop/seller ownership, category attribute coverage, stock/condition states, query no-result/search behavior, stock filters, price sort and hidden listing visibility. Build/import fails if checks return errors.
- `/products` now has URL-based search, category/shop/brand/stock/condition/price filters, sorting, pagination, result count and empty state.
- `/products/[slug]` displays published synthetic listing details, attributes and variants. Draft/suspended listings are intentionally not public.
- No purchase/cart action, ratings, reviews or verified badges are fabricated. All demo records are explicitly labeled synthetic.

## Remaining known limitations
- Homepage search form still points to `/search`, which is not implemented; next UX batch must route it to the functional catalogue.
- Header still includes redundant Discover/Products/Shops and links to seller/login/cart routes that are not implemented.
- Product-card heart icon is decorative and not a working wishlist; remove it or implement wishlist in a later authorized batch.
- Shop links currently filter the demo catalogue; there is not yet a shop profile/directory route.
- Product variants are display-only; variant selection, cart, checkout and inventory mutations are not implemented.
- Catalogue is synthetic, in-memory data, not database-backed.
- Database, real seller onboarding, auth, admin, production search/AI, payments, shipping, returns, settlements, integrations and market activation remain unimplemented.

## Self-review and verification
- Reviewed current manifest/master state/self-review protocol before implementation.
- Reviewed changed files and diff; checked category template counts using source analysis: 30 categories, 12 templates each, 720 generated records and 600 published by construction.
- Found and fixed duplicate attribute-pool keys during implementation review.
- GitHub Actions lint found an unescaped apostrophe and an unused local; both were fixed. CI for final commit is pending.
- Reviewed public visibility: search and slug lookup only expose published records; detail route calls notFound for missing/non-published slug.
- No local browser testing by assistant. User-side Codespace tests must be reported separately.

## Next step
1. Pull latest main and wait for final CI status.
2. Run the owner-side browser smoke test: catalogue loads, search/filter/sort/pagination work, product card opens detail, and draft/suspended listing URLs return 404.
3. Next implementation batch should correct homepage/header navigation and make homepage search submit to `/products`; do not create decorative menu destinations.

## Working rules
- User runs commands in Codespaces; provide copy/paste instructions.
- Never commit secrets.
- Require owner action for credentials, paid services, live financial actions, legal/tax decisions, market activation and irreversible/high-risk changes.
- Record exact commits, checks and limitations in the batch log.
