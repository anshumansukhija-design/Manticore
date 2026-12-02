# Manticore — API Contracts (Initial Conventions)

No API endpoints are implemented by this document. Feature-specific routes are added to the manifest only when the supporting service is ready. The Marketplace Product & Operations Blueprint defines product behavior; this document defines API boundary conventions.

## General conventions
- Use Next.js App Router route handlers/server actions where appropriate.
- Prefer resource-oriented paths and explicit HTTP methods.
- Validate request parameters, body data, headers and query filters at server boundaries.
- Return consistent JSON success/error envelopes; never expose stack traces, database internals or secrets.
- Use correct HTTP status codes and safe error messages.
- Authenticate private endpoints and authorize every object-level operation server-side.
- Apply rate limits to authentication, search abuse, uploads, checkout and sensitive mutations.
- Paginate collection endpoints; cap page size and use stable ordering/cursors.
- Use allowlists for filter/sort fields; never accept raw database query operators from clients.
- Use idempotency keys for order/payment/financial operations where appropriate.
- Log sensitive operations safely, excluding credentials and unnecessary personal data.
- Public endpoints must apply market, approval, active status and visibility rules.

## Proposed response shapes
Success:
```json
{ "data": {}, "meta": {} }
```
Error:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "The request could not be processed.", "requestId": "..." } }
```
Exact schemas are defined and tested per endpoint.

## Public discovery API families (future)
- Homepage/experience: retrieve published, validated homepage layout for a market/locale.
- Categories: retrieve visible taxonomy, category children and category attribute/filter metadata.
- Product search: query, category, typed attributes, brand, price/currency, market, sort and pagination.
- Product detail: public product plus eligible seller offers, variants and policy details.
- Shops: complete approved/active shop directory with search, filters and pagination.
- Shop detail: public shop profile, catalogue, policies and eligible offers.
- Brands/businesses: public directory/detail where product requirements support them.
- Offers/campaigns: active, eligible promotions with actual terms and schedule.
- Search suggestions: grounded query suggestions/autocomplete, with rate limits and no private data.

## Customer and seller API families (future)
- Account/profile, address, preferences and privacy requests.
- Wishlist/recently viewed.
- Seller application, verification status and shop management.
- Seller catalogue/listings, inventory movements and bulk import/export.
- Seller order fulfillment, returns, reports and financial statements.
- Cart, checkout, order tracking, payment status, returns/refunds and support.

## Admin API families (future)
- Homepage/content/theme/navigation drafts, preview, publish, version and rollback.
- Taxonomy/category attributes and catalogue moderation.
- Seller/shop/business approval and moderation.
- Orders, inventory exceptions, payments/refunds/settlements with elevated permission.
- Promotions, ad campaigns, placement configuration and reports.
- Search synonyms/ranking and AI parser settings.
- Integration connect/disconnect/configure/test/health/sync.
- Market/localization/tax/shipping/policy configuration.
- Users/roles/permissions, audit logs, system health and exports.

Admin APIs must not be exposed through public routes. Use explicit role/action permissions, scope checks, audit records and confirmation/idempotency for high-impact mutations.

## Search contract principles
- Query length, page size and filters are bounded.
- Sorting fields are allowlisted.
- Public results exclude inactive/unapproved listings and shops.
- Search response contains database-backed product/listing/shop values.
- AI search returns validated intent and executes through the regular search service.
- Search may return no results; do not synthesize products or availability.
## Additional future service/API contracts

See `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 6, 10–15.

- Category browse endpoints must return active taxonomy hierarchy and category-specific validated attributes; search results must apply public eligibility and market filters.
- Shop directory/storefront contracts must include only approved, active, public shops and supported searchable facets; featured shops are a separate curated result, not the full directory.
- Homepage and menu configuration must validate supported section/item types and destination IDs; publication must reject broken, unauthorized or ineligible destinations.
- Theme/font uploads require validated file types, size, licensing acknowledgement and safe storage; never accept arbitrary executable CSS/JS as a theme setting.
- Integration contracts must define provider, OAuth/scopes, connection state, test/health, sync/log, disconnect/revoke and secret rotation without returning secrets.
- Advertising contracts must clearly mark sponsored placements, enforce budgets/schedules/eligibility and separate sponsored from organic ranking.
- Payments, refunds, payouts and live-mode activation require role checks, idempotency, signed webhooks, audit logs and explicit operational/legal approval.
- Market activation contracts must validate required market capabilities and block incomplete markets.

## Section 41 contract requirements — 2026-11-29

Before commerce implementation, define explicit order/payment/fulfillment/refund transition contracts and permitted actors; provider webhook signature, event deduplication, out-of-order handling and idempotency; late payment after reservation expiry; line-level partial refund and settlement; campaign charge model and eligibility; strict AI search intent schema and fallback; upload intent/media states; locale fallback; and cart/checkout revalidation on price, stock, listing or market changes. Responses must use consistent errors and never trust client status/price/stock. Production decisions remain owner/market/provider approved.


## Transition actor matrix — 2026-11-29

API handlers must expose supported lifecycle actions (request-cancel, accept/reject, fulfill, mark/reconcile delivery, request/approve/reject return, issue refund, schedule/reconcile payout) rather than allowing direct status mutation. Enforce the Section 42 actor/precondition matrix server-side, return conflict errors for invalid transitions, and record reason/evidence/idempotency/audit. Aggregate order state derives from lines/fulfillment groups; admin changes use compensating actions/ledger entries.


## Wallet API contract requirements — 2026-11-29

Future API families: customer wallet summary/history/detail; provider-backed funding intent and verified webhook; wallet debit reservation/commit/release for checkout; split-tender payment orchestration; tender-aware refund allocation/credit; seller earnings/statement; payout request/status/history; finance ledger/reconciliation/exception operations; and permissioned wallet freeze/limits/manual adjustment actions.

