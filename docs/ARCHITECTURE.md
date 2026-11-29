# Manticore — Architecture (Draft)

## Architectural style
Use a modular monolith deployed as one Next.js application initially. Keep feature boundaries clear so modules can be extracted later only if proven necessary. Avoid microservices and distributed infrastructure at the start.

## Current application foundation
- Next.js App Router
- TypeScript
- Tailwind CSS v4
- React
- ESLint and TypeScript scripts
- GitHub Actions CI workflow

## Target logical layers
1. App routes and UI: route composition, accessible components, loading/empty/error states.
2. Feature services: business rules for catalogue, shops, inventory, cart, orders, moderation and search.
3. Repositories: persistence queries; no direct database calls from UI components.
4. Models/schemas: persisted data shape and validation boundaries.
5. Server infrastructure: database connection, auth/permissions, validation, errors, logging, rate limiting, storage and integrations.
6. External adapters: AI provider, media storage, email, payments and shipping; provider-specific code stays behind interfaces.

## Request flow
Browser -> Next.js route/page or route handler -> authentication and authorization -> input validation -> feature service -> repository -> database -> validated response.

For AI product search:
Customer typed query -> AI parser adapter (structured output only) -> schema validation and allowlist normalization -> conventional search service/repository -> database results -> UI.
The AI parser does not query arbitrary collections, write records, or supply product facts. Search results are sourced from the database.

## Data ownership and access
- Every seller-owned record carries an ownership reference.
- Seller operations scope records to the authenticated seller on the server.
- Admin privileges are checked server-side and audited for sensitive actions.
- Public queries exclude unapproved, inactive or unavailable listings according to documented visibility rules.
- Order item data is snapshotted at purchase time.

## Database and integrations
Initial persistence decision: MongoDB with Mongoose, following ADR-004 and the supplied roadmap. Local development uses the repository's MongoDB 8.0 Compose service; production managed host/region/plan and backups remain deployment-owner decisions. Use one data-access approach consistently.
- Validate inputs and environment configuration with Zod at external boundaries.
- Store product images in object storage through a storage adapter.
- Authentication provider, email, payment and shipping providers remain undecided until requirements, supported regions, costs and security are reviewed.
- Use provider sandbox for payment testing; no live payment processing in early stages.

## Reliability and security
- Centralized typed errors and structured logs.
- Server-side validation and authorization.
- Rate limiting for login, search abuse, uploads, checkout and sensitive mutations.
- Database indexes documented and tested.
- Idempotency and signature verification for payment webhooks.
- Stock reservation/release rules designed before checkout.
- Unit/integration/e2e tests; CI runs lint, typecheck and build, later expanded with tests.

## Deployment evolution
Start with one application and managed database. Add background jobs, cache, search engine or separate services only when measured product requirements justify them. Pilot deployment is not an international launch; localization, currency, tax, shipping, seller verification and legal requirements need separate review.

## Marketplace operating architecture additions
Read [MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md](./MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md) for the product-level module inventory and owner requirements.

### Domain boundaries
Keep account/customer, seller, shop, business profile, brand, product, seller listing/offer, category/attribute, order/order-item snapshot, payment/refund, shipment/return, settlement/payout, campaign/ad and market configuration as distinct domain concepts. Final schema decisions belong in DATA_MODEL.md before implementation. Do not assume one seller equals one shop or one product equals one seller offer.

### Experience configuration
Homepage, navigation, CMS and theme settings should be data-driven through a validated configuration/content service. Admin edits must use drafts, preview, validation, publication/versioning and rollback. Do not allow arbitrary scripts or untrusted CSS to be injected into the storefront.

### Admin configuration architecture
Admin modules call authorized server services; configuration writes are validated, scoped and audited. Secrets remain server-side and encrypted. High-risk changes (live payments, payouts, permissions, market activation and destructive/bulk operations) require elevated permissions and explicit confirmation. Integration adapters isolate provider APIs from marketplace business logic.

### International market boundary
Market configuration is an explicit domain object containing supported locale/currency, tax and invoice settings, payment methods, shipping/returns, seller eligibility, product restrictions and policies. A market is not public/active until its readiness requirements are met.
## Additional architecture constraints from the complete engineering playbook

