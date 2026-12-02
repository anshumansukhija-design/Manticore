# Manticore — Data Model (Conceptual Draft)

This is a product/architecture model, not implemented database schema. Refine field types, indexes, ownership, retention, validation and migrations before model files are generated. Read the Marketplace Product & Operations Blueprint before schema work.

## Identity, roles and organization
- User/Account: authentication subject, verified contact references, account status, locale/preferences, timestamps.
- Role/Permission/RoleAssignment: staff/seller/customer capabilities and scope; enforce server-side.
- SellerProfile: user/organization reference, business identity, verification/application status and approved public fields.
- BusinessProfile: business identity/discovery record where business discovery is supported; separate from shop and seller account.
- Shop: seller/business owner reference, slug, public profile, market/service area, policies, status and approval.
- ShopMembership: optional seller/team members and scoped permissions if multi-user shops are approved.

## Catalogue and taxonomy
- Category: hierarchical parent/child taxonomy, localized names, slug, order, activation, market rules and category attribute-set reference.
- AttributeDefinition/AttributeSet: typed values, units, allowed values, required/searchable/filterable flags, validation and category association.
- Brand: canonical brand identity, slug, approved public metadata and category associations.
- Product: canonical product identity/specifications, brand/category references, attributes, media and moderation state.
- Listing/Offer: seller/shop-specific sale of a product; seller SKU, condition, price/currency, stock policy, variants, shipping/market eligibility, status and approval.
- ProductVariant/VariantAttribute: selected options and variant-specific SKU/attributes where applicable.
- MediaAsset: storage provider/key, metadata, alt text, owner/scope and moderation state; file bytes belong in object storage.

A product may have multiple seller offers. A seller may have multiple shops only if approved business rules permit. Do not equate product, listing, seller, shop, business or brand.

## Commerce and fulfillment
- InventoryMovement: append-only stock delta, reason, actor, listing/variant, reservation/order reference and timestamp.
- StockReservation: listing/variant, quantity, expiry, checkout/order reference and lifecycle state.
- Cart/CartItem: customer/session reference, listing/variant, quantity; price/stock revalidated at checkout.
- Order: customer, order number, market, state, totals/currency, address/shipping snapshots and timestamps.
- OrderItem: immutable product/listing/variant, seller/shop, title/SKU/price/tax/discount/quantity snapshots.
- Payment/PaymentEvent: provider reference, amount/currency, state, idempotency key, verified webhook event metadata.
- Refund/Dispute: payment/order references, reason, amount, approval and provider state.
- Shipment/ShipmentItem/TrackingEvent: carrier/provider reference, shipping cost, state and tracking history.
- Return: eligible order items, reason, approval, receipt and refund/exchange state.
- Commission/FeeRule: scope (market/category/seller/order), rate/fixed fee, effective period and version.
- Settlement/Payout: seller, currency, included transactions, fees, amount, provider reference, state and reconciliation.
- AddressSnapshot/Invoice: immutable order-time details and market-specific invoice/tax data as legally required.

## Discovery, content and merchandising
- SearchSynonym/BrandAlias: canonical normalization and locale/market scope.
- HomepageLayout/HomepageSection: ordered, typed modules with safe configuration, market/locale, schedule and source rules.
- ContentVersion/Publication: draft, preview, published version, actor, timestamp and rollback reference.
- ThemeConfig: validated design tokens, typography/font references and responsive settings; no arbitrary script injection.
- CMSPage/CampaignLanding/Redirect: content, SEO metadata, locale/market, publication status and version.
- Promotion/Coupon/PricingRule: eligibility, scope, limits, effective period, budget and redemption records.

## Advertising and analytics
- AdProduct/AdPlacement: allowed placements, format, inventory and disclosure rules.
- AdCampaign: seller/advertiser, creative, targeting constraints, budget/bid, schedule, approval and status.
- AdEvent: defined impression/click/conversion events, campaign/placement, deduplication and privacy-safe attribution metadata.
- AdInvoice/AdSpendLedger: chargeable spend, adjustments, billing and reconciliation.
- AnalyticsMetricDefinition/ReportJob: metric definition, source, scope, refresh and export status.

## Platform administration and integrations
- IntegrationConnection: provider, connection status, granted scopes, safe metadata, last health/sync and credential-vault reference. Never store plaintext secrets in ordinary records or logs.
- IntegrationJob/WebhookEndpoint/WebhookEvent: job status, retry/idempotency, signature verification and error metadata.
- Market: country/region, locale, currency, time zone, units, tax/payment/shipping/policy configuration and activation readiness.
- MarketCapability: enabled payment/shipping/provider methods, category restrictions and seller eligibility per market.
- SupportTicket/Message: requester, role/scope, topic, state and access-controlled conversation.
- NotificationTemplate/Preference/Delivery: locale, channel, transactional/marketing classification, consent and delivery status.
- ModerationCase/Report/Appeal: target, evidence references, decision, actor and lifecycle.
- AuditLog: actor, action, target, scope, timestamp, reason, request ID and safe before/after metadata; exclude secrets and unnecessary personal data.
- FeatureFlag/ConfigurationVersion: controlled feature/config state, scope, rollout and rollback.
- AdminUser/RoleAssignment: staff access, least privilege and review history.

