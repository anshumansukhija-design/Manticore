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
- PR #2 (focused repository audit and navigation correction) is merged. PR #1 is closed as superseded; its category-browser code is present on main through PR #2.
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
Sections 1–70 are the canonical owner requirements. Section 47 separates Phase 1 Core Marketplace Pilot from gated Phase 2 and enterprise/international target; it adds customs/DDP and reverse logistics, regional payment/address validation, financial close, IP/recall, scoped support/WAF, seller location/carrier/tax/staff, customer documents/returns/preferences and conditional fleet operations. All are requirements, not implemented features. See `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` and `docs/REQUIREMENTS_TRACEABILITY.md`.

## Not implemented / launch blockers
- Production managed database deployment, migrations and production topology. Local MongoDB/Mongoose connection and domain services exist.
- Google/Apple OAuth callback and canonical account mapping, current-account/grant loader, auth-method settings service, audit writer and one-time first-admin bootstrap service/CLI exist. Public login UI, protected routes, recovery/session revocation, seller/customer ownership workflows and full tenant isolation remain incomplete.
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
1. Pull main and complete the local setup in `docs/BUILD_START_CHECKLIST.md` (Node 24 + local MongoDB Compose).
2. Configure private local database/Auth.js environment and the selected OAuth provider callback; complete the first verified owner sign-in, then explicitly run the one-time command documented in docs/BUILD_START_CHECKLIST.md.
3. Continue with a public sign-in experience and protected account/admin routes, followed by seller/customer ownership and tenant-isolation workflows in 1–3 file batches with CI and self-review.
4. Perform owner-side browser/visual review of the demo routes and auth flow. Keep wallet, ads, integrations, B2B, production provider selection and market activation behind legal/provider/accounting gates.


## Owner scope update — Section 47 (2026-11-29)
Section 47 has been added to docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md and cross-referenced in the manifest, master state, dependency map, QA/release checklists, roadmap, traceability, project spec, architecture decisions, operating blueprint, self-review, API contracts, data model, security checklist and batch log. It covers customs/DDP vs recipient-paid import charges and reverse logistics; regional rails/mandates and country address/tax-ID validation; financial close/period lock/reconciliation exceptions; IP/brand/recall; scoped support and WAF/bot controls; seller locations/carrier operations/tax documents/roles; customer documents/addresses/returns/notifications; conditional fleet/POD/RTO/tracking; Phase 1 vs gated Phase 2; and owner open decisions.

Documentation-only. No production app capability, schema migration, provider, dependency or live feature was added. Section 47 is requirements, not implementation evidence. The pilot must be explicitly scoped and all dependent owner/legal/provider/accounting decisions resolved before coding.


Section 47.11 also records export/sanctions screening, product safety and lot/recall traceability, marketplace consumer disclosures, chargeback representment, and seller liability/statutory reporting. All Section 47 requirements remain target scope; current demo does not implement these compliance workflows.


## Section 48 owner requirements update — 2026-11-29
Section 48 adds cross-border export/remittance evidence and order-level seller/MoR snapshots; lane/category restrictions; seller probation/reserves and vacation pause; staged bulk imports and stale price/stock handling; guest-cart/session merge; promotion/partial-refund allocation; consented saved-item alerts; package-level split shipment and RTO/inspection; scoped/masked support; anti-abuse/AI cost controls; and tested migration rollback or forward-recovery. These remain target requirements, not implemented features. No app code/schema/provider/live capability changed. See `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` §48 and synced controls.


## Section 48 review refinement — 2026-11-29
PR #3 documentation review added cross-border delivery-term/landed-cost quote snapshots and checkout/payment partial-failure/reconciliation requirements, and corrected refund wording to distinguish captured funds from provider settlement/seller payout. Requirements only; current Manticore remains a synthetic demo and no live checkout/payment/international capability is implemented.


## Build-start repository reconciliation — 2026-11-29

The build-start audit found no open PRs or issues. PR #1 and closed documentation PRs #5/#6 are not pending merges; their relevant code/requirements were checked against main, including unlimited category nesting in Section 51 and the sitemap/settings/email/SMS requirements in Sections 50 and 52–54. Current main contains the category route and requirements through Section 66.

