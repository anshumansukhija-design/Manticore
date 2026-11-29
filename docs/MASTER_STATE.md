# Manticore — Master State

Last updated: 2026-11-29

## Repository and verified milestone
- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: main
- Latest inspected main commit before this documentation update: `260d35a332070073e4c41368ca77d1d745488281` (`Add npm lockfile for reproducible installs`).
- Foundation: Next.js App Router, TypeScript, Tailwind CSS v4.
- Existing customer UI: homepage, shared header/footer, product card, sample product data and `/products` catalogue route.
- `package-lock.json` is committed to main.
- Latest inspected GitHub Actions CI run for commit `260d35a332070073e4c41368ca77d1d745488281`: run `46246881941`, completed successfully. CI includes install, lint, typecheck and build.
- Earlier owner terminal output also confirmed local install, lint, typecheck, build and homepage HTTP 200. No new local/browser test was run by the assistant during this documentation update.

## Current product direction
The owner confirmed a deeper international marketplace product direction on 2026-11-29. The durable source is `docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md`.

- Homepage is the primary discovery experience; avoid redundant top-level Discover/Products pages.
- Products, categories, shops, brands and supported business profiles must be clearly discoverable.
- All eligible products and approved active shops remain accessible through search and complete directories, not only homepage selections.
- Taxonomy is dynamic and admin-managed with category-specific attributes and filters.
- Admin is the marketplace control center for homepage/content, theme/fonts, navigation, catalogue, shops/sellers, customers, orders, finance, shipping, promotions, advertising, search/AI, Google/Meta/other integrations, markets, analytics, support, trust/safety and platform health.
- Admin configuration must be permissioned, validated, audited and reversible/versioned where appropriate.
- International readiness is market-specific and operationally gated.
- Every menu/action must have a real workflow; no dead controls or fabricated marketplace facts.

## Current implementation status
- Homepage and shared UI exist but are still early demo/foundation experience.
- `/products` exists and displays clearly labeled sample catalogue content.
- Product cards currently link to individual product slugs, but product detail routes are not implemented.
- Header currently contains Discover, Products and Shops links; this does not yet match the accepted homepage-led navigation direction. `/shops` is not implemented.
- Current header also links to seller, login and cart routes that are not yet implemented.
- Category directory, search, shop directory, seller/customer authentication, admin, database, APIs, inventory, cart/checkout, orders, payments, shipping, AI search and integrations remain unimplemented.

## Current engineering controls
- `docs/PROJECT_MANIFEST.md` is exact-path authority.
- `docs/SELF_REVIEW_PROTOCOL.md` is mandatory after every task.
- Batches: 1–3 code files; no unlisted paths; preserve current paths unless a migration is justified.
- Do not ask the owner to inspect code or diagnose implementation defects.
- Do not claim local/browser tests unless actually observed.

## Self-review findings / corrections
- Previous documentation incorrectly stated the remote lockfile was missing and that `/products` had not been implemented. Those statements are superseded by the current repository and successful CI run.
- CI's npm cache workaround was temporary; lockfile is now committed, so reproducible npm installs are supported by the repository.
- The next code task should not add another generic product page or continue redundant navigation. First plan a homepage/header experience correction based on the blueprint and ensure each visible link has a real destination or is omitted until implemented.

## Next owner action
Pull the latest main branch into Codespaces and run the verification commands listed in the final assistant response. After that, approve the exact next application batch described in the current manifest.

## Working rules
- User runs commands in Codespaces; provide copy/paste instructions.
- Never commit secrets.
- Require owner action for credentials, paid services, live financial actions, legal/tax decisions, market activation and irreversible/high-risk changes.
- Record exact commits, checks and limitations in the batch log.