Contracts must use integer minor units and explicit currency; require authentication, ownership/RBAC, validated market/transaction eligibility, idempotency keys and audit; return safe masked references only. Client-provided balance/payment success is never trusted. Posted entries cannot be edited/deleted; use compensating transactions. Manual adjustments require dedicated finance authorization, reason/reference and approval controls. API implementation is blocked until approved ledger/state transitions, provider contracts, legal/accounting rules and exact manifest paths exist.


## Section 44 API coverage — platform capability inventory

Future API families must cover the Section 44 Admin, Seller, Customer and international modules, including: admin overview/configuration preview-publish-rollback, taxonomy/attribute/brand/catalogue moderation and bulk import, seller KYC/shop/staff/listings/inventory/orders/settlements, customer account/privacy/orders/wishlist/cart, category/shop/business directory and product/offer/variant discovery, checkout/payment/refund/shipping/return, promotion/advertising/search administration, reviews/content/SEO/media, integrations health/sync/revoke/webhook config, analytics/reports/support/notifications, market/locale/currency/tax policy, RBAC/audit/platform health, and wallet/finance operations.

Every mutation requires server-side authentication, role plus object/tenant/market authorization, validated state transition, idempotency where repeatable, consistent typed errors, audit/correlation IDs and rate limits. Bulk endpoints require row-level outcomes. Do not expose provider secrets or permit client-controlled status, price, stock, tenant or balance fields. This registers API coverage targets; route implementations are not claimed.



## Section 45 API contract follow-up

Section 45 additionally requires contracts for controlled product merge/split and recall workflows; price validation/history; B2B RFQ/quote/PO; support cases and SLA escalation; bulk import/export job creation/status/error reports; versioned configuration/feature flags; API compatibility/deprecation; webhook delivery/replay/dead-letter controls; operational health/incident endpoints; and seller offboarding. Define typed errors, scope/ownership checks, pagination, idempotency, audit and redaction per contract. This is planned contract coverage, not implemented endpoints.



## Section 46 API acceptance refinements
Every Admin module action must map to a real typed contract with server-side permission/ownership checks, defined states/errors and audit requirements. Specifically specify APIs for homepage/theme/menu draft-preview-validation-publish-rollback; taxonomy tree impact/slug redirects; seller KYC/appeal and protected documents; customer privacy/export; separate order/payment/fulfillment/return/settlement actions; stock adjustment/reservation/reconciliation; server-calculated checkout; verified payment/webhook/reconciliation; effective-dated commissions and payout holds; promotion/ad eligibility and billing; AI intent validation and deterministic search; integration OAuth scopes/health/revoke/rotate; support SLA cases; market activation; typed config/version/rollback; bulk jobs with dry-run/row reports; customer/seller wallet transaction history and ledger-backed actions. No client-provided state, totals, balances, role or provider redirect may be authoritative.


## Requirements traceability update — 2026-11-29

`docs/REQUIREMENTS_TRACEABILITY.md` maps the Section 46 Admin/Seller/Customer/International/API foundation requirements to acceptance evidence. API implementation must enforce server-side actor, role, ownership, schema, eligibility and idempotency checks; expose permitted lifecycle commands rather than arbitrary status/balance updates; and record correlation/audit evidence. No API endpoint is implemented merely by being listed in the ledger.


## Section 47 API contract requirements
- Market/customs quote APIs return lane, Incoterm/version, import-charge mode, importer responsibility, included/excluded components, currency, estimate/guarantee flag, quote expiry/provider source; never accept client-calculated landed total as authoritative.
- Customs document endpoints are order/line-snapshot bound, role/market scoped, versioned and audited; seller-entered HS/origin fields require validation/review state.
- Financial close/reconciliation endpoints enforce period state, role/dual approval, idempotent batch import/matching and compensating-entry correction; closed-period mutation is rejected.
- IP notice/appeal/recall APIs validate claimant/evidence, scope, deadlines and notification/audit; allegations alone do not auto-apply final penalties.
- Support session grant/revoke APIs require ticket, reason, target, scope, step-up, expiry and immutable access logs; no unbounded impersonation token.
- Country address/tax-ID validation APIs are schema/version/provider aware and return field-level correction results without leaking sensitive values.
- Carrier/fleet event APIs authenticate source, verify signature where available, normalize event codes, enforce replay/idempotency and reject client-spoofed delivery/POD.


## Section 47.11 API contract requirements
- Screening adapter must return source/version, timestamp and reviewable outcome; public APIs must not reveal sensitive risk signals. No client or AI decision is authoritative.
- Product safety/recall endpoints scope by market/product/variant/lot, validate evidence, create affected-order notification jobs and audit acknowledgements.
- Marketplace disclosure endpoints return effective localized policy/disclosure versions; checkout and listing render required market disclosures server-authoritatively.
- Chargeback endpoints enforce provider deadlines, evidence access, submission idempotency and outcome-to-ledger linkage; seller statutory report endpoints are role/market scoped and audited.


## Section 48 API implications (requirements only)
Future contracts must define actor, authorization and idempotency for export/remittance evidence, lane eligibility, seller hold/release and vacation pause, staged bulk import/preview/commit/report, cart merge, price/stock conflict and reconfirmation, promotion quote/partial refund allocation, alert opt-out, package tracking/partial delivery, address correction/RTO/claims/inspection, scoped support/export, abuse quotas/circuit-breaker response and migration/recovery. Never accept client-authoritative price, tax, payout, inventory, carrier or compliance status. No endpoint paths are authorized by this update.


## Section 48 review refinement API contract requirements
Future quote/checkout/order/payment/refund APIs must return a versioned delivery-term and landed-cost quote snapshot with payer responsibility, currency/FX provenance, expiry and estimate status; reject or require acknowledgement for stale/changed quotes. Payment/order APIs must expose safe pending/confirmed/failed states, accept idempotency keys, deduplicate authenticated provider events and support reconciliation without client-side state mutation. No endpoints are implemented by this requirement.