Repository bootstrap added `.nvmrc` (Node 24), `.env.example` (local-only values), and `compose.yaml` (local MongoDB 8.0, loopback binding, healthcheck and persistent volume). CI now reads `.nvmrc` and validates Compose configuration. Run 46275994101 passed on CI update commit `7218732d917c9a9d4f1ff4e1dd17bfe303de0d42`; later documentation-only commits were also pushed and their head CI is checked separately.

MongoDB + Mongoose and Zod are accepted as initial technical defaults under ADR-004/005, following the supplied roadmap. Production database host/region/cost/backup, authentication, media/email/payment/shipping providers and market/legal activation remain owner decisions. DB-1 and DB-2 exact paths are approved in the manifest; no backend feature has yet been implemented.


## Owner requirements update — 2026-11-29
- Canonical target specification: docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md Sections 1–70.
- Added detailed international market, consumer-protection, customs, finance-close, regional payment/address, seller warehouse/carrier/staff, customer documents/returns/consent/guest-cart, pricing/refund, payment reconciliation and migration recovery requirements.
- Reconciled taxonomy cross-reference: Section 51 is present on current repository main.
- Reconciled QA count: 17 gates (16 base + expanded gate 17). Historical source material's 16-gate count is not current QA policy.
- Current app remains a synthetic demo; no Section 67 feature is implemented by this requirements update. Owner decisions and release gates remain required.


## Current requirements snapshot — Section 70
The current target specification extends through Section 70. The owner revision adds canonical product merge/split, safe bulk spreadsheet/file handling, effective-dated price rules, gated B2B procurement/credit, support SLA clocks, server-enforced feature/API lifecycle, event taxonomy and consent-aware analytics, and signed pilot evidence. These are requirements only. The 17 QA/security gates remain evidence-based and pending where tests have not run. Phase 1/2 and unresolved owner decisions remain governed by §§47.9–47.12.


