# Manticore — Architecture Decisions

This log records decisions and open choices. Update it when a decision changes; do not silently contradict it.

## ADR-001 — Modular monolith first
- Status: accepted
- Decision: build as a modular monolith using the existing Next.js application.
- Reason: simplest reliable starting point for a beginner-managed project; clearer testing and deployment than premature microservices.
- Revisit: only when measured scale or team boundaries require it.

## ADR-002 — AI is a query parser, not a source of product facts
- Status: accepted
- Decision: AI converts typed natural-language requests into a validated search intent/filter object. The database supplies all product/shop facts.
- Constraints: no AI-generated listing facts; allowlisted filters; validate structured output; fallback to conventional search.
- No OCR or text-to-speech.

## ADR-003 — TypeScript and Next.js App Router
- Status: accepted (existing foundation)
- Decision: continue the installed Next.js App Router + TypeScript + Tailwind CSS v4 stack.
- Reason: already installed and user verified lint, typecheck and production build.

## ADR-004 — MongoDB with Mongoose for the initial persistence layer
- Status: accepted as the initial project technology default under the owner's 2026-11-29 instruction to clear prerequisites and lead implementation.
- Decision: use MongoDB and Mongoose consistently for the first implementation, following the supplied roadmap and existing project specification. Local development uses the repository's MongoDB 8.0 Compose service. Production managed hosting (Atlas or another supported host), account, region, cost tier, backup/restore policy and production connection secret remain owner decisions before deployment.
- Reason: follows the owner-supplied roadmap and avoids blocking the first server foundation on a provider account. Model relationships, indexes, atomic operations and immutable financial event records explicitly; do not treat document storage as permission to weaken ledger/order invariants.
- Revisit only if a documented requirement or measured constraint shows this data-access choice cannot satisfy the system; do not mix ORM/ODM approaches casually.

## ADR-005 — Zod at runtime trust boundaries
- Status: accepted for the first server foundation.
- Decision: use Zod for runtime validation of environment configuration, route/API inputs and AI parser output.
- Reason: typed validation at trust boundaries; validation must run server-side before domain services.

## ADR-006 — Authentication methods and external providers
- Status: partially accepted; method catalogue owner-approved 2026-11-30, provider integrations staged.
- Decision: use Auth.js (ADR-014) with planned methods limited to Google OAuth, phone/SMS OTP, email OTP and Apple OAuth. Only authorized administrators decide which methods are enabled and offered.
- Explicitly excluded by owner instruction: email magic link, email/password, passkeys, Microsoft and Facebook. Do not restore without a new owner decision.
- Provider credentials, callbacks, verification/recovery, readiness, admin RBAC, audit and security tests remain required before activation.
- Use provider adapter boundaries so provider decisions do not leak into business logic.

## ADR-007 — Small verified batches
- Status: accepted
- Decision: generate at most 1–3 files per batch, only exact manifest-approved paths; user runs terminal commands and reports actual results.
- Never mark tests or files verified without evidence.

## ADR-008 — Homepage-led discovery
- Status: accepted (owner-confirmed 2026-11-29)
- Decision: the homepage is the primary discovery experience. Do not create redundant top-level Discover or Products pages merely to duplicate homepage product/category grids.
- Required: complete catalogue and all eligible active shops remain accessible through search and directories; category/shop/product destinations exist when needed for a distinct customer task.
- Rationale: navigation should represent customer tasks, not page count.

## ADR-009 — Admin as marketplace control center
- Status: accepted (product direction; implementation staged)
- Decision: build admin as modular, permission-based operational control over homepage/content, theme, navigation, taxonomy, catalogue, shops/sellers, customers, orders, finance, shipping, promotions, ads, search, integrations, markets, analytics, support, trust/safety and platform health.
- Constraint: configuration is validated, audited, versioned/rollback-capable where appropriate; high-impact actions require elevated access and explicit confirmation.

## ADR-010 — Separate marketplace identities and offers
- Status: accepted as modeling requirement; exact schema pending DATA_MODEL review
- Decision: distinguish seller, shop, business profile, brand, product and seller-specific listing/offer. Do not assume one seller has one shop or a product has only one offer.