## Sections 65–66 API contract requirements (not endpoint authorization)
Future contracts must define actor, scope, authorization, idempotency, status/error and audit for complaint intake/copy/status/escalation; notice/report/appeal/recall; market disclosure/profile validation; consent preference and withdrawal; price-history and ranking/sponsored evidence; seller-quality dispute; and messaging/report/block if enabled. Public responses must not expose internal case notes, risk rules, another party's data or sensitive screening results. No route/endpoint path is approved by this note.


## International operations API contract requirements — Section 67

Define feature APIs only when their exact paths are approved and decisions are signed. Common contract requirements: authenticated actor and scope; market/locale/currency context; schema/version; idempotency key for mutations; typed error and conflict response; pagination/resource bounds; rate limits; audit reason for privileged actions; server-side eligibility/ownership; safe retry semantics; event/outbox behavior; and explicit disabled/not-available response for gated capabilities.

Required future contract families include: market activation/evidence and legal disclosure publication; grievance intake/status/appeal and SLA; seller/product disclosure and price-history evidence; consent purpose/vendor/channel preference; seller warehouse/location inventory, reservation, transfer and allocation; carrier label/void/pickup/acceptance/manifest/RTO inspection; seller staff invitations/role changes/pause/offboarding; staged bulk catalogue import/preview/confirm/job/result; provider capability and payment attempt/unknown-outcome reconciliation; settlement batch import/exception resolution/financial close; chargeback representment; customs classification/origin/Incoterm/landed-cost quote/document; export/sanctions review and seller reporting evidence; IP claim/brand authorization/counter-notice/recall; support access grant and audit; customer order documents, packages, line returns/replacements/disputes; guest cart token/merge; notification consent and wishlist/back-in-stock/price-drop subscription; price allocation/refund/seller recovery; and migration/backfill/recovery status.

No endpoint may accept client-authoritative price, tax, stock, payment status, seller payout/balance, legal screening result, market eligibility or fulfillment proof. Payment/provider webhooks require signature verification, replay/idempotency, state-machine validation and reconciliation of ambiguous outcomes. API contracts must map to stable requirement IDs and acceptance tests in REQUIREMENTS_TRACEABILITY.md.


## Current API implementation boundary — 2026-11-30

This current snapshot supplements the future contract families above. Canonical requirements are `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`, Sections 1–72. Listing a future contract here does not authorize or imply an implemented endpoint; exact route paths must be approved in `docs/PROJECT_MANIFEST.md` and verified in source.

### Existing API surface evidenced in the current repository
- Auth.js route family: `/api/auth/*` (framework authentication handlers; provider methods remain disabled by default until owner readiness/bootstrap gates are completed).
- Deterministic search suggestion route: `/api/search/suggest`.
- The public storefront/catalogue/category/shop/brand pages are primarily Next.js page routes and server-side services, not a declaration that corresponding JSON APIs exist.

### Security and status boundaries
- Current-account identity and platform grants are loaded from trusted server-side account/grant records; never accept client-provided role, account ownership, admin status or privilege fields.
- OAuth identity resolution uses stable provider subject and verified identity policy; do not silently link accounts by matching email.
- Auth-method settings and first-admin bootstrap services exist with transactional audit tests, but no public bootstrap endpoint or completed admin settings API is implied. Owner provider setup, verified sign-in and manual bootstrap are still pending.
- No operational customer/seller portal APIs, OTP delivery/verification APIs, cart/checkout/order/inventory/payment/refund/settlement/shipping/return/support APIs, production AI search API or live-money endpoints are currently declared implemented by this document.
- Future handlers must validate input at the boundary, enforce actor/role/object ownership server-side, apply eligibility and rate limits, use idempotency for stateful/financial operations, and emit safe audit/correlation evidence where required. Never treat client or AI output as authoritative for price, stock, payment, seller payout, compliance or fulfillment.

### Verification rule
Before marking an API implemented, record its exact route path, methods, request/response/error schemas, authorization and ownership rules, idempotency/replay behavior, relevant tests and exact-head CI evidence in the manifest and traceability ledger. This note adds no route or endpoint authorization.


## AUTH-METHOD-ADMIN-API-1 — implemented admin authentication-method settings API (2026-11-30)

Implementation evidence is on `feature/account-a-platform`; exact current commit and CI are recorded in the manifest/batch log after exact-head verification. This is an administrative configuration API, not provider activation or an OTP delivery endpoint.

### Routes and authorization

- `GET /api/admin/auth-methods`
- `PATCH /api/admin/auth-methods`
- Both require an Auth.js session resolving to a fresh canonical active account with an active platform `admin` grant. Missing/invalid session returns `401`; authenticated account without the grant returns `403`.
- Responses set `Cache-Control: no-store`. Unsupported methods are not part of this contract.

### GET success schema

```json
{
  "data": {
    "revision": 1,
    "methods": [
      {
        "methodId": "google",
        "enabled": false,
        "position": 0,
        "readiness": {
          "methodId": "google",
          "credentialsPresent": false,
          "missingEnvironment": ["AUTH_SECRET", "AUTH_URL", "AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET"],
          "integrationAvailable": true,
          "canEnable": false,
          "blockers": []
        }
      },
      {
        "methodId": "phone-otp",
        "enabled": false,
        "position": 1,
        "readiness": {
          "methodId": "phone-otp",
          "credentialsPresent": false,
          "missingEnvironment": ["AUTH_SECRET", "AUTH_SMS_PROVIDER", "AUTH_SMS_API_KEY", "AUTH_SMS_FROM"],
          "integrationAvailable": false,
          "canEnable": false,
          "blockers": ["Phone OTP delivery provider/adapter has not been selected or implemented."]
        }
      },
      {
        "methodId": "email-otp",
        "enabled": false,
        "position": 2,
        "readiness": {
          "methodId": "email-otp",
          "credentialsPresent": false,
          "missingEnvironment": ["AUTH_SECRET", "AUTH_EMAIL_PROVIDER", "AUTH_EMAIL_API_KEY", "AUTH_EMAIL_FROM"],
          "integrationAvailable": false,
          "canEnable": false,
          "blockers": ["Email OTP delivery provider/adapter and verification flow are not implemented."]
        }
      },
      {
        "methodId": "apple",
        "enabled": false,
        "position": 3,
        "readiness": {
          "methodId": "apple",
          "credentialsPresent": false,
          "missingEnvironment": ["AUTH_SECRET", "AUTH_URL", "AUTH_APPLE_ID", "AUTH_APPLE_SECRET"],
          "integrationAvailable": true,
          "canEnable": false,
          "blockers": []
        }
      }
    ]
  }
}
```