## Database catalogue discovery progress — 2026-11-30
Latest code head: `4576b99a3db2cea596cfff3bb0dac8fcbb88178c`; exact-head GitHub Actions [46355900490](https://github.com/anshumansukhija-design/Manticore/actions/runs/46355900490) passed full CI (Compose, install, lint, model tests, MongoDB integration, type-check, build).
- Persisted public catalogue now supports category, deterministic text query, inclusive price range and approved-brand filtering, combined with public eligibility checks and stable listing-ID cursor pagination.
- Header predictive suggestions use public DB categories/products/shops when configured; DB mode does not silently mix synthetic results.
- Public brand selector is bounded to 100 approved brands, not a complete brand directory.
- Public database sorting remains the next approved batch; stock indicators and total counts remain unavailable. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.
- Manticore is still a read-only marketplace foundation/demo. Seller write/auth, inventory, cart, checkout, payment, fulfillment, admin and market activation remain unimplemented/gated.


## Database catalogue sorting — 2026-11-30
- DB catalogue supports newest, price low-to-high and price high-to-low with stable compound cursors; existing shop-profile ID cursors remain compatible.
- Exact-head CI [46356805977](https://github.com/anshumansukhija-design/Manticore/actions/runs/46356805977) passed full CI on `1f786102b81655e5884f91f6b2d6afbce8970d80`.
- Integration tests cover ordering, equal-price tie breaks, cursor continuation and malformed/mismatched cursor rejection.
- Current read-only DB catalogue filters: category, deterministic query, inclusive price range, approved brand; sort options newest/price ascending/descending. No stock indicators or total counts.
- Next approved improvement is database-backed shop filtering. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## Database catalogue shop filtering — 2026-11-30
- DB catalogue supports shop slug filtering against active shops with approved sellers. Public shop selector is bounded to 100 and discloses that it is not a complete directory.
- Shop filter combines with brand, category, text query, price range and sort while preserving cursor. Existing shop-profile ID-based pagination remains compatible.
- Exact-head CI [46357272286](https://github.com/anshumansukhija-design/Manticore/actions/runs/46357272286) passed full CI on `322425c1c10294c016a64398400b83ff8eaf5a47`.
- Next approved improvement: parent category filters include eligible active descendants. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## Hierarchical database category filtering — 2026-11-30
- Parent category filter now includes eligible listings in active descendants; child filter remains child-specific and inactive child categories are excluded.
- Exact-head CI [46358255116](https://github.com/anshumansukhija-design/Manticore/actions/runs/46358255116) passed full CI on `f5f87ea5a3cde87fb8780ee4395c882c418b8e5b`.
- DB catalogue filters currently include category subtree, deterministic text, price range, approved brand, approved shop and newest/price sorting.
- Next approved improvement: persisted listing condition filter. Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## Category subtree final verification — 2026-11-30
- Parent category includes active descendant listings; inactive descendant is excluded. Test fixture corrections are complete.
- Exact-head CI [46358810168](https://github.com/anshumansukhija-design/Manticore/actions/runs/46358810168) passed full CI on `dfeb6de6b1067cb90e41640cb235fc1a01050fb0`.
- Next approved DB catalogue filter: persisted Listing condition (new/refurbished/used).


## Auth method catalogue foundation — 2026-11-30
- The persisted auth-method settings model and tests are implemented and exact-head CI verified (run [46379979863](https://github.com/anshumansukhija-design/Manticore/actions/runs/46379979863), commit `fc957d04abf86056546053cbe0d42c13ea69f06d`).
- Planned methods are Google, phone/SMS OTP, email OTP and Apple; all default disabled. Removed methods remain excluded.
- This is not an operational sign-in system. Provider credentials/adapters, admin RBAC/settings service, method readiness, account linking and login UI remain incomplete.


## Audit-event model foundation — 2026-11-30
- Strict audit-event model and tests are implemented and CI-verified (run [46380759203](https://github.com/anshumansukhija-design/Manticore/actions/runs/46380759203), commit `71b2e7028742ea19438557e5d2380eb0b58bfcee`).
- Model stores bounded actor/action/target/scope/outcome/reason/correlation/changed-field metadata and rejects arbitrary sensitive payload fields.
- This is not yet a complete append-only audit system or admin capability. Mutation guards, writer service, database permissions and admin RBAC remain required.


## Audit-event mutation guard — 2026-11-30
- AuditEvent model, strict tests and ordinary Mongoose append-only mutation guard are implemented and exact-head CI verified (run [46381339594](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381339594), commit `f1b4287854f39c81d0fa29039abcac5b78c3ce02`).
- Integration confirms inserts work and ordinary Mongoose updates/deletes/saves/bulkWrite are rejected without changing the stored event.
- Not production append-only: direct native collection/database-owner access can bypass Mongoose middleware. A write-only database role, append service and secure admin RBAC are still required.


## Audit append service — 2026-11-30
- Strict server-only audit append helper and isolated MongoDB integration are implemented and CI-verified (run [46381809607](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381809607), commit `e7e0a8d0e61c5ffb74e5b0a253d749f34fecddbe`).
- The service validates an allowlisted event shape, rejects unknown/sensitive fields, appends via the guarded model and returns only an event ID.
- No route or trusted admin/auth caller is live; privileged actions are not yet coupled atomically to audit events. Production write-only DB permissions remain pending.


## Auth method readiness diagnostic — 2026-11-30
- Secret-safe readiness diagnostic and tests are implemented and exact-head CI verified (run [46382522120](https://github.com/anshumansukhija-design/Manticore/actions/runs/46382522120), commit `51d458ea1bc5c37f01bdd4a2d409b4106d6a3743`).
- It reports configuration presence and blockers without exposing values. No method can currently be enabled: Google/Apple provider/account mapping and phone/email delivery/verification integrations are not implemented.
- This does not activate sign-in or admin controls. Provider credentials belong in secure environment configuration, never in chat or repository files.


## Current authentication and bootstrap state — 2026-11-30
- Current main head includes the verified first-admin OAuth bootstrap service and owner-run CLI. Full exact-head CI [46399965213](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399965213) passed on 6d6894de26282cf53ad9ed9098a2d6dc7677670d.
- The service atomically grants the first admin, enables one readiness-approved Google/Apple method and writes an audit event; MongoDB integration covers rollback, replay and concurrent calls.
- The assistant has not run the CLI. Owner must configure private values, finish a verified provider sign-in and run the explicit confirmation command. No public sign-in UI, protected admin/customer/seller pages or production deployment is claimed.
