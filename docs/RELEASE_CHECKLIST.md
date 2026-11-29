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
## Additional launch readiness gates

Before pilot/production:
- [ ] Execute all 17 mandatory marketplace QA/security gates in Section 17; record separate evidence for each gate and every QA-17 subtopic.
- [ ] Verify complete category and public shop discovery; category reference layout has responsive/accessibility review.
- [ ] Homepage/menu/theme content has valid destinations, preview/publish/rollback and role permissions.
- [ ] Payment provider sandbox, signed webhook, reconciliation, refund and payout workflows tested before any live activation.
- [ ] Advertising labels, billing, budgets, attribution and organic ranking separation tested before ads launch.
- [ ] Google/Meta/other integrations have official authorization, least-privilege scopes, consent/privacy review, secret rotation and health monitoring.
- [ ] Each market passes country-specific tax/VAT/GST, payment, currency, shipping/returns, seller KYC, restricted products, privacy/consumer-law and support checks.
- [ ] Backup/restore, monitoring, alerting, accessibility, performance and incident response are exercised.
- [ ] Pilot sellers and limited rollout approved; do not claim international availability until markets are operationally activated.

## Requirements traceability release gate

- [ ] Review `docs/REQUIREMENTS_TRACEABILITY.md`; all launch-relevant requirements have implementation status, test evidence and accountable decision/approval.
- [ ] No Section 46 capability is represented as live merely because it is specified or linked in documentation.
- [ ] Applicable mandatory QA/security gates have actual recorded evidence; unresolved gates block pilot/market activation.
- [ ] Legal, tax, payment-provider, shipping, privacy and market approvals are recorded for the exact launch market.



## Current focused branch gate
- [ ] Focused branch CI runs npm ci, lint, typecheck and production build successfully.
- [ ] Category route/header links and footer destination audit are browser-tested at mobile/tablet/desktop.
- [ ] No dead links or placeholder routes are introduced.
- [ ] Update manifest/master state/batch log with observed results before merge; older CI runs are not evidence for this branch.


## Phase readiness and Section 47 release gates
- [ ] Release explicitly identifies Phase 1 pilot scope, single market/rails and manual operational controls; no Phase 2 capability exposed accidentally.
- [ ] Market/legal entity/provider approvals, tax/invoice responsibilities, address validation and privacy/data transfer review are recorded.
- [ ] Financial period lock, ledger reconciliation, exception ownership and restore evidence tested before production financial close.
- [ ] Customs/Incoterm/DDP or recipient-paid import-charge disclosures and cross-border returns are verified before enabling an international lane.
- [ ] IP/recall, support access, WAF/abuse and seller/customer document controls have tested runbooks before their respective features launch.
- [ ] Fleet/delivery operations remain disabled unless rider/carrier, POD, event authenticity, RTO and safety approvals are complete.
- [ ] Owner Open Decisions Checklist items affecting release are resolved and linked to the decision register.


## Phase readiness and Section 47 release gates
- [ ] Release explicitly identifies Phase 1 pilot scope, single market/rails and manual operational controls; no Phase 2 capability exposed accidentally.
- [ ] Market/legal entity/provider approvals, tax/invoice responsibilities, address validation and privacy/data transfer review are recorded.
- [ ] Financial period lock, ledger reconciliation, exception ownership and restore evidence tested before production financial close.
- [ ] Customs/Incoterm/DDP or recipient-paid import-charge disclosures and cross-border returns are verified before enabling an international lane.
- [ ] IP/recall, support access, WAF/abuse and seller/customer document controls have tested runbooks before their respective features launch.
- [ ] Fleet/delivery operations remain disabled unless rider/carrier, POD, event authenticity, RTO and safety approvals are complete.
- [ ] Owner Open Decisions Checklist items affecting release are resolved and linked to the decision register.


## Section 47.11 compliance release gate
- [ ] Export/sanctions/restricted-goods screening approved for the launch market/lane and provider/source evidence retained.
- [ ] Product safety certification, seller liability/insurance and recall/lot traceability are verified where required.
- [ ] Marketplace disclosures (seller/platform role, seller/shipper/tax responsibility, sponsored ranking, total mandatory price, rights and complaint path) pass market legal review.
- [ ] Chargeback representment owner, deadlines, evidence and accounting outcomes are operational; seller statutory reporting duties are assigned.


## Section 48 release gates
- [ ] Market/legal owner approved seller/MoR responsibility, export/remittance requirements and relevant lane/category rules.
- [ ] Pilot seller holds/pause, cart policy, price/stock conflict, promotion/refund and shipping/RTO policies are documented and tested.
- [ ] Support masking/scoping, abuse quotas and AI circuit-breaker/fallback are verified.
- [ ] Migration forward and rollback/forward-recovery plans are rehearsed on representative staging data; backup/restore and abort authority recorded.
- [ ] Unsupported Section 48 paths are disabled or constrained; no UI/API presents unimplemented workflows as available.