## Relationships and ownership
- A user may act as customer and have a separate approved seller profile.
- Seller profile owns shop(s) according to approved business rules.
- Shop belongs to seller/business; listings belong to shop and seller.
- Product is canonical; listing/offer is seller-specific.
- Order belongs to customer and includes immutable seller/product/price snapshots.
- Payment/refund/payout references are reconciled with provider events idempotently.
- Public discovery only includes eligible approved active records for the selected market.

## Integrity and privacy rules
- Never trust client-provided seller IDs, prices, discounts, stock, tax or totals.
- Checkout recalculates price, market eligibility, tax, shipping and stock server-side.
- Stock reservation/release and concurrency rules must be specified before checkout.
- Every money amount stores explicit currency and decimal-safe representation; define conversion and rounding policy.
- All admin/seller mutations are authorization-checked and sensitive operations audited.
- Store only necessary personal data; define retention, export and deletion behavior.
- Secrets use encrypted provider/secret storage and are not returned to clients.
- Config/content publication must be versioned and recoverable.

## Decisions required before implementation
- Database and data-access approach.
- Canonical catalogue vs seller-created products and moderation/merge rules.
- Seller/shop cardinality and staff memberships.
- Variant and inventory granularity.
- Market/tax/shipping/payment providers and legal review.
- Ad billing and attribution definitions.
- Data retention, account deletion and privacy requirements.
## Additional domain-model requirements (target)

