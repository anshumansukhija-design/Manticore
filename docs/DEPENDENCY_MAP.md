# Manticore — Dependency Map

This map describes build order. Add exact file-level dependencies before each batch; the manifest remains the exact path authority.

## Stage dependency sequence
1. Project control docs -> specification, manifest, master state, architecture, decision log, dependency map, batch log.
2. UI foundation/navigation -> existing Next.js foundation and approved route/component paths.
3. Database/server foundation -> approved database/provider decision, environment example, connection/error/logging/validation utilities.
4. Catalogue/categories -> database connection, product/category schema/model, repository, service, seed data.
5. Shops/sellers -> account/auth design, shop/seller schema, ownership and approval rules.
6. Seller listing/inventory -> seller/shop service, media storage adapter, inventory movement model.
7. Conventional product/shop search -> catalogue and shop repositories, query schema, allowlisted filters, pagination and indexes.
8. AI search -> conventional search service first; AI parser adapter, strict output schema, normalization, fallback and adversarial tests.
9. Customer account/cart -> authentication, product/listing reads, current stock/price validation.
10. Checkout/orders/payments -> cart validation, order snapshots, stock reservation, payment adapter, webhook signature/idempotency.
11. Admin controls -> authorization, seller/listing/order services, audit logging.
12. Shipping/returns/support/notifications -> orders, provider adapters and documented policies.
13. Hardening/pilot -> unit/integration/e2e coverage, accessibility, security review, indexes, backups/restore, monitoring and deployment review.

## Layer rules
- UI may call approved server actions/route handlers, not database repositories directly.
- Route handlers validate request data and authorize before invoking services.
- Services enforce business rules and use repositories.
- Repositories encapsulate database queries.
- AI parser output must pass schema validation and filter allowlists before search execution.
- Payment/webhook handlers verify signatures and idempotency before changing order/payment state.
- Seller-owned reads and writes must include authenticated seller scope.

## Batch planning rule
Before a batch, list each exact file, its imports, required existing files, any new dependencies, and tests. If a dependency is missing, update the manifest first and stop rather than inventing a stub.
