# Manticore — Master State

Last updated: 2026-11-29

## Repository and verified milestone
- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: main
- Latest main commit inspected before this master-state update: `d4bcab56fee58a0f7ac737c531e5e343e9675595` (domain model/API/security documentation alignment).
- Foundation: Next.js App Router, TypeScript and Tailwind CSS v4.
- Existing customer UI: homepage, shared header/footer, product card, sample product data and `/products` catalogue route.
- `package-lock.json` is committed.
- Latest successful application CI inspected: run `46246881941`, commit `260d35a332070073e4c41368ca77d1d745488281`, success for install, lint, typecheck and build.
- Documentation-only commits after that application commit triggered CI runs; latest observed run `46249969069` was queued at the time of this update. No application code changed in the current documentation batch.
- Earlier owner terminal output confirmed local install, lint, typecheck, build and homepage HTTP 200. Assistant did not run local/browser checks during this documentation batch.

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

## Current implementation status
- Homepage and shared UI exist but remain an early demo/foundation experience.
- `/products` exists and displays clearly labeled sample catalogue content.
- Product cards link to individual product slugs, but product detail routes are not implemented.
- Header currently contains Discover, Products and Shops; this conflicts with the accepted homepage-led navigation direction. `/shops` is not implemented.
- Header also links to seller, login and cart routes that are not implemented.
- Category directory, search, shop directory, seller/customer authentication, admin, database, APIs, inventory, cart/checkout, orders, payments, shipping, AI search and integrations remain unimplemented.

## Documentation updates completed in this work
- Added the comprehensive marketplace operating blueprint.
- Aligned project specification, architecture, architecture decisions and dependency map.
- Expanded conceptual data model, API families and security checklist.
- Updated QA checklist, README, project status, manifest, batch log and master state.
- Corrected stale records about the missing lockfile and missing `/products` route.
- No application code was changed; this avoids building placeholder shop/admin/payment interfaces without real data and service contracts.

## Current engineering controls
- `docs/PROJECT_MANIFEST.md` is exact-path authority.
- `docs/SELF_REVIEW_PROTOCOL.md` is mandatory after every task.
- Batches: 1–3 code files; no unlisted paths; preserve current paths unless a migration is justified.
- Do not ask the owner to inspect code or diagnose implementation defects.
- Do not claim local/browser tests unless actually observed.

## Next step
1. Pull latest `main` into Codespaces.
2. Run `npm ci`, lint, typecheck and build; verify the homepage and `/products` route in the browser.
3. Approve or revise proposed UX-1 in `docs/PROJECT_MANIFEST.md`: the exact code paths are `src/components/site-header.tsx` and `src/app/page.tsx`. UX-1 will remove redundant navigation and redesign homepage discovery while keeping demo content honest. Do not add dead links or fake shop/business data.
4. Then implement the real data/search/shop foundation in dependency order.

## Working rules
- User runs commands in Codespaces; provide copy/paste steps.
- Never commit secrets.
- Require owner action for credentials, paid services, live financial actions, legal/tax decisions, market activation and irreversible/high-risk changes.
- Record exact commits, checks and limitations in the batch log.
