# Beginner's Master Build Roadmap: Multi-Vendor AI Marketplace

This is the working guide for building the marketplace in small, checked steps. Use it as the source of truth. Do not ask ChatGPT to generate the whole website in one answer.

## 0. What we are building

A multi-vendor marketplace with customer, seller, admin and (later) delivery workflows. Sellers publish products and shop listings. Customers search products and shops, filter/sort, view listings, contact shops or order. AI translates natural-language product requests into validated search filters and searches real database records. AI must never invent products, shops, prices, stock, reviews, delivery estimates or locations.

**No OCR and no text-to-speech.** AI search understands typed customer requests and searches structured product/listing data. Product photos are for display; do not add image OCR or speech features unless the owner explicitly changes the requirement.

## 1. Beginner rules

1. Build one stage at a time in the order below.
2. ChatGPT must first inspect the current `PROJECT_MANIFEST.md` and `MASTER_STATE.md` before generating code.
3. Never generate a file unless its exact path is in the approved manifest. If a required file is missing, propose a manifest change first.
4. Generate only 1–3 files per batch (or fewer for complex files). Provide complete file contents, not fragments or `...`.
5. Do not silently replace or delete existing code. Explain the change and preserve working behavior.
6. Every batch must include: file paths, purpose, full code, commands to run, expected result, tests, known limitations and state update.
7. If code depends on a file not yet created, stop and list the dependency instead of inventing a stub unless the manifest explicitly allows a stub.
8. Do not claim a command or test passed unless the user ran it and supplied the result, or a tool actually ran it.
9. Store secrets only in local environment variables / hosting secrets. Never commit `.env` files.
10. Keep a Git commit or backup after each successful milestone.

## 2. Recommended stack

- Next.js App Router + TypeScript
- Tailwind CSS
- MongoDB Atlas with Mongoose (use one database access approach consistently)
- Zod for input validation
- Auth.js or another selected authentication provider (decide and document before implementing auth)
- Cloud object storage for product images (do not store large image files directly in MongoDB)
- Payment provider selected after business country, registration and payment needs are confirmed
- Vitest or Jest for unit tests; Playwright for key browser flows
- Modular monolith first; do not split into microservices at the beginning

ChatGPT must check current official documentation when choosing versions or setting up providers. Pin package versions in the project and avoid mixing incompatible versions.

## 3. Root folder structure (target, created gradually)

```text
my-marketplace/
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   ├── PROJECT_SPEC.md
│   ├── PROJECT_MANIFEST.md
│   ├── MASTER_STATE.md
│   ├── ARCHITECTURE.md
│   ├── ARCHITECTURE_DECISIONS.md
│   ├── DATA_MODEL.md
│   ├── API_CONTRACTS.md
│   ├── AI_SEARCH_SPEC.md
│   ├── SECURITY_CHECKLIST.md
│   ├── QA_CHECKLIST.md
│   ├── DEPENDENCY_MAP.md
│   ├── BATCH_LOG.md
│   └── RELEASE_CHECKLIST.md
├── public/
│   ├── images/
│   ├── icons/
│   └── brand/
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   ├── lib/
│   ├── server/
│   ├── models/
│   ├── schemas/
│   ├── types/
│   ├── config/
│   └── jobs/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── fixtures/
│   └── helpers/
├── .env.example
├── .gitignore
├── eslint.config.mjs (or the exact file created by the chosen Next.js version)
├── next.config.ts (or the exact file created by the chosen Next.js version)
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── tsconfig.json
└── README.md
```

**Important:** Next.js setup can generate some root files automatically. Do not recreate or rename them blindly. The actual installed project and manifest determine the exact filenames.

## 4. App routes (target structure)

