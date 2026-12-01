# MANTICORE-CODEX-005

## Assignment identification

- Status: partial
- Starting commit: `aafc5cbe6400842ee955aa867dc09bddfeb1b52b`
- Latest implementation: `c71280782d8aabc176171579e45d80ac3a9b21d0`
- Branch: `codex/manticore-001`
- Submission: [draft PR #12](https://github.com/anshumansukhija-design/Manticore/pull/12)

## Completed structural work

- SEL-EXT-01: trusted application market binding plus seller-type scope picks one policy head and an immutable version. Stable requirement keys and required/optional flags are configured in version snapshots. Metadata writes use session/account, application and policy fences, record revision CAS, and append-only evidence events/audit. History links each private digest and review outcome to its exact revision. Expired and missing evidence block required checks. No file upload, document storage or actual requirements were configured.
- SEL-EXT-01: exact agreement versions carry immutable digests, effective dates and a reacceptance floor. Owner acceptance is bound to scope/policy, exact agreement version row, digest, signer and timestamp. Draft/future versions cannot be accepted. A concurrent head change causes the old request to retry and reject. No actual terms, delegated signer policy or live legal activation.
- SEL-EXT-01: owner and authorized reviewer snapshots return safe verification progress and structural eligibility blockers. Eligibility always remains false under unresolved operational prerequisites. The applicant page displays evidence and agreement status; mutation controls remain gated.
- SEC-EXT-03: a process-local trusted linked-authentication attempt captures the account generation and current linked identity before verification. Finalization requires matching verified provider claims and the same generation in the authority write transaction. Recovery/status transitions rotate generation and prevent old attempts from issuing authority. No live provider callback, new public endpoint or legacy-JWT fallback.

## Exact paths

- Models/policy: `src/lib/server/models/seller-application.ts`, `src/lib/server/models/seller-verification.ts`, `src/lib/server/services/seller-verification-policy.ts`.
- Commands/tests: `src/lib/server/services/seller-verification-service.ts`, `src/lib/server/services/seller-verification-service.integration.test.ts`, `package.json`.
- Applicant: `src/app/sell/application/page.tsx`, `src/components/seller/application-progress.tsx`, `src/components/seller/application-progress.test.tsx`.
- Bounded session batch: `src/lib/server/models/user-account.ts`, `src/lib/server/auth/session-authority.ts`, `src/lib/server/auth/session-authority.integration.test.ts`.
- Records: `docs/PROJECT_MANIFEST.md`, `docs/MASTER_STATE.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/BATCH_LOG.md`, `docs/QA_CHECKLIST.md`, `docs/API_CONTRACTS.md`, `docs/DATA_MODEL.md`, `docs/DEPENDENCY_MAP.md`, `docs/SECURITY_CHECKLIST.md`, and this handoff.

## Verification

- Baseline exact-head [CI 46682426679](https://github.com/anshumansukhija-design/Manticore/actions/runs/46682426679) succeeded.
- Local `npm run lint`, `npm run test:models` (307), `npm run test:admin-ui` (23), `npm run test:integration` (21), `npm run typecheck`, `npm run build`, and `git diff --check` passed. Used a fresh standard-auth MongoDB 8 replica set on loopback with a memory-backed data directory to preserve isolation and disk headroom. No failing final verification commands.
- Synthetic Chromium ran separately and passed at 390px and 1366px. It covered the new read-only panel, application/history privacy, no-store caching, cross-account denial, admin keyboard detail focus and revoked-session denial.
- Implementation [CI 46685084331](https://github.com/anshumansukhija-design/Manticore/actions/runs/46685084331) and final published-head CI are tracked on draft PR #12.

## Continuation

- Define a trusted policy publication path with current-head CAS, authorized content artifact verification, approved evidence types and safe ingestion/retention rules. Connect applicant commands only after those and activation prerequisites are met. Policy changes conservatively require evidence for the new snapshot; delegated acceptance and cross-version evidence carry-forward require explicit policy.
- Provider redirection needs durable trusted attempt transport. Wire real recovery/identity unlink only with coordinated generation advancement, authority invalidation and full synthetic coverage. Binding minimization, inventory and retirement remain open.
- Shop ownership, seller profile and scoped grants already have models. Add shop-management authorization and lifecycle separately after approved profile/grant prerequisites. No seller approval, grants, real terms, provider activation, shop activation, deployment or merge occurred.