## ADR-011 — International markets are operationally gated
- Status: accepted (product direction)
- Decision: support localization and market-specific currency, tax, payments, shipping, seller eligibility, product restrictions and policies in the architecture. Activate a market only after its readiness checklist is completed.
- Constraint: a locale/currency selector alone is not proof of international readiness.
## ADR — Owner product and engineering constraints (2026-11-29)

- Modular monolith first; no premature microservices.
- Use strict layer boundaries and feature service contracts described in `ARCHITECTURE.md` and the owner requirements supplement.
- AI scope is typed text intent parsing to validated search filters only; no OCR, voice/TTS or generated catalogue facts.
- The target roadmap recommends MongoDB Atlas/Mongoose, Zod, an explicitly selected Auth.js/provider, cloud object storage, unit/integration tests and Playwright. These are not automatically installed/approved by this ADR; verify actual current versions and approve each dependency/decision before its stage.
- Target experience/admin configuration must be data-driven, validated, permissioned, versioned and audited. Integrations must use official APIs/OAuth where available, secret storage, least privilege and consent-aware tracking.
- Stage numbering differs between the supplied Markdown and PDF. The current manifest controls scheduling; map stages by dependency and capability, never silently renumber existing milestones.

## ADR-012 — Requirements ledger is not implementation authority (2026-11-29)

- Decision: `docs/REQUIREMENTS_TRACEABILITY.md` is the cross-domain acceptance/evidence index for Sections 1–66.
- It does not supersede `PROJECT_MANIFEST.md` exact-path authority, dependency order, architecture decisions, or owner approval gates.
- Status labels distinguish requirements recorded, demo-only partial behavior, implementation, and evidence-verified behavior.
- Rationale: prevent a broad requirements inventory from being mistaken for approval to generate a large batch or a claim that production capabilities exist.


## Section 47 decisions to record before dependent implementation
Add decision records for: launch market/legal marketplace role; DDP vs recipient-paid import charges and named Incoterm/version per lane; importer of record/HS-code and customs document responsibility; cross-border return destination/returnless threshold/payer; regional payment/provider capability and recurring mandate rules; country address/tax-ID schema/provider; data residency/transfer; period calendar/close approvers/reopen adjustment; IP/counter-notice/repeat infringer/recall owner; support elevation/consent/session TTL; WAF/rate/AI budgets; warehouse allocation; carrier labels/manifests/RTO/POD/ETA; seller role matrix; invoice/tax responsibility; customer exchange/dispute/notification controls; pilot scope and acceptance. Section 47.10 is the source checklist; do not decide by implementation defaults.


## Section 47 decisions to record before dependent implementation
Add decision records for: launch market/legal marketplace role; DDP vs recipient-paid import charges and named Incoterm/version per lane; importer of record/HS-code and customs document responsibility; cross-border return destination/returnless threshold/payer; regional payment/provider capability and recurring mandate rules; country address/tax-ID schema/provider; data residency/transfer; period calendar/close approvers/reopen adjustment; IP/counter-notice/repeat infringer/recall owner; support elevation/consent/session TTL; WAF/rate/AI budgets; warehouse allocation; carrier labels/manifests/RTO/POD/ETA; seller role matrix; invoice/tax responsibility; customer exchange/dispute/notification controls; pilot scope and acceptance. Section 47.10 is the source checklist; do not decide by implementation defaults.


## Section 47.11 owner decisions
Before launch, record approved export/sanctions/restricted-party data source and screening stage; product safety certification/lot trace and seller liability/insurance policy; consumer disclosure/paid-ranking/total-price/rights review per market; chargeback evidence owner, deadline calendar and reserve/accounting policy; seller statutory reporting obligations and filing owner. Do not choose legal rules or screening providers in code.