```text
src/app/
├── (storefront)/
│   ├── page.tsx                         # home
│   ├── search/page.tsx                  # product search results
│   ├── products/[slug]/page.tsx         # product details
│   ├── shops/[slug]/page.tsx            # shop storefront
│   ├── categories/[slug]/page.tsx
│   ├── cart/page.tsx
│   └── checkout/page.tsx
├── (account)/
│   ├── account/page.tsx
│   ├── account/profile/page.tsx
│   ├── account/orders/page.tsx
│   ├── account/orders/[orderId]/page.tsx
│   └── account/wishlist/page.tsx
├── (auth)/
│   ├── login/page.tsx
│   ├── register/page.tsx
│   └── forgot-password/page.tsx
├── seller/
│   ├── page.tsx
│   ├── products/page.tsx
│   ├── products/new/page.tsx
│   ├── products/[productId]/page.tsx
│   ├── inventory/page.tsx
│   ├── orders/page.tsx
│   ├── shop/page.tsx
│   └── settings/page.tsx
├── admin/
│   ├── page.tsx
│   ├── sellers/page.tsx
│   ├── products/page.tsx
│   ├── orders/page.tsx
│   ├── categories/page.tsx
│   ├── reports/page.tsx
│   └── settings/page.tsx
├── delivery/                             # later, if marketplace operates delivery
│   ├── page.tsx
│   └── deliveries/page.tsx
├── api/                                  # route handlers added by feature, not all at once
├── layout.tsx
├── globals.css
├── not-found.tsx
└── error.tsx
```

Routes are created only when their supporting feature is ready. Do not create empty pages for every future route in the first batch.

## 5. Feature modules (target folders)

Use this consistent pattern where it fits: `components/`, `schemas/`, `services/`, `repositories/`, `types/`, `tests/`. Avoid empty folders and avoid creating a separate file for every tiny function.

```text
src/features/
├── home/
├── search/
├── products/
├── categories/
├── brands/
├── shops/
├── sellers/
├── customers/
├── auth/
├── access-control/
├── media/
├── pricing/
├── inventory/
├── cart/
├── checkout/
├── orders/
├── payments/
├── shipping/
├── returns/
├── reviews/
├── wishlist/
├── promotions/
├── notifications/
├── support/
├── moderation/
├── admin/
├── commissions/
├── payouts/
├── analytics/
├── ai-search/
└── localization/
```

## 6. Server foundation (target folders)

```text
src/server/
├── database/
│   ├── connection.ts
│   └── indexes.ts
├── auth/
├── permissions/
├── validation/
├── errors/
├── logging/
├── rate-limit/
├── security/
├── transactions/
├── storage/
├── email/
├── payments/
├── search/
└── jobs/
```

## 7. Shared frontend and utilities

```text
src/components/
├── ui/                 # buttons, inputs, dialogs, tables, badges
├── layout/             # header, footer, navigation
├── forms/
├── product/
├── shop/
├── search/
└── feedback/           # loading, empty, error, success states

src/lib/
├── format/
├── constants/
├── utilities/
└── client/

src/schemas/            # shared Zod schemas only when genuinely shared
src/types/              # shared TypeScript types only when genuinely shared
src/config/             # validated public configuration
src/models/             # database models, if this approach is chosen
src/jobs/               # background job entry points, added later
```

## 8. Build stages and exact initial file batches

The following is the order. The manifest should expand each stage into exact files and dependencies before code generation.

### Stage 0 — Project control documents
Create:
- `docs/PROJECT_SPEC.md`
- `docs/PROJECT_MANIFEST.md`
- `docs/MASTER_STATE.md`
- `docs/ARCHITECTURE.md`
- `docs/ARCHITECTURE_DECISIONS.md`
- `docs/DEPENDENCY_MAP.md`
- `docs/BATCH_LOG.md`
- `README.md`

Purpose: record requirements, file paths, dependencies, decisions and current progress.

### Stage 1 — App setup and visual foundation
- Next.js generated root files
- `src/app/layout.tsx`
- `src/app/globals.css`
- `src/app/(storefront)/page.tsx`
- `src/components/layout/site-header.tsx`
- `src/components/layout/site-footer.tsx`
- `src/components/ui/button.tsx` (or use a selected UI library consistently)
- `src/config/site.ts`

