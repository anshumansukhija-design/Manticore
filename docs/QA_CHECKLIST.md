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
- [ ] Owner-side browser test of `/products` and the full navigation after pulling latest main.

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
- [ ] Inputs have labels and validation messages.
- [ ] Color contrast and semantic headings reviewed.
- [ ] Loading, empty, error and success states exist.
- [ ] Mobile and desktop layouts reviewed.
