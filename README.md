# Manticore

**Manticore — AI-powered multi-vendor marketplace**

## One Marketplace. Endless Possibilities.

Manticore is being built as a robust multi-vendor marketplace for customers to discover products, categories, shops and brands; sellers to manage their own storefronts and operations; and the platform owner to operate the marketplace through a secure, auditable Admin Control Center.

## Product direction

The homepage is the primary discovery experience. Do not create redundant top-level Discover and Products pages merely to repeat the same grid. The complete eligible catalogue, category taxonomy, shop and brand directories must remain discoverable through real search and directory workflows.

Owner-approved scope and decisions are documented in:
- docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md
- docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md (Sections 1–70)
- docs/BUILD_START_CHECKLIST.md
- docs/PROJECT_SPEC.md
- docs/BUILD_ROADMAP_AND_PROMPTS.md
- docs/REQUIREMENTS_TRACEABILITY.md

## Current implementation

The current application is a synthetic demo storefront, not a production marketplace:
- 720 generated listing records: 600 published demo records, 60 drafts and 60 suspended.
- 30 synthetic categories, 45 fictional shops, 30 synthetic sellers and 24 demo brands.
- /products supports URL-based search, category/shop/brand/stock/condition/price filters, sorting, pagination and empty states.
- /products/[slug] shows published synthetic listing details.
- /shops searches and paginates the synthetic shop directory.
- The category browser is available at /categories on main. It uses the synthetic demo taxonomy; browser/visual review remains to be performed in Codespaces.

All catalogue facts are synthetic; there are no real shops, prices, ratings, reviews, inventory or offers. Purchases are disabled.

## Run in GitHub Codespaces

From the repository root, run:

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

Run the dev server with port forwarding enabled:

```bash
npm run dev -- --hostname 0.0.0.0
```

Keep this terminal running. In Codespaces, open the **Ports** tab, find port **3000**, and choose **Open in Browser**. If it is not listed, use **Forward a Port** and enter `3000`. Keep the port **Private**; sign in to GitHub on your phone to view your private preview. Stop the database with `docker compose down`; do not use `docker compose down -v` unless you intend to delete the local database volume. See [Build Start Checklist](docs/BUILD_START_CHECKLIST.md) for the full preview steps.

## Verify

Run:
- npm run lint
- npm run typecheck
- npm run build

Earlier CI runs passed the listed checks for their specific demo/UX commits: DEMO-1 run 46250986602, UX-1 run 46251963051, UX-2 run 46252128856, and homepage category expansion run 46252224262. The focused branch CI run 46261452354 passed install, lint, typecheck and production build. Browser interaction and visual review in Codespaces remain necessary.

## Engineering rules

- Read the operating blueprint, requirements, manifest, master state and self-review protocol before implementation.
- The exact-path manifest governs application changes.
- Work in small batches of 1–3 code files; inspect diffs and self-review every batch.
- AI translates typed natural-language requests into validated search intent; deterministic search/database records provide catalogue truth.
- No OCR or text-to-speech. Never invent products, shops, prices, stock, reviews, ratings, availability or delivery promises.
- Every visible link/button must lead to a real route or working action. Do not add empty placeholder routes or hide authorization behind menus.
- Never commit secrets or claim tests passed without observed evidence.

## Production readiness

The database/server layer, authentication/RBAC, tenant isolation, production AI search, seller/customer/admin workflows, inventory, cart/checkout/orders/payments, shipping/returns, wallet, ads, integrations and international market activation remain unimplemented or gated. The complete target scope is requirements-recorded, not launch-ready.


## Scope and phase status
Manticore's canonical target requirements are documented in Sections 1–70 of `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` and the `docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md`. They are target requirements, not implemented features. The current storefront remains a synthetic non-purchasable demo; see `PROJECT_STATUS.md`, `docs/MASTER_STATE.md` and `docs/BUILD_START_CHECKLIST.md` for the verified state.


## International marketplace requirements
The canonical requirements document now covers Sections 1–70, including owner revisions for international operations, finance, consumer protection, seller/customer workflows, trust/safety, payment recovery, product merge/split, safe bulk files, versioned pricing, support SLA, API/feature controls, event governance and pilot evidence. Section 70 remains target scope, not implementation evidence. See [Website Requirements and Process](docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md), [Requirements Traceability](docs/REQUIREMENTS_TRACEABILITY.md), and [Release Checklist](docs/RELEASE_CHECKLIST.md).

These are target requirements. The current application remains a synthetic demo storefront; this documentation update does not implement production marketplace features or approve a market/provider/live-money launch. Section 51 exists in the current requirements document; QA uses 17 gates (16 foundational plus expanded gate 17).


## See the current storefront live on your phone

This is a private development preview from your own GitHub Codespace, not a public production site.

1. Open [GitHub Codespaces](https://github.com/codespaces) and resume the Manticore Codespace.
2. In the terminal, check `git status -sb`. If the working tree is clean, run `git pull --ff-only origin main`. If it shows local changes, do not pull over them; preserve them and resolve/sync first.
3. Run `npm ci` if dependencies have not been installed or the lockfile changed.
4. Start the preview: `npm run dev -- --hostname 0.0.0.0`.
5. Open the **Ports** tab, select port **3000** → **Open in Browser**. If needed, **Forward a Port** and enter `3000`.
6. Leave the server terminal running. Open the forwarded preview URL on your phone while signed in to GitHub. Keep port visibility **Private**.

The preview updates automatically when you edit files in the Codespace (Next.js hot reload). After pulling new commits, restart the dev server if the page does not update. A stopped/suspended Codespace or stopped server means the preview URL will not be live. The current site is still a synthetic demo; this does not deploy or activate real marketplace services.


## Local MongoDB replica set setup
The local database is an authenticated single-node replica set so transaction behavior can be tested. After copying `.env.example`, run:

```bash
docker compose run --rm --no-deps mongo-keyfile-init
docker compose up -d --wait mongodb
docker compose run --rm mongo-init
```

The generated MongoDB member key is kept in a named Docker volume, not in the repository. Do not reuse it in production. Existing database volumes are preserved.
