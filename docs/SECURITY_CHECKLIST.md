# Manticore — Security Checklist

Use this checklist during feature implementation and before pilot launch. Mark items only with evidence.

## Secrets and configuration
- [ ] Secrets stored only in local environment variables or hosting secrets.
- [ ] No .env files, API keys, database URLs or credentials committed.
- [ ] Server-only variables are not exposed through NEXT_PUBLIC_.
- [ ] Environment configuration is validated at startup.

## Authentication and authorization
- [ ] Authentication provider and session strategy documented.
- [ ] Every private route/action requires authentication.
- [ ] Seller resource access is scoped to authenticated seller.
- [ ] Customer cannot access another customer's profile/order.
- [ ] Admin permissions are checked server-side and least-privilege.
- [ ] Unapproved shops/listings are not public.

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

## Marketplace integrity
- [ ] Prices and totals recalculated server-side.
- [ ] Stock updates use concurrency-safe rules.
- [ ] Order item snapshots are immutable.
- [ ] Payment webhooks have signature verification and idempotency.
- [ ] Refund/payout permissions and audit records are enforced.

## AI search
- [ ] AI output validated against strict schema.
- [ ] Only allowlisted filters reach search repository.
- [ ] AI cannot create records or alter prices/stock/orders.
- [ ] Prompt injection and malformed output tests exist.
- [ ] Conventional search fallback exists.

## Operations
- [ ] Database access least-privilege and TLS.
- [ ] Backups and restore procedure tested.
- [ ] Audit logs cover sensitive actions.
- [ ] Dependency and CI checks are maintained.
- [ ] Privacy, terms, seller policy, tax and legal review completed before public launch.