Deliverable: responsive homepage with static demo content; no database yet.

### Stage 2 — Database and server foundation
- `.env.example`
- `src/server/database/connection.ts`
- `src/server/errors/app-error.ts`
- `src/server/logging/logger.ts`
- `src/server/validation/parse.ts`
- `src/server/security/` foundations
- database connection and smoke test

Deliverable: app can connect safely to development database.

### Stage 3 — Product catalogue and categories
- product and category schemas/models
- product/category repositories
- product/category services
- seed script with clearly marked demo records
- product listing and product detail pages

Deliverable: products stored in DB and displayed from DB.

### Stage 4 — Shop and seller onboarding
- seller/shop models and schemas
- seller registration and shop profile
- seller verification status
- admin approval workflow
- seller ownership checks

Deliverable: approved seller can create a shop.

### Stage 5 — Seller listing and inventory
- seller product/listing form
- image upload through safe storage adapter
- listing price and availability
- inventory quantity and stock movement history
- seller dashboard pages

Deliverable: seller can manage their own listings and stock.

### Stage 6 — Search, filters and sorting
- search query schema
- database search repository/service
- filter and sort allowlists
- pagination
- search results UI
- shop search

Deliverable: reliable non-AI search over real records.

### Stage 7 — AI search
- `docs/AI_SEARCH_SPEC.md`
- AI provider adapter interface
- query parser prompt/schema
- output validation and normalization
- search service that executes only validated filters
- fallback to normal search
- tests for hallucinations, malformed output and prompt injection

Deliverable: AI translates customer intent into filters; database supplies results.

### Stage 8 — Customer accounts and cart
- authentication setup and policies
- customer profile
- wishlist
- cart repository/service/UI
- cart validation against current listing and stock

Deliverable: customer can sign in and manage a cart.

### Stage 9 — Checkout, orders and payments
- address and shipping selection
- order schema and immutable order-item snapshots
- inventory reservation / release rules
- payment provider adapter
- signed webhook verification and idempotency
- order status transitions
- refund workflow

Deliverable: tested order/payment flow in provider sandbox.

### Stage 10 — Admin marketplace controls
- seller/product/order moderation
- category/brand management
- commission configuration
- reports and audit logs

Deliverable: admin can manage marketplace safely.

### Stage 11 — Shipping, returns, support and notifications
- shipping methods and tracking
- cancellation/return/refund rules
- email/in-app notifications
- support tickets and dispute records

Deliverable: essential post-purchase operations.

### Stage 12 — Hardening and launch
- unit/integration/e2e tests
- accessibility and mobile review
- security and permission review
- performance and database indexes
- backups and restore test
- monitoring, logs and alerting
- privacy/legal/business review
- staged deployment and pilot sellers

Deliverable: limited pilot launch. International expansion requires separate currency, tax, shipping, seller verification and legal review.

## 9. Copy-paste prompt: initialize project control files

Use this prompt first in a new ChatGPT conversation. Attach or paste this guide and any existing project files.

```text
You are my careful technical project planner. I am a beginner and cannot independently design software architecture.

We are building a robust multi-vendor marketplace with customer, seller and admin areas. AI must understand typed product requests and search real database products/shops. AI must never invent products, shops, prices, stock, ratings, reviews or availability. No OCR and no text-to-speech.

Read all attached project documents before answering. Do not write application code yet.

Your task:
1. Identify the current stack and any conflicting decisions.
2. Create/ revise PROJECT_SPEC.md, PROJECT_MANIFEST.md, MASTER_STATE.md, ARCHITECTURE.md, ARCHITECTURE_DECISIONS.md and DEPENDENCY_MAP.md.
3. The manifest must list every planned file with exact path, purpose, stage, dependencies, owner/module, and status (planned/not started/in progress/complete/verified).
4. Split the build into small stages and batches of at most 1–3 files.
5. Do not claim that files exist unless they are present in the supplied project or have been created by an available file tool.
6. Identify missing decisions; make safe defaults only when appropriate and record them.
7. Return a beginner-friendly summary and the complete updated control documents.

Do not generate code until I approve the manifest.
```

