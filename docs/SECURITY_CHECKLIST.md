# Manticore — Security Checklist

Use this checklist during feature implementation and before pilot launch. Mark items only with evidence. Follow docs/SELF_REVIEW_PROTOCOL.md for every batch.

## Secrets and configuration
- [ ] Secrets stored only in local environment variables or hosting/provider secret vaults.
- [ ] No .env files, API keys, database URLs or credentials committed.
- [ ] Server-only variables are not exposed through NEXT_PUBLIC_.
- [ ] Environment configuration is validated at startup.
- [ ] Provider credentials are encrypted, masked after save, scoped and rotatable.
- [ ] Logs and admin UI never reveal full secrets or tokens.

## Authentication and authorization
- [ ] Authentication provider and session strategy documented.
- [ ] Every private route/action requires authentication.
- [ ] Seller resource access is scoped to authenticated seller.
- [ ] Customer cannot access another customer's profile/order.
- [ ] Admin permissions are checked server-side and least-privilege.
- [ ] Admin configuration actions use action/scope permissions.
- [ ] Unapproved shops/listings are not public.
- [ ] High-impact admin operations require confirmation/elevated permissions and audit.

## Input and API security
- [ ] All external input validated.
- [ ] Query/filter/sort fields are allowlisted.
- [ ] Raw database operators cannot be supplied by client or AI.
- [ ] Sensitive endpoints have rate limits and abuse controls.
- [ ] Errors do not reveal stack traces or private database details.
- [ ] Logs exclude secrets and unnecessary personal data.

## Media and uploads
- [ ] File type, size and content constraints validated.
- [ ] Uploads use signed/provider-controlled storage paths.
- [ ] User cannot overwrite another seller's assets.
- [ ] No executable uploads are served unsafely.
- [ ] Fonts/images require safe format, size and licensing review.

## Marketplace integrity
- [ ] Prices and totals recalculated server-side.
- [ ] Stock updates use concurrency-safe rules.
- [ ] Order item snapshots are immutable.
- [ ] Payment webhooks have signature verification and idempotency.
- [ ] Refund/payout permissions and audit records are enforced.
- [ ] Sponsored placements are disclosed and cannot bypass listing eligibility.
- [ ] Public shop/product directories enforce approval and market visibility.

## AI search
- [ ] AI output validated against strict schema.
- [ ] Only allowlisted filters reach search repository.
- [ ] AI cannot create records or alter prices/stock/orders.
- [ ] Prompt injection and malformed output tests exist.
- [ ] Conventional search fallback exists.

## Admin, content and integrations
- [ ] Homepage/theme/CMS drafts are validated before publishing.
- [ ] Published configuration is versioned and rollback is tested.
- [ ] No arbitrary untrusted script or CSS injection is permitted.
- [ ] OAuth/provider scopes are minimized and revocable.
- [ ] Webhooks are authenticated, idempotent and replay-resistant.
- [ ] Integration disconnect/revoke and credential rotation paths exist.
- [ ] Audit logs record actor, action, target, scope and time without secrets.

## Operations
- [ ] Database access least-privilege and TLS.
- [ ] Backups and restore procedure tested.
- [ ] Audit logs cover sensitive actions.
- [ ] Dependency and CI checks are maintained.
- [ ] Privacy, terms, seller policy, tax and legal review completed before public launch.
## Additional security requirements from complete roadmap

