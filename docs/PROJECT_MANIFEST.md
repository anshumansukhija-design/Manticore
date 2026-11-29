# Manticore — Project Manifest

Status: DRAFT FOR OWNER REVIEW. The owner must approve this manifest before application-code generation.
This is the exact-path authority. Add exact paths and dependencies before generating each future file.

## Status meanings
- planned: approved target path, not created.
- in-progress: current batch.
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
| Exact path | Purpose | Status |
|---|---|---|
| docs/BUILD_ROADMAP_AND_PROMPTS.md | copy of user-provided roadmap | planned; source remains attached to conversation |
| docs/PROJECT_SPEC.md | product requirements | complete |
| docs/PROJECT_MANIFEST.md | exact path authority and batch plan | in-progress; awaiting owner approval |
| docs/MASTER_STATE.md | verified milestone and next action | complete |
| docs/ARCHITECTURE.md | logical architecture and request flow | complete |
| docs/ARCHITECTURE_DECISIONS.md | accepted/proposed decisions | complete |
| docs/DEPENDENCY_MAP.md | stage dependency order | complete |
| docs/BATCH_LOG.md | work and verification history | complete |
| docs/API_CONTRACTS.md | API conventions | complete |
| docs/DATA_MODEL.md | conceptual entities and relationships | complete; draft |
| docs/AI_SEARCH_SPEC.md | grounded AI search rules | complete |
| docs/SECURITY_CHECKLIST.md | security review checklist | complete |
| docs/QA_CHECKLIST.md | quality and acceptance tests | complete |
| docs/RELEASE_CHECKLIST.md | pilot and release readiness | complete |

## Stage 1 — Storefront/navigation (proposed next application batch)
Only start after owner approves the manifest and batch plan.
| Exact path | Purpose | Dependencies | Status |
|---|---|---|---|
| src/config/site.ts | centralized site metadata and nav configuration | existing foundation | planned |
| src/components/ui/button.tsx | accessible reusable button primitive | existing styles/conventions | planned |
| src/app/not-found.tsx | friendly global not-found page | app foundation | planned |
| src/app/(storefront)/page.tsx | migrate homepage into route group | current src/app/page.tsx; migration must preserve homepage | planned |
| src/components/layout/site-header.tsx | standardize/move current header | existing header; safe migration | planned |
| src/components/layout/site-footer.tsx | standardize/move current footer | existing footer; safe migration | planned |
| src/app/(storefront)/search/page.tsx | search UI shell | search requirements | planned |
| src/app/(storefront)/products/[slug]/page.tsx | product detail UI shell | product data contract | planned |
| src/app/(storefront)/shops/[slug]/page.tsx | shop storefront UI shell | shop data contract | planned |
| src/app/(storefront)/categories/[slug]/page.tsx | category browse UI shell | category data contract | planned |

## Stage 2 — Database/server foundation (proposed)
| Exact path | Purpose | Dependencies | Status |
|---|---|---|---|
| .env.example | variable names only, no secrets | provider decisions | planned |
| src/server/database/connection.ts | managed DB connection | owner approval of MongoDB Atlas/Mongoose | blocked pending decision |
| src/server/database/indexes.ts | database indexes | approved data model | planned |
| src/server/errors/app-error.ts | typed app errors | architecture | planned |
| src/server/logging/logger.ts | structured server logging | logging choice | planned |
| src/server/validation/parse.ts | Zod parsing helper | Zod dependency approval | planned |
| tests/integration/database-smoke.test.ts | connection smoke test | DB and test framework | planned |

## Later feature families — paths must be specified before coding
- src/features/{home,search,products,categories,brands,shops,sellers,customers,auth,access-control,media,pricing,inventory,cart,checkout,orders,payments,shipping,returns,reviews,wishlist,promotions,notifications,support,moderation,admin,commissions,payouts,analytics,ai-search,localization}/
- src/server/{auth,permissions,validation,rate-limit,security,transactions,storage,email,payments,search,jobs}/
- src/models/, src/schemas/, src/types/, src/jobs/
- src/app/(account)/, src/app/(auth)/, src/app/seller/, src/app/admin/, src/app/delivery/, src/app/api/
- tests/{unit,integration,e2e,fixtures,helpers}/

These are planned module families, not permission to create empty folders. Every generated file must be added with an exact path, purpose, dependencies, batch and status before use.

## Required batch protocol
- At most 1–3 files per code batch.
- Provide complete files, exact paths, purpose, commands, expected output, tests, limitations and state update.
- Preserve existing behavior; explain migrations/renames before making them.
- User runs terminal commands and provides actual results.
- Never mark a test/file verified without evidence.
- Keep secrets out of source control.

## Owner approval
- [ ] I reviewed the manifest and stage order.
- [ ] I approve the manifest for implementation.
- [ ] I approve the next batch plan.