## Section 48 architecture constraints
- Persist seller/MoR/tax/invoice responsibility as immutable order snapshots.
- Separate customer order, seller suborder and shipment/package lifecycles; represent partial delivery by package and quantity.
- Keep vacation pause distinct from policy suspension; reserves affect payout eligibility, not editable balances.
- Bulk changes are staged/idempotent with validation and concurrency versions; checkout revalidates server-side.
- Pricing/refund calculation is deterministic, versioned and line-allocation based; legal tax ordering is market-configured.
- Support access is ticket-scoped/masked/audited; AI and bulk endpoints are quota/circuit-breaker bounded.
- Migrations use compatibility and documented rollback or forward-recovery; no destructive change without verified backup and rehearsal.


## Section 48 review refinement — decisions still open
No provider, transaction sequence, Incoterm, importer-of-record role, duty calculator, FX source, quote lifetime or seller recovery policy is selected by Section 48. Before implementation, document per-market/provider choices for order/reservation/authorization/capture sequencing, compensation behavior, durable event processing and refund recovery after payout. Preserve exact delivery rule/version/named place and quote snapshot as immutable order evidence.

## Section 49 decisions required before high-risk activation
Record market/provider decisions for security testing scope/cadence and remediation SLAs; incident roles/notification escalation; privacy rights/deadlines and processor/transfer mechanisms; seller due-diligence/beneficial-owner and applicable screening sources; certificate categories/authorities/expiry policy and recall owner; AI/search evaluation dataset/metrics/approved thresholds and index freshness objective; accessibility audit scope; and accountable release/operations owners. Decisions must be scoped, dated, evidence-linked and reviewed. Section 49 does not select vendors, impose universal legal duties or authorize implementation.


## Sections 65–66 architecture decision register — no selections made (2026-11-29)
The requirements audit does not select providers, legal roles, market contacts, NCH API/integration method, screening vendor/source, PWA scope, messaging staffing, complaint SLA beyond applicable law, data retention periods, seller score thresholds or automated risk decisions. Record owner, market, rationale, evidence, cost, migration/rollback and approval before dependent implementation. Statutory/safety applicability cannot be waived by leaving a product preference undecided.


## ADR-013 — Reproducible local development environment (2026-11-29)
- Status: accepted and implemented as repository bootstrap.
- Decision: pin the development runtime with `.nvmrc` (Node 24 LTS); provide a local MongoDB 8.0 service through `compose.yaml` and a clearly development-only `.env.example`; bind the database port to loopback and persist data in a named volume.
- CI reads the same runtime pin and validates Compose configuration before npm install/lint/typecheck/build.
- Security: `.env` is ignored; the example credentials are only for the local container and must never be used in production or committed as real credentials. Production secrets remain in the deployment secret manager.


## International market and finance architecture decisions — 2026-11-29
- Phase 1 is one approved market/entity/language/currency pilot; Phase 2/gated scope is explicitly described in canonical Sections 47.9 and 67.1. No production market/provider/legal/finance activation without recorded owner approval.
- Market eligibility, consumer disclosure, address schema, tax/payment/shipping capability, sanctions/export screening and consent are versioned, evidence-backed services; AI is not an authority for legal or restricted-product decisions.
- Financial periods lock; immutable ledger/journal records are corrected by approved compensating entries. Capture, settlement, payout and refund remain distinct.
- Seller warehouse/location inventory is ledgered and reservation-aware; carrier label, acceptance, pickup, delivery and RTO inspection are separate evidence events.
- Unknown payment outcomes require provider lookup/reconciliation before retry; no duplicate capture/refund or unsafe stock release.
- Cross-border quote and order snapshots include exact Incoterm rule/edition/named place, importer responsibility, itemized landed cost and quote validity/acknowledgement.
- Migration strategy is expand/contract with checkpointed idempotent backfill and forward-fix recovery where destructive rollback is unsafe.