## 10. Copy-paste prompt: generate one code batch

```text
Act as a senior engineer and a patient teacher. Follow my project documents as the source of truth.

Before generating code:
1. Read PROJECT_SPEC.md, PROJECT_MANIFEST.md, MASTER_STATE.md, ARCHITECTURE.md and DEPENDENCY_MAP.md.
2. Confirm the exact next batch and its dependencies.
3. Check that every requested path exists in the manifest and is marked ready.
4. If context or a required file is missing, stop and ask me to provide it. Do not guess.

Generate ONLY these manifest-approved files: [PASTE EXACT PATHS]

Requirements:
- Provide the complete contents of each file, with its exact path as a heading.
- No omitted sections, pseudocode, TODOs, ellipses or fake implementations unless explicitly approved in the manifest.
- Use the project's installed package versions and conventions.
- Keep TypeScript strict; validate external/user input; handle errors; enforce authorization server-side.
- Never put secrets in source code.
- Do not add unrelated files or dependencies.
- Keep imports consistent with files already present.

After code, provide:
A. file-by-file purpose
B. exact copy/paste location
C. commands to run
D. expected successful output
E. tests and acceptance criteria
F. known limitations or dependencies
G. updated MASTER_STATE.md and BATCH_LOG.md text

Do not say the code works unless it has actually been run. Wait for my test results before generating the next batch.
```

## 11. Copy-paste prompt: audit a batch before using it

```text
Audit the following generated code against my PROJECT_SPEC.md, PROJECT_MANIFEST.md, architecture and existing files.

Do not rewrite everything automatically. First report:
1. Missing files or missing required exports
2. Wrong paths, imports, naming or dependency order
3. TypeScript errors likely to occur
4. Security issues (authorization, validation, secrets, injection, unsafe uploads)
5. Data consistency problems
6. Incomplete error/loading/empty states
7. Tests missing for the feature
8. Any feature that was added without approval

Then provide only the necessary corrected complete files, one at a time or in a batch of max 3. Explain exactly what changed. Do not claim tests passed unless run.
```

## 12. Copy-paste prompt: debug an error

```text
We are debugging the current project. Do not guess and do not replace unrelated code.

First ask for or inspect:
- exact error message and full stack trace
- relevant file(s)
- package.json and installed version if dependency-related
- command I ran

Find the root cause. Explain it in beginner-friendly language. Give the smallest safe fix with exact file path and complete corrected file. Then give the command to retest and what success should look like. Update MASTER_STATE.md only after the fix is verified.
```

## 13. Copy-paste prompt: continue in a new chat

```text
Continue my marketplace project from the attached/current PROJECT_SPEC.md, PROJECT_MANIFEST.md, MASTER_STATE.md, ARCHITECTURE.md, DEPENDENCY_MAP.md and BATCH_LOG.md.

Do not restart, redesign or regenerate completed files. First summarize:
- current verified milestone
- last completed batch
- next manifest-approved batch
- missing information or files

Then proceed with the next batch only, using the batch-generation rules. If the control files disagree, stop and identify the conflict before coding.
```

## 14. Copy-paste prompt: update the manifest after a change

```text
Update PROJECT_MANIFEST.md, MASTER_STATE.md, DEPENDENCY_MAP.md and BATCH_LOG.md to reflect the change below.

Change: [DESCRIBE WHAT CHANGED]
Verification performed: [PASTE COMMANDS AND ACTUAL RESULTS]

Do not mark a file complete or verified without evidence. Preserve prior history. List any newly required files, changed dependencies, migration needs, risks and the next approved batch. Return complete updated control files.
```

