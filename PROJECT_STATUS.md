# Manticore — Project Status

Last reviewed: 2026-11-29

## Identity
- Product: Manticore — AI-powered multi-vendor marketplace
- Tagline: One Marketplace. Endless Possibilities.
- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: main

## Current main snapshot
- Focused UI recovery merge commit: 464b365e87e4869ab3fb7aac8b87fa3064b19ec5 (not the current main head; subsequent documentation-only commits followed).
- Current tracked storefront routes: /, /categories, /products, /products/[slug], and /shops.
- PR #2 (focused repository audit and navigation correction) is merged. PR #1 remains open but its earlier category patch has been restored through PR #2.
- Header Categories now opens /categories.
- Footer no longer links to unavailable seller/help/contact/shipping/privacy/terms pages; these are shown as unavailable demo information.

## Synthetic demo functionality
- Deterministic fixture: 720 listings (600 published, 60 draft, 60 suspended), 30 categories, 45 fictional shops, 30 synthetic sellers, 24 demo brands.
- /products: URL-based query, category/shop/brand/stock/condition/price filters, sorting, pagination and empty state.
- /products/[slug]: published synthetic listing detail; drafts/suspended listings are excluded.
- /shops: searchable/paginated synthetic shop directory; shop cards lead to filtered catalogue results, not real shop profiles.
- Homepage displays all 30 synthetic categories and selected demo products/shops/brands.
- All demo data is labeled and cannot be purchased.

## Focused UI recovery (merged)
Branch: audit-current-focus-2026-11-29 (merged by PR #2).

Restored/updated:
- Category browser route from the owner-approved PR #1 patch, using the current synthetic taxonomy and catalogue query filters.
- Header Categories link to /categories.
- Footer links limited to implemented discovery routes; future seller/help/policy capability is plain, clearly unavailable information.
- CI install changed to reproducible npm ci with npm cache, because package-lock.json is present.

Status: PR #2 merged to main. Final-head CI run 46261452354 passed npm ci, lint, typecheck and production build. Browser/visual checks remain pending.

## Requirements update
Sections 41–47 are the full owner-approved target requirements. Section 47 separates Phase 1 Core Marketplace Pilot from gated Phase 2 and enterprise/international target; it adds customs/DDP and reverse logistics, regional payment/address validation, financial close, IP/recall, scoped support/WAF, seller location/carrier/tax/staff, customer documents/returns/preferences and conditional fleet operations. All are requirements, not implemented features. See docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md §47 and synchronized control docs.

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
1. Owner performs the browser click-through and responsive review of /categories and the footer in Codespaces.
2. Continue with database/server foundation, then auth/session/RBAC/ownership, taxonomy/catalogue/media, seller identity/listings, inventory, deterministic search, AI search and customer cart/checkout in the documented dependency order.
3. Keep wallet, ads, integrations, B2B and market activation behind legal/provider/accounting gates.


## Owner scope update — Section 47 (2026-11-29)
Section 47 has been added to docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md and cross-referenced in the manifest, master state, dependency map, QA/release checklists, roadmap, traceability, project spec, architecture decisions, operating blueprint, self-review, API contracts, data model, security checklist and batch log. It covers customs/DDP vs recipient-paid import charges and reverse logistics; regional rails/mandates and country address/tax-ID validation; financial close/period lock/reconciliation exceptions; IP/brand/recall; scoped support and WAF/bot controls; seller locations/carrier operations/tax documents/roles; customer documents/addresses/returns/notifications; conditional fleet/POD/RTO/tracking; Phase 1 vs gated Phase 2; and owner open decisions.

Documentation-only. No production app capability, schema migration, provider, dependency or live feature was added. Section 47 is requirements, not implementation evidence. The pilot must be explicitly scoped and all dependent owner/legal/provider/accounting decisions resolved before coding.


Section 47.11 also records export/sanctions screening, product safety and lot/recall traceability, marketplace consumer disclosures, chargeback representment, and seller liability/statutory reporting. All Section 47 requirements remain target scope; current demo does not implement these compliance workflows.


## Section 48 owner requirements update — 2026-11-29
Section 48 adds cross-border export/remittance evidence and order-level seller/MoR snapshots; lane/category restrictions; seller probation/reserves and vacation pause; staged bulk imports and stale price/stock handling; guest-cart/session merge; promotion/partial-refund allocation; consented saved-item alerts; package-level split shipment and RTO/inspection; scoped/masked support; anti-abuse/AI cost controls; and tested migration rollback or forward-recovery. These remain target requirements, not implemented features. No app code/schema/provider/live capability changed. See `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` §48 and synced controls.


## Section 48 review refinement — 2026-11-29
PR #3 documentation review added cross-border delivery-term/landed-cost quote snapshots and checkout/payment partial-failure/reconciliation requirements, and corrected refund wording to distinguish captured funds from provider settlement/seller payout. Requirements only; current Manticore remains a synthetic demo and no live checkout/payment/international capability is implemented.
