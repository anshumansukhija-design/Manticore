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
Proposed database: MongoDB Atlas with Mongoose, pending owner approval and a documented decision. Use one data-access approach consistently.
- Validate inputs with Zod at external boundaries.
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