## 15. Critical marketplace acceptance tests

Do not mark the relevant feature verified until these are tested:

- Seller A cannot read or modify Seller B's private products, listings, orders or shop settings.
- Customer A cannot view Customer B's private orders or profile.
- Unapproved shops/listings do not appear in public search.
- AI output is schema-validated and restricted to allowed filters.
- AI cannot directly create a product, price, stock value or order.
- Empty, malformed or unavailable AI response falls back to normal search or a helpful error.
- Search results come from the database and reflect current listing status.
- Concurrent checkout cannot oversell stock.
- Failed/expired payment releases reserved inventory according to documented rules.
- Duplicate payment webhook does not duplicate order payment or seller payout.
- Order item price/name/variant is snapshotted at purchase time.
- Secrets are not exposed to browser code or committed to Git.
- Rate limits and validation apply to sensitive endpoints.
- Critical customer/seller/admin actions are audit logged.

## 16. What to do first

1. Save this guide as `docs/BUILD_ROADMAP_AND_PROMPTS.md` inside your repository.
2. Create the project with the official Next.js starter (do not manually create all framework files).
3. Start a Git repository and make the first commit.
4. Use the “initialize project control files” prompt.
5. Review and approve the manifest.
6. Use the “generate one code batch” prompt for Stage 1.
7. Run the commands and send the actual errors/results to ChatGPT.
8. Continue only after the current batch is verified.

This guide is a target roadmap, not a guarantee that every future file or feature can be completed without testing. The manifest should be refined as real implementation decisions are made.## Owner supplement and source reconciliation (2026-11-29)

The owner supplied a newer roadmap Markdown, a complete 18-page technical playbook PDF, the comprehensive marketplace operating blueprint, and a category-navigation reference screenshot. Their additional requirements are consolidated in `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md`; read that file alongside this roadmap before planning work.

The PDF adds important details not to lose: strict layer import boundaries (page 3), target route/module/server structures (pages 4–9), detailed staged file batches (pages 10–13), eight copy-paste execution prompts (pages 14–16), and the source-era 16 QA/security gates (pages 17–18). The current canonical suite is 17 gates (16 foundational plus expanded gate 17); the PDF count is historical provenance, not current gate coverage. The screenshot specifies a selected vertical category rail and image-led subcategory grid; see the supplement's visual acceptance criteria.

Stage numbering and some route grouping differ between the Markdown and PDF. Treat the roadmap as a dependency guide, not a live status report. Current `PROJECT_MANIFEST.md` and `MASTER_STATE.md` govern actual files, stages, blockers and next batch. Do not create the entire target tree or empty routes upfront.

## Operational specification gate — 2026-11-29

Before implementing any checkout/order/payment/inventory/return/refund/settlement, advertising billing, AI search, media upload, localization, privacy lifecycle or production CI capability, read applicable Sections 41–70 of `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` in addition to the existing roadmap and project controls. Section 41 defines the missing operational policies and proposed defaults; Section 42 defines baseline transition actors. Proposed defaults are not production approvals. Reconcile any unresolved market/provider/legal/accounting decision and update exact manifest paths/contracts/tests before coding.



## Detailed acceptance criteria update — Section 46
Before selecting the next implementation batch, use Sections 1–70 of WEBSITE_REQUIREMENTS_AND_PROCESS.md as the detailed acceptance checklist for Admin shell/modules, Seller Portal, Customer storefront, international readiness and cross-cutting foundations. Reconcile it with the current manifest and live repo; do not attempt to build all 31 Admin modules or create placeholder routes in one batch. Implement only dependency-ready, exact-path-approved slices (1–3 files), each with visible behavior, server-side authorization where applicable, tests and self-review. Wallet, ads, B2B and market activation remain behind core commerce and legal/provider gates.


## Repository-wide traceability gate — 2026-11-29