The example is the safe revision-1 default with no configured environment values. In a configured deployment, the `missingEnvironment` arrays and `credentialsPresent` may differ. Readiness fields mean: `credentialsPresent` reports whether required environment names are populated; `missingEnvironment` lists names only; `integrationAvailable` reports whether the supported provider/delivery integration exists; `canEnable` is server-computed readiness, not a client-controlled permission; `blockers` contains safe explanatory strings. OAuth credential values and all internal model fields are excluded. Persisted settings are strictly validated as the complete four-method catalogue; malformed data or unavailable storage returns a safe `503`.

### PATCH request schema

```json
{
  "expectedRevision": 1,
  "methods": [
    { "methodId": "google", "enabled": false, "position": 0 },
    { "methodId": "phone-otp", "enabled": false, "position": 1 },
    { "methodId": "email-otp", "enabled": false, "position": 2 },
    { "methodId": "apple", "enabled": false, "position": 3 }
  ],
  "changeReason": "Keep all sign-in methods disabled"
}
```

The JSON object and method entries are strict: unknown keys are rejected. `expectedRevision` must be an integer >= 1; `changeReason` is required and trimmed length is 8–500 characters. The array must contain each of `google`, `phone-otp`, `email-otp`, and `apple` exactly once, with unique integer positions 0–100. Client role, user ID, readiness, integration state or credential fields are not accepted. The handler creates a request ID and delegates the write to `updateAuthMethodSettings`; it does not write to the database directly.

### PATCH success and errors

A successful mutation returns `200` with the same `{ "data": { "revision": number, "methods": [...] } }` schema as GET and the new revision.

All errors use a safe `{ "error": "message" }` envelope:

| HTTP | Meaning |
|---|---|
| 400 | Malformed JSON or strict request validation failed |
| 401 | No valid authenticated session |
| 403 | Active canonical account lacks platform admin grant |
| 409 | `expectedRevision` is stale or transaction compare-and-set loses a race; refresh settings and resubmit |
| 503 | Settings/readiness unavailable, persisted catalogue corrupt, or safe response validation fails |

The existing transactional service rechecks active-admin authorization inside the transaction, performs revision compare-and-set, derives readiness server-side and appends the immutable audit event in the same transaction. Audit failure aborts the mutation. Phone/SMS OTP and email OTP remain unenableable until real delivery and verification integrations are implemented. This API does not bootstrap the first admin, add providers, or enable sign-in automatically.


## Authentication settings security contract — superseding amendments (2026-12-01)

