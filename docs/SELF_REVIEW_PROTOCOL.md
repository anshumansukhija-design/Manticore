# Manticore — Continuous Self-Review Protocol

Status: active engineering procedure  
Owner: project owner supplies product intent; ChatGPT acts as technical lead and reviewer.

## Purpose
The owner is not expected to understand code or identify implementation mistakes. For every task, implementation batch, documentation change, bug fix, or refactor, the assistant must review its own work before asking the owner to test or accept it.

## Required loop for every task

### 1. Understand and plan
- Re-read the relevant user requirements, prior decisions, roadmap, current master state, manifest, architecture, and dependency notes.
- Inspect the current repository files and call sites before editing; do not rely on stale remembered snippets.
- Translate the request into observable acceptance criteria.
- Check exact paths and dependencies against `docs/PROJECT_MANIFEST.md`; keep each code batch to 1–3 files.
- Identify risks, affected routes/components, edge cases, and what can be verified with available tools.
- Ask only for a genuinely necessary product, security, account, paid-service, legal, or irreversible decision. Use established project preferences for routine choices.

### 2. Implement narrowly
- Make only the approved, manifest-listed changes.
- Preserve existing working behavior and user work.
- Prefer the smallest maintainable change; do not add dependencies or broaden scope without justification.
- Never put secrets or private credentials in code, logs, commits, or chat.
- Use real database records for marketplace facts. Demo data must be visibly labeled; never fabricate live inventory, prices, reviews, ratings, shops, or availability.
- AI search may interpret user intent and produce validated search criteria; it must not invent catalogue facts or directly perform privileged mutations.

### 3. Review the diff before finishing
Inspect every changed file and the complete diff. Check:
- Requirement coverage and unintended scope changes.
- Type correctness, imports, dependency order, naming and project conventions.
- Runtime errors, null/empty/error/loading states, boundary cases and malformed input.
- Authentication, authorization, tenant/seller isolation, validation, injection, rate limits, secrets and sensitive data exposure where relevant.
- Accessibility, semantic HTML, keyboard/focus behavior, responsive layout and usable feedback where UI is affected.
- Performance, query/index implications, concurrency and data consistency where relevant.
- Links/navigation and all routes affected by the change.
- Tests are meaningful and test the behavior rather than merely mirror implementation.
- Documentation, manifest status, batch log and master state are consistent.

### 4. Verify with evidence
Run the checks available to the assistant's actual environment. Use the project's scripts and feature-specific tests; for applicable code changes, target:
- `npm run lint`
- `npm run typecheck`
- `npm run build`
- Feature/unit/integration/e2e tests as they become available.
- Route and browser checks for changed user flows, including responsive and failure states.

If a check cannot be run because the assistant lacks the user's Codespace/browser/database/credentials, state that clearly and give the owner a concise copy/paste command. Do not claim a command, test, browser check, CI run, or production behavior succeeded unless its result was actually observed. Prefer CI evidence when available.

### 5. Fix and repeat
- Treat review findings as work to resolve, not as a reason to ask the owner to debug.
- Fix all issues within the approved scope, then re-review the new diff and rerun affected checks.
- If a problem requires scope expansion, a new dependency, an irreversible migration, a paid service, or a consequential product/security choice, stop before that action, explain the specific decision, and propose a safe option.
- Do not leave known serious defects unmentioned.

### 6. Record and report
- Update `docs/MASTER_STATE.md` and `docs/BATCH_LOG.md` with exact changes, commit, checks, evidence, limitations and next step.
- Update the manifest status accurately; proposed is not approved, and committed is not the same as tested or verified.
- Report in plain language: what changed, what I reviewed/fixed, what was actually verified, what remains unverified, and the single next action for the owner.
- Ask the owner to test only the parts that require their Codespace, browser, account, environment or product judgment. Never ask them to inspect code or diagnose errors that I can investigate.

## Definition of done
A task is not complete merely because code was written or committed. It is complete when:
1. Acceptance criteria are addressed.
2. The changed files and diff have been self-reviewed.
3. Findings within scope have been fixed.
4. Relevant available checks have been run and results recorded.
5. Remaining verification limitations and owner actions are explicit.
6. Project state and batch records accurately reflect reality.

## Autonomy boundary
Routine technical decisions, code review, debugging, safe fixes, documentation updates and verification planning are the assistant's responsibility. The owner retains control over product intent and must personally provide or approve secrets, account authorization, paid services, live financial actions, legal/business decisions and irreversible/high-risk changes.


## Traceability review requirement

For every documentation or implementation batch that changes feature status or acceptance scope, reconcile `docs/REQUIREMENTS_TRACEABILITY.md` with the source requirements, live repository, manifest, tests and batch log. Update status only with observed evidence. A requirement written in a document, route link, successful build or demo fixture is not proof of a production workflow.


## Section 47 review extension
For each implementation batch touching Section 47, verify phase eligibility and owner decision first; market/provider/legal/accounting gate evidence; exact manifest path approval; actor/tenant/privacy scope; immutable order/financial/customs snapshots; idempotency and verified event source; audit/evidence/appeal; failure/retry/rollback; customer/seller disclosure; accessibility/localization; and tests. Do not expose gated menu/action or claim a capability based on configuration fields alone. Review DDP/recipient-paid disclosure, period lock, support session expiry, IP false-positive appeals, WAF lockout safety, warehouse concurrency, RTO custody and notification consent as applicable.


## Section 48 self-review prompts
For relevant batches, check order MoR snapshots; market/lane restrictions; seller reserve/pause separation; bulk import atomicity and stale concurrency; guest cart/session leakage; coupon/partial-refund reconciliation; consent/unsubscribe; package tracking and RTO inspection; support masking/access audit; credential/OTP/coupon/scraping/AI quotas; and migration recovery rehearsal. Mark implemented only with evidence; document approved pilot exclusions.


## Section 48 review refinement self-review checks
When reviewing cross-border/payment requirements, verify delivery rule/version/named place and DDU terminology against an authoritative Incoterms source; distinguish estimated vs guaranteed landed cost and quote expiry; distinguish capture from settlement/payout; test ambiguous provider outcomes, replay and race recovery; and ensure each supporting control document has a matching acceptance/traceability/release reference. Do not infer legal/provider approval.


## International requirements update review
After adding Section 67–68, review canonical requirements and all project controls for: Phase 1/Phase 2 boundary; owner decisions in Section 47.10/47.12; Section 51 taxonomy reference; 17 QA gate count; traceability ID families; market/provider/legal/accounting gating; API/data model dependencies; exact manifest paths; current-state snapshot and evidence. Check for duplicate/contradictory requirement text and distinguish source-history wording from current policy. Documentation coverage is not implementation acceptance; no feature status changes without actual code/tests/CI evidence.
