# Manticore — Project Manifest

Status: OWNER-APPROVED FOR BATCH 1A. The owner authorized the three-file storefront correction batch in conversation; subsequent batches require their own approval.
This is the exact-path authority. Add exact paths and dependencies before generating each future file.
Batch 1A's three exact application paths are approved. Entries marked proposed remain planning only and do not authorize code generation.

## Status meanings
- proposed: suggested path/batch; not owner-approved and not authorized for code generation.
- approved: exact path/batch approved by owner; not yet created.
- in-progress: current approved batch.
- complete: file exists and has been reviewed.
- verified: relevant checks were actually run successfully.
- blocked: dependency or owner decision is missing.

## Existing foundation — do not recreate
| Path | Purpose | Status |
|---|---|---|
| package.json, package-lock.json | dependencies/scripts and lockfile | verified by user terminal |
| next.config.ts, tsconfig.json, eslint.config.mjs, postcss.config.mjs, next-env.d.ts | framework/tool configuration | complete; production build passed |
| src/app/layout.tsx, src/app/page.tsx, src/app/globals.css | app shell, homepage and styles | build verified; homepage returned HTTP 200 |
| src/components/site-header.tsx, site-footer.tsx, product-card.tsx | shared storefront components | complete |
| src/lib/sample-products.ts | clearly labelled sample data | complete |
| public/manticore-mark.svg | brand mark | complete |
| .github/workflows/ci.yml | CI workflow | exists; workflow run not verified |
| README.md, PROJECT_STATUS.md | project overview and status | complete |
| .gitignore | ignored files/secrets protection | preserved |

## Stage 0 — Project control documents
| Exact path | Purpose | Owner/module | Status |
|---|---|---|---|
| docs/BUILD_ROADMAP_AND_PROMPTS.md | exact copy of user-provided roadmap | project-wide/source | complete; copied verbatim from supplied file |
| docs/PROJECT_SPEC.md | product requirements | project-wide | complete |
| docs/PROJECT_MANIFEST.md | exact path authority and batch plan | project-wide | complete for Batch 1A; approved |
| docs/MASTER_STATE.md | verified milestone and next action | project-wide | complete |
| docs/ARCHITECTURE.md | logical architecture and request flow | project-wide | complete |
| docs/ARCHITECTURE_DECISIONS.md | accepted/proposed decisions | project-wide | complete |
| docs/DEPENDENCY_MAP.md | stage dependency order | project-wide | complete |
| docs/BATCH_LOG.md | work and verification history | project-wide | complete |
| docs/API_CONTRACTS.md | API conventions | server/api | complete |
| docs/DATA_MODEL.md | conceptual entities and relationships | data/model | complete; draft |
| docs/AI_SEARCH_SPEC.md | grounded AI search rules | ai-search | complete |
| docs/SECURITY_CHECKLIST.md | security review checklist | security | complete |
| docs/QA_CHECKLIST.md | quality and acceptance tests | qa | complete |
| docs/SELF_REVIEW_PROTOCOL.md | mandatory assistant self-review loop for every task | project-wide/quality | complete; active
| docs/RELEASE_CHECKLIST.md | pilot and release readiness | release | complete |

## Stage 1 — Storefront/navigation (remaining paths proposed)
The owner approved Batch 1A only. Future batches require their exact paths and dependencies to be listed and approved.
| Exact path | Purpose | Dependencies | Owner/module | Status |
|---|---|---|---|
| src/config/site.ts | centralized site metadata and nav configuration | existing foundation | config | proposed |
| src/components/ui/button.tsx | accessible reusable button primitive | existing styles/conventions | ui | proposed |
| src/app/not-found.tsx | friendly global not-found page | app foundation | app/error-handling | proposed |
| src/app/(storefront)/page.tsx | migrate homepage into route group | current src/app/page.tsx; migration must preserve homepage | storefront/home | proposed; migration not recommended unless justified |
| src/components/layout/site-header.tsx | standardize/move current header | existing header; safe migration | layout/header | proposed; migration not recommended unless justified |
| src/components/layout/site-footer.tsx | standardize/move current footer | existing footer; safe migration | layout/footer | proposed; migration not recommended unless justified |
| src/app/(storefront)/search/page.tsx | search UI shell | search requirements | storefront/search | proposed |
| src/app/(storefront)/products/[slug]/page.tsx | product detail UI shell | product data contract | storefront/product-detail | proposed |
| src/app/(storefront)/shops/[slug]/page.tsx | shop storefront UI shell | shop data contract | storefront/shop | proposed |
| src/app/(storefront)/categories/[slug]/page.tsx | category browse UI shell | category data contract | storefront/category | proposed |