See `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 7–9 and 13.

- Keep Seller, Shop, Brand and optional BusinessProfile as distinct entities and define their cardinality/ownership before implementation.
- Category taxonomy needs parent/child hierarchy, stable slug, localized names, media, display order, publication/market visibility, product type, versioned attribute definitions, required/optional attributes, filter/sort configuration, seller/listing eligibility, moderation/restricted-product rules, tax/compliance reference and homepage placement.
- Attribute definitions must support category-specific forms (e.g. apparel size/colour/material, dental device specs, fastener dimensions/thread/grade) and preserve existing listing data when taxonomy changes.
- Public visibility derives from approval/active/market eligibility; suspended/unpublished records are excluded from public search and directories.
- Homepage/menu/theme/campaign/ad/integration/market settings will require validated configuration records with version/draft/published state, author, timestamps and audit history where implemented.
- Finance/order records must preserve currency and immutable order-item/commission snapshots; ads need campaign/placement/budget/measurement records once billing definitions are approved.
- Do not create models until the corresponding manifest-approved stage and schema/API contracts are reviewed.

## Section 41 data-model requirements — 2026-11-29

Add entity-level uniqueness scope, FK/ownership, query-driven indexes, lifecycle/deletion and retention rules before each migration. Model separate order, payment attempt, fulfillment group, return/refund and seller settlement states; reservation records and append-only inventory/finance ledgers; provider event/idempotency records; campaign billing/valid-event records; canonical product vs variant/SKU vs seller offer; localized content by stable ID/locale/version; and media processing/approval states. Do not cascade-delete financial, dispute or audit evidence. Preserve immutable currency, price, tax and commission snapshots. These are target contracts, not implemented schemas.


## Wallet domain model requirements — 2026-11-29

Target entities/records to design before migration (names are conceptual, not approved schema names): WalletAccount/WalletOwner; WalletLedgerTransaction; LedgerEntry (balanced debit/credit postings); WalletFundingIntent/PaymentTender; WalletReservation; WalletRefundAllocation; SellerEarning/Settlement; PayoutRequest/PayoutAttempt; PromotionalCredit/PromotionLiability; ProviderWebhookEvent; ReconciliationRun/ReconciliationException; WalletLimit/PolicyVersion; and FinanceAuditEvent.

Required invariants: wallet owner and currency are explicit; amounts use integer minor units; posted entries are append-only and balanced; available balance is derived or safely materialized from journal; no direct balance mutation; each operation has idempotency/provider references; customer cash and non-cash promo value remain distinct; seller pending/held/available/paid states are separate; financial/order snapshots are immutable; correction uses linked compensating entries; records cannot be cascade-deleted. Model per-market eligibility, limits, status/freeze, timestamps, actor, reason and audit metadata. This is a target model only; legal/accounting/provider design and manifest approval precede migrations.


## Section 44 domain-model coverage — full platform inventory

Before migrations, model and define ownership/cardinality, lifecycle, uniqueness, indexes, retention and market scope for the target domains in Section 44: admin configuration/publication/audit; taxonomy and category attributes; canonical products, variants/SKU, seller offers and listing moderation; seller/business/shop/KYC/staff/appeals; customer profile/address/consent/privacy requests; orders, seller suborders/fulfillment groups, cancellation/dispute/returns; inventory ledger/reservations/reconciliation; payment attempts/provider events/refunds; commission/fee policy versions/effective dates and settlement/payout records; shipping zones/rates/labels/tracking; promotion/campaign/ad budgets and valid events; search synonym/facet/ranking configuration and provider cost/health; review/moderation/content/SEO/media/redirect records; integration connection metadata without secrets; analytics events/reports; support tickets/communications/notification templates; market/locale/currency/tax/legal policy; RBAC/audit/security events; and wallet/finance ledger entities from Section 43.

Tenant/market boundaries must be explicit and enforced at query/service level. Preserve immutable historical price, tax, currency, commission, FX, consent and policy snapshots where legally/operationally required. These are conceptual requirements, not approved migrations or implemented models.



## Section 45 domain-model follow-up

Before implementing the additional requirements in `WEBSITE_REQUIREMENTS_AND_PROCESS.md` Section 45, reconcile the model for canonical product/product variant/seller offer identity, product provenance/compliance/recall traceability, versioned price rules and accepted quote snapshots, buyer organizations and purchasing roles, support cases/SLA events, bulk-job records, risk cases, versioned operational configuration, event schemas/lineage, seller offboarding and recovery/audit records. Preserve immutable order/financial snapshots and existing actor/tenant boundaries. This is a model-planning note, not an approved schema migration.



## Section 46 model refinements
Before implementation, model or explicitly map: typed/versioned configuration; homepage/theme/menu publication versions; taxonomy attribute sets and slug redirects; canonical products/variants/offers and listing moderation; KYC cases/protected document metadata; separate order/payment/fulfillment/return/settlement state records; inventory ledger/reservations; promotions with funding attribution; ad campaign/placement/pacing/billing; integration connections/webhook attempts; support cases/SLA events; market profiles and localization versions; consent/privacy requests; wallet balances derived from immutable ledger; upload/media processing states; bulk jobs and row outcomes; audit events and traceability evidence. Preserve tenant boundaries, immutable financial/order snapshots and append-only histories. This is not a schema migration approval.


## Requirements traceability update — 2026-11-29

Use `docs/REQUIREMENTS_TRACEABILITY.md` as the domain acceptance index when turning conceptual entities into schema/API work. Section 46 remains conceptual and does not authorize migrations. Preserve separate canonical product, variant, seller offer, seller, shop, brand, business profile, order/fulfillment/payment/return/settlement/payout records; use immutable financial snapshots and ledger-derived balances. Add exact schema paths and migration tests to the ledger only after manifest approval.


## Section 47 data-model candidates (design only; no migration approval)
- Market shipping lane/import policy: named Incoterm + version, DDP vs recipient-paid import charges, importer of record, quote mode/source/expiry, customs broker and supported document types.
- Product/listing customs attributes: HS code with country/version/review state, origin country/evidence, customs description, restricted-market classification; immutable order-line customs snapshots.
- Cross-border return policy/RMA: return destination/hub, payer, customs workflow, returnless eligibility threshold/policy version, inspection/restock/disposal and carrier event links.
- Payment method/provider capability + market mandates; country address schema/version and tax-ID type/validation state.
- Finance period/close, settlement batch, reconciliation match/exception, approval and linked adjustment/reversal.
- IP claim/brand authorization/evidence/appeal/counter-notice/repeat-infringer decision; recall scope by product/variant/lot and affected-order notification acknowledgements.
- Support elevation grant: ticket, actor, target, scope, reason, step-up, expiry/revocation and immutable viewed/acted record events.
- Risk policy/version and abuse counter windows; WAF/rate/bot configuration with bounds and audit.
- Seller warehouse/location, location stock ledger/reservation/allocation/transfer, carrier label/AWB, pickup manifest, delivery attempt/RTO/damage claim; seller staff role and scoped permission grants.
- Customer document grants, saved address/preferences, RMA/replacement/dispute, channel/purpose notification consent and quiet-hour settings.
- Conditional delivery actor/zone/assignment/POD/event-source/ETA freshness models.
All financial values use approved decimal-safe minor-unit/currency representation; all sensitive evidence and private documents require ownership/access controls.


## Section 47.11 data-model candidates (design only)
- Market/lane screening decision: subject/transaction scope, source/provider and version, screened-at time, outcome, reviewer, appeal/recheck evidence; store only necessary data and protect risk signals.
- Product safety evidence: certificate type/issuer/market/validity, warnings, lot/batch/serial and recall case/affected orders/acknowledgements.
- Consumer disclosure/policy version: seller identity/platform role, seller/shipper/tax responsibility, sponsored-placement disclosure, total-price components, rights/complaint channel and effective market/date.
- Chargeback case: provider reason code/deadline, evidence references, submission receipt/outcome, linked order/payment/refund/ledger and approved seller reserve decision.
- Seller liability/insurance and statutory report/filing: market, registration/coverage, validity, report period, version, submission/correction evidence and retention policy.


## Section 48 data-model implications (requirements only)
Future models must support immutable order-level seller/MoR, invoice and tax responsibility snapshots; export/remittance evidence linked to seller/order/shipment/settlement; versioned lane/category restrictions; seller probation/reserve cases; shop pause distinct from enforcement; staged import jobs and row outcomes; cart/session merge lifecycle; line-level discount/tax/shipping/refund allocations; alert consent/suppression; shipment packages with item-quantity allocation and event history; address/RTO/inspection/claim records; support access grants/audit/export; and migration version/checksum/recovery metadata. No schema is authorized until exact paths and model decisions are approved.


## Section 48 review refinement conceptual data requirements
Order/quote snapshots should retain delivery rule and edition, named place, importer-of-record arrangement, charge components and payer, currency/FX source-rate-time, quote source/expiry and firm-vs-estimate flag. Payment records must distinguish authorization, capture, provider settlement, seller payout, void/reversal and refund; preserve provider references/idempotency and reconciliation exceptions. Conceptual only; no schema approved.


## Sections 65–66 conceptual data-model requirements (no schema authorization)
Conceptually account for grievance cases and deadline events; complaint copies and external referral receipts; market compliance profiles/rule versions; seller/product/offer disclosure snapshots; price history and ranking/sponsored policy versions; consent purpose/vendor/version/withdrawal records; notice/appeal/recall and affected lot/order/customer links; seller-quality metrics with denominator/window/provenance/dispute; and message threads/attachments/moderation/retention only if messaging is approved. Protect PII and legal evidence with scoped access/retention. Exact schema/migration paths require manifest approval.


## Persistence decision and implementation status — 2026-11-29
Initial persistence default is MongoDB + Mongoose (ADR-004), following the supplied roadmap. Local development uses MongoDB 8.0 Compose. This conceptual model remains unimplemented: no Mongoose models, repositories, indexes, migrations or database-backed service exists. Production host/region/backup/secret decisions remain separate from the local foundation. Preserve marketplace invariants through explicit ownership, unique constraints/indexes, atomic updates, idempotency and immutable financial/order records; do not rely on ODM validation alone for concurrency or financial integrity.


## International operating entities and finance model additions — requirements only
Before implementation, extend and review the conceptual model for these distinct records (names are illustrative domain concepts, not approved code paths):
- MarketActivation / LegalRegisterEntry / ConsumerDisclosureVersion / GrievanceCase / ConsentPurpose / ProcessorTransferAssessment.
- MarketAddressSchema / PaymentProviderCapability / PaymentMandate / ExportScreeningCase / ProductLaneEligibility / SellerReportingRecord.
- CustomsClassification / OriginEvidence / IncotermQuoteSnapshot / LandedCostComponent / CustomsDocumentVersion / CrossBorderReturnLane.
- WarehouseLocation / LocationInventoryLedger / StockTransfer / AllocationDecision / CarrierLabel / PickupManifest / CarrierAcceptanceEvent / RTOInspection.
- SellerStaffMembership / SellerRoleAssignment / SellerProbationPolicy / ReserveHold / SellerPauseSchedule / SellerOffboardingCase.
- FinancialPeriod / SettlementBatch / ReconciliationException / ChargebackRepresentment / FinancialCloseApproval.
- IPClaim / BrandAuthorization / CounterNotice / RepeatInfringerOutcome / RecallCase / LotBatch / SafetyAcknowledgement.
- SupportAccessGrant / ImpersonationSession (disabled unless approved) / AbuseRatePolicy / AISearchBudget.
- SellerProductDisclosureSnapshot / OrderDocumentGrant / FulfillmentPackage / PackageMilestone / ReturnLine / ReplacementCase / DisputeCase.
- NotificationConsent / DeliveryAttempt / GuestCartToken / CartMergeResult / WishlistAlertSubscription / AlertSuppression.
- PriceAllocationSnapshot / PromotionFundingAllocation / RefundAllocation / SellerRecoveryEntry / PaymentOutcomeReconciliation.
- MigrationExecution / BackfillCheckpoint / MigrationRecoveryEvidence.

All financial entries are immutable/append-only with compensating corrections; amounts use integer minor units and currency-specific rounding. Store market, seller/merchant-of-record, tax, price, currency, Incoterm, disclosure, payment and fulfillment snapshots at the relevant transaction boundary. Keep customer wallet/stored-value separate from seller earnings/payables/payouts and gated per Sections 43 and 47.10. Do not generate schemas until exact field contracts, indexes, retention, ownership and acceptance tests are approved.


## CATALOGUE-IDENTITY-1 — implemented model slice (2026-11-30)

The first persisted-schema model slice is implemented in `src/lib/server/models/catalogue.ts` (schema definitions only; no migration or records):

- **Product:** canonical `name`, unique normalized `slug`, `description`, required Category ObjectId reference and `draft | approved | suspended` status (default `draft`). No seller/shop/price fields.
- **Listing:** Product, SellerProfile and Shop ObjectId references; shop-scoped normalized seller SKU; non-negative safe integer `priceMinor`; explicit three-letter currency; condition and `draft | pendingReview | active | suspended` status (default `draft`).
- Both schemas are strict and timestamped. Index declarations cover Product slug uniqueness/category-status and Listing shop-SKU uniqueness/product-status/seller-status/shop-status.
- This does not implement Brand, ProductVariant, inventory, seller/shop records, ownership authorization, moderation services, migrations or public catalogue reads. Status values alone do not grant publication.


## SELLER-SHOP-IDENTITY-1 — implemented identity model slice (2026-11-30)

Schema definitions are present in `src/lib/server/models/seller-shop.ts` (no migration or records):

- **SellerProfile:** public display name, normalized unique slug and `draft | pendingReview | approved | suspended | closed` status (default `draft`).
- **Shop:** required SellerProfile ObjectId reference, name, normalized unique public slug, optional description and `draft | pendingReview | active | paused | suspended | closed` status (default `draft`).
- Cardinality: one SellerProfile can have many Shops; each Shop references one SellerProfile. Listing retains sellerId and shopId separately, so future listing service must verify Shop.sellerId matches Listing.sellerId.
- No account/user binding, private legal/KYC fields, payout data, authorization, API, migration, seed, service or public DB-backed shop page is implemented. Status alone does not grant visibility or permissions.


## PRODUCT-VARIANT-IDENTITY-1 — implemented model slice (2026-11-30)

ProductVariant is a canonical Product child, implemented in `src/lib/server/models/catalogue.ts` (schema definitions only; no migration or records):
- Required Product ObjectId reference, label, normalized stable variantKey, key/value descriptive attributes and `draft | approved | suspended` status (default `draft`).
- Unique compound index declaration on `productId + variantKey`; query index on product/status.
- Listing may optionally reference ProductVariant through `variantId`; simple product listings remain supported. Seller SKU, price, currency and stock are not stored on ProductVariant.
- Future listing service must verify the referenced variant belongs to the same Product and is eligible. No variant matrix, category attribute engine, media mapping, inventory, service/API, migration, seed or buyer selector is implemented.


## BRAND-IDENTITY-1 — implemented model slice (2026-11-30)

Brand is a canonical catalogue identity, separate from seller/shop and verification, implemented in `src/lib/server/models/brand.ts` (schema only; no migration or records):
- Required name and normalized unique slug; optional bounded description; optional Category ObjectId associations with duplicate-reference validation.
- `draft | pendingReview | approved | suspended | archived` status (default `draft`); strict schema and timestamps.
- Product.brandId is an optional Brand ObjectId reference. Future authorized product service must verify Brand status and category compatibility before publication.
- No official/verified claim, alias/import, moderation service, admin/public route, API, migration/index deployment, seed or storefront page is implemented.


## CATEGORY-ATTRIBUTE-SET-1 — implemented model slice (2026-11-30)

CategoryAttributeSet is a versioned category schema model in `src/lib/server/models/category-attributes.ts` (no migration or records):
- Required Category ObjectId reference and positive integer version.
- Embedded attributes have normalized key, label, `text | number | boolean | enum` type, required/searchable/filterable flags, optional unit for numeric attributes and allowed values only for enum type.
- Unique attribute keys and case-insensitive enum values; draft-first lifecycle; unique `(categoryId, version)` index declaration.
- Product/listing attribute values, service-level validation against an approved set, immutability/publication/rollback, admin forms, API and migration/index deployment are not implemented.


## PRODUCT-ATTRIBUTE-VALUE-1 — implemented model slice (2026-11-30)

Product may store an attribute snapshot in `src/lib/server/models/catalogue.ts`:
- Optional CategoryAttributeSet ObjectId and positive integer version.
- Embedded typed values use `text | number | boolean | enum`, normalized unique keys and exactly one matching value field; finite numeric values and non-empty text/enum values are validated. Boolean false is treated as a valid value.
- Any non-empty attribute list requires both set ID and version. Products with no attributes remain backward compatible.
- Model cannot load the referenced set; future authorized product service must validate category match, approved status, required attributes, enum membership and unit semantics. No product records or migration were created.


## LISTING-ELIGIBILITY-1 — implemented domain validation slice (2026-11-30)

`src/lib/server/services/listing-eligibility.ts` exposes a pure `evaluateListingEligibility` function:
- Requires loaded Listing, Product, Category, SellerProfile and Shop snapshots; missing required snapshots return ineligible reasons.
- Checks active/approved lifecycle and IDs; verifies Shop.sellerId matches Listing seller and Shop identity.
- When linked, requires approved Brand/category compatibility, approved CategoryAttributeSet matching Product ID/category/version, and approved ProductVariant belonging to the Product.
- Returns `{ eligible, reasons }`; stable reason codes support caller logging and tests.
- Caller must load exact related records. This is not auth/RBAC, database access, seller write service, public query, publication or route implementation.


## PUBLIC-LISTING-READ-1 — implemented service slice (2026-11-30)

`src/lib/server/services/public-catalogue.ts` exports `getPublicListingById(listingId)`:
- Rejects malformed IDs; reads only active Listing and loads Product, SellerProfile, Shop, Category and optional Brand, CategoryAttributeSet and ProductVariant by their stored references.
- Calls `evaluateListingEligibility`; missing or mismatched related records fail closed (null).
- Returns a typed public DTO with listing price/currency/condition and safe product/category/seller/shop/brand/variant fields. Seller SKU, internal sellerId and inventory/payment data are not returned.
- No route, public listing collection/search, pagination, seller write service, auth/RBAC, migration/index deployment or public-market activation is implemented.


## PUBLIC-PRODUCT-OFFERS-1 — implemented offer aggregation slice (2026-11-30)

`src/lib/server/services/public-catalogue.ts` exports `getPublicOffersByProductSlug(slug, { limit })`:
- Finds an approved canonical Product by normalized slug; invalid/unknown/draft product returns an empty result.
- Queries active Listing candidates in ascending priceMinor then ID order, bounded to at most 100 candidates; loads public detail in batches of 12 and reuses the cross-model eligibility validator.
- Returns sanitized public offers and `hasMoreCandidates` when the bounded scan may not include all candidates. Offer DTO does not expose seller SKU, sellerId, inventory or payment fields.
- No public route, product page, checkout, search/pagination across the marketplace, seller write service or production activation is implemented.


## PUBLIC-LISTING-PAGE-1 — implemented paginated listing slice (2026-11-30)

`src/lib/server/services/public-catalogue.ts` exports `listPublicListings({ limit, after, shopId })`:
- Uses active Listing records sorted by stable ObjectId; optional shop scope.
- Rejects malformed cursor/shop IDs with an empty page.
- Scans at most 100 candidates and loads details in batches of 12, reusing `getPublicListingById` and cross-model eligibility.
- Returns eligible items, nextCursor and hasMoreCandidates; cursor advances over filtered candidates when needed.
- No route, browse UI, total count, marketplace search, filters, auth/RBAC, seller write service or production activation is implemented.


## Implemented identity model note — 2026-11-30

The initial identity concepts above now have these strict Mongoose foundations:
- `UserAccount` uses the conventional `users` collection with normalized unique email and lifecycle status; client registration cannot set role/password/seller privilege fields.
- `AuthIdentity` uses `auth_identities` and stores only `provider` (`google` or `apple`), case-sensitive opaque `providerAccountId`, and canonical `userId` reference. Unique indexes enforce one provider subject → one account and at most one identity per provider per account.
- `AccessGrant` is separate from UserAccount and holds server-assigned seller/support/admin grants; the pure authorization policy consumes only trusted loaded grants.

These models do not implement OAuth callbacks, verified email/account linking, session resolution, index deployment or route protection. Do not link accounts based on email alone.


## OAuth account resolution service note — 2026-11-30
`src/lib/server/services/oauth-account.ts` resolves provider subjects through `AuthIdentity` to an active `UserAccount`; new accounts require provider-verified email and no existing canonical email account. It uses unique indexes for race protection and performs scoped cleanup if identity creation fails. The service returns canonical account ID only and does not create Auth.js sessions or expose a route. Provider callback verification and production index deployment remain prerequisites.


## Seller verification evidence — evaluator contract

Policy revisions bind market, seller type, requirement identifiers
and optional maximum evidence age/required expiry. The evaluator
requires a nonempty explicit policy and rejects inconsistent scope,
duplicates and malformed review metadata.

Future persistence must establish authoritative application and
subject revisions, policy publication approval, evidence version
history, reviewer identity/authorization, source provenance,
restricted audit, storage authorization and applicable retention.

Only trusted server records may supply evaluation inputs.
Evidence requirements being satisfied does not authorize seller
approval, shop publication, payments or payouts.


## Seller verification policy persistence

SellerVerificationPolicyIdentity:
- Unique marketId and sellerType combination.
- Stable policy identity and attributed creator.
- Append-only application-level model.

SellerVerificationPolicyRevision:
- Unique policyId and positive policyRevision.
- Explicit market/entity scope and controlled requirements.
- Immutable revision content, creator and change rationale.
- Shared validation with the verification evaluator.

All stored revisions are unpublished candidates.
No revision is authoritative merely because it exists.

Future services must transactionally enforce parent identity
and scope, consecutive revisions, active-account/admin
authorization, step-up, legal approval, publication CAS,
audit evidence and effective-policy selection.

Model middleware is defense in depth, not a database
security boundary. Restricted database permissions,
index deployment and direct-write prevention remain required.


## Seller verification publication foundation

SellerVerificationPolicyPublication stores immutable events
binding policy identity, revision identity, revision number,
market/entity scope, sequence, action, actor and recorded time.

Publish events require an approval record reference.
Withdraw events do not authorize fallback.

The structural selector returns only the exact revision
referenced by the supplied latest publication record.

A reference alone does not prove approval. Trusted approval
storage, evidence validity, effective-policy repository,
legal acceptance, step-up, consecutive sequence enforcement,
audit and transactional authorization remain outstanding.

No live writer or automatic publication is introduced.


## Seller verification policy approval evidence

SellerVerificationPolicyApproval:
- Immutable exact policy/revision and market/entity binding.
- Accountable approver and governance decision reference.
- Explicit approval and expiry timestamps.
- Multiple historical approvals can exist.

SellerVerificationPolicyApprovalRevocation:
- Append-only attributable revocation.
- Unique approval record reference.
- Controlled reason codes.

Structural selection requires matching unexpired approval,
valid chronology, distinct policy author and approver,
and absence of a revocation record.

No reference or model validation proves actual legal authority.
No live approval writer, publication writer or authoritative
effective-policy repository is introduced.

Future services must authenticate governance decision evidence,
derive all actor/revision metadata from trusted storage, enforce
step-up and transaction ordering, and append immutable audit.
Reapproval must create a new record rather than remove revocation.


## Seller verification subject revisions

SellerVerificationSubjectRevision is an immutable
verification context linked to an existing seller
application and account.

Required fields:
- applicationId and applicationVersion
- subjectRevision
- userId
- marketId and sellerType
- sourceApplicationUpdatedAt
- createdBy

Unique index: applicationId + subjectRevision.

The strict evaluator projection contains only
applicationId, applicationVersion, subjectRevision,
marketId and sellerType.

Raw identity documents, identity numbers, banking
details, provider credentials, approval state and
seller grants are deliberately excluded.

Subject records do not establish identity verification
or seller approval merely by existing.

Future transactional services must validate ownership,
application state, material identity changes, market
authorization, consecutive revisions, current-subject
selection, concurrency and attributed audit.

The source application timestamp records provenance.
A stable identity-specific revision mechanism must be
established before automatic subject reuse, so ordinary
workflow changes do not invalidate evidence unnecessarily.

Historical subjects remain append-only through normal
model operations. Database access controls, approved
retention/deletion rules and deployed index verification
remain required.

No production subject writer, evidence upload or
seller approval operation is introduced.


## Seller verification evidence persistence

SellerVerificationEvidenceSubmission:
- Immutable application, application version, subject revision,
  policy identity, policy revision and requirement linkage.
- Owner account, submitter and submission timestamp.
- Positive evidence revision and opaque protected asset reference.

Unique index:
applicationId + applicationVersion + subjectRevision
+ policyId + policyRevision + requirementId + evidenceRevision.

SellerVerificationEvidenceReview:
- Immutable exact evidence reference and review sequence.
- Accountable reviewer, source reference, source version
  and protected rationale reference.
- Accepted, rejected or revoked status.
- Review timestamp and optional acceptance expiry.

Unique index: evidenceId + reviewSequence.

No review means pending. Replacement evidence cannot inherit
an earlier submission's review. Projection rejects foreign
review linkage, self-review and invalid chronology.

The structural projection excludes protected actor, asset,
source and rationale metadata.

Future services must establish authoritative current-record
selection, consecutive revisions, allowed review transitions,
ownership, asset safety, source authenticity, transactional
audit and concurrent authorization revocation ordering.

Opaque references are not implemented secure storage or
verification providers. Model validation is not authorization.

Normal model operations preserve historical records.
Database permissions, approved retention/deletion procedures
and deployed index verification remain mandatory.

No live evidence writer, upload, provider or seller approval.


## Transactional seller verification subject lifecycle

SellerApplication gains server-controlled identityRevision
(default 1) and verificationSubjectRevision (default 0).

Draft edit and submission increment identityRevision only
when businessName or sellerType materially changes.
Future material identity fields must extend this contract.

SellerVerificationSubjectRevision requires
sourceIdentityRevision, alongside source timestamp provenance.

Subject creation writes the parent application pointer,
appends an immutable revision and records audit in one
transaction. Existing identity and market may reuse a subject.
A material identity or authorized market change creates a
new subject revision without inheriting prior evidence.

No historical unbound subject is silently upgraded.
Normal application workflow changes do not change
identityRevision. Current-subject checks remain mandatory
before evidence submission and approval.

Legacy defaults are intended for applications created
before the subject writer. Production index/data readiness
and legacy-data inspection remain pre-live requirements.


## Versioned seller agreements

SellerAgreementRevision stores an immutable candidate
bundle of seller agreement and fee terms for one exact
market/entity scope and version.

Both content references and SHA-256 digests are required,
with an explicit language, author, recorded date and
proposed effective date.

Unique scope: marketId, sellerType, agreementVersion.
Language is bound to the version; multilingual variants
and equivalence require a governed future design.

SellerAgreementAcceptance binds the exact agreement
revision, version, digests, language and effective date
to an application, application version, subject revision,
identity revision, applicant and signer.

Opaque signer-authority and presentation evidence
references are required. Notice reference is nullable
for structural persistence only; applicability must
be established by trusted future services.

Unique acceptance scope is applicationId,
applicationVersion, subjectRevision and
agreementRevisionId. Presentation reference is unique
to prevent ordinary duplicate receipt persistence.

Records block ordinary mutation and deletion.
Model middleware is not a database permission boundary.

No candidate is automatically effective. No actual
agreement content or fee schedules have been approved.

Future orders, commission and financial records must
retain the exact applicable agreement/acceptance
references, not dynamically recalculate historical
obligations from the latest agreement.


## Seller agreement publication history

SellerAgreementPublication is an immutable event
bound to an exact market/entity, agreement revision,
agreement version, publication sequence, action,
actor, governance decision and recorded timestamp.

Unique index:
marketId, sellerType, publicationSequence.

Publication sequences advance consecutively through
the trusted writer. A new publish event must increase
the agreement version.

Withdrawal preserves the exact previously published
revision and all historical acceptances.

No previous version becomes effective automatically.
Restoration requires a new governed agreement revision.

Candidate storage does not establish publication.
All production database permissions, deployed indexes,
genuine governance records and retention controls
remain mandatory before live acceptance.

### Synthetic agreement presentations

The new internal presentation record is used only under the exact isolated development gate. It binds actor, application version and update token, identity and subject revisions, agreement revision/version, publication ID/sequence, document digests, issuance time and expiration. Reissuing the same binding within the same 15-minute window reuses the record. The append-only presentation remains available to substantiate historical synthetic acceptance even after its authorization window expires. It stores fingerprints and scope metadata only. The original agreement acceptance and audit models hold assent and receipt data.

### Governed approval readiness data

Synthetic presentation records remain compatible with their original deterministic IDs. Model-level validation recomputes the binding from BSON IDs, versions, document digests and issuance window. Expiration is exactly 15 minutes after issuance and issuance cannot precede the bound application token. Normal document save, update, delete, bulk and insert-many paths cannot mutate or bypass the append-only record.

`sellerapprovalfences` uses the structured market and seller-type key as its unique document ID and stores a positive, monotonic revision. Both enrolled publication writers update it atomically with state and audit. No seller profile schema, public visibility or grant behavior changes. The existing unique owner link and draft profile state are preserved.

### Governed session and authority data

`UserAccount.sessionEpoch` invalidates all prior bound sessions when advanced. `authorityRevision` is a safe-integer compare-and-set token for account and session commands. Legacy records with absent counters begin at zero. Malformed values and exhausted revisions fail closed. Suspension advances the epoch with the account state and audit.

`account_sessions` stores only the hashed Auth.js binding, canonical owner, epoch, absolute issuance/expiration and optional revocation actor and time. Runtime authorization checks expiration independently of TTL cleanup. A missing record cannot be recreated by JWT refresh. The platform authority fence is a separate unique singleton key in `sellerapprovalfences`. Distinct market/entity records retain their own monotonic revisions.

An existing immutable audit event records independent evidence for an exact governed command digest and target. Successful mutations create their own immutable audit event linked to that evidence. Grant revocation retains the original AccessGrant row with terminal revocation metadata and an immutable audit record. Verification revocation uses the established unique approval-record revocation model.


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
