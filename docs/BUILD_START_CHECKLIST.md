# Manticore — Build Start Checklist

Last verified: 2026-11-29

## Current repository state

- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: `main`
- Current application: Next.js App Router synthetic storefront; no production commerce or backend services.
- Current routes: `/`, `/categories`, `/products`, `/products/[slug]`, `/shops`.
- The category browser and unlimited-depth taxonomy requirements are present in current `main`.
- No open pull requests or open issues were found during the build-start audit.
- PR #1 (category browser) and documentation PRs #5/#6 are closed unmerged; their relevant category/navigation or requirements content has been incorporated directly into current `main`. They are not pending merge work. Do not reopen or merge stale branches without comparing their exact diff first.
- Canonical requirements: `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`, Sections 1–66.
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
npm run dev
```

Open port 3000 in the Codespaces Ports tab.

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

## Next approved implementation batches

See the exact path list and acceptance criteria in `docs/PROJECT_MANIFEST.md`.

1. **DB-1:** `package.json`, `package-lock.json`, `src/lib/server/env.ts` — install Mongoose/Zod, maintain the lockfile with npm, and implement server-only environment validation.
2. **DB-2:** `src/lib/server/db.ts` — implement a safe Mongoose connection lifecycle and test against local Compose.
3. Then proceed through persistent taxonomy/catalogue, seller/shop identity and ownership, authentication/RBAC, listing/inventory and deterministic search in the dependency map. Do not start checkout/live payment before the inventory, order, ledger, idempotency and market decisions are implemented and tested.

## Decisions that do not block DB-1

Production managed database provider/region/cost, authentication provider, object storage, email/SMS provider, payment rails, shipping provider and legal/market activation remain explicit owner decisions. They do not block local database foundation or domain-independent implementation. Never create production credentials or activate live services without approval.

## Definition of build-start readiness

Repository setup and CI are ready for the first backend foundation batch. This is **not** a claim that Manticore is production-ready: real accounts, database-backed marketplace records, seller/customer/admin workflows, inventory, checkout, payments, grievance/privacy operations and market compliance are still unimplemented.
