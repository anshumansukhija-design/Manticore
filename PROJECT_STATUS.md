# Manticore — Project Status

Last reviewed: 2026-11-29

## Identity
- Product: Manticore — AI-powered multi-vendor marketplace
- Tagline: One Marketplace. Endless Possibilities.
- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: main

## Current main snapshot
- Main head observed during repository audit: 045c4a36b92d67edf7bf434aede762377467e52d.
- Current tracked storefront routes: /, /products, /products/[slug], and /shops.
- /categories is absent from main at this snapshot. PR #1 is open, not merged; its earlier category-browser code is being reconciled in branch audit-current-focus-2026-11-29.
- Main header Categories link still points to the homepage category anchor until the focused branch is merged.
- Main footer still contains links to unavailable seller/help/contact/shipping/privacy/terms pages; the focused branch removes those dead destinations.

## Synthetic demo functionality
- Deterministic fixture: 720 listings (600 published, 60 draft, 60 suspended), 30 categories, 45 fictional shops, 30 synthetic sellers, 24 demo brands.
- /products: URL-based query, category/shop/brand/stock/condition/price filters, sorting, pagination and empty state.
- /products/[slug]: published synthetic listing detail; drafts/suspended listings are excluded.
- /shops: searchable/paginated synthetic shop directory; shop cards lead to filtered catalogue results, not real shop profiles.
- Homepage displays all 30 synthetic categories and selected demo products/shops/brands.
- All demo data is labeled and cannot be purchased.

## Current focused branch
Branch: audit-current-focus-2026-11-29.

Restored/updated:
- Category browser route from the owner-approved PR #1 patch, using the current synthetic taxonomy and catalogue query filters.
- Header Categories link to /categories.
- Footer links limited to implemented discovery routes; future seller/help/policy capability is plain, clearly unavailable information.
- CI install changed to reproducible npm ci with npm cache, because package-lock.json is present.

Status: code committed to the focused branch; CI install/lint/typecheck/build passed in run 46261312912. Browser/visual checks pending; PR #2 is open and not yet merged.

## Not implemented / launch blockers
- Production database, migrations and repository/service layer.
- Authentication, sessions, server RBAC, seller/customer ownership and tenant isolation.
- Persistent taxonomy/catalogue, canonical product/variant/seller-offer/shop models and secure media.
- Seller onboarding/verification, seller portal and shop profiles.
- Production deterministic search over live database records and AI intent parser/provider controls.
- Cart, reservations, checkout, order/payment/fulfillment/return/refund/settlement/payout workflows.
- Admin Control Center and its 31 modules.
- Customer account, wallet, advertising, integrations, analytics, tax/shipping, privacy operations and international market activation.
- No real ratings, reviews, verified/popular badges, stock urgency or delivery promises.

## Verification evidence
Earlier successful CI runs apply only to their listed commits:
- DEMO-1: run 46250986602
- UX-1: run 46251963051
- UX-2: run 46252128856
- Homepage category expansion: run 46252224262

No browser test has been performed by the assistant in the owner's Codespace. Build success is not proof of workflow, security, accessibility or visual acceptance.

## Next focused sequence
1. Run CI for the current focused branch and review all changed files.
2. Merge only after checks pass; owner performs browser click-through and responsive review.
3. Continue with database/server foundation, then auth/session/RBAC/ownership, taxonomy/catalogue/media, seller identity/listings, inventory, deterministic search, AI search and customer cart/checkout in the documented dependency order.
4. Keep wallet, ads, integrations, B2B and market activation behind legal/provider/accounting gates.
