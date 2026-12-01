# MANTICORE-CODEX-002

## Assignment identification

- Assignment status: partial
- Starting commit: `6f9a6cf6bcef633bf72e71895cbf84547eb03355`
- Latest implementation checkpoint: `7e5d21e0ade13e9380147f4e64f01d680c56eb25`
- Branch: `codex/manticore-001`
- Submission: [draft PR #12](https://github.com/anshumansukhija-design/Manticore/pull/12)
- The manager consumed Assignment 001's temporary handoff before this assignment began.

## Development progress

- SEC-EXT-03: Added conditional writes on the existing account and exact active grant in the sensitive mutation transaction. These writes participate in MongoDB conflict ordering with suspension, closure and revocation, and do not change domain timestamps. Existing seller application writes and administrator authentication settings updates use this path. Reads remain read-only. The seller-scoped grant primitive has fixture coverage.
- ADM-07/08: Added seller workspace regressions, keyboard focus restoration, a distinct status label, capped-result and empty-page recovery, detail links without queue search terms, and a fail-closed sign-in message. The workspace remains read-only.
- SEL-EXT-01: Added a provider-independent, owner-only onboarding progress read with the latest application and token, status-derived next step and existing safe feedback codes. Resubmission, ownership and feedback privacy assertions cover the new read.
- Exact code paths: `src/lib/server/auth/transactional-authorization.ts`, `src/lib/server/models/user-account.ts`, `src/lib/server/models/access-grant.ts`, `src/lib/server/services/seller-application-service.ts`, `src/lib/server/services/seller-application-service.integration.test.ts`, `src/lib/server/services/auth-method-settings-service.ts`, `src/lib/server/services/auth-method-settings-service.integration.test.ts`, `src/app/admin/seller-applications/page.tsx`, `src/components/admin/seller-applications-view.tsx`, `src/components/admin/seller-applications-view.test.tsx`, `src/components/admin/seller-applications-focus.tsx` and `package.json`.
- Permanent records: manifest, master state, batch log, QA and security checklists, dependency map and traceability ledger.

## Verification evidence

- Starting head CI [46670788065](https://github.com/anshumansukhija-design/Manticore/actions/runs/46670788065) passed. Foundation and UI CI [46671774993](https://github.com/anshumansukhija-design/Manticore/actions/runs/46671774993) passed on `12a7562ffde0025dc81748712a0b3122fc7a85b5`. Progress and label correction CI [46672452634](https://github.com/anshumansukhija-design/Manticore/actions/runs/46672452634) passed on `3e60a1bc13a436af9fb20c259dd5d18a19b91307`.
- Local `npm run lint`, `npm run test:models`, `npm run test:admin-ui` (20), `npm run typecheck`, `npm run build`, and `git diff --check` passed. `npm run test:integration` passed all 17 tests against the approved loopback MongoDB replica set, including stale authorization, transaction retry, denial rollback and an unconsumed admin proof after concurrent suspension.
- An integration run overlapped with synthetic browser fixtures and failed its empty-admin bootstrap precondition. The sequential rerun passed. An overlapping production build refused the second process. A standalone build passed.
- Synthetic query analysis used 9,000 isolated rows. A filtered first page examined 21 keys and documents, page 100 examined 2,001 keys and 21 documents, and one case-insensitive prefix examined 2,100 keys and documents to return 21. See QA for remaining limitations.
- Chromium tested keyboard form submission and pagination, detail navigation, 390px and 1366px widths, anonymous and revoked access, and reviewer-note privacy. The first successful navigation run observed focus staying on the body. After the focus fix, the rerun asserted focus on the detail section and passed. The initial browser runs also exposed a status-label issue and readiness/timing problems in the smoke harness, corrected before the passing rerun.

## Security and remaining dependencies

- Session inventory, rotation and single-session/all-session invalidation still require persisted identity state, an ordering contract with active sessions, and coverage for recovery/reactivation. Step-up issuance and provider/account lifecycle paths have not been brought into a shared session invalidation boundary. No live revocation or seller mutation routes were added. The account/grant guarantees apply only to writers using this mechanism and revokers writing the same persisted records.
- Queue pagination is bounded offset pagination. Concurrent records can shift pages, name prefixes can scan records and queue GET URLs still expose search terms to browser history and infrastructure logs. Pilot query plans, log redaction and a stable cursor or snapshot design remain open. The seller workspace offers no direct link to the default provider selector while readiness is gated.
- Actionable evidence requests, agreement versioning/acceptance, verification history and appeals await approved rules and exact paths. No policy, provider, approval or grant was activated.

## Continuation

Confirm published PR CI and browser focus evidence. Start the durable session invalidation design with per-session and account-wide authority, revocation/retry semantics and synthetic tests. Keep exposed sensitive seller operations gated. Continue evidence and agreement foundations once the rules and paths are approved. No owner action for this checkpoint.