See `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` Sections 2–5 and 16–17.

- Keep the modular monolith and explicit feature-service boundaries.
- Routes/pages orchestrate feature services; no raw DB queries or direct model imports from UI/routes.
- Shared components remain presentation-only and never access secrets/database/domain logic.
- Feature modules communicate through public service contracts; avoid cross-feature internal imports.
- Server-only infrastructure contains DB, auth, permission checks, validation, logging, rate limits, security, storage, transactions, payment adapters and jobs.
- Create routes/modules incrementally when dependencies and manifest paths are approved.
- Payment/inventory operations require idempotency, immutable snapshots, atomic reservation and safe release.
- Homepage, theme, menus and integration configuration should be versioned configuration with validation, preview/publish and rollback where applicable—not arbitrary executable code.

## Acceptance traceability and implementation status

Use `docs/REQUIREMENTS_TRACEABILITY.md` to map owner requirements to domain boundaries, dependencies and acceptance evidence. The current app remains a synthetic demo; the ledger does not imply that target services/routes exist. New Admin/Seller/Customer/International workflows must call explicit domain services, enforce server-side auth/ownership, and use durable persistence/events where required. Keep presentation configuration separate from authorization and financial state.



## Current implementation snapshot and navigation integrity
The current main application is a Next.js synthetic demo using fixture data; it is not connected to the target modular-monolith domain/server layers. The focused branch restores the approved category browser, removes footer links to absent routes and makes CI lockfile-based. Keep route registry truthful: do not add placeholder seller/help/policy routes merely to satisfy presentation. Domain services, server auth/ownership and durable persistence must precede protected workflows.


## Section 47 architecture implications and phase boundaries
Architecture target remains a modular monolith with explicit domain/service contracts. Section 47 requires market-aware customs/landed-cost and reverse-logistics services; provider capability adapters for regional payments/address/tax validation; immutable finance periods and reconciliation exceptions; evidence-based IP/recall workflows; scoped support access and centralized risk/WAF policy; location-aware inventory/allocation and carrier/fleet event adapters; private customer document/return/notification services. These modules must not bypass server RBAC, tenant ownership, audit, outbox/idempotency or immutable snapshots. Phase 1 uses one approved market and only core provider/operational capabilities; advanced international, fleet, wallet, ads and integrations remain gated. No domain module is approved to be implemented directly in UI/page components.


## Current development environment (2026-11-29)
- Node.js 24 LTS is pinned in `.nvmrc` and consumed by CI.
- Local MongoDB 8.0 is provided by `compose.yaml`; use `.env.example` as a local-only template.
- No database connection/model/service code has been implemented yet. DB-1 and DB-2 are the next approved server-foundation batches in `PROJECT_MANIFEST.md`.


## International market and transaction integrity architecture — 2026-11-29
- Keep market rules, payment/shipping provider capability, address/tax validation, sanctions/export screening, consent, legal disclosure and shipping eligibility behind versioned, evidence-backed domain services. No AI-generated classification may authorize restricted goods, sanctions clearance or tax treatment.
- Model seller warehouses and per-location inventory as a ledger with transaction-backed reservations and explicit allocation; carrier label creation, acceptance, pickup, delivery and RTO inspection are distinct events.
- Finance uses immutable ledger/journal entries, effective-dated rules, period close locks, reconciliation queues and compensating corrections. Capture, provider settlement, seller payout and refund are separate state machines.
- Checkout/payment orchestration uses idempotency and provider reconciliation for unknown outcomes; retry only after lookup/reconciliation. Do not release committed stock or ask customers to repeat payment while status is unknown.
- Customer documents are private, time-limited and order/version-bound; package status is independent; line/quantity eligibility drives partial delivery/return/refund.
- Support access is ticket-bound, masked/read-only by default; elevated view-as requires separately approved just-in-time controls and immutable audit. WAF/rate/AI budgets are actor- and risk-aware.
- Use expand/contract migrations, checkpointed idempotent backfills, staging rehearsal and forward-fix recovery. Destructive rollback after writes is not presumed safe.
- Phase 1/2 and owner decisions in Sections 47.10 and 67.1 gate implementation. See canonical Sections 67–68; requirements are not deployed capabilities.