See `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 2, 10–17.
- [ ] Server-side RBAC and tenant/resource ownership checks on every private seller/customer/admin operation.
- [ ] Validate all request/query/form/env/AI payloads; allowlist sort/filter/provider/destination types.
- [ ] Rate-limit authentication, search/AI, uploads, checkout and sensitive admin endpoints.
- [ ] Validate upload MIME/size, safe filenames and storage access; do not trust extension alone.
- [ ] Prevent XSS/NoSQL injection; safely render user-generated content and restrict URL destinations.
- [ ] Encrypt integration credentials at rest, mask after save, support rotation/revocation; never expose secrets to client bundles or logs.
- [ ] OAuth scopes are least-privilege; consent-aware Google/Meta tracking and privacy by market.
- [ ] Verify payment webhook signatures and idempotency; protect replay/duplicate effects.
- [ ] Use transactions/atomic conditional updates to prevent oversell and double stock/payout operations.
- [ ] Audit privileged actions immutably; sensitive configuration is permissioned and reviewed.
- [ ] No arbitrary script/HTML/JS or unrestricted CSS injection through admin theme/menu configuration.
- [ ] Restricted products, seller verification, appeals and moderation controls are enforced server-side.

## Section 41 security additions — 2026-11-29

- [ ] Enforce server-side order/payment state transitions and actor/ownership permissions.
- [ ] Atomic stock reservation; reservation expiry and late-payment reconciliation cannot oversell.
- [ ] Verify webhook signatures, provider/event dedupe, replay protection and idempotency.
- [ ] Keep secrets server-side; validate env at startup; separate/rotate credentials by environment.
- [ ] Upload validation includes detected MIME/magic bytes, decoded pixel limits, ownership and quarantine; no unreviewed SVG/script execution.
- [ ] AI output uses strict schema/allowlist; reject arbitrary query fields/SQL and validate all IDs/attributes.
- [ ] Retention, export, account deletion/anonymization and consent propagation are documented by market.
- [ ] Audit privileged policy changes and finance/ads corrections; redact sensitive payloads.


## Wallet and financial integrity security — 2026-11-29

- [ ] Wallet balances cannot be set directly by client, seller or generic admin form; derive from posted ledger or reconciled materialized balance.
- [ ] Every money movement is append-only, balanced, immutable and linked to actor, reason, currency, idempotency key and source reference.
- [ ] Verify funding/payout/refund provider signatures and reconcile provider status; never credit from redirect/client claims.
- [ ] Enforce atomic sufficient-balance debit/reservation, concurrency controls, replay protection and duplicate/out-of-order event handling.
- [ ] Enforce customer ownership, seller scope, finance/admin RBAC, step-up authentication for sensitive actions and dual approval for configured high-risk adjustments.
- [ ] Separate cash-funded/withdrawable balances from promotional/non-cash credits; enforce eligibility, expiry, transfer and refund rules.
- [ ] Protect payout destination details; mask, encrypt and verify changes; apply payout holds and fraud/velocity/amount limits.
- [ ] Reconcile wallet liability, gateway collections, refunds, seller payable and payouts; alert on imbalance/unmatched events.
- [ ] No raw card PAN/CVV or bank credentials stored; use provider tokens/hosted payment collection.
- [ ] Legal, tax, accounting, licensing and provider approval completed for each market before enabling wallet funding, transfers or withdrawal.


## Section 44 platform security gates

- [ ] Seller tenant isolation tested across listings, SKU/inventory, orders, shop profile, staff, reports and payouts; cross-seller ID substitution denied.
- [ ] Customer privacy isolation tested across profile, address, cart, wishlist, orders, reviews and privacy/export requests.
- [ ] Admin RBAC, market/object scope, step-up/dual approval for sensitive finance/security actions and immutable audit are enforced server-side.
- [ ] KYC/document access is least-privilege, encrypted, retention-controlled and masked in support tools.
- [ ] Bulk import/actions validate every row, enforce ownership/permissions, are idempotent and safely report partial failures.
- [ ] Sandbox/live payment credentials, endpoints, webhook secrets and provider states are separated; no secret is returned to clients.
- [ ] Integration OAuth scopes are least-privilege; revoke/rotate and webhook verification are supported.
- [ ] Market activation blocks incomplete tax/legal/payment/shipping/privacy/translation/security readiness.
- [ ] Tax/FX/commission/payout rules are versioned and historical snapshots cannot be silently rewritten.
- [ ] Admin theme/content/media/SEO inputs are sanitized and cannot inject executable script or unsafe redirects.
- [ ] Logs, analytics, exports and support tools redact secrets and minimize personal data.
- [ ] Backups, restore, retention/deletion, incident response and security monitoring have tested operational controls.



## Section 45 security review additions

Before implementing Section 45 capabilities, include threat/risk review for product merge/recall traceability; price and quote tampering; fraud/risk case access; B2B organization/negotiated-price isolation; support-agent privilege boundaries; malicious bulk files and export/formula injection; environment/feature-flag and release controls; API credential scopes/rotation and webhook replay; backup/restore access and encryption; analytics/event PII leakage; seller offboarding/access revocation; and operational runbook/incident permissions. All high-risk actions require least privilege, validation, audit and safe recovery. Requirements only; no controls are claimed implemented.



## Section 46 security acceptance additions
Verify: menu visibility is not authorization; every server action checks role, scope and ownership; admin step-up/MFA and immutable reasoned audit for sensitive actions; protected KYC/media storage and upload quarantine; PII masking and controlled exports; seller and customer tenant isolation; seller cannot mark payments paid or alter balances; server-calculated pricing and verified provider payment; signed/idempotent webhooks; risk-case evidence access; ad labeling and organic ranking separation; OAuth least privilege/consent-aware tracking/credential rotation; no arbitrary CSS/JS configuration; typed secret-safe config; safe bulk file validation/formula-injection protection; localized privacy/retention and account deletion; private cache isolation; wallet double-entry/dual approval and legal gates. These are future acceptance controls, not claims of current coverage.


## Repository-wide acceptance evidence

Track the 16 mandatory QA/security gates and Section 46 security acceptance in `docs/REQUIREMENTS_TRACEABILITY.md`. A checkbox is not passed until a named test/evidence is recorded. Specifically retain server-side authorization independent of menus, tenant/customer isolation, protected KYC/media, payment webhook signature/replay/idempotency, no client-authoritative totals/balances, secret hygiene, typed configuration, rate limiting, and append-only audit. Requirements registration does not certify the current demo as production-secure.


## Section 47 security additions
- [ ] Customs/tax IDs and seller legal documents are encrypted/protected, access-scoped, redacted in logs and retention-controlled.
- [ ] Provider payment mandate/token handling follows provider/market rules; never store raw card credentials.
- [ ] Financial close locks are enforced server-side; reopen/adjustment is privileged, reasoned, dual-approved where policy requires and audited.
- [ ] IP claimant evidence is protected; moderation supports appeal/counter-notice and avoids irreversible action on unreviewed allegation alone.
- [ ] Support view-as is disabled by default; grants are step-up protected, ticketed, scope-limited, time-bound, bannered and audited per viewed/acted record.
- [ ] WAF/rate/bot controls protect auth, checkout, coupon, wallet and AI cost; lockout/challenge does not expose account existence or permit admin bypass without audit.
- [ ] Warehouse/location access is tenant-scoped; stock reservation/allocation is atomic; seller staff cannot cross role boundaries.
- [ ] Customer invoices/warranty documents and return evidence are private, order-authorized and protected against public URL enumeration.
- [ ] Carrier/fleet event authenticity, replay/idempotency and POD privacy are verified; client-side delivered state cannot mutate fulfillment.
- [ ] Data residency/processor transfer, retention and deletion are approved per market; secrets/credentials are never exposed in config UI/logs.


## Section 47.11 security controls
- [ ] Sanctions/export-control screening data and risk decisions are source/versioned, access-restricted and not exposed in public responses; AI is not the authoritative screening engine.
- [ ] Product safety certificates, lot/serial and recall evidence are protected and retained; recall notification targets are derived from verified purchase records.
- [ ] Chargeback evidence includes only necessary verified records, with deadlines, restricted access, secure provider submission and audited outcome/ledger linkage.
- [ ] Seller liability/insurance and statutory reporting documents are protected, market-scoped and retention-controlled.


## Section 48 security additions
- Enforce order-level MoR/actor snapshots; protect cross-border compliance evidence and fail closed on unknown lane/category restrictions.
- Protect seller reserves/payout decisions from self-approval, balance mutation and dispute bypass; audit hold/release.
- Validate bulk file type/size/encoding/row limits; prevent formula injection in exports, cross-tenant identifiers, mass assignment, duplicate jobs and partial-write corruption.
- Guest carts use opaque expiring tokens, session rotation, CSRF protection and safe account merge.
- Protect price/refund APIs from tampering, replay, coupon abuse, rounding manipulation and double refund using server-calculated snapshots and idempotency.
- Authenticate carrier events; validate provenance/replay/correction and package allocation.
- Support access is least-privilege, ticket-bound, masked, time-limited and separately audited for export/break-glass; exclude secrets/full payment/bank credentials.
- Detect credential stuffing/OTP abuse, coupon/checkout abuse, scraping and AI token/cost exhaustion; bound payloads/concurrency and use circuit breakers/fallback.
- Production migrations require least privilege, verified backup, staging rehearsal, immutable audit and tested rollback or forward-recovery.


## Section 48 review refinement security controls
- Cross-border landed-cost quotes are server-calculated, currency/FX provenance and expiry are captured, mandatory charges are not represented as zero when unknown, and changed quotes require buyer acknowledgement.
- Checkout uses idempotency and authenticated/deduplicated provider events; unknown payment outcomes are reconciled before retry, preventing double capture/refund and false paid state.
- Seller recovery for post-payout refunds uses authorized ledger entries, reserves or offsets with audit; no direct seller balance edits or blanket unrelated-fund holds.

## Section 49 security assurance controls
- [ ] Threat model covers identity/session, RBAC/tenant isolation, media, moderation, checkout/payments/webhooks, wallet/ledger/payout, integrations/secrets, AI abuse and sensitive data.
- [ ] Risk-based security testing is recorded; critical/high findings block release unless a time-limited accountable exception; fixes are retested.
- [ ] Dependency provenance/vulnerability monitoring has an owner; emergency patch, key rotation, containment and recovery runbooks are exercised.
- [ ] Incident response includes evidence preservation, containment, recovery, notification assessment and corrective actions with market-specific deadlines.
- [ ] Privacy export/deletion is verified, tenant-isolated, audited and propagated to relevant processors/derived systems under retention/backup policy.
- [ ] Applicable seller due diligence/screening uses approved sources, protected evidence, human review/escalation and revalidation; AI is not authoritative.
- [ ] Certificate evidence has scope/version/expiry/renewal/revocation controls; recall targets derive from verified order records.
- [ ] Search/AI evaluation data is privacy-safe; query logs minimize PII; model/provider changes cannot bypass deterministic eligibility or permissions.


## Current-domain security additions — Sections 65–66 (2026-11-29)
- [ ] Grievance/complaint records, attachments and internal investigation notes are role-scoped, minimized, encrypted as appropriate and audit-accessed; seller/customer cannot read another party's cases.
- [ ] Buyer-seller threads/attachments (if enabled) enforce tenant/order context, malware/type/size checks, abuse reporting/blocking, rate limits, retention and audited support access.
- [ ] Consent state gates analytics/advertising tags and data flows; withdrawal/re-consent is effective and auditable.
- [ ] Seller/product disclosure, sponsored-placement and price-history evidence cannot be falsified by seller/client/AI; order snapshots preserve displayed terms.
- [ ] Restricted-goods/sanctions decisions use approved sources and human review for ambiguous matches; AI output cannot authorize eligibility.
- [ ] Account recovery/session revocation/step-up, privacy request workflow, security incident/vulnerability response and applicable notification assessment have assigned owners and tested runbooks.
- [ ] Recall/unsafe-product workflow can pause offers and identify affected purchasers from authoritative order/lot records.


## Section 67 international security controls — acceptance requirements
- [ ] Market/lane screening uses approved authoritative sources, records source/version/time, reviewer, evidence, appeal and refresh; AI classification is not a decision source.
- [ ] Support access is ticket-bound, reason-coded, masked/read-only and least-privilege; view-as disabled by default. Approved elevation has step-up, scope, expiry, banner and immutable audit.
- [ ] No password, full card, bank credential or unmasked sensitive document exposure in support/admin UI, logs, exports or browser bundles.
- [ ] WAF/bot and actor/risk-aware rate limits cover credential stuffing, login, checkout, coupon enumeration, wallet funding/transfer, search/token costs, APIs/webhooks and scraping; allowlist exceptions are documented.
- [ ] Account-existence responses avoid enumeration; progressive challenge/lockout and abuse monitoring are tested.
- [ ] AI search has request/token/cost budget, timeout, schema/allowlist validation, prompt-injection tests, abuse detection and deterministic fallback.
- [ ] Buyer/seller message threads and attachments enforce tenant isolation, scanning/type/size controls, private access, reporting/moderation and retention.
- [ ] Consent purposes/vendors/channels are recorded; analytics/ads require applicable affirmative consent and respect suppression.
- [ ] IP claims, counterfeit/brand rights, counter-notice/appeal, repeat-infringer and recall/lot workflows protect evidence and affected parties.
- [ ] Payment unknown-outcome handling reconciles provider references before retry; idempotency and audit prevent duplicate capture/refund/payout.
- [ ] Migration/backfill uses least privilege, protected backups, sanitized staging, checkpoints and documented forward recovery.


## First-admin OAuth bootstrap — 2026-11-30
- [ ] Owner identity is selected only from server-side `MANTICORE_BOOTSTRAP_ADMIN_EMAIL` and must match an active canonical account with verified email and an existing Google/Apple AuthIdentity.
- [ ] Bootstrap must fail closed if any active platform-admin grant exists, if admin state is unknown, if provider readiness/credentials are incomplete, or if transaction/audit persistence fails.
- [ ] Initial AccessGrant, exactly one readiness-approved OAuth method activation and immutable audit event commit in one MongoDB transaction; a singleton revision compare-and-set serializes concurrent attempts.
- [ ] No public bootstrap route, client-supplied email/user/role, OTP activation, credential logging or repeatable admin-grant path is introduced.
- [ ] Owner-run command requires explicit provider selection and must not print secrets; production database transaction topology and provider console/callback setup remain deployment-owner gates.

## First-admin OAuth bootstrap — implementation status (2026-11-30)
- [x] Owner identity comes only from server-side MANTICORE_BOOTSTRAP_ADMIN_EMAIL; active canonical account, verified email and persisted selected provider identity are required.
- [x] Existing active platform-admin state blocks bootstrap; provider readiness and credential presence are checked server-side without returning secret values.
- [x] First admin grant, exactly one OAuth method enablement and audit event are atomic in MongoDB; singleton revision CAS serializes concurrent attempts.
- [x] Audit failure aborts the transaction; replay and concurrent invocation tests prevent duplicate active grants.
- [x] No public bootstrap endpoint, arbitrary user ID, client-supplied role, OTP enablement or secret logging is introduced; CLI requires an explicit confirmation flag.
- [ ] Owner must configure private secrets and complete verified provider sign-in before manually invoking the CLI.
- [ ] Production database topology, database-level least-privilege audit permissions, owner browser acceptance, route protection and recovery remain release gates.

### Connected isolated seller onboarding

Database-backed lifecycle actions require the existing explicit development opt-in, exact loopback test database, matching effective connection string, trusted HTTPS mutation origin and canonical owner/admin authorization. Missing platform grant scope is denied in the shared current-account loader. Existing service state and timestamp checks govern concurrency. The workflow exposes no approval, seller grants, provider activation, or live agreement acceptance.

### Connected synthetic verification and agreements

- Database-backed workspace operations require the explicit development opt-in, exact loopback test connection, matching effective connection and canonical persisted account. Mutations also require the configured HTTPS origin. Administration requires an exact null-scope platform grant. Existing services reject evidence self-review and an agreement author's attempt to publish their own revision.
- The fixture registry pins the reserved market, policy identity and revision, publication sequence and exact policy content. Sample choices resolve to server-derived scope-bound immutable identifiers. Review references are derived from the selected fixed test decision and exact evidence. Neither a submitted asset ID nor client-provided authority can establish evidence.
- Synthetic agreement publication and acceptance verify both fixed document digests and current synthetic scope. The browser also verifies received fingerprints. A persisted, expiring presentation and an explicit confirmation are necessary for assent. The record establishes issuance of the scoped payload and an attributed test acceptance. Genuine signer authority, proof of notice delivery and proof of comprehension require separate controls.
- Application compare-and-swap orders competing application, evidence and acceptance writes against the parent. Publication sequences order competing publications. Snapshot reads of accounts, access grants, policy approvals and agreement publication or withdrawal can still race writes to other records. Before activation, a revocation and every dependent mutation must both transactionally contend on or verify an up-to-date authority fence that the revoker advances. Cover account/grant revocation, policy approval revocation, agreement withdrawal or supersession, signer authority revocation and dependent seller approval in that protocol. The existing snapshot and application token alone cannot establish this ordering.

### Seller approval authority coverage

| Dependency | Ordering and remaining dependency |
|---|---|
| Verification policy publication or withdrawal | Default transactional writer advances the shared market/entity fence with its audit. |
| Agreement publication, supersession or withdrawal | Default transactional writer advances the same fence with its audit. A competing claim from an older snapshot fails after withdrawal commits. |
| Evidence decision or revocation and subject changes | Existing application compare-and-swap changes the parent document. Future approval must also write that exact document and revalidate inside its transaction. |
| Account suspension and server-session revocation | Canonical status is checked for readiness. There is no governed suspension/session revocation writer enrolled for approval. |
| Platform grant revocation | Active explicit BSON-null grants are checked. No governed grant-revocation writer participates in this fence. |
| Verification policy approval revocation | The resolver reads the append-only revocation model. No authoritative revocation writer participates in this fence. |
| Signer authority, notice delivery and evidence storage | Synthetic bindings provide test evidence only. Governing records, applicable notice delivery, protected storage and their invalidation ordering remain unavailable. |
| Approval step-up | Existing one-use step-up covers authentication-settings changes. Approval has no action-bound issuer or transactional consumption contract. |

Simultaneous claims from one fence revision cannot both win. This is a contention test for enrolled authority only. No approval operation consumes the partial fence or creates a seller profile, seller grant, or public shop.

### Governed authorization coverage

| Control | Transaction participation and activation status |
|---|---|
| Account suspension and revoke-all | The internal writer changes the account epoch through a revision CAS under the platform fence. Previously signed sessions fail after suspension and after restoration. The exact isolated gate is required. |
| Individual session revocation | A bound session must match the exact account and current epoch. Revocation is terminal in the writer. The Auth.js callback checks persisted status, expiry, epoch and revocation on subsequent requests. |
| Platform grant revocation | Exact scalar grant fields and BSON null scope, fresh action proof, independent decision and terminal CAS. Admin targets and bootstrap recovery remain protected when no eligible recovery method is available. |
| Verification approval revocation | Exact revision, independent actors, unique append-only revocation, market fence and audit. The effective resolver denies the revoked approval without falling back. |
| Publication, evidence and agreement | Existing publication writers and new approval revocation participate in the market fence. Evidence and acceptance writes contend there before the parent application CAS. CI exercises policy revocation racing an actual evidence submission. |
| Platform authority versus other seller actions | The governed and default auth-settings writers revalidate the persisted session under the shared platform fence. Existing synthetic seller routes check a live Auth.js binding at request entry. Their remaining in-flight platform/session boundaries need enrollment before live activation. |
| Step-up | Existing auth-settings challenge and issuer stay settings-only. The consumer binds action, digest, actor, hashed session, issuance horizon and one-time use. Other commands use isolated fixture proofs in tests. |
| Governance and seller approval | Genuine signer and notice authority, protected storage, external identity/session and recovery writers, and a governed issuer for new actions remain unavailable. Seller approval, profile issuance and public eligibility remain blocked. |

Platform contention is acquired before market/entity contention, then the application CAS. Initialization uses the unique fence key and conditional writes. The driver retries write conflicts. Duplicate initial writes, malformed counters and revision exhaustion fail closed. Failed audit writes roll back proof consumption, authority changes and fence claims.


## Private seller dashboard and draft workspace — 1A

Routes: /seller/dashboard and /seller/shop.

The interface is gated by the exact existing isolated
development test configuration and a persisted active
canonical session. No account or provider is enabled
by this implementation.

An explicitly provisioned fictional owner can edit a
draft profile, create multiple private shops, search
and paginate owned shops, and update their details.

The profile and shop models have immutable synthetic
workspace provenance. Synthetic fixtures remain draft
records. Public catalogue and listing eligibility add
explicit exclusion checks.

Fixture provisioning is an offline internal command
for existing active example.test accounts only.
No actual seller approval or access grant is issued.
Fixture slugs are generated by the server and stable.
Duplicate display names are allowed; slugs are unique.

Mutations contend on the platform authority fence,
recheck the persisted session and ownership, enforce
exact input schemas and expected timestamps, and
append audit records in the same transaction.

Registered automated integration coverage includes
gate denial, positive fixture provisioning, concurrent
creation, multi-shop ownership, foreign writes,
stale edit rejection, filtering and session denial.
The dedicated isolated CI job runs the positive case.

Full local registered unit tests, UI tests, lint,
TypeScript and build completed before staging.
Connected MongoDB verification and browser acceptance
are not claimed until independently verified.

Remaining work: individual detail navigation,
pagination stress tests, audit rollback injection,
actual governed revocation-versus-shop mutation races,
shop completion fields, public isolation coverage
across all future discovery paths, persistent
session metadata minimization and real owner
authorization after governed approval.

No fixture was automatically provisioned.
No test gate was automatically activated.
No production action was authorized.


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