This section supersedes conflicting details in AUTH-METHOD-ADMIN-API-1. Combined code head `1a258a049135346a174948b768c3a0b543b14a8b` passed [CI 46647519535](https://github.com/anshumansukhija-design/Manticore/actions/runs/46647519535). All routes require canonical active administrator authorization. No provider is approved for activation.

- GET /api/admin/auth-methods: existing strict response, non-secret diagnostics only. All methods currently report canEnable false, even if signed Google acceptance evidence verifies. Stored enabled state does not imply effective availability.
- PATCH /api/admin/auth-methods: existing complete catalogue, reason and expectedRevision plus optional integer rollbackRevision (>=1 and <expectedRevision). HTTPS configured same-origin JSON mutation required. Bounded JSON (16 KiB). Client cannot supply proofs, credentials, actor IDs, or readiness. Requires exactly one valid secure HttpOnly __Host-manticore-step-up-proof cookie. Server checks session binding, exact command digest including rollback source, freshness and one-time consumption within the MongoDB transaction. Cookie is cleared on delegated mutation outcomes. 403 includes origin/proof denial; 409 requires refresh; 503 after response-generation failure can mean the mutation committed, so refresh to verify. Successful mutation appends before/after revision snapshots, actor/time/reason and optional restoredFromRevision atomically. Rollback creates a new revision, never rewinds or deletes history.
- POST /api/admin/auth-methods/preview: same proposed PATCH command without proof, read-only; exact revision and readiness checked, rollback must match recorded revision. Returns {data:{currentRevision,proposedRevision,changes:[{methodId,before:{enabled,position,available},after:{enabled,position,available},changed}],requiresFreshAuthentication:true,rollbackRevision?}}. A preview never authorizes a write.
- POST /api/admin/auth-methods/step-up: same proposed command; exact trusted HTTPS origin, bounded body, active admin, rate limiting, current revision/readiness and recorded rollback check; Google-only verified provider flow. Returns {data:{authorizationUrl}} with secure HttpOnly attempt cookie; 429 throttled, 503 unavailable. Never returns proof or tokens in JSON.
- GET /api/admin/auth-methods/step-up/callback: verify provider, attempt, subject, nonce, PKCE, signed claims, freshness, current administrator/session and challenge; fixed 303 redirect to /admin/settings/authentication?stepUp=success or failed. Proof is a short-lived secure HttpOnly cookie. Query hint alone is not authentication. No-store and no-referrer on step-up responses. All real step-up issuance remains blocked by provider readiness.
- GET /api/admin/auth-methods/history[?beforeRevision=N]: canonical admin only, descending cursor pagination, up to 20 records. Returns {data:{items:[{action,actorType,actorUserId,reason,createdAt,before:{revision,methods},after:{revision,methods},restoredFromRevision?}],nextBeforeRevision:number|null}}. No inferred history. Legacy unversioned records cannot be restored. Only recorded snapshots can be selected and the server independently revalidates them at save time.
- Frontend: load current settings, select/edit methods, enter reason, preview, explicit fresh authentication, re-preview on return, explicit confirm. Tab-local draft expires logically after five minutes; contains only proposed settings and reason, never credentials or proof. Server remains authoritative. History selection respects current readiness; conflicts require reload.

The automated CI includes mocked client tests and isolated MongoDB transaction tests; it does not constitute live provider, mobile/browser, operational or legal acceptance. Google fresh auth_time issuance, controlled bootstrap in non-production, recovery, lockout prevention, revocation/abuse protections, monitoring, market/legal review and owner acceptance remain gates. No signing key, actual acceptance, credentials or live activation has been created.


## Internal seller application submission contract (2026-12-01)
No HTTP endpoint has been added. Server-only submitSellerApplication accepts exactly applicationId (24 hex), expectedUpdatedAt (canonical UTC ISO timestamp), businessName and sellerType (individual/business). Identity is exclusively server session-derived, account status/ownership rechecked in transaction. Existing draft or needsInformation application only; returns {ok:true,applicationId,status:"submitted",updatedAt} or {ok:false,code} where code is unauthenticated, forbidden, not_found, invalid, conflict or unavailable. Nonexistent and foreign applications are indistinguishable. expectedUpdatedAt is an optimistic concurrency token, not an application-history revision; all subsequent writers must strictly advance it. Full resulting document validation and atomic audit with server request ID; no reviewer note, identity/grant input, or private audit details returned. No route/status mapping or live acceptance yet; concurrent revocation ordering requires further work before live operations. Code/test registration head `990347d6bb3f1ef202ef4af317028be4b9fae144`; exact CI pending observation.


## Internal seller draft creation and latest-owned read (2026-12-01)
No HTTP endpoint added. createSellerApplicationDraft(input) accepts strictly businessName and sellerType (individual/business), trusted server session only. First draft is version 1; after withdrawal only, previous version + 1; existing nonwithdrawn latest record conflicts. Rejected reapplication requires separate policy. Concurrent duplicate insert maps to conflict; recover by reading current application. readLatestSellerApplication() needs no client owner ID; active account and latest owned version checked within transaction; empty result application:null. Both return {ok:true,application:{applicationId,applicationVersion,businessName,sellerType,status,updatedAt,submittedAt}} (submittedAt nullable, timestamps canonical UTC ISO), or {ok:false,code} using existing failure codes. No reviewer note, internal reviewer ID, owner ID or grant/profile fields. Draft + audit atomic; no public access, KYC/approval, draft edit or withdrawal yet. Revocation serialization and deployed index verification required before live operation. Implementation `bb24a6469a932c2c964d4d064ce782d344295ba1`; CI pending observation.


## Internal seller verification candidate management

Operation: appendSellerVerificationPolicyRevision.

Strict input:
- marketId
- sellerType
- expectedRevision
- requirements
- changeReason

Actor is derived from trusted server authentication.
Active platform administrator required.

Expected revision zero is initial creation only.
Existing candidates require exact latest revision.

Success returns policyId, revisionId, policyRevision and
status candidate. No publication or seller approval.

Identity/revision writes and attributed audit use one
database transaction. Unique indexes prevent duplicate
market/entity identities and competing revision numbers.

Safe failures: invalid, unauthenticated, forbidden,
conflict and unavailable.

No HTTP route exposed. Unit tests do not establish actual
MongoDB rollback or concurrent uniqueness behavior.
Integration testing, index deployment, step-up and concurrent
authorization revocation ordering remain pre-live gates.


## Internal seller verification publication orchestration

Operation: changeSellerVerificationPublication.

Publish input:
marketId, sellerType, expectedSequence, action,
revisionId, approvalRecordId, reason.

Withdrawal input:
marketId, sellerType, expectedSequence, action, reason.

Identity, current publication, candidate, approval and
revocation are loaded from trusted server storage.

Active unscoped administrator authorization required.
The next event uses expectedSequence + 1, protected
by the unique policy/sequence index.

A trusted transaction-bound authorization adapter is
mandatory. No production adapter is installed.
Missing adapter returns authorization_required.
Existing authentication-method proofs cannot be reused.

Publication and audit inserts share a transaction.
Withdrawal is append-only and does not reactivate
older policy revisions.

This service is internal and must not be exposed until
governance authority, command-bound step-up, concurrent
revocation ordering, database integration tests and
operational acceptance have been established.

Unit tests use synthetic authorization and do not prove
real governance authority, database rollback or
production readiness.


## Internal effective seller verification policy resolution

Operation: resolveEffectiveSellerVerificationPolicy.

Strict scope input: marketId and sellerType.

Within the existing transactional repository boundary,
retrieve identity, latest publication, exact candidate,
referenced approval and revocation record.

Reuse structural revision and approval checks.
No newest-candidate substitution or historical fallback.

A trusted governance validator is mandatory and must
independently establish actual governance authority,
scope, validity and absence of supersession.

No production validator is installed.

Success returns only policy, revisionId,
publicationSequence and evaluatedAt.

Failures: invalid, unpublished, withdrawn,
approval_invalid, governance_required,
governance_denied and unavailable.

No approver identity, private rationale or governance
decision identifier is returned.

This is an internal point-in-time snapshot, not seller
approval authority or permission to activate a market.
Caller authorization, fresh mutation-time validation,
concurrent revocation ordering, publication database
integration tests and operational acceptance remain open.

No HTTP endpoint or policy activation is introduced.


## Internal transactional verification subject management

Operation: ensureSellerVerificationSubject.

Input: applicationId, marketId, expectedSubjectRevision,
expectedUpdatedAt.

Derive actor from server session and require an active
account and owned application in draft or needsInformation.
Require a trusted transaction-bound market authorization
adapter. No production default exists.

Read current application and latest subject. Validate
the pointer, identity revision, ownership and provenance.
Reuse only an unchanged identity and matching market.
Otherwise advance the pointer and append the next immutable
subject and attributed audit within the transaction.

Success returns a restricted evaluator-compatible subject
and created/reused disposition. No private owner metadata
or grant/approval authority is returned.

Creation serializes against changes to the parent
application through its document write. Reuse is a
point-in-time read. Database integration verification
and concurrent account revocation ordering remain open.

No HTTP route, live market authorization, document upload
or seller approval is introduced.


## Internal transactional seller evidence submission

Operation: submitSellerVerificationEvidence.

Strict command:
applicationId, expectedUpdatedAt, expectedSubjectRevision,
expectedPolicyId, expectedPolicyRevision,
expectedPublicationSequence, expectedEvidenceRevision,
requirementId and assetRecordId.

Require active authenticated ownership and an application
in draft or needsInformation state.

Derive current subject, entity type, identity revision
and market from trusted application and subject records.

Mandatory trusted submission authorization and governance
validation have no permissive production defaults.

The submission adapter must independently validate exact
asset ownership, immutable content identity, safety and
market authorization. Adapter writes, if any, must occur
inside the supplied transaction, without irreversible
external side effects.

Resolve the effective policy using the parent transaction.
Compare policy identity/revision/publication sequence
and requirement against the command's expectations.

Read the latest evidence in exact application, subject,
policy and requirement scope. Reject stale revisions,
foreign records and repeated latest asset references.

Advance the parent application's monotonic updatedAt token,
insert immutable evidence and attributed audit atomically.

Success returns evidenceId, requirementId, evidenceRevision,
pending status and the next application updatedAt token.

Every replacement starts pending and requires its own
review. No approval, protected asset reference or private
review metadata is returned.

The parent write orders against simultaneous application
changes. Account, policy, governance and asset revocation
ordering is not established merely by snapshot reads.
These remain mandatory production authorization gates.

Real protected storage, approved verification sources,
review transitions, authoritative assessment, MongoDB
integration coverage and legal/operational acceptance
remain outstanding.

No HTTP endpoint, upload, live provider or seller approval
is introduced.


## Internal transactional seller evidence review

Operation: reviewSellerVerificationEvidence.

Strict command fields:
- applicationId and expectedUpdatedAt
- expectedSubjectRevision
- expectedPolicyId and expectedPolicyRevision
- expectedPublicationSequence (null for revocation)
- requirementId
- evidenceId and expectedEvidenceRevision
- expectedReviewSequence
- status: accepted, rejected or revoked
- sourceRecordId, sourceVersion and rationaleRecordId
- expiresAt (nullable canonical UTC timestamp)

Require an active authenticated platform-wide
administrator, independent from the applicant and
evidence submitter.

Initial acceptance/rejection is restricted to an
underReview application with an active applicant,
current subject, current evidence and effective policy.

Pending -> accepted or rejected.
Accepted -> revoked.
Rejected and revoked are terminal for that submission.
Replacement evidence starts pending.

Current accepted evidence may be revoked during
underReview or needsInformation without requiring
an active publication or active applicant account.

Revocation of historical evidence and post-approval
seller reverification are separate outstanding workflows.

Require expiry for acceptance where policy requires it.
Reject expired acceptance and backward server time.
Nonaccepted decisions cannot carry acceptance expiry.

Trusted authorization must independently validate the
protected asset, exact source/version, rationale, market,
reviewer authority, action-bound step-up and concurrent
revocation ordering. There is no production default.

The parent application write, immutable review and
attributed audit must commit in one transaction.

Success exposes evidenceId, reviewRecordId, reviewSequence,
status, expiry and next application concurrency token.
Private source, rationale and asset references are omitted.

Evidence acceptance is not seller approval. It creates
neither SellerProfile nor seller grant.

Authoritative assessment, real protected storage,
database integration, source governance and production
security/operational acceptance remain outstanding.

No HTTP endpoint, provider or seller approval is introduced.


## Internal unified seller verification assessment

Operation: assessSellerVerification.

Strict input: applicationId only.

Require an active authenticated applicant or an active
platform-wide administrator. Foreign ordinary accounts
cannot inspect another applicant's assessment.

Support draft, submitted, underReview and
needsInformation onboarding states.

Derive current identity, subject, effective policy,
latest evidence per requirement and latest review from
trusted database records inside one transaction.

Mandatory read-only authorization adapters:
- authorizeAssessment: exact actor and market/entity scope.
- validateGovernance: genuine effective policy authority.
- validateAcceptedEvidence: protected asset and review
  source/rationale integrity, applicability and validity.

No permissive production defaults.

Reject inconsistent ownership, identity revision,
application/subject/policy/requirement linkage,
review chronology and unsupported review sequences.

Reuse the existing projections and requirement evaluator.

Refresh policy governance validation after evidence
validation, before evaluating time-sensitive expiry
and review-age requirements.

Success returns application/version/subject metadata,
policy identity/revision/publication sequence,
application updatedAt, evaluatedAt,
evidenceRequirementsMet and bounded requirement statuses.

No protected document IDs, raw documents, review/source
metadata, confidential rationale or approval authority
are returned.

A missing evidence record means missing requirement.
A replacement without a review means pending.
Expired, stale, rejected and revoked records cannot
establish requirements satisfaction.

This read-only snapshot does not guarantee ordering
against concurrent policy, asset or account revocation.
Accepted-evidence validation is point-in-time; later
approval must independently revalidate all evidence
inside its own authorized transaction.

Historical review integrity, real protected storage,
source governance, production adapters, post-approval
reverification and full database integration remain
outstanding.

No HTTP endpoint, live provider, seller approval,
profile creation or access grant is introduced.


## Internal seller agreement structural matching

Operation: matchSellerAgreementAcceptance.

Accepts trusted currentAgreement, currentSubject,
acceptance (nullable) and evaluatedAt records.

Strictly binds market, entity, agreement revision,
version, language, both content digests, effective date,
application/version, current identity/subject revisions
and ownership.

Checks presentation/acceptance chronology and
effective-date boundaries.

Returns only exact revision/version, acceptance reference
and effective date on structural success.

No authorization or legal validity is established.
Genuine publication, content integrity, authority to sign,
applicable notice, acceptance evidence and concurrent
revocation ordering require trusted transactional services.

Conservative onboarding matching does not carry an
old acceptance into a new version or identity revision.

Advance acceptance is not automatically prohibited at
this structural layer. Effective use remains blocked
until the effective date and all applicable policy and
authorization checks are satisfied.

No endpoint, publication writer, acceptance writer,
live legal terms or seller approval is introduced.


## Internal governed agreement publication

Operation: changeSellerAgreementPublication.

Strict input:
marketId, sellerType, expectedSequence,
governanceDecisionId, reason, action.

Publish additionally requires agreementRevisionId.
Withdrawal selects the latest published revision
from trusted storage.

Require an active authenticated platform-wide admin.
Candidate author cannot publish their own revision.

Mandatory authorizeChange adapter verifies actual
legal/commercial approval, exact content integrity,
applicable notice/effective dates, scope, separation
of duties, command-bound step-up and concurrent
revocation ordering.

Adapter returns a strict validUntil timestamp as an
authorization validation horizon. Boolean approval
alone cannot authorize this operation.

Immediate publication only. Future-dated candidates
remain inactive and do not replace current terms.
Scheduled publication requires a separate workflow.

Publication and audit append atomically. Duplicate
sequence conflicts fail closed.

Operation: resolveEffectiveSellerAgreement.

Strict input: marketId and sellerType.

Select latest publication, then its exact candidate.
Do not select a newer unpublished candidate.
Do not fall back after withdrawal.

Require trusted validateGovernance adapter returning
a bounded validUntil attestation; recheck its validity
after validation.

Returns an internal agreement snapshot, publication
sequence and evaluatedAt.

The resolver does not authenticate callers, authorize
acceptance, create an approval token or establish
concurrent revocation ordering.

Content identifiers and author metadata are internal.
A separate safe applicant projection is required.

Candidate management, publication scheduling, notice
delivery, genuine governance records, transactional
acceptance, receipts, MongoDB integration and
production authorization remain outstanding.

No actual commercial/legal terms, fee rates,
provider, HTTP route or live seller approval added.


## Internal administrator seller agreement management

Operation: createSellerAgreementRevision.

Strict command:
marketId, sellerType, expectedVersion, language,
agreementContentId, feeTermsContentId, effectiveFrom
and changeReason.

Require active authenticated platform-wide admin.

Read the latest version in the exact requested scope.
Allocate the next consecutive version only when the
expected version matches trusted storage.

Mandatory authorizeContent adapter must verify actual
immutable content records, both SHA-256 digests,
market/entity applicability, authoring permission,
action-bound step-up and concurrent revocation ordering.

Return exact verified content references and digests
with a bounded validUntil authorization horizon.
No permissive production adapter exists.

The server derives author identity, candidate ID,
recorded date and both verified digests.

Client-provided digests and publication claims are
not accepted.

Append candidate and attributed audit in one transaction.
Duplicate version conflicts fail closed.

Success exposes bounded revision metadata and candidate
status. Candidate creation never publishes terms.

Operation: listSellerAgreementRevisions.

Strict input: marketId, sellerType, optional
beforeVersion cursor and limit (1–50, default 20).

Require an active authenticated platform-wide admin.

Return descending revision metadata, nextBeforeVersion
or null, and latestPublication metadata or null.

Validate scope, strict ordering, unique revision IDs,
page bounds, publication linkage and chronology.

Latest publication metadata is not proof of current
effectiveness. Use the separate effective resolver with
genuine governance validation.

No raw legal documents, content storage references,
author identities or private governance references
are returned by these projections.

Remaining: protected content storage, actual governance,
secure presentation and acceptance, receipts, notice
delivery, scheduled publication, agreement integration
tests, seller approval integration and functional UI/API.

Before live acceptance, enforce concurrent revocation
ordering, deployed indexes, actual legal/commercial
approvals and database permission boundaries.

No actual agreement terms, commission rates,
provider activation or production access introduced.


## Internal seller agreement preparation and acceptance

Operation: prepareSellerAgreement.

Strict input: applicationId.

Require an active authenticated owner with a current
draft or needsInformation application and matching
current identity/verification subject.

Select exact applicable effective agreement using the
existing resolver inside the parent transaction.

Require mandatory governance validation and a trusted
preparePresentation adapter that retrieves genuine
immutable content and prepares an exact scoped
presentation record.

Verify SHA-256 of both UTF-8 documents independently.
Each plain-text document is bounded to 256 KiB.
The future UI must render escaped plain text, not HTML.

Return permitted agreement metadata, content, application
concurrency token and prepared presentation reference.

A prepared reference does not prove delivery, reading,
signer authority or assent.

Operation: acceptSellerAgreement.

Strict command contains applicationId,
expectedUpdatedAt, expectedSubjectRevision,
expectedAgreementRevisionId, expectedAgreementVersion,
expectedPublicationSequence, expectedAgreementDigest,
expectedFeeTermsDigest, presentationRecordId and
explicit accept=true.

All client-supplied versions and fingerprints are
concurrency expectations, not authority.

Mandatory authorizeAcceptance adapter verifies genuine
presentation, exact document identity, authenticated
signer authority, express acceptance, applicable notice,
required authentication and concurrent revocation
ordering. No production default exists.

Accept only the authenticated application owner in
editable onboarding states. Delegated signers and
post-approval agreement changes are separately gated.

Refresh governance validation and reject stale
agreement identity or expired authorization.

Reject duplicate acceptance in the same application,
application version, subject and agreement scope.

Advance application concurrency token and append
immutable acceptance and attributed audit atomically.

Success returns a bounded receipt with exact agreement,
application, subject, acceptance timestamp and new token.

No internal signer authority, notice, content storage
or governance record identifiers appear in the receipt.

Already-accepted denotes stored historical acceptance,
not a new finding of legal validity.

Production presentation and authorization adapters,
actual approved terms, notice delivery, protected storage,
scheduled publication and post-approval reacceptance
remain outstanding.

Snapshot reads and application CAS do not themselves
serialize against concurrent publication or account
revocation. Trusted authorization must establish
that ordering before live use.

Database integration and protected frontend/API
connections remain required.

No live seller approval, access grant or profile
creation occurs in either operation.


## Seller application interface — synthetic and isolated test

Route: /seller/apply.

Public navigation exposes the implemented seller
application demonstration, not live seller registration.

Default mode uses fictional applicant details and
browser session storage. It supports explicit save,
resume, simulated submission, simulated withdrawal
and reset.

No synthetic identifier or browser state establishes
actual authenticated seller identity.

The optional development test mode requires all of:

- NODE_ENV=development
- MANTICORE_SELLER_APPLICATION_TEST_UI=1
- Exact loopback manticore_test direct-connection URI
  enforced by the server-side test gate.

Do not enable the test flag for normal storefront use.
No flag or environment configuration is changed
by this implementation.

Test mode uses existing canonical authenticated
latest-owned read, draft creation and draft editing
services. Save uses strict command schemas,
configured HTTPS Origin, existing service ownership
and timestamp concurrency checks.

Submission remains simulated in demo mode.
No actual submission, acceptance, approval or
verification upload mutation is exposed.

Detailed reviewer feedback, live application status
integration, protected documents, legal terms,
authorization adapters and admin interface remain
outstanding.

Browser and accessibility acceptance still require
actual responsive rendering and interaction checks.
Production activation and concurrent authorization
revocation safeguards remain release gates.

### Isolated administrator seller review interface

`/admin/sellers` uses the existing administrator queue/detail contracts and their bounded ObjectId cursor, active platform-grant checks and private-draft exclusion. Server actions accept only start, request corrections or reject. Decisions require confirmation and private rationale; information requests also require existing allowlisted correction codes. Session/account/grant, current status and optimistic timestamp checks remain in the existing services. Exact development opt-in, effective loopback test URI and configured HTTPS origin are required. The owner-only applicant page displays correction codes only when the feedback token matches the rendered application version. No approval, submission, uploads, verification decisions or agreement operations are exposed.

### Connected isolated seller applicant actions

The existing gated applicant action accepts strict create, edit, submit and withdraw commands. Submit covers draft submission and allowed correction resubmission via the same service, with a current owner-bound ID and update token. Withdraw uses the existing lifecycle rules. A successful submit reads the canonical latest owner projection for receipt/status; an unavailable receipt requires reload before retry. The applicant and admin views do not infer verification or agreement outcomes in the absence of the mandatory trusted adapters. Owner correction codes remain version-matched and private rationale never crosses the boundary.

### Connected synthetic verification and agreement workspaces

The existing gated routes use strict server-action forms. Verification actions accept an application ID and current update token, plus an approved market, a sample key for a named requirement, or a confirmed evidence decision and fixed reason. The server derives the subject, policy, publication, asset, evidence and review revisions. Applicant responses expose requirement status, expiry and revision only. Reviewer rationale and evidence references remain private. Only missing, rejected, revoked, expired or stale requirements can receive a fresh sample while the application is editable.

Agreement management uses the reserved fictional market, canonical administrators, independently authored and published versions, and optimistic revision/publication sequences. Preparing an agreement issues a scoped presentation of exact hashed documents. The affirmative acceptance operation independently rechecks current references, digests, the active owner, presentation lifetime and prior acceptance. Receipt and revision history are bounded. The applicant confirms synthetic assent after verifying the two text fingerprints, and presentation issuance alone establishes neither delivery nor comprehension.

### Seller approval readiness

`readSellerApprovalReadiness` is an internal, authorized, exact-isolated-development read. It returns the current review state, account and verification readiness, bounded per-requirement statuses, agreement state and actionable blocker codes. The protected workspaces display their readiness and existing panels from the same snapshot. The result exposes no private evidence, reviewer rationale, signer proof or authority token. It always reports approval blocked in this batch.

Agreement state distinguishes current, outdated, unaccepted, withdrawn, unavailable and invalid acceptance. Current status is resolved by an exact application/version/subject/revision lookup independently of the ten-row receipt projection. The full acceptance and presentation contracts establish owner, identity, seller type, market, both digests, publication, attributable synthetic assent and chronology. A historical receipt remains historical after supersession or withdrawal. Invalid current data fails closed.

### Governed authority mutations

`executeGovernedAuthorityCommand` is an internal operation restricted to the exact opted-in isolated database. It accepts a strict discriminated command and an opaque step-up proof separately. Supported actions suspend an account, revoke one or all account sessions, revoke an admin or support platform grant, or revoke one exact verification approval revision. Commands require an attributable immutable decision-evidence reference, exact scope, and a current revision or immutable grant timestamp where applicable. The authorizing decision and step-up are checked against the exact normalized command digest.

The writer resolves canonical Auth.js actor and session authority, denies self-targeting, checks an independent active administrator's persisted decision, consumes the proof once and commits the write and audit atomically. Result codes include invalid, unauthenticated, forbidden, conflict, recovery_required and unavailable. The bootstrap owner and grant remain protected. Administrator removal requires a surviving active administrator with verified linked identity and an enabled, provider-ready recovery method. Current provider gates leave that operation blocked. No new HTTP mutation, proof issuer, decision issuer or seller-approval endpoint is registered.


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
