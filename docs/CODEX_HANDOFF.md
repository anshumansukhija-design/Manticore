# MANTICORE-CODEX-004

## Assignment identification

- Status: partial
- Starting commit: `1eacf38b8428a3ad009f258ea29f5af5385d04c4`
- Latest implementation checkpoint: `64f635c1ad1b1a8a0c440d5711bfb02899ea2bbc`
- Branch: `codex/manticore-001`
- Submission: [draft PR #12](https://github.com/anshumansukhija-design/Manticore/pull/12)

## Completed

- SEC-EXT-03: A settings authorization denial throws out of its transaction. Regression coverage checks unchanged account/session tokens, settings, unconsumed proof and absence of a success audit, including after a concurrent session revocation retry.
- SEC-EXT-03: Shared verified identity and snapshot account/session reads now protect applicant and administrator data. The six existing seller mutations fence the account and persisted session. Administrator review additionally fences the grant. Shared administrator account reads and step-up challenge/proof issuance also require current persisted authority.
- SEC-EXT-03: Revocation audits distinguish an authenticated self/admin actor or a trusted system purpose from the affected account and session. Internal suspension, closure and reactivation use a status compare-and-set, invalidate authority and append audit in one transaction. Old JWTs without a matching authority remain denied on participating paths.
- SEL-EXT-01: The protected applicant workspace now displays a latest-submission receipt timestamp and up to 20 safe, timestamped events for the current owned version. The projection omits reasons, actor identities and audit identifiers. Added isolated UI tests. Applicant controls remain read-only.

## Exact changed paths

- Authority and step-up: `src/lib/server/auth/session-authority.ts`, `src/lib/server/auth/session-authority.integration.test.ts`, `src/lib/server/auth/current-account.ts`, `src/lib/server/auth/google-step-up-flow.ts`, `src/lib/server/auth/admin-step-up-challenge.ts`, `src/lib/server/auth/admin-step-up-challenge.integration.test.ts`.
- Service and applicant: `src/lib/server/services/auth-method-settings-service.ts`, `src/lib/server/services/auth-method-settings-service.integration.test.ts`, `src/lib/server/services/seller-application-service.ts`, `src/lib/server/services/seller-application-service.test.ts`, `src/lib/server/services/seller-application-service.integration.test.ts`, `src/app/sell/application/page.tsx`, `src/components/seller/application-progress.tsx`, `src/components/seller/application-progress.test.tsx`, `package.json`.
- Records: `docs/PROJECT_MANIFEST.md`, `docs/MASTER_STATE.md`, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/DEPENDENCY_MAP.md`, `docs/QA_CHECKLIST.md`, `docs/BATCH_LOG.md` and this handoff.

## Verification

- Starting exact-head [CI 46676142420](https://github.com/anshumansukhija-design/Manticore/actions/runs/46676142420) passed.
- Local `npm run lint`, `npm run test:models` (307), `npm run test:admin-ui` (22), `npm run test:integration` (19), `npm run typecheck`, `npm run build` and `git diff --check` passed. Browser fixtures ran separately from integration. Implementation [CI 46679008287](https://github.com/anshumansukhija-design/Manticore/actions/runs/46679008287) is the code verification reference.
- The initial local suites encountered an intermediate step-up schema declaration error, disk exhaustion and an integration fixture disconnecting between tests. The final reruns passed after restoring the declaration, using an isolated RAM-backed MongoDB 8 replica set on loopback with normal index safeguards, and deferring disconnect to the suite-level hook. Docker test volumes were preserved during the RAM fallback.
- Chromium passed after correcting the synthetic audit fixture collection name. It checked owned applicant history, cross-account isolation, anonymous/revoked denial, private no-store headers, no private rationale, 390px/1366px widths without horizontal overflow, administrator keyboard detail focus and revoked administrator access.

## Security findings and continuation

- See the participating-path matrix in `docs/DEPENDENCY_MAP.md`. Provider issuance, client binding minimization, public recovery/credential-change/suspension entry points, secure session inventory/retirement and retention remain open. No real provider or operational controls were activated.
- Applicant mutation operations remain internal. Full cross-version history, appeals, actionable evidence, agreement versions and acceptance, stable administration pagination and search-log privacy remain open. Evidence and agreement workflows need approved structural paths and applicable policies.
- Next implement a trusted issuance/recovery integration contract and exercise lifecycle and step-up boundaries with synthetic fixtures. Expose applicant writes only after the approved activation and evidence prerequisites. Continue this submission branch and keep the manager handoff until reviewed.
