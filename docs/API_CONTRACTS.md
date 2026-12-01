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

### Seller administration and applicant feedback (MANTICORE-CODEX-001)

Server-only `listAdminSellerApplications({ status?, search?, page? })` and `readAdminSellerApplication(applicationId)` require the canonical session user, active account and active unscoped administrator grant in the read transaction. Queue pages hold at most 20 rows, with a 100-page cap and newest submission first, then descending application ID. Search accepts 2–64 characters, matching an exact application ID or a case-insensitive literal business-name prefix. The name filter can scan matching-status records and has a query time limit; measure realistic volume before enabling pilot access. The read-only workspace is at `/admin/seller-applications`.

Both operations exclude drafts. Detail includes the current version, submission time, current update token and up to 20 earlier submitted versions. Results include no internal reasons, reviewer identities, applicant account IDs, profile IDs or audit events. Invalid inputs, authorization failures, missing details and corrupt projections map to explicit existing failure codes.

Server-only `readLatestSellerApplicationFeedback()` reuses the owner-only read and returns `more_information_requested`, `application_rejected`, or null from validated application status. It returns no private note, arbitrary text, evidence categories or review identity. Actionable applicant instructions remain decision-gated.

### Internal seller verification and agreement commands

`submitSellerEvidence` accepts application/policy IDs, requirement key, digest and expected revision (null for initial submission). `reviewSellerEvidence` accepts the same scope and revision, a bounded decision and optional ISO validity end. Review requires a persisted administrator grant and a different application owner. `acceptSellerAgreement` accepts application/policy IDs and the referenced agreement key, version and content digest; it records the current authenticated application owner as signer. There is no delegated signer or public mutation endpoint.

`readSellerVerificationProgress` requires the active owner session. `evaluateSellerEligibility` requires an active administrator session and platform grant. Projections return labels, required flags, status, agreement version/acceptance status and non-sensitive blockers. Missing or invalid configuration is explicit. `requirementsMet` describes the selected structural checks only and `eligible` remains false while operational prerequisites are gated. No source content, digest, submitted evidence record identifier or signer/reviewer identity is returned.


`readSellerOnboardingOverview()` composes the current owned application, bounded safe history and verification result in one session-authorized snapshot. The success result retains the existing progress fields and adds `extension` (verification result or undefined when no application exists). Missing/invalid policy is an explicit configuration result; other errors fail the read. No new public mutation or authorization shortcut.


Internal `publishSellerVerificationPolicy` accepts market, sellerType, expectedPolicyId (null for first publication), and strict policy contents. Requires active admin authority and trusted server-only configuration approval; absent approval denies. Returns policyId/version after atomic version insertion, head CAS and audit. Internal `assignSellerVerificationMarket` accepts applicationId, market and expectedUpdatedAt; requires active draft owner, trusted approval and effective applicable policy, then atomically binds the initial market and audits. Neither command is publicly exposed; actual approval integration is absent. Both use existing failure vocabulary. No scheduled publication or market reassignment.


### Internal seller management read foundation

`readOwnedSellerProfile()` returns a minimal bound owner profile or null after active session check. `readManagedShop(shopId)` returns minimal shop metadata only for an exact active seller grant, approved bound seller and active owner. `listManagedShops({ after? })` uses a 20-candidate grant cursor and returns shops plus nextCursor (null at end); inaccessible relationships are omitted, short/empty pages may have a next cursor. No owner account ID, grant identity or private verification data. No administrator override, implicit owner grant, new public endpoint or mutation.


Internal `editOwnedDraftSellerProfile({profileId,expectedUpdatedAt,displayName})` updates draft display name only; owner active session required. `editOwnedDraftShop({shopId,expectedUpdatedAt,name,description})` edits draft shop metadata only; active persisted session, exact current shop grant and approved owned seller parent required. Both return safe updated projection, use monotonic timestamp CAS and atomic audit; stale/no-op/wrong lifecycle returns conflict. Foreign ownership or missing grant returns not_found; unauthorized session denies. No public mutation routes, staff writes, slug/ownership/status changes or activation.


Internal `readSellerManagementOverview({after?})` composes owner profile and exact-grant shop page in one authorized snapshot. Existing standalone reads unchanged. Protected dynamic `/sell/manage` server route renders safe profile and shop status, bounded cursor navigation and honest unavailable operations; no mutation endpoints or new authority. Applicant route links after successful owner read. Planned global seller navigation remains gated.


Internal `createOwnedDraftShop({profileId,expectedProfileUpdatedAt,name,slug,description})` requires active owner session, approved bound parent and a trusted server-only policy decision with maxShopRecords (all records, including closed). Returns draft projection after serialized quota check and atomic audit; no grant or activation. `transitionOwnedShopReview({shopId,expectedUpdatedAt,transition})` accepts submit/withdraw only; exact current grant and approved owned parent plus trusted review-policy approval, CAS and audit. Both default deny without configured approval; no public endpoints. Controlled grant provisioning remains a dependency, not implied by creation.


Internal `listOwnedShopListings({shopId,after?})` returns bounded 20-row owner-only offer projections and nextCursor. `createOwnedListingDraft({shopId,productId,variantId?,sellerSku,priceMinor,currency,condition})` and `editOwnedListingDraft({shopId,listingId,expectedUpdatedAt,sellerSku,priceMinor,currency,condition})` require active persisted owner session, exact grant, approved owned seller and draft/active shop, and trusted server-only policy approval; no configured resolver means denial. Existing approved product, active category and matching approved variant are required for draft writes. Draft status only, atomic audit and CAS, no product reassignment or publication; no public routes or market activation.