## Stage 2 — Database/server foundation (proposed)
| Exact path | Purpose | Dependencies | Owner/module | Status |
|---|---|---|---|
| .env.example | variable names only, no secrets | provider decisions | configuration/security | proposed |
| src/server/database/connection.ts | managed DB connection | owner approval of MongoDB Atlas/Mongoose | database | blocked pending decision |
| src/server/database/indexes.ts | database indexes | approved data model | database | proposed |
| src/server/errors/app-error.ts | typed app errors | architecture | server/errors | proposed |
| src/server/logging/logger.ts | structured server logging | logging choice | server/logging | proposed |
| src/server/validation/parse.ts | Zod parsing helper | Zod dependency approval | server/validation | proposed |
| tests/integration/database-smoke.test.ts | connection smoke test | DB and test framework | tests/integration | proposed |

## Unplanned future modules — not approved file paths
The previous draft listed broad folder families and brace patterns. Those are not exact file paths and therefore do not satisfy the roadmap's manifest rule. They are removed as file-level authorization.

Future modules may include product/catalogue, shops/sellers, inventory, search, AI search, accounts, cart, checkout/orders, payments, admin, support and analytics. Before any file is generated, list its individual exact path, purpose, stage, dependencies, owner/module, batch and status in this manifest. Do not create empty folders or wildcard paths.

## Self-review corrections
- The owner-provided roadmap has now been copied verbatim to docs/BUILD_ROADMAP_AND_PROMPTS.md.
- Avoid moving the working homepage/header/footer into a route group or new folders unless a later approved migration has a clear benefit; preserve existing paths by default.
- The homepage previously contained sample products, static category counts and sample star ratings. Batch 1A removes the counts and ratings and clearly discloses demo product/shop/price data.
- Mandatory assistant self-review is defined in docs/SELF_REVIEW_PROTOCOL.md and is required after every task.
- Navigation still points to unimplemented routes, including product detail (/products/[slug]), search, shops, categories, seller, login and cart. Batch 1A implemented the /products listing; future routes require exact-path approval.
- The previous batch log grouped four files into one batch despite the 1–3 file rule. Corrected history is recorded in docs/BATCH_LOG.md.

## Approved first application batch — Batch 1A
| Batch | Exact path | Purpose | Dependencies | Owner/module | Status |
|---|---|---|---|---|
| 1A | src/app/page.tsx | Remove unsupported category counts and clearly disclose demo products/prices on the homepage without changing the layout | existing homepage, styles and sample products | storefront/home | approved |
| 1A | src/components/product-card.tsx | Remove sample star ratings that could be mistaken for genuine reviews; keep existing card layout | existing card and sample product type | storefront/product-card | approved |
| 1A | src/app/products/page.tsx | Create /products to resolve confirmed 404; render existing sample listings with a visible demo-data notice | src/components/product-card.tsx; src/lib/sample-products.ts; existing app styles | storefront/catalogue | approved |

This three-file batch does not introduce a database or claim that demo listings are real. Search, product-detail, shops, seller, login, cart and checkout routes remain unimplemented until their own exact paths and dependencies are added.

## Self-review corrective change (supporting infrastructure)
| Exact path | Purpose | Dependency | Status |
|---|---|---|---|
| .github/workflows/ci.yml | Remove npm setup-node cache requirement because package-lock.json is absent from the remote repository; allows npm install to run while the owner commits the local lockfile | existing CI workflow | complete; CI passed on commit 65b788; lockfile still needed |

## Required batch protocol
- At most 1–3 files per code batch.
- Provide complete files, exact paths, purpose, commands, expected output, tests, limitations and state update.
- Preserve existing behavior; explain migrations/renames before making them.
- User runs terminal commands and provides actual results.
- Never mark a test/file verified without evidence.
- Keep secrets out of source control.

## Owner approval
- [x] Owner authorized Batch 1A in conversation.
- [x] Exact paths and scope for Batch 1A approved.
- [ ] Future batches require separate approval.


## Marketplace product operating blueprint — 2026-11-29
| Exact path | Purpose | Dependencies | Owner/module | Status |
|---|---|---|---|---|
| docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md | Durable product, navigation, homepage, taxonomy, seller/shop, admin-control, integrations, internationalization and operational requirements | PROJECT_SPEC.md; ARCHITECTURE.md; owner product direction | product/architecture | approved; documentation batch |

This blueprint records the owner's latest direction: homepage-led discovery; no redundant top-level Discover/Products pages; complete, dynamic product/shop/business discovery; comprehensive admin control; every feature functional; international readiness designed deliberately. It is a product/architecture source, not authorization to implement every future module at once. Each implementation still requires exact file paths, dependencies, staged scope and self-review.