## ADR-014 — Auth.js authentication framework (2026-11-30)
- Status: accepted by owner in response to the proposed Auth.js default.
- Decision: use Auth.js / NextAuth.js for the Next.js App Router authentication integration. The official installation guidance currently uses `next-auth@beta`; pin the exact resolved version in the lockfile and verify compatibility in CI before adoption.
- This selects the authentication framework only. It does not select Google/GitHub/social login, SMTP/email vendor, production secrets, or enable production authentication.
- Customer accounts start with the least-privileged customer role. Seller and administrator privileges are granted only by controlled server-side workflows; never accept role values from client registration or session input.
- Sessions, password/email verification, recovery, rate limiting, account lockout, CSRF, audit events and seller/admin access are separate acceptance requirements. Do not expose private dashboards until authorization is enforced server-side and tested.
- Existing Mongoose models remain the source of business data. Avoid introducing a second database abstraction or duplicating MongoDB connection pools without an explicit architecture review.

## ADR-006 — Authentication and external providers (owner decision update, 2026-11-30)
- Status: authentication framework and multi-method direction accepted; individual provider integrations remain staged.
- Auth framework: Auth.js / NextAuth.js (see ADR-014).
- Owner decision: support Google, phone/mobile OTP and other common methods through provider adapters; only authorized administrators control which methods are enabled/offered. Customers choose only from the admin-enabled list.
- Candidate catalogue: Google OAuth; SMS phone OTP; email magic link/email OTP; verified email/password; passkeys/WebAuthn; optional Apple/Microsoft/Facebook OAuth; WhatsApp OTP only after provider, consent and compliance review.
- Admin method controls must be server-RBAC protected, audited, validated, readiness-aware and rollbackable. Admins cannot enter raw provider secrets into ordinary settings. Credentials belong in deployment secrets/secure provider configuration.
- A provider is not available merely because it appears in the catalogue. Require verified callback/domain, credentials, email/SMS delivery, verification/recovery, rate limits, abuse monitoring, outage behavior and tests before enabling it.
- Canonical UserAccount linking must use stable provider subject and verified contact rules; never silently merge on unverified email/phone. Authentication does not grant seller/admin roles.
- This decision authorizes documentation and architecture planning only. Provider packages, integrations, credentials, admin UI, account linking endpoints and production activation require exact manifest paths and independent test evidence.

## Isolated seller verification and agreement workspace

The opt-in development workspace uses one reserved fictional market, scope-bound evidence fixtures and immutable synthetic documents. Existing seller services remain the authority for lifecycle, revision checks, canonical roles and transactional audit. Agreement presentation issuance records the exact authenticated context and expires separately from the immutable acceptance. Applicant assent uses its own affirmative mutation. Release authorization, protected storage, live signer evidence, material-change notices and cross-record revocation ordering require separate governed implementation.

## Governed seller readiness and authority contention

Evaluate the authorized application, verification and exact agreement acceptance in one transaction snapshot. Independent current matching uses the full canonical acceptance contract and attributable presentation. Bounded receipt history is a separate projection. Issuance establishes an expiring synthetic presentation binding. Affirmative acceptance remains its own transaction.

Use one monotonic write fence per market and seller type. The agreement and verification publication repositories advance it in the same transaction as the publication and audit. A future approval must re-evaluate its evidence inside its own transaction, conditionally advance the observed fence revision and contend on the application document using its current concurrency token. This can order the enrolled publication writers and an actual dependent transaction. Blocking approval until the other authoritative writers are enrolled prevents a partial fence from becoming approval authority.

## Persisted Auth.js sessions and governed invalidation ordering

Keep Auth.js as the credential and identity boundary. Fresh canonical provider login registers a hashed session binding with an absolute expiry and the account's current session epoch. Auth.js validates that record and the canonical account on protected session resolution. Routine JWT refresh cannot register or extend the absolute lifetime. Tokens without a registered binding require a fresh login.

Use the existing fence storage for a separate platform-authority singleton. Governed writers and the default authentication-settings writer claim it before reading active accounts, grants or bound sessions. Recovery checks are protected by the same platform contention because concurrent removals affect a shared administrator set. Policy approval revocation claims the market/entity fence after platform contention. Evidence submission, evidence decisions and agreement acceptance contend on that market/entity fence before the application CAS. This is the required acquisition order for a future approval transaction.