Before choosing or implementing a stage, consult `docs/REQUIREMENTS_TRACEABILITY.md` alongside Sections 1–66, `PROJECT_MANIFEST.md`, `MASTER_STATE.md`, and the live repository. The ledger maps Admin (31 modules), Seller, Customer, International, cross-cutting foundations and all 17 mandatory gates to evidence. Its status is requirements-recorded, not implementation-complete. Do not convert its target rows into an all-at-once code task; select only dependency-ready exact paths, at most 1–3 code files, with observable behavior and tests.



## Current focused working — repository audit and recovery (2026-11-29)
Historical audit finding (superseded): current main includes `/categories`, and PR #1 is closed as superseded. Current routes are `/`, `/categories`, `/products`, `/products/[slug]`, `/shops`; footer destinations are limited to implemented routes. `package-lock.json` is committed and CI uses `npm ci`.

Branch audit-current-focus-2026-11-29 restores the approved category page/styles/header route (3 app files), removes dead footer destinations with honest demo disclosures (footer + CSS), and updates CI to npm ci. Run CI and browser checks before merge. Next: database/server foundation, then auth/session/RBAC/ownership, taxonomy/catalogue/media, seller/shop identity, listings/inventory, deterministic search, AI validated intent, customer account/cart, checkout/orders/payments. Keep batches to 1–3 code files and exact manifest approval. Wallet, ads, integrations, B2B and international activation remain behind legal/provider/accounting gates.


## Section 47 — phase-safe roadmap update (2026-11-29)
Section 47 records new requirements and phase boundaries. Do not build the entire enterprise target as the first release. Phase 1: one approved market/legal model, durable transaction database, auth/RBAC/ownership, seller/listing/inventory, deterministic search then validated AI intent, customer/cart/order/payment/webhook, basic shipping/returns/support, minimum operational Admin, seller/customer essentials, finance controls and pilot safety gates. Phase 2/post-pilot: multi-market/locale/currency, DDP/customs and cross-border reverse logistics, regional rails/mandates, multi-warehouse, automated carrier labels/manifests, fleet/POD/live ETA, advanced IP registry, scoped support elevation, advanced WAF console, wallet/ads/B2B/external integrations as approved. Each gated capability needs owner decision + legal/provider/accounting/operational approval. See Section 47.10 for pre-code open decisions.


## Section 47 — phase-safe roadmap update (2026-11-29)
Section 47 records new requirements and phase boundaries. Do not build the entire enterprise target as the first release. Phase 1: one approved market/legal model, durable transaction database, auth/RBAC/ownership, seller/listing/inventory, deterministic search then validated AI intent, customer/cart/order/payment/webhook, basic shipping/returns/support, minimum operational Admin, seller/customer essentials, finance controls and pilot safety gates. Phase 2/post-pilot: multi-market/locale/currency, DDP/customs and cross-border reverse logistics, regional rails/mandates, multi-warehouse, automated carrier labels/manifests, fleet/POD/live ETA, advanced IP registry, scoped support elevation, advanced WAF console, wallet/ads/B2B/external integrations as approved. Each gated capability needs owner decision + legal/provider/accounting/operational approval. See Section 47.10 for pre-code open decisions.


## Section 47.11 compliance gates
Before activating a market or product category, resolve export/sanctions/restricted-goods screening, product safety certification/lot recall, seller/platform/paid-placement/total-price consumer disclosures, chargeback representment and seller statutory reporting/liability. These are legal/provider/operational gates, not optional post-launch polish for affected market/category. Add exact implementation paths and tests only after decisions are approved.


## Section 48 roadmap integration
Before order/checkout/fulfillment/finance implementation, incorporate Section 48: order-level MoR/export/remittance snapshots; approved lane/category eligibility; seller probation/reserves and vacation state; staged bulk imports/concurrency; guest cart/session policy; deterministic promotion/refund allocation; consented alerts; package-level shipment/RTO; scoped support; abuse/AI cost controls; and migration recovery rehearsal. Phase 1 implements only the safe subset for the approved pilot; international and advanced operations remain gated. Reconcile manifest paths and decisions before code.


