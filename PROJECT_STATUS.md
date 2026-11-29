# Manticore — Project Status

Last reviewed: 2026-11-29

## Identity
- Product: Manticore — AI-powered multi-vendor marketplace
- Tagline: One Marketplace. Endless Possibilities.
- Repository: https://github.com/anshumansukhija-design/Manticore
- Branch: main

## Current repository evidence
- Next.js App Router, TypeScript and Tailwind CSS v4 foundation.
- Homepage, shared header/footer, product card and synthetic catalogue generator.
- `/products` supports URL-based search, category/shop/brand/stock/condition/price filters, sorting, pagination and empty state.
- `/products/[slug]` displays published synthetic listing details; non-public listing slugs return not-found.
- Dataset: 720 synthetic records (600 published, 60 draft, 60 suspended), 30 categories, 45 fictional shops, 30 fictional sellers and 24 fictional brands.
- `package-lock.json` is committed.
- Previous foundation CI passed: [46246881941](https://github.com/anshumansukhija-design/Manticore/actions/runs/46246881941).
- DEMO-1 latest CI run at the time of update is in progress; an earlier lint failure was fixed. Do not call the latest batch fully verified until final CI is green.
- Assistant has not performed browser testing in the user's Codespace.

## Product direction
Read `docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md`. Manticore is a functional, international-ready multi-vendor marketplace, not a decorative site. The homepage is the primary discovery experience. Avoid redundant top-level Discover/Products pages. Complete product and approved shop discovery must be supported by search/directories. Admin is intended to control the full marketplace through secure, auditable configuration and operations.

## Implemented demo functionality
- Synthetic catalogue generation and build-time data integrity checks.
- Public listing filter: search, category, shop, brand, stock, condition, price range.
- Sort: default, price ascending/descending, name, newest demo records.
- Pagination: 24 results per page, URL query state and preserved filters.
- Product detail display: generated attributes, variant options, shop/brand/category filter links and synthetic stock labels.
- Non-public draft/suspended fixtures are excluded from public search and detail lookup.
- All synthetic data is disclosed and not purchasable.

## Not implemented / known limitations
- Homepage search still submits to missing `/search`; next UX batch must route it to `/products`.
- Header navigation still needs the accepted homepage-led redesign and currently links to routes not yet implemented.
- Product-card wishlist heart is decorative, not a working wishlist.
- Shop directory/profile routes do not exist; shop filter only filters catalogue listings.
- Product variant selection, cart, checkout and inventory mutation are not implemented.
- No database or real listings/sellers yet.
- Authentication, seller/customer/admin workflows, AI search, payments, shipping, returns, settlements, integrations, advertising and international market activation remain future work.

## Next step
Pull latest main, check CI, and run the synthetic catalogue browser smoke test in Codespaces. Then implement the homepage/header correction as the next small manifest-approved batch.
