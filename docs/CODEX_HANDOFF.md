# MANTICORE-CODEX-001

## Assignment identification

- Assignment ID: MANTICORE-CODEX-001
- Assignment status: partial
- Starting commit: `2698137413891c33869e10b0fda3e699359d0d3b`
- Current implementation branch: `codex/manticore-001`
- Latest implementation checkpoint: `cde0338590ee99c2ac2f2fe113d3dc918bc01966`
- Submission: [draft PR #12](https://github.com/anshumansukhija-design/Manticore/pull/12) targeting `feature/account-a-platform`. Consolidated PR #9 remains the canonical milestone review.

## Development progress

- SEL-01 and SEL-10: corrected the review-start repository dependency in the resubmission regression fixture. The decision repository lacked the start and start-audit methods. All existing assertions remain.
- SEL-01, SEL-10, SEL-EXT-01 and ADM-07/08: implemented an administrator application queue with status filters, literal business-name prefix or exact ID search, stable submission-date/ID ordering, bounded pages and explicit errors. Added detail with current status, version and timestamps, and a bounded summary of previous submitted versions.
- Added the responsive read-only workspace at `/admin/seller-applications`, including server-rendered filters, keyboard-native navigation, loading and empty states, and permission and missing-record notices.
- Added an internal applicant-owned status-only feedback read with a closed set of codes. Actionable feedback, applicant UI, reviewer assignment, verification/agreement handling, audit access and review writes remain open.
- Code paths: `src/lib/server/models/seller-application.ts`, `src/lib/server/services/seller-application-service.ts`, `src/lib/server/services/seller-application-service.integration.test.ts`, `src/app/admin/page.tsx` and `src/app/admin/seller-applications/page.tsx`.
- Record paths: `AGENTS.md`, `docs/PROJECT_MANIFEST.md`, `docs/MASTER_STATE.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/BATCH_LOG.md`, `docs/QA_CHECKLIST.md`, `docs/API_CONTRACTS.md`, `docs/DEPENDENCY_MAP.md` and this handoff.

## Verification evidence

- Baseline CI [46664780657](https://github.com/anshumansukhija-design/Manticore/actions/runs/46664780657) failed the review-start assertion after resubmission. Fixture fix `818423ee79c52c35568cbe6e31e107ed79baf113` passed all 15 local integration tests, and GitHub CI [46668586257](https://github.com/anshumansukhija-design/Manticore/actions/runs/46668586257) succeeded on the subsequent checkpoint `c53caa66eac68b4f79330245994912bfbba00a4a`.
- Ran `npm ci --cache /tmp/manticore-npm-cache --no-audit --no-fund`; install succeeded after retry with a writable isolated npm cache. Ran `docker compose -p manticore-codex001 --env-file .env.example config -q`, initialized the repo-defined isolated replica set and used the CI loopback `manticore_test` URI.
- Local verification passed for the implementation: `npm run lint`, `npm run test:models` (307), `npm run test:admin-ui` (16), `npm run test:integration` (16), `npm run typecheck`, `npm run build` and `git diff --check`. Local production HTTP smoke verified the authorized queue and detail, anonymous sign-in notice, revoked-grant denial, private no-store caching and exclusion of reviewer data. It used only loopback fixtures and a disposable session. The initial authenticated smoke fixture used the wrong collection name and passed after correcting it to the canonical users collection.
- Expanded implementation CI [46669500480](https://github.com/anshumansukhija-design/Manticore/actions/runs/46669500480) passed on `cde0338590ee99c2ac2f2fe113d3dc918bc01966`. No interactive browser, real-provider, operational or workload acceptance was performed. The existing auth settings UI regression suite does not exercise the new seller UI.

## Security and quality

- Canonical session identity, active account and persisted unscoped admin grant are rechecked inside the read transaction. Unsubmitted drafts remain private to the applicant. DTOs exclude applicant account IDs, profile IDs, reviewer identities and rationale. Tests cover malformed filters, missing/draft records, suspended accounts, a corrupt scoped grant, revocation, malformed stored timestamps, stable ordering, pagination and feedback isolation.
- SEC-EXT-03 is open. Sensitive application writers and account, grant and session revokers need a common transactional ordering mechanism. Snapshot authorization checks alone do not serialize revocation against a write to separate records. The UI offers no mutation and therefore has no stale-write conflict flow. Existing internal CAS, audit and self-review protections remain covered.
- The queue uses bounded offset pagination and a time-limited name scan. Query-plan and index rollout evidence at pilot volume, authorized browser keyboard/mobile acceptance, and full lifecycle audit and data-retention policy are outstanding.
- Applicant guidance needs approved evidence categories and templates. Verification and agreement foundations require approved rules for scope, versions, signers, effective dates and retention, plus exact manifest paths.

## Continuation

1. Start with PR #12 and confirm exact-head CI. Compare the submission against `feature/account-a-platform` to verify the manifest and history are intact.
2. Exercise an authorized synthetic browser flow for navigation, focus, narrow viewports, filtering and details. Verify query plans and improve pagination if pilot workload warrants it.
3. Define the shared revocation ordering contract and its race tests before exposing any review mutation. Continue independent verification and agreement work when requirements and paths are approved.
4. The owner can say Continue in ChatGPT. No essential owner action for this checkpoint.
