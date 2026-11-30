# Manticore — Build Start Checklist

Last verified: 2026-11-30

## Current repository state

- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: `main`
- Current application: Next.js App Router synthetic storefront; no production commerce or backend services.
- Current routes: `/`, `/categories`, `/products`, `/products/[slug]`, `/shops`.
- The category browser and unlimited-depth taxonomy requirements are present in current `main`.
- Current review state: backend PR #9 and Account A full-stack PR #11 are open, draft and unmerged. PR #10 is closed without merge. PR #9 must be owner-reviewed first; do not merge either open PR without explicit owner approval.
- PR #1 (category browser) and documentation PRs #5/#6 are historical/closed; compare exact diffs before any revival.
- Canonical requirements: `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`, Sections 1–72.
- Exact-path authority: `docs/PROJECT_MANIFEST.md`.
- Current implementation/evidence: `docs/MASTER_STATE.md`, `PROJECT_STATUS.md`, and `docs/REQUIREMENTS_TRACEABILITY.md`.

## Development foundation

- Node.js 24 LTS is pinned in `.nvmrc`; CI reads the same file.
- Local MongoDB 8.0 is available through `compose.yaml`.
- `.env.example` contains local-only values. Copy it to `.env`; never use its password in production.
- The database port is bound to loopback and its data is persisted in a named Docker volume.
- CI validates the Compose file and runs `npm ci`, lint, typecheck and production build.
- CI run **46275994101** passed on commit `7218732d917c9a9d4f1ff4e1dd17bfe303de0d42`, including the Node 24 runtime and Compose configuration validation.

## Start in Codespaces

From the repository root:

```bash
git pull origin main
nvm install 24
nvm use 24
cp .env.example .env
docker compose up -d
docker compose ps
npm ci
npm run dev -- --hostname 0.0.0.0
```

Keep the terminal running. In the Codespaces **Ports** tab, open port **3000** in the browser. If it is not listed, forward port `3000` manually. Keep port visibility **Private**.

To stop MongoDB without deleting local data:

```bash
docker compose down
```

Do not use `docker compose down -v` unless you intentionally want to delete the local database volume.

## Technical defaults for the first implementation

- Modular monolith in the existing Next.js application; no microservices.
- MongoDB + Mongoose for the initial persistence layer, following the supplied roadmap and accepted ADR-004. Production managed host, region, plan, backup/restore and production secret are still deployment-owner decisions.
- Zod for server-side environment and request validation.
- Provider-specific authentication, email, media, payment and shipping integrations stay behind adapters and are not selected by this bootstrap.
- AI remains a validated typed-query parser; the database and deterministic services supply marketplace facts. No OCR or text-to-speech.

## Current implementation status and next sequence

- DB-1/DB-2: server environment validation and Mongoose connection lifecycle are implemented.
- Database-backed marketplace foundations: category/catalogue/shop discovery and selected seller application services exist; these are not complete seller or customer workflows.
- Authentication: Google/Apple Auth.js callbacks, canonical account resolution, current-account/grant loader, auth-method settings service and audit writer are implemented. Sign-in methods default disabled.
- First administrator: a one-time transactional service and guarded CLI are implemented and CI-verified. The owner must complete the first verified OAuth sign-in and explicitly run the CLI before admin-only workflows can be used.
- Next engineering sequence: public sign-in UI and protected account/admin routes; then seller/customer ownership and tenant isolation; then remaining seller/catalogue workflows. Follow the exact-path manifest and 1–3 code-file batch limit.

## First owner sign-in and one-time admin bootstrap

Do not send credentials or secret values in chat or commit them. Configure these privately in the local .env file or deployment secret manager:

- Always: MONGODB_URI, AUTH_SECRET, AUTH_URL, MANTICORE_BOOTSTRAP_ADMIN_EMAIL.
- For Google: AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET.
- For Apple: AUTH_APPLE_ID, AUTH_APPLE_SECRET.

