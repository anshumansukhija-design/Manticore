# Manticore — QA Checklist

Mandatory self-review procedure: follow [SELF_REVIEW_PROTOCOL.md](./SELF_REVIEW_PROTOCOL.md) after every task and before asking the owner to test. This review is the assistant's responsibility; the owner is not expected to inspect code.

## Per-batch verification
- [ ] Confirm exact files are approved in PROJECT_MANIFEST.md.
- [ ] Review imports, dependency order and existing conventions.
- [ ] Run `npm run lint`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run build`.
- [ ] Run feature-specific tests when added.
- [ ] Review browser behavior, responsive states, accessibility and failure states.
- [ ] Record actual command output in MASTER_STATE.md and BATCH_LOG.md.

## Current foundation checks
- [x] User reported lint passed.
- [x] User reported TypeScript typecheck passed.
- [x] User reported production build passed.
- [x] User reported dev server ready and homepage GET / returned HTTP 200.
- [x] GitHub Actions CI passed install, lint, typecheck and build for commit `260d35a332070073e4c41368ca77d1d745488281` (run `46246881941`).
- [x] `package-lock.json` is committed to main; `npm ci` can use the repository lockfile.
- [ ] Owner-side browser test of the latest catalogue, detail route, filters, pagination and full navigation after pulling latest main.

## DEMO-1 synthetic catalogue acceptance
- [x] Source defines 30 categories with 12 item templates each.
- [x] Source deterministically generates 720 records: 600 published, 60 draft and 60 suspended.
- [x] Source defines 45 synthetic shops, 30 synthetic sellers and 24 synthetic brands.
- [x] Build-time dataset integrity checks cover counts, unique listing IDs/slugs/SKUs, reference integrity, shop/seller ownership, category attributes, stock/condition coverage and search/filter/sort self-checks.
- [x] Public catalogue function only searches published listings.
- [x] Public slug lookup only returns published listings; draft/suspended slugs resolve to not-found.
- [x] Catalogue route includes query, category, shop, brand, stock, condition, price, sort and pagination controls.
- [x] Product card destinations now have a published-listing detail route.
- [x] Synthetic content is disclosed; no fake ratings/reviews, verified badges or purchase actions are shown.
- [x] GitHub Actions install, lint, typecheck and build passed for DEMO-1 code commit `39ec1b8649f9a22fe4239cc289b140efc9d97abd` (run `46250986602`).
- [ ] Owner-side browser verification of filter combinations, pagination, product details and hidden listing 404.

## Marketplace product acceptance
- [ ] Homepage is the primary discovery experience; no redundant top-level Discover/Products menu.
- [ ] Homepage exposes category, product, shop and supported business discovery without treating curated sections as the complete catalogue.
- [ ] Every approved active public shop is accessible through a complete paginated/searchable directory.
- [ ] Category taxonomy and category-specific attributes are admin-managed and expandable.
- [ ] Product/shop facts and trust labels come from verified marketplace records.
- [ ] Homepage modules support draft, preview, publish, versioning and rollback.
- [ ] Admin configuration has role-based access, validation, audit events and safe error states.
- [ ] Theme/font configuration uses safe design tokens; no arbitrary script injection.
- [ ] Google/Meta/provider integrations use secure credentials, scoped authorization, connection tests and status/logging.
- [ ] Ads are disclosed, budgeted, attributable and cannot silently override organic relevance.
- [ ] Market activation requires configured currency, tax, payments, shipping, policies and seller/product eligibility.

## Critical security and commerce acceptance
- [ ] Seller A cannot read or modify Seller B's private products, listings, orders or shop settings.
- [ ] Customer A cannot view Customer B's private orders or profile.
- [ ] Unapproved shops/listings do not appear in public search.
- [ ] AI output is schema-validated and restricted to allowed filters.
- [ ] AI cannot directly create products, prices, stock values or orders.
- [ ] Empty, malformed or unavailable AI response falls back safely.
- [ ] Search results come from database records and reflect current listing status.
- [ ] Concurrent checkout cannot oversell stock.
- [ ] Failed/expired payment releases reserved inventory according to documented rules.
- [ ] Duplicate payment webhook does not duplicate payment or payout.
- [ ] Order item price/name/variant is snapshotted at purchase.
- [ ] Secrets are not exposed to browser code or committed.
- [ ] Rate limits and validation apply to sensitive endpoints.
- [ ] Critical customer/seller/admin actions are audit logged.

## Accessibility and usability
- [ ] Keyboard navigation and visible focus.
- [x] Catalogue form controls have visible labels and GET-based URL state.
- [x] Product illustration on detail page has accessible image semantics.
- [ ] Color contrast and semantic headings reviewed in browser.
- [ ] Loading, empty, error and success states exist.
- [ ] Mobile and desktop layouts reviewed.

## UX-1 homepage and header acceptance
- [x] Homepage visibly presents categories, featured products, shop discovery and brand discovery using clearly synthetic demo data.
- [x] Homepage and header search submit to the implemented `/products` route.
- [x] Category/shop/brand tiles pass the appropriate URL filters.
- [x] Header navigation no longer advertises dead login/cart/seller routes or redundant Discover/Products/Shops top-level pages.
- [x] Homepage discloses that seller onboarding and complete shop profiles are not live.
- [x] GitHub Actions run `46251963051` passed install, lint, typecheck and build for final UX-1 code commit `7e7aecf3a6215aa1eaa17447162f7899d6d3a0ba`.
- [ ] Owner-side desktop/mobile browser review of homepage layout and search/navigation behavior.
- [ ] Complete searchable shop directory/profile and business directory are still required future work.

## UX-2 shop directory acceptance
- [x] All 45 synthetic shops are available on `/shops`.
- [x] Search matches shop name, seller name and slug.
- [x] Pagination displays 15 shops per page and preserves the query.
- [x] Empty search result and clear-search route exist.
- [x] Shop cards link to the catalogue with the shop filter.
- [x] GitHub Actions run `46252128856` passed install, lint, typecheck and build for final UX-2 code commit `78333ca813e807f8151b9bdb121cfb19bba5820d`.
- [ ] Owner-side browser checks of search, page links and mobile layout.
- [ ] Individual shop profiles and real business verification remain future work.

- [x] UX-2 homepage displays all 30 synthetic category tiles; CI run `46252224262` passed install, lint, typecheck and build for commit `6539beb8e7a0457a8dd18a856c032790f46945b8`.
## Additional mandatory marketplace acceptance gates

The current canonical suite is **17 gates** in Section 17: 16 foundational gates plus gate 17's expanded marketplace-integrity requirements. The source playbook's older 16-gate count is historical. Add and execute relevant gates at the appropriate stages:
1 tenant isolation; 2 customer privacy isolation; 3 moderation/public visibility; 4 AI schema allowlist; 5 no AI catalogue hallucinations; 6 safe AI fallback/prompt-injection resilience; 7 live DB accuracy; 8 secure uploads; 9 XSS/NoSQL injection; 10 oversell/concurrency; 11 reservation release; 12 webhook idempotency; 13 immutable order snapshots; 14 secret/bundle hygiene; 15 rate limiting/input validation; 16 immutable audit logs and clean lint/typecheck/build; 17 expanded integrity topics (grievance deadlines/privacy, notice/report/appeal, messaging isolation/attachments, consent, disclosures, price evidence, ranking/sponsored transparency, dark patterns, fair seller scorecards and market regulatory acceptance).

Additional UX acceptance:
- All active categories and public shops are reachable beyond homepage featured selections.
- Category left-rail selection updates the image-led subcategory grid and valid results route.
- Desktop/mobile, keyboard/focus, screen-reader labels, alt text, empty/loading/error states and route links are checked.
- Admin homepage/menu/theme drafts preview, validate, publish, version and rollback where applicable.
- Sponsored content is labeled and does not secretly alter organic ranking.
- Market cannot activate until its readiness checklist passes.

A build passing is not a browser visual check or production readiness proof.

## Section 41 acceptance coverage — 2026-11-29

Before related production activation, test: valid/invalid order/payment transitions and role gates; duplicate/out-of-order/late webhooks; payment success after reservation expiry with both stock-available and unavailable outcomes; concurrent reservations/no oversell; idempotent capture/refund/payout; partial refund/commission/settlement reconciliation; ad budget, invalid traffic and out-of-stock suppression; uniqueness/index migrations and deletion/retention; AI schema injection/ambiguity/no-result/fallback and measured latency/cost; upload spoofing/oversize/decompression/orphan cleanup; locale fallback/RTL/critical translation; Stage 0 manifest reconciliation; secret leakage and CI gates; export/deletion/backup behavior; and cart price/stock/listing/market races. Record evidence; never equate build success with these tests.


## Transition matrix tests — 2026-11-29

- [ ] Test every allowed transition in Section 42 for its permitted actor and required preconditions.
- [ ] Test denied transitions for customer, seller, support, finance and admin roles; no direct client status/balance mutation.
- [ ] Test cancellation request vs accepted cancellation, partial/multi-seller fulfillment, return/refund by line, and payout failure/reconciliation.
- [ ] Verify exception handling requires reason/owner and creates audit/compensating events without bypassing stock or ledger invariants.


## Wallet acceptance and financial QA — 2026-11-29

- [ ] Wallet summary separates available, pending/held/reserved, seller earnings and promotional/non-cash credits correctly.
- [ ] Funding credits only after verified provider confirmation; failed, duplicate, replayed and out-of-order webhooks cannot double-credit.
- [ ] Concurrent wallet checkout cannot overspend; insufficient balance and currency/market mismatch are rejected safely.
- [ ] Split wallet + gateway payment handles each tender leg, partial failure, late confirmation, reservation release and idempotent retry.
- [ ] Refunds are tender-aware and line-level; partial/multi-seller refunds reconcile customer, seller and platform ledgers.
- [ ] Seller earnings move through pending/held/available/payout states only under approved eligibility; seller cannot self-credit or edit ledger.
- [ ] Payout success, failure, duplicate callback and reversal are reconciled; destination change triggers required verification/hold.
- [ ] Every posted journal transaction balances; immutable ledger and compensating corrections preserve audit history.
- [ ] Finance reconciliation detects missing/duplicate/mismatched gateway, refund and payout records and records authorized resolution.
- [ ] RBAC tests deny customer/seller/support/admin roles from unauthorized wallet operations; manual adjustment has reason, limits, approval and audit.
- [ ] Promo credits cannot be silently converted/transferred/withdrawn; expiry and refund behavior matches published rules.
- [ ] Market/legal/provider activation gates prevent live wallet operations until approved; no raw payment credentials are stored.


## Section 44 platform acceptance coverage

- [ ] Admin modules have real server-backed data/actions, role gates, empty/loading/error states, audit trail and safe publish/rollback where applicable.
- [ ] Taxonomy/attributes, brand/catalogue moderation, duplicate review and bulk import validate referential integrity and row-level failures.
- [ ] Seller onboarding/KYC, approval, suspension/appeal, shop/staff and listing lifecycle transitions enforce actor/preconditions.
- [ ] Seller dashboard metrics derive from actual instrumented records/events; no fabricated counts or statuses.
- [ ] Seller tenant isolation tests deny cross-seller listing, inventory, order, staff, shop and payout access.
- [ ] Customer authentication/account/order/cart/wishlist/privacy workflows function; customer A cannot access customer B data.
- [ ] Product detail distinguishes product, offer and variant; stock/price/market changes are revalidated at cart and checkout.
- [ ] Category mega-menu and browse pages are responsive/accessibile, include complete taxonomy, valid links, synchronized selected state and licensed/alt-text imagery.
- [ ] Search supports identifier/keyword, facets, filters, sort, pagination, empty recovery and grounded AI interpretation.
- [ ] Payment, shipping, returns, promotions, ads, reviews, content, integrations, reports, support and notifications have permission, state and failure-path tests before activation.
- [ ] Market activation checklist blocks incomplete legal/tax/payment/shipping/privacy/locale/security readiness.
- [ ] Database migrations, indexes, API errors/rate limits/idempotency, jobs/outbox, webhook retry/replay, logs/alerts and backup/restore are tested.
- [ ] CI includes install, lint, typecheck, unit/integration, build, migration validation, security scans and smoke/e2e tests appropriate to stage.
- [ ] Accessibility target WCAG 2.2 AA, responsive breakpoints and performance budgets are measured; build pass alone is not visual/accessibility verification.
- [ ] Section 44 features are marked implemented only with evidence; documentation coverage is not implementation coverage.



## Section 45 additional acceptance coverage

Add tests as each capability is approved: product merge/split preserves seller offers, order snapshots and redirects; recall identifies affected inventory/orders; price changes are revalidated and confirmed; RFQ/quote/PO expiration and organization isolation; support SLA/escalation and agent privilege boundaries; bulk import dry-run, hostile files, row errors, retry/idempotency and export restrictions; feature-flag kill switch and release rollback; API compatibility and signed webhook replay/dead-letter behavior; backup restore and failure/degraded-mode drills; analytics reconcile to source records and respect consent; seller offboarding preserves open obligations while revoking access; and pilot entry/exit gates are evidence-based. Tests are future requirements, not existing coverage.



## Section 46 acceptance test matrix additions
Admin shell: all route destinations exist; permission matrix enforced server-side; loading/empty/validation/denied/conflict/partial/error states; widgets reconcile and link to filters; bulk preview/idempotency/row failures; menu/theme/homepage validation and rollback. Admin modules: test all 31 module behaviors and transition actor/precondition/side-effect/audit, especially verified payment, line-quantity returns, immutable payout snapshots, seller/platform promotion accounting, sponsored labeling/ranking separation, consent-aware integrations, typed config and immutable audit. Seller: onboarding/document validation, seller lifecycle, bulk row outcomes, inventory concurrency/no oversell, fulfillment groups and tenant isolation, payout failure/reconciliation. Customer: category URL/state synchronization, accessible mega-menu keyboard/mobile, product-offer distinction, grounded claims, private account isolation, out-of-stock/price-change/stock-drop/expired reservation/partial refund, wallet split tender/refund/history. International: activation checklist, money/FX immutability, tax facts, payment eligibility, locale fallback/RTL/legal text/consent/deletion. Cross-cutting: upload MIME/pixel/quarantine, webhook replay/idempotency, queue/dead-letter, restore drill, CI gates, WCAG/performance evidence and traceability status. Section 46 defines future tests; do not mark passed until executed and recorded.


## Repository-wide traceability status — 2026-11-29

Use `docs/REQUIREMENTS_TRACEABILITY.md` as the index for Section 46 acceptance evidence. All target modules/gates are currently recorded as requirements; do not mark them passed from documentation or a successful build alone. For each implemented slice, add test IDs/results and commit/CI evidence to the ledger and batch log. The 17 mandatory gates remain unproven for production until exercised. Existing CI evidence is limited to the commits/checks explicitly listed in the batch log.


## Full repository audit — current focused branch
- [x] CI: npm ci, lint, typecheck and production build passed for focused branch in run 46261312912 (commit 06334386d2e0f0a6c367d170fe7c43cb4b8c4196).
- [ ] /categories renders all 30 fixture categories; invalid category slug safely falls back.
- [ ] Category rail updates URL/active state; product-type links apply category + query to /products.
- [ ] Header Categories resolves to /categories; mobile menu opens/closes and closes on navigation.
- [ ] Footer has no clickable destination for absent seller/help/contact/shipping/privacy/terms routes; limitations are plain text.
- [ ] Browser test category selection, zero-result query, keyboard focus, mobile/tablet/desktop and no horizontal overflow.
- [x] CI uses committed lockfile with npm ci; run 46261452354 passed.
- [ ] Browser acceptance remains pending; CI does not prove category navigation/visual behavior. PR #2 is merged; main includes the code..


## Section 47 acceptance gates (not passed until evidence)
- [ ] Market checkout declares Incoterm/version, DDP vs recipient-paid import charges, importer responsibility, included/excluded fees and estimate/guarantee status; customs documents derive from immutable line/order snapshots.
- [ ] Cross-border RMA supports destination policy (hub/consolidator/origin/approved returnless), line/quantity scope, customs/carrier events, inspection and audited refund/restock.
- [ ] Payment methods/mandates and age/product/COD restrictions are market/provider capability-gated; country address and tax-ID validation supports different required fields/formats.
- [ ] Financial period lock prevents backdated mutation; correction uses linked compensating entries; settlement batches and exception queue reconcile with evidence.
- [ ] IP/brand claim evidence, review/appeal/counter-notice, repeat-infringer decision and recall-to-affected-buyer/seller flow tested.
- [ ] Support inspection is masked/read-only by default; temporary elevated session is ticketed, step-up protected, scoped, time-limited and fully audited.
- [ ] WAF/rate/bot limits cover login, checkout, coupons, wallet and AI tokens/cost; safe fallback and no account/risk data leakage.
- [ ] Seller location stock/reservation prevents oversell across locations; allocation, label/AWB, pickup manifest, carrier exceptions, failed delivery/RTO and damage claim are audited.
- [ ] Seller role matrix proves fulfillment staff cannot access payouts/bank/tax secrets; finance viewer cannot change payout details/self-approve.
- [ ] Customer invoice/receipt/manual access is private and order-bound; address invalidation requires correction; return/replacement evidence/status/escalation works; marketing preferences do not suppress critical security alerts.
- [ ] If fleet enabled: verified rider lifecycle/zone assignment, trusted event ingestion, POD privacy, max attempts/reschedule/RTO and evidence-based ETA.
- [ ] Phase 1 pilot gate is independently approved; all Phase 2 features remain disabled until relevant legal/provider/accounting/operational approval. Section 47 open decisions recorded before dependent coding.


## Section 47 acceptance gates (not passed until evidence)
- [ ] Market checkout declares Incoterm/version, DDP vs recipient-paid import charges, importer responsibility, included/excluded fees and estimate/guarantee status; customs documents derive from immutable line/order snapshots.
- [ ] Cross-border RMA supports destination policy (hub/consolidator/origin/approved returnless), line/quantity scope, customs/carrier events, inspection and audited refund/restock.
- [ ] Payment methods/mandates and age/product/COD restrictions are market/provider-gated; country address and tax-ID validation supports different required fields/formats.
- [ ] Financial period lock prevents backdated mutation; correction uses linked compensating entries; settlement batches and exception queue reconcile with evidence.
- [ ] IP/brand claim evidence, review/appeal/counter-notice, repeat-infringer decision and recall-to-affected-buyer/seller flow tested.
- [ ] Support inspection is masked/read-only by default; temporary elevated session is ticketed, step-up protected, scoped, time-limited and fully audited.
- [ ] WAF/rate/bot limits cover login, checkout, coupons, wallet and AI tokens/cost; safe fallback and no account/risk data leakage.
- [ ] Seller location stock/reservation prevents oversell across locations; allocation, label/AWB, pickup manifest, carrier exceptions, failed delivery/RTO and damage claim are audited.
- [ ] Seller role matrix proves fulfillment staff cannot access payouts/bank/tax secrets; finance viewer cannot change payout details/self-approve.
- [ ] Customer invoice/receipt/manual access is private and order-bound; address invalidation requires correction; return/replacement evidence/status/escalation works; marketing preferences do not suppress critical security alerts.
- [ ] If fleet enabled: verified rider lifecycle/zone assignment, trusted event ingestion, POD privacy, max attempts/reschedule/RTO and evidence-based ETA.
- [ ] Phase 1 pilot gate is independently approved; all Phase 2 features remain disabled until relevant legal/provider/accounting/operational approval. Section 47 open decisions recorded before dependent coding.


## Section 47.11 additional release tests
- [ ] Export/sanctions and restricted-goods screening uses approved source/version and blocks or routes flagged transactions to authorized review; AI cannot make the decision.
- [ ] Product safety certificates/warnings and lot/batch recall traceability are market scoped; recall can pause affected offers and notify affected purchasers.
- [ ] Consumer disclosure displays seller legal identity, platform role, seller/shipper/tax responsibility, sponsored placement, total mandatory price and market-specific rights/complaint channels.
- [ ] Chargeback deadlines/reason codes/evidence packets/submission/outcome are tracked; outcome reconciles through ledger, not direct balance edit.
- [ ] Seller liability/insurance and statutory reporting requirements are market-configured, legally reviewed and evidence-retained.


## Section 48 acceptance gates
- [ ] Order stores immutable seller/MoR, invoice issuer, tax/collection and fulfillment responsibility snapshots; cross-border documents/remittance reconcile to order, shipment and settlement with configured deadlines/evidence.
- [ ] Lane/category rules block unsupported products/markets/services and fail closed on missing mandatory shipping attributes.
- [ ] New seller holds/reserves and dispute-related payout eligibility are policy-driven, amount-scoped, visible, appealable and audited; vacation pause is distinct from suspension.
- [ ] Bulk import validates/preview/reports row errors and applies documented atomicity; stale price/stock/cart changes are rejected or re-confirmed; reservations prevent oversell.
- [ ] Guest cart merge preserves account cart, handles conflicts, rotates/revokes sessions and prevents cross-account leakage.
- [ ] Coupon stacking/pricing waterfall and partial refund allocation reconcile by line/funding source/tax/rounding; threshold/free-shipping policy is disclosed and tested.
- [ ] Optional wishlist/price/back-in-stock alerts enforce consent, opt-out/suppression and listing revalidation.
- [ ] Split packages have independent tracking and partial-delivery states; order is not falsely completed from one package event.
- [ ] Address correction, damaged parcel, failed delivery, RTO, seller-managed/platform shipping, fee responsibility and inspection-before-restock are tested.
- [ ] Support access is ticket/reason scoped, masked/read-only by default, export-audited and cannot expose secrets/full payment/bank credentials.
- [ ] Credential/OTP, coupon/checkout, scraping and AI exhaustion controls are tested with legitimate-user recovery and deterministic fallback.
- [ ] Every migration has forward and rollback/forward-recovery plan, staging rehearsal, backup/restore evidence, compatibility checks and abort criteria.
- [ ] Acceptance covers duplicate/replay, stale/conflict, unauthorized actor, partial failure and recovery for applicable workflows.


## Section 48 review refinement acceptance gates
- [ ] Cross-border quote snapshots exact delivery rule/version/named place, importer-of-record and payer responsibilities, itemized included/excluded charges, currency/FX source and timestamp, quote expiry and estimate/firm status; expired/changed quote requires customer re-acceptance.
- [ ] DDU is not presented as a current Incoterms 2020 rule; legacy contract use is reviewed and explicit. DAP/DDP payer/import-clearance differences are disclosed accurately; unsupported DDP lanes are disabled.
- [ ] Checkout tests cover reservation/payment/order partial failures, lost capture response, unknown provider outcome, duplicate/out-of-order webhooks, cancellation/capture race, safe retry and reconciliation recovery.
- [ ] Legitimate refund remains possible under provider rules after seller settlement; capture, provider settlement, seller payout and refund are separate states, with ledger-managed recovery and no direct balance mutation.


## Section 48.17 governance acceptance
- [ ] Section 48 implementation is traceable to the canonical requirements, approved phase/market, owner, exact manifest paths and recorded decisions.
- [ ] Feature status is evidence-based; documentation-only edits or a passing PR check are not reported as implemented/production-ready.
- [ ] Acceptance covers relevant authorization, state transitions, idempotency/replay, audit, security/privacy, accessibility, failure/recovery and user-visible status.

## Section 49 acceptance coverage — operational assurance (not yet passed)
- [ ] Threat models cover high-risk domains, assets, trust boundaries, abuse cases, controls, residual risk, owners and review triggers.
- [ ] Risk-based security tests/penetration-test evidence; findings have severity, owner, remediation target/expiry, escalation and retest.
- [ ] Component provenance/SBOM or equivalent, vulnerability monitoring, emergency patch and incident-response evidence where applicable.
- [ ] Market privacy-rights matrix, processor/subprocessor register, DPA/transfer assessment, retention and deletion propagation tested, including derived/index data and lawful holds.
- [ ] Seller due diligence records applicable entity/beneficial-owner and payout checks, approved screening source, review, expiry/reverification and escalation.
- [ ] Required product certificates are scoped/versioned/expiry-monitored; expired or revoked mandatory evidence blocks affected offers; recall traces through orders/shipments/purchasers.
- [ ] AI/search evaluation set and metrics are versioned; parser and retrieval tested separately; changes run regression; thresholds owner-approved.
- [ ] Index freshness, failed update/deletion propagation, stale detection, retry/rebuild and fallback tested against authoritative data.
- [ ] Manual accessibility audit supplements automation for keyboard, screen reader, zoom/reflow, focus and critical error/loading/payment journeys; findings retested.
- [ ] Release evidence identifies commit/build, environment, tests, defects, approvals, exceptions and rollback/recovery; CI alone is not release acceptance.
- [ ] Owners and market/provider decisions/runbooks exist; missing owner or decision blocks activation.


## Current-domain acceptance gates — Sections 65–66 (2026-11-29)
- [ ] Applicable market grievance intake/contact, acknowledgement/redress clocks, complaint copy, escalation and NCH convergence process tested before India activation.
- [ ] Required seller/product/offer/invoice disclosures, sponsored labels, ranking explanation and prior-price evidence are accurate and versioned.
- [ ] Product-safety/illegal-listing report, moderation decision, appeal and recall-to-purchaser workflow tested.
- [ ] Restricted/prohibited product and applicable sanctions/export-control screening uses approved sources; uncertain match/missing required evidence fails closed to review.
- [ ] Consent/withdrawal gates optional tracking; privacy rights/retention and secure account/session recovery are tested.
- [ ] Buyer-seller messaging is either staffed/moderated with tenant isolation/abuse controls or not exposed; PWA/native apps remain explicitly scoped.
- [ ] Basic seller-quality oversight has an accountable owner and auditable manual queue if automated scoring is deferred.
- [ ] Applicable 2027 India amendment readiness has Gazette/legal applicability review, implementation evidence and effective-date release gate.
- [ ] Section 17 current 17 baseline gates plus Section 65–66 integrity tests are mapped to stable IDs and evidence; no status inferred from UI/CI alone.


## Build-start environment acceptance — 2026-11-29
- [x] `.nvmrc` pins Node 24 LTS; CI uses `node-version-file` from the same source.
- [x] `.env.example` contains local-only MongoDB credentials and connection URI; `.env` is ignored by Git.
- [x] `compose.yaml` binds MongoDB 8.0 to loopback, has a healthcheck and persistent named volume.
- [x] CI Compose validation, npm ci, lint, typecheck and build passed in run `46275994101` on commit `7218732d917c9a9d4f1ff4e1dd17bfe303de0d42`.
- [ ] Owner/Codespaces startup check: copy `.env.example` to `.env`, `docker compose up -d`, verify healthy service, then `npm run dev`.
- [ ] DB-1/DB-2 tests and database-backed feature acceptance remain pending; no database code is implemented by this bootstrap.


## Section 67 international operations acceptance — requirements only until tested

- [ ] Phase 1 is one approved market/entity/primary language/currency; unsupported Phase 2 capabilities are server-side disabled.
- [ ] Market activation evidence covers legal register, grievance officer/contact/SLA, consumer disclosures, price-history source, ranking/sponsored explanations, dark-pattern review, consent purposes/vendors and reporting obligations.
- [ ] Customs/landed-cost quote is itemized, firm/estimated, time-valid, acknowledged and tied to immutable order data; exact Incoterm rule/edition/named place and importer/exporter responsibility are explicit.
- [ ] Provider capability matrix, recurring mandate lifecycle, market payment restrictions and country address/tax-ID validation are enforced before offer/cart/checkout.
- [ ] Period close/lock/reopen, settlement reconciliation, exceptions and chargeback evidence are permissioned, auditable and ledger-consistent.
- [ ] IP/counterfeit/brand authorization, appeals/counter-notice, repeat-infringer, recall and batch safety workflows have evidence and buyer notification.
- [ ] Support view is ticket-bound, masked/read-only by default; WAF/bot/actor-aware limits and AI budgets have tested fallback.
- [ ] Seller warehouses, location ledger/reservations, allocation, carrier acceptance, RTO inspection, staff least privilege, probation/reserve appeals, vacation and offboarding are tested.
- [ ] Bulk imports have preview, row diagnostics, idempotency, resource bounds and concurrency/version checks; checkout revalidates offer/market/price/tax/stock.
- [ ] Seller export/import obligations and lane/category shipping restrictions are effective-dated and source-backed; missing mandatory data fails closed for that lane.
- [ ] Customer documents are private/version-bound; split-package status is correct; addresses/preferences persist without silent market/currency changes; returns/disputes are line/quantity and policy-based.
- [ ] Notification consent separates transactional/security from marketing; guest cart/session merge is scoped, expiring and race-tested; saved-item alerts recheck eligibility at send time.
- [ ] Pricing uses integer minor units, versioned allocation, deterministic partial-refund reversal and seller recovery; refund cannot exceed provider-refundable captured funds.
- [ ] Checkout/payment reconciles ambiguous provider outcomes before retry; no duplicate capture/refund, false paid status or unsafe stock release.
- [ ] Migration compatibility, checkpointed idempotent backfill, staging validation and forward-recovery plan are documented.
- [ ] Evidence is linked to stable IDs in REQUIREMENTS_TRACEABILITY.md; owner/legal/provider/accounting decisions are recorded before dependent activation.


## Individual mandatory QA gate register — Sections 17 and 68.7

Each gate is independently tracked. All gates below remain **not executed for production marketplace flows** until the named tests and evidence are recorded; passing lint/typecheck/build alone only satisfies the baseline build portion of QA-16.

| Gate ID | Required acceptance | Status |
|---|---|---|
| QA-01 | Tenant isolation: seller/shop/organization objects cannot cross tenant boundaries | Not executed / not implemented |
| QA-02 | Customer privacy isolation: private account, order, address and document records are owner-scoped | Not executed / not implemented |
| QA-03 | Moderation/public visibility: unapproved, suspended, recalled or restricted offers are excluded from public surfaces | Not executed / not implemented |
| QA-04 | AI schema allowlist: natural-language interpretation produces only validated permitted filters | Not executed / not implemented |
| QA-05 | No AI catalogue hallucinations: catalogue facts originate from authoritative records | Not executed / not implemented |
| QA-06 | Safe AI fallback and prompt-injection resilience: malformed/uncertain/unavailable AI falls back deterministically | Not executed / not implemented |
| QA-07 | Live database accuracy: public search/detail reflects current persisted eligibility, price and stock | Not executed / not implemented |
| QA-08 | Secure uploads: content/type/size/pixel/quarantine/access validation and orphan cleanup | Not executed / not implemented |
| QA-09 | XSS and NoSQL injection: inputs/queries are validated, escaped/parameterized and bounded | Not executed / not implemented |
| QA-10 | Oversell/concurrency: concurrent purchases cannot commit beyond available inventory | Not executed / not implemented |
| QA-11 | Reservation release: failed, expired or cancelled holds release only when safe and idempotently | Not executed / not implemented |
| QA-12 | Webhook idempotency: signed/replayed/duplicate/out-of-order events cannot duplicate financial effects | Not executed / not implemented |
| QA-13 | Immutable order snapshots: price, seller, tax, discount and item facts remain historical snapshots | Not executed / not implemented |
| QA-14 | Secret/bundle hygiene: secrets are not committed or exposed to client bundles/logs | Not executed / not implemented |
| QA-15 | Rate limiting and input validation: sensitive endpoints enforce actor-aware limits and bounded schemas | Not executed / not implemented |
| QA-16 | Immutable audit logs and baseline quality: privileged events are append-only; lint/typecheck/build pass for the exact commit | Not executed / not implemented |
| QA-17 | Expanded marketplace integrity: grievance/privacy deadlines; notice/report/appeal; messaging/attachment isolation; consent; disclosures/price evidence; ranking/sponsored transparency; dark-pattern review; seller scorecard fairness/minimum sample/appeal; market regulatory acceptance | Not executed / not implemented |

Identifier namespace correction: Section 67 market/admin controls are `MKTADM-01/02`, and regional payment/provider controls are `PAYINT-01/02`. Do not reuse existing `ADM-01…ADM-31` or `INT-01…INT-11` identifiers. Gate 17 is composite only in scope; its subtopics require separate evidence artifacts.

## Section 69 operational readiness acceptance — pending evidence

These supplemental checks map to OPS-04…OPS-09 and do not change the 17-gate count. Every item remains pending until the evidence is recorded against the release/pilot commit.

- [ ] Service owners/backup owners, dependencies, environment separation, secret lifecycle and emergency access review are documented and verified.
- [ ] Owner-approved RPO/RTO exist; backup scope/retention/access are reviewed; isolated restore rehearsal validates database plus media/config dependencies and records recovery time/data-loss window.
- [ ] Restore/recovery does not trigger duplicate external payment, refund, payout or notification side effects; external state is reconciled before jobs resume.
- [ ] Incident severity, commander, privacy/security/legal escalation, communication and runbooks exist for critical financial, data, inventory, provider and safety failures.
- [ ] Tabletop or controlled recovery exercise completed; gaps have owners/due dates and retest evidence.
- [ ] Correlation IDs connect critical journeys without secrets; logs are redacted; dashboard freshness, queue age, payment ambiguity, reconciliation and backup alerts are tested and actionable.
- [ ] Owner-approved SLI/SLO, measurement windows, alert thresholds and error-budget/stop criteria are recorded; no arbitrary target is treated as approved.
- [ ] Release record identifies commit/artifact/config/migration, approvers, smoke tests, rollout observation, abort triggers and forward recovery.
- [ ] Feature gates are server-enforced and Phase 2/live capabilities cannot be activated by UI-only hiding.
- [ ] Pilot charter, cohort/scope/operating coverage, acceptance metrics, immediate stop conditions, review cadence and go/no-go approvers are signed.
- [ ] Critical customer/seller/admin journeys receive keyboard, screen-reader, contrast, zoom/reflow, mobile and error-state review; WCAG 2.2 AA target exceptions are documented and approved.
- [ ] Performance budgets are owner-approved and tested under representative data/device/network conditions; evidence includes method and percentile.
- [ ] OPS-04…OPS-09 evidence links, release record and unresolved risk disposition are present. Green CI alone does not satisfy operational readiness.


## Section 70 revision acceptance — pending implementation evidence

- [ ] Canonical product merge/split has preview, seller/offer/variant ownership checks, alias/redirect/index plan, audit, conflict/idempotency handling, safe recovery and immutable order/invoice/financial history.
- [ ] Bulk CSV/XLSX export neutralizes spreadsheet formula injection; untrusted XLSX cells are text, not formulas; import parser/file bounds, hostile content, row diagnostics, job idempotency, resume and permissions are tested.
- [ ] Price rules are versioned and effective-dated by market/currency/quantity tier; prior-price/discount claims use approved source/calculation evidence; stale cart price requires customer acknowledgement.
- [ ] B2B organization/RFQ/quote/PO/MOQ/tier pricing (if activated) is tenant-isolated and role-gated; credit/financing remains disabled until separate approval.
- [ ] Support first-response/resolution clocks use approved business calendars/time zones, statutory grievance deadlines, pause rules, escalation, reopen/close and breach reporting.
- [ ] Feature flags/kill switches are server-enforced and scoped; disable preserves committed order/payment/refund/support obligations; API deprecation, OAuth scope/revocation, webhook dead-letter/replay and contract tests are evidenced.
- [ ] Event taxonomy has owner/version/schema/purpose/consent/dedup/retention/lineage; analytics reconcile to authoritative sources and respect consent withdrawal.
- [ ] Pilot evidence package links approved market/entity decisions, Section 47.9 scope, disabled paths, provider/legal/accounting approvals, critical journeys, all applicable 17 gates, security/privacy/accessibility/performance, restore/migration recovery, runbooks, monitoring, finance close and named go/no-go/stop/exit owners.
- [ ] All items above remain unchecked until tests and evidence are recorded; requirements or a successful CI run do not satisfy feature acceptance.



## Section 71 dynamic storefront acceptance — pending implementation evidence

- [ ] All 30 owner features are traceable to STOREFRONT-01…06 and STOREFRONT-ADMIN-01; feature status is not promoted by requirements or documentation.
- [ ] Storefront Experience Manager uses server-side Admin RBAC, persistent versioned config, draft/preview/validate/publish/schedule/rollback, audit and cache invalidation.
- [ ] Each homepage placement can be configured independently; Categories and Browse by brands have separate settings and preserve their established buyer journeys.
- [ ] Feature flags are server-enforced and scoped; invalid, stale, empty or unavailable sources fail safely; disabling a feature does not break in-flight orders/payments/refunds/support.
- [ ] Geo/PIN, currency, delivery, stock and weather features use approved market/provider data and consent/location policy; manual/default fallback works.
- [ ] Search, personalization, recommendations, recently viewed, buy-again and abandoned-cart behavior are tested for listing eligibility, account isolation, consent, retention and non-personalized fallback.
- [ ] Best-seller/trending/new-arrival/back-in-stock/low-stock/price-drop feeds use authoritative, deduplicated data and defined windows; no fake sales, popularity, scarcity, stock or discount claims.
- [ ] Flash deals, popups, bundles and tiered discounts use server-authoritative price/stock/eligibility, honest expiry, accessible controls and abuse safeguards.
- [ ] Purchase ticker and verified reviews use genuine provenance and privacy-safe aggregation; UGC has rights, consent, moderation and removal; editorial feed contains approved published content.
- [ ] Scheduling/time zones, audience/market boundaries, accessibility, privacy/security, event deduplication, audit and fallback behavior are tested for every activated feature.
- [ ] Section 71 requirements remain target-only until exact manifest paths, implementation, tests and reproducible evidence are recorded.


## RECENTLY-VIEWED-1 CI evidence — 2026-11-30
- [x] GitHub Actions run 46314339422 passed on main commit `1e61ce1b49bd54d9c8611066e6599ec7ed06f676`: install, lint, server-side model tests, MongoDB category integration, type-check and production build.
- [ ] Owner-side browser acceptance: empty/first visit, view product, return to homepage, reorder/dedup, clear history, mobile layout and keyboard/screen-reader behavior.
- Status is demo-only browser-local history; no account sync, real recommendation, live stock/price or purchase behavior.


## RELATED-DEMO-LISTINGS-1 CI evidence — 2026-11-30
- [x] CI run 46314783888 passed on code commit `2709932861596edc916d30022ede85d32b57af70`: install, lint, server-side tests, MongoDB category integration, type-check and production build.
- [x] Unit coverage: category-only results, published-only/current-item exclusion, uniqueness, deterministic ordering/same-brand preference, result bounds, draft current listing and no-candidate fallback.
- [ ] Owner browser review: product detail section position, four-card responsive grid, category link, keyboard navigation and screen-reader announcement.
- Scope remains synthetic category browsing; not live recommendations, personalization or Admin-controlled content.

## RELATED-DEMO-LISTINGS-1 CI evidence — 2026-11-30
- [x] GitHub Actions run 46314783888 passed on main commit `2709932861596edc916d30022ede85d32b57af70`: lint, server-side tests, MongoDB category integration, type-check and production build.
- [x] Tests cover same-category and published-only filtering, current listing exclusion, unique results, deterministic same-brand preference, bounds and empty results.
- [ ] Owner-side browser acceptance: product page related section, category link, mobile grid, keyboard navigation and screen-reader heading/description.
- Scope remains synthetic category navigation; not live or personalized recommendations.


## DEMO-VARIANT-SELECT-1 final CI checklist — 2026-11-30
- [x] Pure helper coverage: empty/duplicate options, default selection, invalid choice fallback and bounded options.
- [x] Client selector exposes selected state and keyboard interaction; touch target sizing corrected.
- [x] Product detail keys selector by listing slug, resetting state between different products.
- [x] GitHub Actions run 46315088885 passed on exact main head `d21ee93ab5e841b55c9ad705c173dba1a4672f7a`: lint, type-check and production build.
- [ ] Owner-side browser review: responsive layout, touch interaction, keyboard focus and screen-reader announcement.
- [x] Confirmed scope is display-only; no SKU/price/stock/cart/checkout behavior.

## DEMO-WISHLIST-1 CI evidence — 2026-11-30
- [x] Helper tests cover missing/corrupt/oversized/non-array storage, invalid slug/art/name, duplicate slug, bounded record count, add/remove and invalid additions.
- [x] GitHub Actions run [46315910093](https://github.com/anshumansukhija-design/Manticore/actions/runs/46315910093) passed on exact code head `01fe6be38caa18511ae846865e8a5301d0507755`: install, lint, server/model tests, MongoDB category integration, type-check and production build.
- [x] Static review confirms versioned storage, bounded/validated snapshots, no price/stock/account/contact/location data, internal product links, storage exception handling, and no cart/checkout/inventory mutation.
- [ ] Owner browser acceptance: save/remove on product detail; homepage display and clear; storage unavailable/corrupt cases; navigation between product slugs; mobile layout; keyboard focus and screen-reader announcements.
- [ ] No account/cross-device sync, wishlist alert, live wishlist count or trending/wishlist merchandising is claimed. Synthetic demo disclosure remains required.


## NAV-DISPLAY-1–4 CI evidence — 2026-11-30
- [x] GitHub Actions run [46316237438](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316237438) passed on exact main head `0b7d4ca41270898094310adadc9a297400cc0007`: install, lint, model tests, MongoDB integration, type-check and production build.
- [ ] Owner browser acceptance: desktop/footer menu, mobile drawer and fixed bottom navigation, disabled Coming soon entries, Market/Offers conditional behavior, responsive layout, touch targets, keyboard focus and screen-reader announcements.
- Automated CI does not activate cart/account/market flows or provide seller/admin authorization.


## DEMO-WISHLIST-HEADER-COUNT-1 — final CI verification (2026-11-30)
- Implementation is on exact code head `303e2c865b44f9855975f5d2eafa20d21eecf253`; the six commits from `99e344c9dbf964ba15f8ac544b6a878d900a57c8` touched only the three manifest-approved paths: `src/lib/demo-wishlist.ts`, `src/components/demo-wishlist.tsx`, and `src/components/site-header.tsx`.
- GitHub Actions run [46316898514](https://github.com/anshumansukhija-design/Manticore/actions/runs/46316898514) passed on exact head `303e2c865b44f9855975f5d2eafa20d21eecf253`: Compose validation, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- Header count uses validated browser-local wishlist snapshots; same-tab custom event and cross-tab storage event update the count. Invalid event payloads fall back to storage; homepage anchor scrolls after hydration. No fake cart count or account sync.
- Static self-review completed. Owner browser/mobile/keyboard/screen-reader acceptance remains pending; no browser test is claimed.


## DEMO-CONTINUE-SHOPPING-HEADER-1 QA evidence — 2026-11-30
- [x] Exact approved code paths only: history helper, Recently viewed component and site header.
- [x] Exact code head `d16ee81ad446e17f183cb5f67f59de9827fea892` passed GitHub Actions run [46317459112](https://github.com/anshumansukhija-design/Manticore/actions/runs/46317459112): install, lint, model tests, MongoDB integration, type-check and production build.
- [x] Static review: count comes from validated browser-local records; same-tab and cross-tab changes update it; anchor navigation accounts for client hydration; header remains compact; persistence failure does not fabricate a saved count.
- [ ] Owner browser acceptance: recently-viewed link from header, history section anchor/scroll, empty and cleared history, storage unavailable/corrupt states, mobile layout, keyboard focus and screen-reader label/announcement.
- [ ] No account sync, cart count, live/personalized recommendation or production customer-history behavior is claimed.


## DEMO-CONTINUE-SHOPPING-HEADER-1 documentation CI — 2026-11-30
- [x] Documentation commit `c3872629c279c0356e85e172b5b111e38aad675b` passed GitHub Actions run [46317674685](https://github.com/anshumansukhija-design/Manticore/actions/runs/46317674685): lint, server-side tests, MongoDB integration, type-check and production build.
- [ ] Owner browser/mobile/keyboard/screen-reader acceptance remains pending.


## WISHLIST-PAGE-1 — QA evidence (2026-11-30)
- [x] Exact approved Batch A paths implemented: wishlist component, shared product card, new wishlist route.
- [x] Batch A exact-head CI run [46318438033](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318438033) passed install, lint, server/model tests, MongoDB integration, type-check and production build.
- [x] Exact approved Batch B paths implemented: site header and navigation registry.
- [x] Batch B exact-head CI run [46318601618](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318601618) passed full workflow.
- [x] Static review: browser-local validated snapshots; accessible pressed-state controls; separate product links; per-item remove and clear; same-tab/cross-tab updates; no price/stock persistence; storage errors do not break page.
- [x] Route and navigation destinations resolve to \`/wishlist\`; header shortcut works with zero count; account wishlist remains gated.
- [ ] Owner browser acceptance: add/remove from product cards and detail, multiple-card synchronization, route load/empty state, remove/clear, reload persistence, storage blocked/corrupt state, mobile/desktop, keyboard/touch and screen-reader review.
- [ ] Do not claim real catalogue completeness, account sync, live stock, cart or production wishlist.


## WISHLIST-PAGE-1 documentation verification closure
- Documentation/evidence commit \`2d922bd325f70807d1666063a37b155a2f9234e0\` passed GitHub Actions run [46318810743](https://github.com/anshumansukhija-design/Manticore/actions/runs/46318810743) on that exact head: install, lint, server/model tests, MongoDB integration, type-check and production build.
- This confirms the wishlist implementation and owner-pending manual QA status were recorded in the project controls. Browser acceptance remains pending.


## WISHLIST-CARD-VISIBILITY-1 — implementation verification (2026-11-30)
- Corrected the low-discoverability product-card save control: a 46px circular heart button now overlays the top-right of the product image; unsaved/saved states are visually distinct, with accessible name, pressed state, title, keyboard focus ring and disabled/loading behavior.
- Product-card image navigation remains a separate Link; exactly one wishlist toggle is rendered per shared card. Existing browser-local validation/storage/event behavior is unchanged.
- Exact approved code paths only: \`src/components/product-card.tsx\`, \`src/components/demo-wishlist.tsx\`, \`src/app/globals.css\`.
- Final code head \`23eda921e336c58cd69d8c02a3720d8e30c3aa32\` passed GitHub Actions run [46319528239](https://github.com/anshumansukhija-design/Manticore/actions/runs/46319528239): install, lint, server/model tests, MongoDB integration, type-check and production build.
- Static review verified the button is a sibling of the product Link, overlay is outside the image's clipping area, and the save action appears once. Owner visual/mobile/touch/keyboard/screen-reader confirmation remains pending; no browser acceptance is claimed.


## WISHLIST-HEART-REFINEMENT-1 — implementation and CI verification (2026-11-30)
- Updated the product-card wishlist control from a circular button with text heart glyphs to a compact 46px softly rounded square overlay with translucent white surface, subtle shadow/blur and a clean inline SVG heart. Saved state uses a filled heart; unsaved state uses a crisp outline. Hover, focus, pressed and disabled states remain distinct.
- Exact code paths: `src/components/demo-wishlist.tsx`, `src/app/globals.css`; exact approved scope only. Product card placement, separate navigation link, browser-local storage model, events, route and failure behavior are unchanged.
- Code commit `9ef32a3d520b0ab13043cf4fa5d10b50b83a9dcb` passed GitHub Actions run [46320430429](https://github.com/anshumansukhija-design/Manticore/actions/runs/46320430429) on the exact SHA: install, lint, server/model tests, MongoDB integration, type-check and production build.
- Static self-review: no circle border; 46px target exceeds 44px minimum; SVG is decorative and the button retains dynamic accessible name, `aria-pressed`, keyboard focus, and screen-reader status; control remains a sibling of product link and does not trigger navigation. Owner visual/mobile/touch/keyboard/screen-reader acceptance remains pending; no browser acceptance is claimed.


## WISHLIST-AND-MOBILE-SEARCH-UX-2 — implementation and CI evidence (2026-11-30)
- [x] Product-card heart no longer has an enclosing circular surface; saved and unsaved states remain distinguishable.
- [x] Mobile search is placed in its own full-width row below the brand and header actions; input and submit target retain accessible labels and existing suggestions behavior.
- [x] Product-detail wishlist action is moved beside the price and styled as a prominent Save/Saved control.
- [x] Exact-head GitHub Actions run [46321102498](https://github.com/anshumansukhija-design/Manticore/actions/runs/46321102498) passed Compose validation, install, lint, server/model tests, MongoDB integration, type-check and build.
- [ ] Owner browser visual/responsive/mobile-touch/keyboard/screen-reader acceptance; do not mark complete until checked on actual devices/browser.
- [ ] No claim of real wishlist/account sync, real catalogue, purchase/checkout or live offer functionality.


## PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-1 — follow-up layout verification (2026-11-30)
- [x] Product-card heart is inset only 1px from top and right edges of its image area.
- [x] Product detail uses heart-only wishlist control directly to the right of the price; no large text CTA remains.
- [x] Disabled “Add to cart — Coming soon” placement is directly below the price/heart row; cart remains nonfunctional and clearly gated.
- [x] Exact-head CI run [46321925033](https://github.com/anshumansukhija-design/Manticore/actions/runs/46321925033) passed lint, model/server tests, MongoDB integration, type-check and production build.
- [ ] Owner visual/mobile/keyboard/screen-reader review on local browser/device.


## PRODUCT-PRICE-WISHLIST-CART-PLACEMENT-2 — far-right heart alignment (2026-11-30)
- Owner clarified that the product-detail wishlist heart should sit at the far-right edge of the price row, not immediately beside the amount.
- Updated only `src/app/globals.css`: `.product-price-wishlist-row` now uses `justify-content: space-between` and `width: 100%`; price remains left-aligned, the icon-only heart is flush right within the purchase-summary row, and the disabled “Add to cart — Coming soon” remains below.
- Exact code commit `27c9c5aa9b618eacb4bacf4607ff362e0b3175ac` passed GitHub Actions run [46322572313](https://github.com/anshumansukhija-design/Manticore/actions/runs/46322572313) on the exact head. No wishlist behavior, cart functionality, data, or local browser state was changed.
- Owner visual/responsive/touch/keyboard/screen-reader confirmation remains pending; no local browser update or visual test is claimed.


## CATALOGUE-IDENTITY-1 model QA evidence — 2026-11-30
- [x] Product is canonical and contains no seller/shop/offer-price fields.
- [x] Listing references Product and owns seller/shop/SKU/price/currency/condition/status.
- [x] Both schemas use strict field handling and non-public draft defaults.
- [x] Product slug and shop-scoped seller SKU unique index declarations are covered.
- [x] Required category, malformed slug, SKU normalization, integer minor-unit price and ISO currency validation are covered by model tests.
- [x] Exact-head CI run [46323305787](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323305787) passed install, lint, model tests, MongoDB category integration, type-check and production build.
- [ ] No database migration/index creation or local MongoDB mutation was run; index deployment remains a future controlled step.
- [ ] Seller/shop ownership, publication authorization, listing service, stock/inventory, variants, public DB-backed catalogue and real assortment remain not implemented.


## SELLER-SHOP-IDENTITY-1 model QA evidence — 2026-11-30
- [x] SellerProfile required display name, normalized slug and draft default tested.
- [x] Shop required SellerProfile reference/name/slug and draft default tested.
- [x] Invalid slug and missing required fields rejected by model validation.
- [x] Strict schema rejects unapproved account/shop fields on SellerProfile and seller-profile fields on Shop.
- [x] Unique seller-profile/shop slug index declarations and seller/status query index declaration covered.
- [x] Exact code CI run [46323703189](https://github.com/anshumansukhija-design/Manticore/actions/runs/46323703189) passed Compose, install, lint, server/model tests, MongoDB integration, type-check and production build.
- [ ] Authentication/account ownership, RBAC, seller/shop service, listing cross-reference consistency, migration/index deployment, seller portal and public DB-backed storefront remain unimplemented.


## PRODUCT-VARIANT-IDENTITY-1 model QA evidence — 2026-11-30
- [x] ProductVariant requires Product reference, label, normalized variantKey and at least one descriptive attribute.
- [x] Duplicate attribute keys and malformed variant keys are rejected.
- [x] Draft-first status and unique `(productId, variantKey)` index declaration are covered.
- [x] Listing.variantId is optional; simple product listings remain valid.
- [x] Strict schema rejects seller price and stock fields on ProductVariant.
- [x] Exact-head CI [46324125819](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324125819) passed Compose, install, lint, model tests, MongoDB category integration, type-check and production build.
- [ ] No migration/index deployment, seed, local DB/browser test, variant selector, listing service, inventory or purchase workflow was performed.
- [ ] Future listing service must validate ProductVariant.productId matches Listing.productId and enforce status/eligibility.


## BRAND-IDENTITY-1 model QA evidence — 2026-11-30
- [x] Brand requires name and valid normalized slug; defaults to draft.
- [x] Category associations are optional and duplicate references are rejected.
- [x] Brand unique slug index declaration is covered by model tests.
- [x] Product.brandId is optional; products without a brand remain valid.
- [x] Strict Brand schema rejects seller ownership and unapproved verification claims.
- [x] Exact-head CI [46324566201](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324566201) passed Compose, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- [ ] No migration/index deployment, seed, local DB/browser test, brand verification, admin/public route or product write service was performed.
- [ ] Future product service must enforce Brand status/category eligibility and any approved authenticity policy.


## CATEGORY-ATTRIBUTE-SET-1 model QA evidence — 2026-11-30
- [x] CategoryAttributeSet requires Category reference, positive integer version and non-empty attributes.
- [x] Attribute keys normalize and duplicates are rejected.
- [x] Enum attributes require non-empty unique values; non-enum attributes reject allowed values.
- [x] Units are limited to numeric attributes.
- [x] Draft-first status and unique category/version index declaration are covered.
- [x] Exact-head CI [46324953802](https://github.com/anshumansukhija-design/Manticore/actions/runs/46324953802) passed Compose, install, lint, model tests, MongoDB category integration, type-check and production build.
- [ ] No Product attribute values, admin UI, publication/rollback service, migration/index deployment, seed or local DB/browser test was performed.
- [ ] Future product service must validate values against the selected approved set version.


## PRODUCT-ATTRIBUTE-VALUE-1 model QA evidence — 2026-11-30
- [x] Product attribute values use normalized unique keys and explicit type.
- [x] Exactly one type-matching value field is required; mismatched/multiple values are rejected.
- [x] Boolean false is accepted; numeric values must be finite; text/enum values must be non-empty.
- [x] Attribute values require CategoryAttributeSet ID and integer version; product without attributes remains valid.
- [x] Exact-head CI [46325355429](https://github.com/anshumansukhija-design/Manticore/actions/runs/46325355429) passed Compose, install, lint, model tests, MongoDB category integration, type-check and production build.
- [ ] No referenced-set database lookup, required-key/enum membership service, product editor, search facets, migration/index deployment, seed or local DB/browser test was performed.


## LISTING-ELIGIBILITY-1 QA evidence — 2026-11-30
- [x] Required loaded snapshots fail closed when missing.
- [x] Listing/Product/Category/Seller/Shop lifecycle and reference identity are checked.
- [x] Shop seller ownership mismatch is rejected.
- [x] Brand approval/category compatibility, attribute-set ID/version/category/status and variant/product/status are checked when linked.
- [x] Unit tests cover simple and variant eligible cases plus missing/inactive/mismatched records.
- [x] Exact-head CI [46325827594](https://github.com/anshumansukhija-design/Manticore/actions/runs/46325827594) passed Compose, install, lint, server/model tests, MongoDB category integration, type-check and production build.
- [ ] No DB loader, public catalogue query, auth/RBAC, seller write route, migration/index deployment, seed or local DB/browser test was performed.


## PUBLIC-LISTING-READ-1 QA evidence — 2026-11-30
- [x] Malformed listing ID returns null.
- [x] Active listing is returned only when Product/Category/Seller/Shop and optional related graph passes eligibility.
- [x] Draft Product, shop/seller mismatch, missing Brand and variant/Product mismatch return null.
- [x] Public DTO excludes seller SKU and sellerId.
- [x] Integration test restricts writes to loopback `manticore_test`, uses unique fixture slugs/SKUs and cleans test records.
- [x] Final exact-head CI [46326714635](https://github.com/anshumansukhija-design/Manticore/actions/runs/46326714635) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- [ ] No route/UI, collection pagination/search, auth/RBAC, production migration/index deployment, seed or local browser acceptance was performed.
- [x] CI defects were recorded and corrected: projection callback typing and dynamic fixture slug assertions.


## PUBLIC-PRODUCT-OFFERS-1 QA evidence — 2026-11-30
- [x] Only approved Product slug is queried; invalid/unknown/draft product returns empty offers.
- [x] Active listing candidates are sorted by priceMinor then ID.
- [x] Eligibility validator excludes mismatched Shop/Seller and ProductVariant/Product records.
- [x] Integration confirms two eligible offers returned in ascending price order.
- [x] Candidate scan is bounded to 100 and detail loading concurrency to 12; possible incomplete scan is reported.
- [x] Exact-head CI [46327363243](https://github.com/anshumansukhija-design/Manticore/actions/runs/46327363243) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- [ ] No route/UI, marketplace pagination, seller write/auth, checkout, migration/index deployment, seed or local browser acceptance was performed.


## PUBLIC-LISTING-PAGE-1 QA evidence — 2026-11-30
- [x] Active candidates sorted by ObjectId and optional shop scope applied.
- [x] Invalid cursor/shop ID returns empty page.
- [x] Ineligible draft/variant mismatch records are skipped by the eligibility validator.
- [x] Two eligible listings traverse successive pages without duplicate IDs; terminal page has no cursor.
- [x] Candidate scan bounded to 100; detail concurrency bounded to 12; nextCursor/hasMoreCandidates reflect continuation.
- [x] Exact-head CI [46327862583](https://github.com/anshumansukhija-design/Manticore/actions/runs/46327862583) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- [ ] No route/UI, total count, search facets, auth/RBAC, migration/index deployment, seed or local browser acceptance was performed.


## PUBLIC-PRODUCT-DETAIL-UI-1 QA evidence — 2026-11-30
- [x] Database offer service is called only when `MONGODB_URI` is configured and is lazily imported at runtime.
- [x] Eligible database offers render separately from synthetic data.
- [x] Empty eligible result and DB lookup failure show distinct honest notices before synthetic fallback.
- [x] Public component renders sanitized product/offer fields; no stock, SKU, cart or checkout claims.
- [x] Internal navigation uses framework links; responsive grid and semantic sections/labels included.
- [x] Exact-head CI [46328757042](https://github.com/anshumansukhija-design/Manticore/actions/runs/46328757042) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- [ ] Owner browser, mobile layout, keyboard/touch and screen-reader acceptance pending; no production seed/migration or market activation.


## PUBLIC-CATALOGUE-UI-1 QA evidence — 2026-11-30
- [x] Database query runs only when `MONGODB_URI` is configured and uses a lazy service import.
- [x] Database listings render only when returned by the eligibility-enforcing read service; synthetic listings are never mixed into DB results.
- [x] Public cards use sanitized DTO fields and framework links; no seller SKU, stock, rating, wishlist-sync or checkout claim.
- [x] Cursor is validated; continuation uses service `nextCursor`; no total count is claimed.
- [x] Empty DB first page and DB lookup failure disclose separate synthetic fallback; invalid cursor offers a restart.
- [x] Exact-head CI [46346971880](https://github.com/anshumansukhija-design/Manticore/actions/runs/46346971880) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- [ ] Owner browser/mobile/responsive, keyboard/touch and screen-reader acceptance pending; no production seed/import, migration/index deployment or market activation.


## PUBLIC-SHOP-READ-1 QA evidence — 2026-11-30
- [x] Invalid/unknown shop slug returns null; slug is normalized and bounded.
- [x] Only active Shop with approved linked SellerProfile resolves.
- [x] DTO exposes only public shop and seller display fields; no seller ID/private data.
- [x] Integration covers uppercase slug and suspended seller; loopback test DB and fixture cleanup preserved.
- [x] Exact-head CI [46347605614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46347605614) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- [ ] Shop route/UI, owner browser acceptance, seller auth/write, production seed/import, migration/index deployment or market activation not included.


## PUBLIC-SHOP-UI-1 QA evidence — 2026-11-30
- [x] Persisted shop resolved by public slug and approved seller; listing query receives only the resolved database Shop ID.
- [x] Cursor validated and continuation URL stays within the shop profile route.
- [x] Public profile omits address, phone, hours, seller-private data and unverified trust claims.
- [x] Persisted shop listing failure does not mix synthetic items; missing DB shop fallback is disclosed.
- [x] Exact-head CI [46348253866](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348253866) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- [ ] Owner browser/mobile/responsive, keyboard/touch and screen-reader acceptance pending; no production data or market activation.


## PUBLIC-SHOP-DIRECTORY-READ-1 QA evidence — 2026-11-30
- [x] Active shops only; linked seller must be approved.
- [x] Deterministic ObjectId cursor, bounded 100-shop candidate scan and continuation.
- [x] Public DTO contains shop identity/description and seller public display fields only.
- [x] Integration verifies distinct paginated shops, invalid cursor and suspended seller exclusion.
- [x] Exact-head CI [46348727016](https://github.com/anshumansukhija-design/Manticore/actions/runs/46348727016) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- [ ] Directory route/UI, owner browser acceptance, search/facets, listing counts, production data or market activation not included.


## PUBLIC-SHOP-DIRECTORY-UI-1 QA evidence — 2026-11-30
- [x] DB directory calls only the approved read-only shop service when configured.
- [x] Public shop/seller identity only; no addresses, phone, hours, listing counts, ratings or verification claims.
- [x] Cursor validation and continuation; no synthetic records mixed into DB pages.
- [x] DB search/address search explicitly unavailable; empty/error fallback disclosed.
- [x] Exact-head CI [46349184537](https://github.com/anshumansukhija-design/Manticore/actions/runs/46349184537) passed Compose, install, lint, model tests, MongoDB integration, type-check and build.
- [ ] Owner browser/mobile/responsive, keyboard/touch and screen-reader acceptance pending; no production data or market activation.


## Audit-event model and Mongoose mutation guard — 2026-11-30
- [x] Strict actor/action/target/scope/outcome/reason/correlation metadata and secret/PII/privilege field rejection covered by model tests.
- [x] Audit event insert and ordinary Mongoose update/replace/delete/save/bulkWrite rejection verified against isolated loopback `manticore_test`.
- [x] Exact-head CI [46381339594](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381339594) passed on `f1b4287854f39c81d0fa29039abcac5b78c3ce02`.
- [ ] Native collection/database-owner bypass protection, write-only production database role, append service, atomic privileged-action audit and admin RBAC remain pending. These checkboxes are not production acceptance.


## Audit append service — 2026-11-30
- [x] Server-only strict input rejects unknown credential/privilege fields and invalid actor/scope combinations before database connection.
- [x] Integration verifies successful append, allowed-field readback, rejected access-token injection and rejected missing user actor.
- [x] Exact-head CI [46381809607](https://github.com/anshumansukhija-design/Manticore/actions/runs/46381809607) passed on `e7e0a8d0e61c5ffb74e5b0a253d749f34fecddbe`.
- [ ] Trusted auth/admin caller, atomic privileged-action audit, database least-privilege role and owner/browser acceptance remain pending.


## Auth method settings command — 2026-11-30
- [x] Active account + exact active platform-admin grant required by pure command policy.
- [x] Complete strict method catalogue, revision conflict, unique order, reason and readiness checks covered by tests.
- [x] Exact-head CI [46383373614](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383373614) passed on `df6a42b4238776099c41837f7fd4bbcbf7c6fd9d`.
- [ ] Trusted session mapping, DB compare-and-set service, atomic audit, admin route/UI, provider integration and owner browser acceptance remain pending.


## OAuth identity model — 2026-11-30
- [x] Provider subject is opaque/case-sensitive and linked only to canonical UserAccount ID; no email/token/scope/role fields stored.
- [x] Unique provider-subject and account-provider indexes declared and tested; strict model validation tests passed.
- [x] Exact-head CI [46383830621](https://github.com/anshumansukhija-design/Manticore/actions/runs/46383830621) passed on `2889616f1edefcab571f6514abb2ca829402fea9`.
- [ ] Verified provider callback, safe account-linking policy/service, session resolver, database index rollout, auth UI and owner browser acceptance remain pending.


## OAuth identity policy — 2026-11-30
- [x] Disabled methods and missing trusted lookups fail closed.
- [x] Existing provider identity requires active canonical account; new account requires verified email and no existing account conflict.
- [x] Existing email account is not auto-linked; tests cover conflict and unverified email.
- [x] Exact-head CI [46384315892](https://github.com/anshumansukhija-design/Manticore/actions/runs/46384315892) passed on `1597ba9bcb8c35c6df759231742ad7769dbed34b`.
- [ ] Provider callback, atomic/race-safe account + identity persistence, audit, session and browser sign-in remain pending.


## OAuth account resolution service — 2026-11-30
- [x] Method disabled/not ready fails closed; existing identity requires active canonical account.
- [x] New account requires verified valid email and no existing email; no automatic email linking.
- [x] Duplicate provider-subject race and unlinked-user cleanup behavior tested.
- [x] Exact-head CI [46385754452](https://github.com/anshumansukhija-design/Manticore/actions/runs/46385754452) passed on `c3fe32e1fc69e06a60e1b36335766e4bdb281c28`.
- [ ] Auth.js callback/session, provider setup, deployed indexes, audit/abuse/recovery and browser sign-in remain pending.


## Google/Apple Auth.js wiring — 2026-11-30
- [x] Provider omitted when secret or provider credentials are absent; complete dummy env creates only Google/Apple providers.
- [x] Callback resolves canonical account, denies unsupported/failed resolver, and carries canonical ID to JWT/session.
- [x] Exact-head CI [46386833941](https://github.com/anshumansukhija-design/Manticore/actions/runs/46386833941) passed on `65f4dc036432561cfb2ceabd1a0fca091a64aca0`.
- [ ] Readiness gate update, admin-enabled method setting, real credentials/callback domain, account recovery/rate limiting and browser sign-in remain pending.


## OAuth readiness gate — 2026-11-30
- [x] Google/Apple provider integration and canonical account mapping are wired; readiness checks required env names without leaking values.
- [x] Complete OAuth credentials make methods eligible for admin enablement; absent credentials block; phone/email OTP remain unavailable.
- [x] Exact-head CI [46387479942](https://github.com/anshumansukhija-design/Manticore/actions/runs/46387479942) passed on `debb4248f25a345d17c99f8ea4557b2cefad1888`.
- [ ] Persisted admin enablement, initial admin bootstrap, provider credentials/callback domain, login UI, recovery/rate limiting and private-route acceptance remain pending.


## MongoDB replica set test environment — 2026-11-30
- [x] Generated internal keyfile stored in Docker named volume, not repository; MongoDB reads it read-only with restrictive ownership/mode.
- [x] CI starts authenticated rs0, confirms health/primary, and runs MongoDB integration tests.
- [x] Exact-head CI [46389567526](https://github.com/anshumansukhija-design/Manticore/actions/runs/46389567526) passed on `80e9b011f170c4daff6f3d24a3fd4c1f15ddbc36`.
- [ ] Owner Codespace local startup/transaction test remains to be confirmed; do not reset existing volumes.


## Current account/RBAC loader — 2026-11-30
- [x] Auth.js session ID is only an account pointer; active canonical UserAccount and active AccessGrant records are reloaded server-side.
- [x] Cross-user, revoked, invalid-scope and malformed grants are excluded; role helper fails closed.
- [x] Exact-head CI [46390366050](https://github.com/anshumansukhija-design/Manticore/actions/runs/46390366050) passed on `2b303b70b16576505b95df5b2ab3682c1d96bc3a`.
- [ ] Initial admin bootstrap, grant mutation, route guards and browser auth remain pending.


## Auth method settings transaction/audit integration — 2026-11-30
- [x] Real local/CI MongoDB transaction test proves audit failure aborts settings mutation.
- [x] Success writes settings revision and exactly one audit record; stale revision fails without duplicate audit.
- [x] Integration test restricts to loopback `manticore_test` and cleans/restores fixtures.
- [x] Exact-head CI [46392189389](https://github.com/anshumansukhija-design/Manticore/actions/runs/46392189389) passed on `c61d985d6cde93e216230aa635f8fa11577fe754`.
- [ ] First-admin bootstrap, settings route/UI, provider credentials, enabled method and production transaction topology remain pending.


## First-admin OAuth bootstrap policy — 2026-11-30
- [x] Valid configured owner email + verified provider email exact match required.
- [x] Only Google/Apple allowed; admin state must be trusted and explicitly absent; unknown/present denied.
- [x] Exact-head CI [46394903746](https://github.com/anshumansukhija-design/Manticore/actions/runs/46394903746) passed on `f8e8bc03e23aaf37267326bbcc9d7d94332557bf`.
- [ ] OAuth callback integration, transaction-safe first-admin grant, initial method enablement, route/UI and owner acceptance remain pending.


## First-admin OAuth callback exception — 2026-11-30
- [x] Callback routes Google/Apple identities through the canonical resolver and forwards provider email-verification state.
- [x] First-admin exception requires configured owner email, verified provider email, exact normalized match and trusted absence of an active platform admin.
- [x] Callback does not create AccessGrant records or enable authentication methods.
- [x] Exact-head CI [46395383970](https://github.com/anshumansukhija-design/Manticore/actions/runs/46395383970) passed on `3ea02f55ba14c0aaae3b92d82968f368f361194b`.
- [ ] Transaction-safe initial admin grant + one readiness-approved OAuth method + immutable audit.
- [ ] Owner-run one-time command, login UI, private route protection and owner-side provider credential/browser verification.

## First-admin OAuth bootstrap service and owner command — 2026-11-30
- [x] Only the configured owner email can resolve; account must be active, email verified and linked to the selected persisted Google/Apple identity.
- [x] Existing active platform admin, unknown/missing owner, non-default/malformed settings and incomplete provider readiness fail closed.
- [x] Initial admin grant, exactly one OAuth method activation and audit event commit in one MongoDB transaction.
- [x] Audit insert failure rolls back the settings and grant; repeat invocation is denied.
- [x] Concurrent MongoDB integration test proves two attempts yield exactly one admin grant and one audit event.
- [x] CLI requires explicit provider and --confirm-first-admin-bootstrap; invalid/missing/extra arguments do not connect to DB.
- [x] Exact-head CI [46399965213](https://github.com/anshumansukhija-design/Manticore/actions/runs/46399965213) passed on 6d6894de26282cf53ad9ed9098a2d6dc7677670d.
- [ ] Owner configures private environment and OAuth provider callback URI, completes first verified sign-in, and explicitly runs the command.
- [ ] Public sign-in UI, protected routes, recovery, session revocation, OTP and production deployment acceptance remain pending.


## Consolidated authentication and whole-site QA baseline — 2026-12-01
- [x] Combined implementation CI [46647519535](https://github.com/anshumansukhija-design/Manticore/actions/runs/46647519535) passed on `1a258a049135346a174948b768c3a0b543b14a8b` (lint, model/unit, admin UI regression, loopback MongoDB integration, type-check, build).
- [x] Latest audited baseline CI [46652779743](https://github.com/anshumansukhija-design/Manticore/actions/runs/46652779743) success on `136452029bccc3f22ecf63664bb9d8f4dca88682`.
- [x] Tree and selected source inspected: protected admin shell/auth settings, Google step-up, readiness fail-closed, preview/history/rollback, partial public read catalogue and seller model/command foundations.
- [ ] Complete source-level auth security/integration review; test actual recovery/session revocation, provider-specific flows and abuse controls as applicable.
- [ ] Real provider/domain/credential acceptance, signed evidence, non-production controlled bootstrap and browser/accessibility verification; no methods activated and no live bootstrap authorized.
- [ ] All applicable §17 QA gates, §69 release/restore/incident evidence, cross-tenant and own-record negative tests, seller-to-customer order journey and live financial controls remain unverified.
- [ ] Domain-by-domain acceptance mapping for §§1–72 including all 31 admin modules, 30 dynamic storefront requirements and pilot/gated features. No percentage or production certification.
- Proactively consider visual/route regression, dependency/supply-chain checks and failure simulation within existing requirements. Add measurable tests under manifest-approved scope, not unapproved production policies.


## Callback cookie regression — 2026-12-01
- [x] Prior documentation head `f363e4fdd211034e7913dce3410d9d203fe87599` CI [46655212377](https://github.com/anshumansukhija-design/Manticore/actions/runs/46655212377) success.
- [ ] New code head `09a1443c9ed018baf1f0bdae21ce48d9f691f478`: observe exact-head CI for duplicate/malformed/oversized attempt-cookie denial and valid single-cookie flow.
- [ ] Before activation: verify public sign-in advertises only effectively enabled ready providers, recovery and session revocation, lockout prevention and provider freshness; existing all-disabled gate remains mandatory.


## Seller application submission — acceptance progress (2026-12-01)
- [x] Implementation and focused unit/integration tests authored; exact paths reviewed; test scripts registered at `990347d6bb3f1ef202ef4af317028be4b9fae144`.
- [ ] Observe successful exact-head lint, model/unit, MongoDB integration, typecheck, build and admin UI tests.
- [ ] Confirm actual loopback transaction rollback, concurrency, ownership and resubmission checks pass; before live use resolve account-revocation serialization, subsequent writer monotonic CAS, complete onboarding/approval/tenant isolation and provider/browser acceptance.
- [x] Previous auth correction and documentation CI 46657031309 / 46657257814 passed; no provider enabled.


## Requirements expansion QA delta — 2026-12-01
- [x] Seller submit/resubmit registration head `990347d6bb3f1ef202ef4af317028be4b9fae144` CI 46657778726 and previous documentation head `1e35648cc066c23dd4abda53d400deff15899e2f` CI 46658003665 succeeded. This is automated evidence only.
- [x] Canonical scope §§1–84 and 40 distinct new extension IDs registered; §47.9/§72 exclusions preserved, targeted wording corrections applied.
- [ ] Verify exact-head documentation CI and all changed paths. New extension acceptance criteria remain unevidenced until relevant implementation and checks.
- [ ] Apply QA-EXT-01/02/03 to critical flows; SEC-EXT-01–04 to security and identity; REG-EXT to approved market/category. Retain all 17 mandatory QA gates. No candidate feature or legal compliance certified by this documentation batch.


## Seller draft/read QA delta (2026-12-01)
- [x] Requirements expansion exact-head CI 46661335574 passed.
- [x] New seller create/read implementation and tests at `bb24a6469a932c2c964d4d064ce782d344295ba1`; changed scope verified.
- [ ] Observe exact-head CI 46662072889 result; test one active draft under concurrency, atomic audit rollback, safe latest read, ownership, reapplication denial and version history. Before live, verify actual deployed unique indexes, account/grant revocation ordering, complete draft editing/withdrawal/review/evidence/agreements and UI/accessibility/provider acceptance.


### Seller application edit/withdraw QA (2026-12-01)
Prior draft/read CI 46662072889 and documentation CI 46662294201 passed. New source head a8881340181e246e9b672960ac3af2c36f7b5634: unit and loopback integration cases added for ownership, input, state/token conflicts, concurrent edits/withdrawals, audit rollback and retained version/submission timestamp. Exact new CI verification outstanding until observed. Before live acceptance: concurrent revocation ordering, protected routes, review/verification/agreements and end-to-end browser/accessibility tests remain required.


### Seller review start — new internal acceptance (2026-12-01)
Source/test head `2a92d52a1ae488db6cfecfdbe7fbff0ce21edb86`. Written checks: canonical admin vs ordinary/support/revoked/scoped/foreign grant, inactive account, strict command, wrong state, missing target, stale CAS, monotonic token, audit failure rollback and real MongoDB concurrent applicant withdrawal vs administrator review (one winner, one audit). Exact-head CI not yet observed; do not mark passed until verified. Previous edit/withdraw CI 46663035872 success. Pre-live gaps remain as in MASTER_STATE, including concurrent revocation serialization; no exposed route or live activation.


### Seller non-approval decisions — internal acceptance (2026-12-01)
Source head `dcfec5dfa2d7b9669b6f37b1a3cf9d26adceb731`; written tests for strict input and no approval bypass, admin and direct self-review denial, invalid/stale state, atomic audit failure rollback, competing decisions, resubmission reason retention, safe applicant projection and absence of seller grants. Prior review-start CI 46663728939 success. New exact-head CI not yet observed. Free-text rationale is private, must exclude credentials/evidence documents/personal identifiers; enforce audit access/retention and safe applicant message contract before live exposure. No live routes or activation.


## SELLER-APPLICATION-ADMIN-READ-1 — verified

- Code head: c4fd8ae8124a842262bf89a781bf8e665f6510d3.
- CI 46698866216 completed successfully.
- Evidence: https://github.com/anshumansukhija-design/Manticore/actions/runs/46698866216
- Administrator-only internal queue and detail reads verified.
- Strict projection, bounded cursor pagination, authorization
  and private-draft exclusion.
- Local unit tests: 21 passed, zero failed.
- Production query-plan, privacy and live acceptance remain open.
- SEL-01 and SEL-EXT-01 remain partially implemented.
- Next: controlled applicant feedback, verification evidence
  and versioned agreements before approval.


## SELLER-APPLICATION-FEEDBACK-1 — automated verification

- Feedback foundation CI: 46699788892, success.
- Feedback workflow head:
  ee0d804bb5c45ab593b064d356a0f80bc3f2cd69.
- Workflow CI: 46700670830, success.
- 46 targeted local tests passed.
- Controlled correction requests, applicant-owned retrieval,
  atomic resubmission clearing and historical audit implemented.
- Existing private reviewer rationale remains restricted.
- Current feedback supports existing application fields only.
- Evidence requirements, protected UI/API, reviewer assignment,
  revocation ordering and operational acceptance remain open.
- SEL-01 and SEL-EXT-01 remain partially implemented.
- Next: SELLER-VERIFICATION-EVIDENCE-1.


## SELLER-VERIFICATION-EVIDENCE-1 — verified evaluator

- Source: 1f07cc9a0083c7080017e1b92101ed41b21bb1c8.
- CI 46701389534 completed successfully.
- Nine targeted evaluator tests passed locally.
- Market/entity scope, version binding, duplicate prevention,
  missing evidence, expiry and reverification implemented.
- Evaluator is not seller approval authorization.
- No authoritative policies or evidence providers activated.
- SEL-EXT-01 and §49.3 remain partial.
- Next: immutable policy identity and revision persistence.


## SELLER-VERIFICATION-POLICY-PERSISTENCE-1 — verified

- Code head: 15da6b750bcc39739cc30b27546b458623edf316.
- CI 46702292160 completed successfully.
- 18 targeted model/evaluator tests passed.
- Immutable candidate policy identities and revisions implemented.
- Unique market/entity and policy/revision indexes declared.
- Shared evaluator validation and append-only model safeguards.
- No effective or published policy exists by default.
- Database-level permissions and integration coverage remain open.
- SEL-EXT-01 and §49.3 remain partially implemented.
- Next: authorized transactional candidate policy management.


## SELLER-VERIFICATION-POLICY-MANAGEMENT-1 — verified

- Code head: 8a7b35260180b8aab862db35c9693efb08ad124f.
- CI 46702920384 completed successfully.
- 26 combined targeted local tests passed.
- Administrator-only candidate creation and revision service.
- Strict command, active-account and unscoped admin checks.
- Expected revision, immutable history and atomic audit.
- Candidate policies remain unpublished.
- Actual database concurrency and rollback verification
  remain outstanding until the integration batch passes.
- SEL-EXT-01 and §49.3 remain partially implemented.
- Next: SELLER-VERIFICATION-POLICY-INTEGRATION-1.


## SELLER-VERIFICATION-POLICY-INTEGRATION-1 — verified

- Head: 68a8bbb6364982a8c4b645a4be50cae5f177e555.
- CI 46703500337 completed successfully.
- 26 targeted local regression tests passed.
- Registered MongoDB integration coverage verifies candidate
  creation, concurrent revisions, authorization, rollback,
  immutable history and audit attribution.
- All policies remain unpublished.
- Database-level access restrictions, step-up and concurrent
  authorization revocation ordering remain pre-live gates.
- SEL-EXT-01 and §49.3 remain partial.
- Next: publication records and structural revision selection.


## SELLER-VERIFICATION-POLICY-PUBLICATION-1 — verified

- Head: f504c6d87a4c5e1f42c434774688b63d5cdb95d7.
- CI 46704190271 completed successfully.
- 37 combined targeted local tests passed.
- Append-only publication and withdrawal records implemented.
- Exact published revision selection and no withdrawal fallback.
- Approval reference alone does not establish authorization.
- No active publication writer exists.
- SEL-EXT-01 and §49.3 remain partially implemented.
- Next: approval evidence and revocation safeguards.


## SELLER-VERIFICATION-POLICY-APPROVAL-1 — verified

- Head: 8dbc2390978d8cc56491d9f56581a48496e8e908.
- CI 46704894415 completed successfully.
- 52 combined targeted local tests passed.
- Immutable approval and revocation evidence models.
- Exact revision binding, chronology, expiry, revocation
  and author/approver separation checks.
- Genuine governance approval remains unestablished.
- No live publication service or activation.
- SEL-EXT-01 and §49.3 remain partial.
- Next: transactional publication orchestration with a
  mandatory trusted authorization boundary.


## SELLER-VERIFICATION-POLICY-PUBLICATION-SERVICE-1 — verified

- Head: ee76db3ca54104fd3a73c0fc6ab13c27b16051a5.
- CI 46705691174 completed successfully.
- 63 combined targeted local tests passed.
- Transactional publication and withdrawal orchestration.
- Trusted authorization adapter is mandatory.
- Exact revision, approval, revocation and sequence checks.
- Publication and attributed audit share a transaction.
- Production authorization adapter remains unavailable.
- Genuine governance, action-specific step-up and concurrent
  revocation ordering remain outstanding.
- Publication-specific MongoDB integration coverage pending.
- SEL-EXT-01 and §49.3 remain partial.
- Next: effective-policy retrieval.


## SELLER-VERIFICATION-EFFECTIVE-POLICY-1 — verified

- Head: ca93579b838714fa500c1f8ec6d45fee0713ce2f.
- CI 46706486246 completed successfully.
- 74 combined targeted local tests passed.
- Database-backed exact published revision retrieval.
- Missing, withdrawn, expired and revoked policy denial.
- Mandatory trusted governance validator.
- Restricted policy snapshot without internal approval details.
- Production governance validator remains unavailable.
- Snapshot resolution is not seller approval authority.
- Concurrent revocation ordering remains outstanding.
- SEL-EXT-01 and §49.3 remain partially implemented.
- Next: publication and effective-policy integration testing.

Maintenance observation:
CI 46705691174 reported Node.js 20 deprecation warnings
for actions/checkout@v4 and actions/setup-node@v4.
Schedule workflow modernization as a separate verified batch.


## SELLER-VERIFICATION-PUBLICATION-INTEGRATION-1 — verified

- Head: 4006355ab1b8db58cf10d0a4b4c9c7bc02ec8c65.
- CI 46707174846 completed successfully.
- 74 combined targeted local regression tests passed.
- Publication and effective-policy MongoDB integration
  coverage registered and included in successful CI.
- Competing publication sequence protection.
- Publication and audit rollback coverage.
- Withdrawal, expiry, revocation and exact revision
  retrieval coverage using synthetic governance fixtures.
- Production authorization/governance adapters remain absent.
- Step-up and concurrent authorization revocation ordering
  remain mandatory pre-live acceptance gates.
- SEL-EXT-01 and §49.3 remain partially implemented.
- Next: seller verification subject and evidence lifecycle.


## SELLER-VERIFICATION-SUBJECT-1 — verified

- Head: 55da5ef1005efd23ed6071383fa03f247f9f0420.
- CI 46707923121 completed successfully.
- 87 combined targeted local tests passed.
- Immutable subject revisions with application/account
  linkage and market/entity scope.
- Restricted evaluator projection and stale evidence denial.
- Material identity revision lifecycle and transactional
  ownership enforcement remain outstanding.
- No live subject writer or seller approval.
- SEL-EXT-01 and §49.3 remain partial.
- Next: SELLER-VERIFICATION-EVIDENCE-PERSISTENCE-1.
- Prior evaluator batch identifier retained unchanged.


## SELLER-VERIFICATION-EVIDENCE-PERSISTENCE-1 — verified

- Head: 4823f2b2c94e8a422ebf00ba09f7c005bcb6230b.
- CI 46709187727 completed successfully.
- 105 combined targeted local tests passed.
- Immutable evidence submission and review records.
- Exact revision binding, controlled review decisions,
  replacement isolation, expiry and revocation checks.
- Protected asset/source/rationale references are opaque.
- Actual protected storage and authoritative evidence
  selection remain outstanding.
- SEL-EXT-01 and §49.3 remain partial.
- Next: transactional verification subject management.


## SELLER-VERIFICATION-SUBJECT-SERVICE-1 — verified

- Head: 586fcc5c5979d13bf31dd74175ac0a46c3587afb.
- CI 46710333302 completed successfully.
- Complete registered local model/server unit suite:
  437 passed, zero failures.
- Server-controlled application identity revisions.
- Transactional verification subject pointer advancement.
- Ownership and market authorization checks.
- Material identity changes invalidate prior subject context.
- Ordinary workflow changes preserve identity revision.
- Attributed subject creation audit.
- Production market authorization adapter remains absent.
- Subject-specific MongoDB integration coverage pending.
- Concurrent account revocation ordering remains outstanding.
- SEL-EXT-01 and §49.3 remain partial.

Maintenance observation:
Mongoose validateSync() deprecation warnings were
observed in the complete local model suite.
Modernize affected tests separately without changing
runtime validation behavior.

Next: subject lifecycle database integration.


## SELLER-VERIFICATION-SUBJECT-INTEGRATION-1 — verified

- Head: 811a481e8122bacf363fa04d8dce40a5eba3b491.
- CI 46711082383 completed successfully.
- 79 targeted local regression tests passed.
- Subject-specific MongoDB integration coverage passed.
- Pointer, subject and audit transaction rollback.
- Competing subject creation and ownership isolation.
- Material identity revision tracking through real services.
- Subject reuse after ordinary workflow changes.
- Market replacement and legacy initialization.
- Production market authorization and concurrent account
  revocation ordering remain outstanding.
- SEL-EXT-01 and §49.3 remain partial.
- Next: transactional evidence submission.


## SELLER-VERIFICATION-EVIDENCE-SUBMISSION-1 — verified

- Head: 63a81937cc56f2d1216a24787ed4a94e2e49271b.
- CI 46712099947 completed successfully.
- Complete registered model/server unit suite:
  453 passed, zero failures.
- 16 new evidence submission tests passed.
- Current subject and effective policy validation.
- Transaction-bound asset and governance adapters.
- Consecutive evidence revisions and pending replacement.
- Parent application concurrency and attributed audit.
- Production adapters and protected storage remain absent.
- Evidence-specific MongoDB integration remains pending.
- Concurrent authorization revocation ordering remains open.
- SEL-EXT-01 and §49.3 remain partial.
- Next: transactional evidence review and revocation.


## SELLER-VERIFICATION-EVIDENCE-REVIEW-1 — verified

- Head: 045dfbb92640984eeef076c8a26724b052eb0c12.
- CI 46713174719 completed successfully.
- Complete registered local model/server unit suite:
  473 passed, zero failures.
- 20 additional evidence review tests.
- Independent administrator authorization.
- Controlled acceptance, rejection and revocation.
- Current-record and expiry checks.
- Attributed transactional review history and audit.
- Protected storage and source validation adapters absent.
- Historical/post-approval revocation remains outstanding.
- Evidence workflow MongoDB integration remains pending.
- Concurrent authorization revocation ordering remains open.
- SEL-EXT-01 and §49.3 remain partial.
- Next: unified verification assessment.


## SELLER-VERIFICATION-ASSESSMENT-1 — verified

- Head: d7f5abc7248e18c6b0b4c06527c035bde91c0d89.
- CI 46714130739 completed successfully.
- Complete registered local model/server unit suite:
  491 passed, zero failures.
- 18 additional verification assessment tests.
- Current identity, subject, policy, evidence and review
  selection through trusted server repositories.
- Restricted applicant/admin assessment projection.
- Mandatory governance and evidence validity adapters.
- Time-sensitive policy and evidence expiry evaluation.
- Assessment is not seller approval authority.
- Actual protected storage, production authorization,
  historical review integrity and concurrent revocation
  ordering remain outstanding.
- SEL-EXT-01 and §49.3 remain partial.
- Next: connected evidence workflow database integration.


## SELLER-VERIFICATION-WORKFLOW-INTEGRATION-1 — verified

- Head: 41dbe57597054e0965e02ab5dee3e00622380012.
- CI 46714877707 completed successfully.
- 122 targeted local regression tests passed.
- Connected MongoDB verification workflow integration
  passed through full CI.
- Submission and review concurrency, rollback,
  replacement, assessment, withdrawal and revocation
  exercised with synthetic fixtures.
- No seller approval or access grant created.
- Production adapters, protected storage, historical
  verification integrity and concurrent authorization
  revocation ordering remain outstanding.
- SEL-EXT-01 and §49.3 remain partial.
- Next: versioned agreement and acceptance foundations.


## SELLER-AGREEMENTS-FOUNDATION-1 — verified

- Head: d072d4a66cb6ca705ea0cb2702cabd629f1c679d.
- CI 46715847354 completed successfully.
- Complete registered local model/server unit suite:
  504 passed, zero failures.
- 13 additional agreement foundation tests.
- Immutable versioned seller and fee-term bundles.
- Exact-version, identity and signer acceptance records.
- Structural acceptance matching and historical retention.
- Publication, actual content storage, genuine legal
  authority, notice delivery and acceptance services
  remain outstanding.
- No live agreement or fee rates approved.
- SEL-EXT-01 and FIN-EXT-02 remain partial.
- Next: governed agreement publication.


## SELLER-AGREEMENTS-PUBLICATION-1 — verified

- Head: bf132bd662b0865d1e1eb4f6b2cdc690f9edde40.
- CI 46717026747 completed successfully.
- Complete registered local model/server unit suite:
  528 passed, zero failures.
- 24 additional publication and resolution tests.
- Exact-version publication, increasing versions,
  independent administrator and withdrawal safeguards.
- Mandatory trusted governance validation.
- No live legal/commercial agreement or fee rate approved.
- Actual content storage, candidate management,
  acceptance, notice delivery, scheduling and production
  authorization remain outstanding.
- Concurrent revocation ordering remains a release gate.
- SEL-EXT-01 and FIN-EXT-02 remain partial.
- Next: candidate creation and bounded admin history.


## SELLER-AGREEMENTS-MANAGEMENT-1 — verified

- Head: 36a033ba5402e6214b6b06830957eae56c5dd55b.
- CI 46719223773 completed successfully.
- Complete registered model/server unit suite:
  545 passed, zero failures.
- Targeted agreement suite: 54 passed.
- 17 additional agreement management tests.
- Candidate creation, verified content fingerprints,
  consecutive versions and bounded admin history.
- Initial test fixture substring collision corrected
  using exact value and field allowlists.
- No security rule weakened.
- Production content storage, legal governance,
  acceptance, notice delivery and concurrent
  revocation safeguards remain outstanding.
- SEL-EXT-01 and FIN-EXT-02 remain partial.
- Next: secure agreement preparation and acceptance.


## SELLER-AGREEMENTS-ACCEPTANCE-1 — verified

- Head: 718c0c5cbb260f856726018f23dc786884cd2648.
- CI 46720664401 completed successfully.
- Complete registered model/server unit suite:
  560 passed, zero failures.
- Targeted agreement suite: 69 passed.
- 15 additional agreement preparation/acceptance tests.
- Exact effective agreement selection and independent
  content digest verification.
- Mandatory trusted presentation and signer adapters.
- Transactional acceptance, parent concurrency token
  and attributable audit.
- Bounded acceptance receipt.
- Production presentation storage, legal governance,
  notice delivery and concurrent revocation ordering
  remain outstanding.
- SEL-EXT-01 and FIN-EXT-02 remain partial.
- Next: connected agreement database integration.


## SELLER-AGREEMENTS-WORKFLOW-INTEGRATION-1 — verified

- Head: 62057182d07018abdb4f7c821c55f46d79aeca07.
- CI 46721568712 completed successfully.
- 69 targeted agreement regression tests passed locally.
- Previous full registered unit suite: 560 passed.
- Connected MongoDB agreement workflow CI passed.
- Candidate creation, publication, acceptance,
  rollback, concurrency, withdrawal and historical
  preservation tested with synthetic fixtures.
- No seller profile or access grant created.
- Genuine legal authority, protected storage,
  presentation evidence and concurrent revocation
  ordering remain release blockers.
- SEL-EXT-01 and FIN-EXT-02 remain partial.
- Next: visible seller application interface.

### ADMIN-SELLER-REVIEW-INTERFACE-1

- [x] Test permitted forms, required reason/confirmation, known corrections, rejected authority injection and cross-origin denial.
- [x] Run focused MongoDB seller review suite, including private drafts, cursor/order, authorization, missing-scope denial, concurrency and feedback privacy.
- [ ] Exercise the full authenticated HTTPS test workflow in a browser against the exact opted-in isolated database. No production activation.

### SELLER-ONBOARDING-CONNECTED-WORKFLOW-1

- [x] Verified predecessor CI at exact commit `2d401812d97ade5d6bf3049f6dcde4ae0ddaf558`.
- [x] Inspected the incompatible acceptance index on the reused synthetic database. Repeated the agreement workflow three times and ran all 21 MongoDB integration tests on a fresh isolated replica set.
- [x] Passed 572 registered unit/model tests, 16 UI tests, TypeScript, ESLint, a production build and scope/diff checks.
- [x] Exercised the full isolated draft, submission, correction, resubmission, renewed review, rejection and withdrawal/new-version path in authenticated HTTPS Chromium with canonical server authorization. Verified keyboard access to review detail and that private reviewer rationale stayed out of the applicant view.
- [x] Used HTTPS browser requests to verify stale-token recovery, duplicate submission denial, cross-origin denial and denial of a foreign application mutation. Checked administrator grant denial, empty and unavailable states, and applicant layout at 390, 768 and 1366 pixels.
- [ ] Verify operational evidence assessment, protected storage, governing authority, approved agreement presentation, signer authorization, material-change notices and concurrent revocation ordering before enabling seller approval.

### SELLER-VERIFICATION-AGREEMENTS-CONNECTED-1

- [x] Verified the predecessor commit and exact-head Actions result. Browser evidence for the predecessor was local.
- [x] Passed 572 registered unit/model tests, 16 UI tests and 22 MongoDB integration tests. The regular integration configuration verifies fail-closed behavior. The separate opted-in run verified the positive connected service path on an exact isolated loopback replica set. Targeted regressions, ESLint, TypeScript, the production build and exact-path diff checks passed.
- [x] Rejected a foreign market, arbitrary asset identifiers, foreign application mutations, a grant without explicit null scope, concurrent duplicate evidence writes, author self-publication and unconfirmed assent in the connected regression.
- [x] Completed the authenticated HTTPS Chromium journey for draft, subject, fixture evidence, independent publication, document fingerprints, explicit agreement acceptance, review, corrections and resubmission.
- [x] Verified expired and rejected sample replacement, stale agreement denial, historical acceptance and withdrawal, denied foreign and cross-site mutations, missing/revoked grants, mobile/tablet/desktop layouts and blocked final approval. Focused browser checks verified keyboard subject setup, wrong-market denial and serialization of simultaneous evidence mutations.
- [ ] Verify release-governed document retention, evidence acquisition, actual market and signer authority, material-change notices and authority revocation ordering before enabling approval.

### SELLER-APPROVAL-GOVERNANCE-1

- [x] Verified exact predecessor CI and distinguished independently reviewed automated evidence from local browser evidence.
- [x] Authenticated Chromium exercised both readiness views, verified reached test data requirements, and confirmed seller approval was still blocked. Also checked stale, replaced and withdrawn agreements, history and safe evidence corrections.
- [x] Passed 572 unit/model tests, 16 UI tests, 22 isolated MongoDB integration tests, the explicitly opted-in positive workspace regression, ESLint, TypeScript, production build and exact-path diff checks.
- [x] Tested append-only document saves, invalid chronology, corrupt acceptance or presentation, truncated history, incomplete and satisfied test-data readiness, inactive applicant and invalid administrator grants, self-approval blocking, stale identity, expired and revoked evidence, fixture profile uniqueness and non-public draft shop visibility.
- [x] Exercised a real agreement withdrawal racing a conditional fence claim, two competing claims, and rollback of publication plus the authority fence on audit failure.
- [ ] Before enabling approval, verify transactional revalidation and ordering with every governing revoker, action-bound step-up, real signer/notice authority, protected storage, atomic approval/profile/audit and public-visibility boundaries.

### SELLER-APPROVAL-AUTHORITY-COMPLETION-1

- [x] Verified the predecessor branch and exact-commit CI evidence.
- [x] Exercised persisted session and epoch binding, revoke-one, revoke-all, suspension and restoration, closed-account denial, proof expiration, replay and action/session/command substitution.
- [x] Exercised malformed platform scopes and grant fields, governed support removal, administrator recovery protection, unique policy-approval revocation, competing transactions and proof/state/audit rollback.
- [x] Authenticated HTTPS Chromium verified a persisted draft, authorized administration, denial of an identical revoked JWT and acceptance of a newly bound session.
- [x] Passed 23 targeted regressions, 572 registered unit/model tests, 16 UI tests, 23 clean-replica MongoDB integrations, two positive isolated cases, ESLint, TypeScript, production build and exact-path diff checks.
- [ ] Before approval activation, verify the new governed issuers, recoverable admin path, all remaining in-flight revocation writers, signer authority, material-change notice delivery, protected evidence and atomic approval/profile behavior.


## SELLER-APPROVAL-AUTHORITY-COMPLETION-1 — verified

- Head: e1b4b20421abdfed741ed77c6a81464dcdb4d45e.
- CI 46898814170: both jobs successful.
- 572 model/unit, 16 UI, 23 MongoDB integration
  and two positive isolated integration cases passed.
- Persistent session authority, governed revocation,
  action-bound proof consumption and transactional
  contention implemented.
- Production proof issuance, recovery acceptance,
  genuine signer authority, protected storage,
  governance and remaining in-flight authority
  enrollment are still release blockers.
- Seller approval and real role issuance remain blocked.
- Codex development credit exhausted; resume through
  ChatGPT and Codespaces on the same branch.
- Existing stash preserved.
- Earlier divergent branch is reference material only.
- Next: isolated seller dashboard and draft shops.


## SELLER-DASHBOARD-SHOP-MANAGEMENT-1A — locally verified

Baseline d27539d450a46ec6425faee55fbbfc2687eb0cf1.

Implementation commit ffd6034e76b747dfa04599071c00f173997c2878:
573 unit/model tests, 16 UI tests, lint, TypeScript
and production build passed in Codespaces.

At d27539d, the isolated Docker verification used
committed source and fresh disposable MongoDB replica
sets without the private development environment.

Standard integration: 24/24 passed.
Dedicated positive seller integration: 3/3 passed.
Total registered test executions: 616 passing.

The new private seller workspace positive case
verified actual fixture provisioning, owner isolation,
concurrent creation, multiple shops, stale updates,
search and session invalidation.

GitHub Actions remains unverified at this head.
Manual dispatch was denied with HTTP 403.
The development-branch push trigger is configured,
but a new workflow execution has not been observed.

Startup connection warnings recovered successfully.
Mongoose deprecation warnings remain technical debt.

No production database or external service used.
Working directory clean; prior stash preserved.

Next: SELLER-DASHBOARD-SHOP-MANAGEMENT-1B.


## SELLER-DASHBOARD-SHOP-MANAGEMENT-1B — locally verified

Implemented:
- Individual owner-scoped shop detail and editing.
- Connected private seller workspace navigation.
- Basic shop completion guidance.
- Compound ownership/status/pagination index.
- Foreign shop access denial.
- Transactional audit failure rollback regression.
- Bounded pagination regression.
- Public fixture exclusion despite corrupted status.
- Governed session revocation racing shop creation.

Verification:
- 573/573 registered unit and model tests passed.
- 16/16 registered UI tests passed.
- TypeScript and ESLint passed.
- Production build passed.
- Standard isolated MongoDB integration passed.
- Positive isolated seller workspace integration passed.

The first two database verification attempts failed
before test execution because of Docker snapshot
storage errors, including with caching disabled.

The reusable verification runner now bypasses
Docker image construction entirely. Archived staged
source and clean npm dependencies are placed in a
unique temporary Docker volume. Tests execute
against independent disposable loopback replicas
without access to the existing development database
or private environment.

Only temporary verification resources are removed.

The governed concurrency regression accepts either
valid serialized ordering. Deterministically forcing
both orderings remains additional test coverage.

Outstanding:
- Exact-head GitHub Actions verification.
- Authenticated browser acceptance.
- Full shop business information and protected media.
- Seller staff and scoped permissions.
- Genuine seller approval and lifecycle governance.
- Session metadata minimization.

No main merge, production database access, actual
seller approval, provider activation, role issuance
or public shop publication occurred.

Next:
SELLER-CATALOGUE-LISTING-MANAGEMENT-1.
