# MANTICORE-CODEX-003

## Assignment identification

- Status: partial
- Starting commit: `fe617a61017378b1166bf19f62b713ea7f99ea70`
- Latest implementation: `89e96a1bbb133c54488066b4f55dc6abe5eba4d3`
- Branch: `codex/manticore-001`
- Submission: [draft PR #12](https://github.com/anshumansukhija-design/Manticore/pull/12)

## Development progress

- SEC-EXT-03: Implemented persistent digest-only session authority, expiration, rotation without binding reuse or expiry extension, audited individual/account-wide invalidation, and transaction ordering for authentication settings writes. The settings path fences the account, session and grant before considering proof consumption, revision, write and audit. Seller read repositories expose only read capabilities and write repositories have no read mode.
- SEL-EXT-01: Added `/sell/application`, an owner-only read of application state, version, last submission and safe status guidance behind authenticated persisted authority. No edit, approval, grant, provider or live onboarding routes were activated.
- Exact code paths: `src/lib/server/auth/session-authority.ts`, `src/lib/server/auth/session-authority.integration.test.ts`, `src/lib/server/models/session-authority.ts`, `src/lib/server/services/auth-method-settings-service.ts`, `src/lib/server/services/auth-method-settings-service.integration.test.ts`, `src/lib/server/services/seller-application-service.ts`, `src/app/sell/application/page.tsx`, `src/components/seller/application-progress.tsx` and `package.json`.
- Permanent paths: `docs/PROJECT_MANIFEST.md`, `docs/MASTER_STATE.md`, `docs/BATCH_LOG.md`, `docs/QA_CHECKLIST.md`, `docs/REQUIREMENTS_TRACEABILITY.md` and `docs/DEPENDENCY_MAP.md`.

## Verification

- Ran `npm run lint`, `npm run test:models`, `npm run test:admin-ui` (20), `npm run typecheck`, `npm run build`, and `git diff --check`. The production build includes the dynamic applicant workspace. Exact published-head GitHub verification is tracked through PR #12.
- Ran `npm run test:integration` against the approved loopback `manticore_test` replica set. All 18 passed, including revised session and settings regressions. The first new integration run had a hanging fixture connection after its assertions. It was stopped and rerun after adding disconnect cleanup.
- Synthetic HTTP smoke against the local build confirmed authorized draft/status access, no-store caching, safe feedback, no rationale disclosure and anonymous/revoked denial. The fixture used no real provider. Interactive browser acceptance was not performed.

## Security and continuation

- See the coverage matrix in `docs/DEPENDENCY_MAP.md`. Seller mutations, existing administrator reads, Auth.js provider issuance and rotation, recovery/reactivation lifecycle, and step-up issuance remain outside the full session ordering contract. No old-JWT compatibility fallback is allowed on participating paths.
- Account-wide revocation and suspension paired in one transaction prevent revival after reactivation in fixtures. A status-only writer must still be changed to participate. No live sessions are issued by this change.
- The applicant workspace provides read-only progress and a last-submitted timestamp. Full status history, evidence, agreement and acceptance work, stable queue pagination and search log privacy remain open. Evidence categories, agreement terms and legal rules require approved inputs.
- Next wire seller mutations to persisted authority inside their existing write transactions, then integrate trusted issuance, recovery, lifecycle invalidation and step-up boundaries. Keep all gated operations disabled. No owner action required for this checkpoint.
