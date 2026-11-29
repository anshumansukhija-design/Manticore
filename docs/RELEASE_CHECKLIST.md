# Manticore — Release and Pilot Checklist

A completed checklist is evidence-based. A successful local build is not a production launch.

## Before a pilot
- [ ] Business model, seller terms, privacy policy, terms of use, returns/refunds and customer support process reviewed.
- [ ] India pilot requirements reviewed: GST/tax handling, invoices, seller verification, consumer protection and payment provider requirements.
- [ ] Hosting, database region, backups, restore, monitoring and alerting configured.
- [ ] Authentication and role-based access tested.
- [ ] Seller approval and listing moderation tested.
- [ ] Product/shop search tested against real records.
- [ ] AI search safety and fallback tests passed.
- [ ] Inventory concurrency and order state transitions tested.
- [ ] Payment provider sandbox flow and webhook idempotency tested.
- [ ] Secrets configured in deployment environment; none committed.
- [ ] Accessibility, mobile, performance and security review completed.
- [ ] CI workflow passed on the release commit.
- [ ] Pilot sellers and support/incident contact selected.
- [ ] Rollback and incident response steps documented.

## Pilot launch
- [ ] Deploy to staging and run smoke tests.
- [ ] Invite limited pilot sellers/customers.
- [ ] Monitor errors, search quality, stock/order reconciliation and support tickets.
- [ ] Keep payment mode in sandbox until the owner approves live processing and all prerequisites are met.
- [ ] Record pilot feedback and prioritize fixes.

## International expansion
Do not treat an India pilot as international readiness. Review each target country for currencies, tax/VAT, shipping/returns, seller verification, payment support, privacy, consumer law, localization and support coverage.