## Section 48 review refinement release gates
- [ ] Market/lane delivery rule and named place are approved; landed-cost responsibility and quote expiry/re-acceptance are tested, and unsupported DDP/legacy DDU handling is blocked or legally approved.
- [ ] Provider-aware checkout partial-failure and unknown-outcome reconciliation drills pass before live payment; payment capture is not conflated with settlement or seller payout.
- [ ] Refund-after-payout workflow is ledger-controlled, provider-compliant and reconciled before enabling the affected payment/seller lane.

## Section 49 operational assurance release gates
- [ ] Threat model reviewed for changed/high-risk domains; applicable security tests and vulnerability triage attached.
- [ ] Critical/high findings closed and retested, or valid time-limited exception approved; patch/recovery plan available.
- [ ] Privacy rights, processor/subprocessor and transfer requirements satisfied for activated market/provider.
- [ ] Applicable seller due-diligence/screening and product certificate evidence valid; recall readiness/owner confirmed.
- [ ] AI/search evaluation and index freshness meet owner-approved thresholds when relevant.
- [ ] Manual accessibility review covers affected critical journeys; findings retested or exception recorded.
- [ ] Release record includes commit/build, environment, tests, limitations, owners, approvals and rollback/recovery.
- [ ] Missing legal/provider decision, owner, evidence source or runbook is blocked/deferred, not silently defaulted.


## Current-domain release gates — Sections 65–66 (2026-11-29)
- [ ] Selected market/entity/role and category eligibility are approved; legal and operational owner/contact are assigned.
- [ ] Applicable grievance contacts, response clocks, complaint copy, external referral/NCH process and escalation are operationally tested.
- [ ] Seller/product/offer/invoice disclosure, sponsored-label, ranking explanation and price-history/prior-price controls are verified for all active surfaces.
- [ ] Product-safety reporting/appeal/recall and restricted-goods screening are tested; unsupported lanes/categories remain disabled.
- [ ] Privacy notice, rights/retention, consent/withdrawal and account/session security are tested for activated market.
- [ ] PWA/native app/messaging scope is explicitly decided; unstaffed messaging and unsupported offline transactional actions are not exposed.
- [ ] Applicable India Consumer Protection (E-Commerce) Amendment Rules, 2026 readiness is counsel-confirmed and evidenced before applicable effective date/market operation.
- [ ] Traceability, manifest, master state, architecture/contracts, QA/security/release and batch log match actual main/test evidence.


## International market pilot release gates — Section 67
- [ ] One market, legal entity, primary language/currency and pilot acceptance owner approved.
- [ ] Consumer/legal disclosures, grievance contact/SLA, privacy/consent, seller/product eligibility and required reporting approved with evidence.
- [ ] Tax, invoice, payment provider/merchant entity, refund/chargeback, shipping, customs/Incoterm and return model approved for the selected lane.
- [ ] Financial ledger, period close, settlement reconciliation, exception ownership and payout controls tested.
- [ ] Seller verification, staff roles, location inventory, reservations, carrier acceptance/RTO and offboarding tested.
- [ ] Customer documents, split packages, line-level return/refund, address validation, consented notifications and support access tested.
- [ ] All 17 QA gates have relevant test evidence; no gate inferred from documentation or successful build.
- [ ] Backup/restore, migration rehearsal, security/accessibility/performance review and incident/recovery ownership accepted.
- [ ] Phase 2 features remain disabled unless separately approved and market/provider/legal/accounting gates pass.

## Section 69 operational readiness release gates

- [ ] Named service owners/backup owners, environment separation, secrets/access lifecycle and emergency access review accepted.
- [ ] Owner-approved RPO/RTO; backup integrity and isolated restore rehearsal validated, including media/config consistency and safe external-system reconciliation.
- [ ] Incident runbooks, escalation/communications, security/privacy response and a tabletop/recovery exercise completed with corrective actions tracked.
- [ ] Monitoring/correlation/log redaction, alert ownership/actionability, dashboard freshness and owner-approved SLI/SLO thresholds verified.
- [ ] Release artifact/commit/config/migration record, staged rollout, smoke tests, abort/kill switches and forward-recovery plan approved.
- [ ] Pilot charter, cohort/scope, support coverage, measurable acceptance/stop criteria, review cadence and go/no-go authority signed.
- [ ] Critical journey accessibility and performance evidence reviewed; approved exceptions and remediation owners recorded.
- [ ] OPS-04…OPS-09 and relevant QA evidence are linked to the release. Missing evidence blocks launch; no readiness is inferred from CI or a demo.


## Owner revision pilot evidence additions — pending approval/evidence
- [ ] Canonical product merge/split, safe bulk spreadsheet import/export, versioned price rules and support SLA checks are included if those capabilities are in the pilot scope; otherwise the paths/actions are disabled.
- [ ] Server-side feature flags/kill switches and API/integration lifecycle recovery are tested for every activated market/provider; disable does not strand in-flight orders, refunds, disputes or reconciliation.
- [ ] Event taxonomy, consent, deduplication, retention and analytics reconciliation are reviewed before analytics/advertising activation.
- [ ] B2B procurement and credit are explicitly excluded/disabled unless their separate owner/legal/accounting/provider approvals and tests exist.
- [ ] Phase 1 pilot evidence package per §70.9 is signed by the named go/no-go owner; missing critical evidence blocks release.