## Section 48 review refinement roadmap integration
Before international checkout is enabled, implement and approve the delivery-term/version/named-place snapshot, itemized landed-cost quote and expiry/re-acceptance flow; do not expose unsupported DDP or treat legacy DDU as a current Incoterms rule. Before any live payment, design and test provider-aware checkout partial-failure recovery, idempotent webhooks, unknown-outcome reconciliation and refund-after-seller-payout ledger handling. These are gates, not provider selections or implementation authorization.


## Build-start update — 2026-11-29
The repository bootstrap is complete and CI verified. Read `docs/BUILD_START_CHECKLIST.md`; current main has Node 24 pinned, local MongoDB 8.0 Compose and `.env.example`. MongoDB/Mongoose and Zod are accepted initial technical defaults. The exact DB-1 and DB-2 paths are approved in `PROJECT_MANIFEST.md`; add dependencies and update `package-lock.json` with npm in Codespaces, never hand-edit the lockfile. The current demo remains synthetic; this update does not claim backend implementation.


## Owner requirements continuation — Sections 67–68
Use canonical Sections 67–68 as the detailed international marketplace operating and documentation reconciliation supplement. Section 67 covers market/consumer/legal activation, customs and landed cost, regional payment/address capability, finance close, IP/recall, scoped support/WAF/AI budgets, sanctions/export/reporting, seller warehouses/carrier/staff/risk/bulk, customer documents/returns/consent/guest carts/alerts, deterministic pricing/refund/seller recovery, payment ambiguity and migration recovery. Section 68 reconciles Section 51 presence, 17 QA gates and the current-state snapshot rule.

Phase 1 is one approved market/legal entity/language/currency pilot. Phase 2/gated capabilities include multi-market/locale/currency, DDP/customs, regional rails, multi-warehouse, carrier/fleet/POD/live ETA, advanced IP/recall, customer wallet funding/transfers, advertising billing, B2B credit, ERP/PIM/WMS and PWA/native apps. All market/provider/legal/accounting decisions must be recorded in Section 47.10 before dependent code or activation. Requirements are not implementation proof.

## Section 69 operational readiness gate — 2026-11-29

Before Phase 1 pilot launch, complete Section 69 and the operational gates in `docs/RELEASE_CHECKLIST.md`. Treat backup/restore, incident response, observability, staged release/recovery, accessibility/performance and pilot stop/exit criteria as launch dependencies, not post-launch polish. Owner-approved RPO/RTO, SLI/SLO, performance budgets and pilot thresholds must be recorded before testing against them; do not invent values. Use OPS-04…OPS-09 in the traceability ledger. These are requirements only until evidence is recorded.


## Section 70 revision integration — 2026-11-29
The latest owner revision has been checked against canonical Sections 39, 41.7, 43, 46.8, 47.9–47.12, 48.1–48.17, 51 and 67–69. Those details already exist and remain authoritative; do not duplicate them or claim implementation. Section 70 adds the remaining explicit requirements for canonical product merge/split, spreadsheet formula-injection protection, effective-dated price-rule versions, gated B2B procurement/credit, support SLA clocks, server-enforced feature/API integration lifecycle, event taxonomy/analytics governance and a signed Phase 1 evidence package.

Before coding, consult the Section 70 rows in docs/REQUIREMENTS_TRACEABILITY.md, QA acceptance in docs/QA_CHECKLIST.md, release gates in docs/RELEASE_CHECKLIST.md, and exact-path authority in docs/PROJECT_MANIFEST.md. The current gate count is 17. Section 47.9 remains the only phase authority; Section 47.10/47.12 decisions remain owner sign-off gates. Section 39 requires fresh branch/commit, MASTER_STATE, source-file and CI/test evidence for current-state statements.