For local development, AUTH_URL should match the actual local origin (for example http://localhost:3000). Register the matching OAuth callback URI with the selected provider: /api/auth/callback/google or /api/auth/callback/apple on that same origin. A Codespaces forwarded URL requires its own exact callback registration.

1. Start the local app and open /api/auth/signin in the browser.
2. Sign in using the same provider and email configured in MANTICORE_BOOTSTRAP_ADMIN_EMAIL. The provider must assert that the email is verified.
3. After sign-in completes, run the command from the repository root in a terminal:

   npm run bootstrap:first-admin -- google --confirm-first-admin-bootstrap

   Use apple instead of google if Apple was the provider used for the first sign-in.
4. The command is one-time. It refuses if an active platform admin already exists, owner identity/provider readiness is incomplete, or auth settings are not in their expected default state. It never prints credentials.
5. Do not run this command against a production database until production transaction topology, backups, secrets, provider callback and recovery procedures have been reviewed and approved.

The assistant does not execute this command or need to see the credentials. The service and CLI are exact-head CI-verified; owner environment setup, provider-console configuration, browser sign-in and the manual command remain to be completed.

## Decisions still requiring owner/provider approval

Production managed database provider/region/cost/backup, OAuth provider account and callback setup, object storage, email/SMS provider, payment rails, shipping provider and legal/market activation remain explicit owner decisions. Never create production credentials or activate live services without approval.

## Definition of build-start readiness

Repository setup, local MongoDB replica-set testing and the current authentication/bootstrap foundation are ready for owner configuration. This is not a claim that Manticore is production-ready: public login UI, protected customer/seller/admin workflows, inventory, checkout, payments, grievance/privacy operations and market compliance remain incomplete.

## View the running Manticore preview on your phone

1. Resume the Manticore Codespace from [GitHub Codespaces](https://github.com/codespaces).
2. Run `git status -sb`. Only when the working tree is clean, update with `git pull --ff-only origin main`; do not overwrite or discard local work.
3. Install dependencies with `npm ci` when needed.
4. Start the Next.js server using `npm run dev -- --hostname 0.0.0.0` and keep that terminal open.
5. Open **Ports** → port **3000** → **Open in Browser**. If missing, choose **Forward a Port** and type `3000`.
6. Leave the forwarded port **Private** and sign in to GitHub on the phone to open the preview URL.

Next.js hot reload reflects code edits while the server runs. Restart the server after a pull if needed. The preview is available only while the Codespace and dev server are running; this procedure does not create a public deployment. The current storefront contains synthetic demo data only.


## Local MongoDB replica set initialization (2026-11-30)
The local database uses authenticated single-node replica set `rs0` for transaction tests. After `cp .env.example .env`, run this safely when preparing a fresh environment:

```bash
docker compose run --rm --no-deps mongo-keyfile-init
docker compose up -d --wait mongodb
docker compose run --rm mongo-init
```

The internal keyfile is generated inside a named Docker volume and never committed. Then install dependencies and start the app as usual. Do not use `docker compose down -v` to troubleshoot; it deletes the database and keyfile volumes.


## Current branch and Codespaces safety reconciliation — 2026-11-30

This dated snapshot supersedes conflicting earlier route, PR, and requirement-range notes above. Canonical requirements are `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`, Sections 1–72. Exact paths and batch approval remain governed by `docs/PROJECT_MANIFEST.md`.

### Current repository/PR state
- Account A work is on `feature/account-a-platform`, tracking `origin/feature/account-a-platform`; do not commit directly to `main`.
- PR #9 is the backend auth-method settings API and atomic first-admin OAuth callback bootstrap PR, not a documentation-only PR. Backend implementation head `8dc45e49f00b8f27065b5fbf9a91801d14716ed1` passed exact-head CI [46426718072](https://github.com/anshumansukhija-design/Manticore/actions/runs/46426718072). The owner-review doc corrections trigger new CI; use PR #9's live head/checks for the latest exact commit.
- Current public route surface on the audited source includes `/`, `/categories`, `/products`, `/products/[slug]`, `/shops`, `/brands`, `/brands/[slug]`, `/wishlist`, `/admin`, Auth.js `/api/auth/*`, and `/api/search/suggest`. Demo catalogue/shop content is synthetic. The admin route is a protected landing shell, not a complete admin portal.
- Production catalogue, full customer/seller/admin workflows, OTP, cart/checkout/orders, inventory reservation, payment/refund/settlement, shipping/returns/support, production AI search and production deployment remain incomplete.

### Safe update workflow
From the repository root:

1. Run `git status -sb`. If there are local modifications, preserve them; do not reset, clean, discard, or overwrite them.
2. Run `git fetch origin` to refresh remote references.
3. Only if the working tree is clean, update the feature branch with `git pull --ff-only origin feature/account-a-platform`. Do not pull `main` into this feature branch as a substitute for reviewing the PR.
4. If the tree is dirty, stop before pulling and ask for help if the local changes need to be reconciled. Do not stash or commit changes automatically.
5. Check `git status -sb` and `git log -3 --oneline` after updating.

### Next.js dev server duplicate-process handling
- Start with `npm run dev -- --hostname 0.0.0.0` only when no dev server is already running.
- If Next.js reports that port 3000 is in use and another `next dev` server is running in this project, use the existing preview at port 3000. Press `Ctrl+C` to stop only the duplicate process you just started.
- Do not kill an unknown PID. Verify the process and its working directory before stopping an existing server; stopping it is optional if the preview is working.
- A port-3001 message followed by “Another next dev server is already running” indicates a duplicate Next.js dev instance, not a second application that needs to be kept running.

### Local generated/configuration changes
Next.js may rewrite `next-env.d.ts` during development, and package-manager script approval may change `package.json`. Inspect the diff and keep changes local until their purpose and intended scope are clear. These are not automatically part of the remote PR. Do not delete or commit them without reviewing with the owner.

### First-admin owner gate
The first-admin service/CLI is implemented and CI-tested, but provider setup, verified owner OAuth sign-in and explicit owner execution remain pending. Never run `npm run bootstrap:first-admin` automatically or ask the owner to paste credentials into chat.


## PR #9 owner-review preparation — authoritative current status (2026-11-30)

This section supersedes the stale PR #9 description above and older snapshots that label it documentation-only or cite a previous head. Historical records remain for audit purposes only.

- Backend PR #9: `feature/account-a-platform` → `main`; open, draft, unmerged. Current head before this documentation cleanup: `8dc45e49f00b8f27065b5fbf9a91801d14716ed1`.
- Scope verified against `docs/PROJECT_MANIFEST.md`: 19 changed paths comprising 7 docs/control files, `package.json`, and 11 backend implementation/test files. Approved implementation areas are the admin auth-method settings API and atomic first-admin OAuth callback bootstrap; this is not documentation-only.
- Exact-head CI [46426718072](https://github.com/anshumansukhija-design/Manticore/actions/runs/46426718072) passed on the above head. It does not cover this docs correction; wait for CI on the resulting new head.
- No unresolved inline review threads were found. The existing owner discussion requested the first-admin grant bootstrap; the implementation and tests are now present. PR remains draft pending final owner review.
- Security boundaries: no secrets inspected/changed; no auth method enabled by this review; no bootstrap CLI run; no merge or main change. The transaction retains verified configured-owner checks, active-admin and permanent audit-marker replay denial, CAS serialization, atomic grant/audit and fail-closed behavior.
- Owner next action: review the final diff and exact-head CI result, then explicitly approve/merge PR #9. PR #11 remains dependent on #9 being merged first.



## Account A-only workflow — current correction (2026-11-30)
- Use Account A only for all Manticore development.
- PR #10 is closed without merge; its approved UI implementation is preserved in Account A PR #11.
- Current full-stack branch is `feature/account-a-fullstack`; PR #11 targets backend PR #9. Both remain draft/unmerged and owner-controlled.
- The obsolete remote branch still needs owner deletion in GitHub's Branches page; this connection cannot delete remote branches.
