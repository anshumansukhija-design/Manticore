# Manticore — Project Manifest (Draft for Owner Approval)

Status: DRAFT — review this manifest before the next application-code batch.
This manifest is the exact-path authority. Files are introduced in small batches; future paths remain planned until their batch is approved.

## Status meanings
- planned: intended path, not yet created.
- in-progress: current batch.
- complete: file exists and content review is done.
- verified: relevant commands/tests were actually run successfully.
- blocked: dependency or owner decision is missing.

## Existing verified foundation (do not recreate)
| Path | Purpose | Stage | Status |
|---|---|---:|---|
| package.json | scripts and dependencies | 1 | verified by user terminal |
| package-lock.json | locked dependencies | 1 | present; install completed |
| next.config.ts | Next.js config | 1 | complete |
| tsconfig.json | TypeScript config | 1 | complete; Next build updated include |
| eslint.config.mjs | lint config | 1 | complete |
| postcss.config.mjs | Tailwind/PostCSS config | 1 | complete |
| next-env.d.ts | Next.js type declarations | 1 | complete |
| src/app/layout.tsx | app root layout | 1 | complete |
| src/app/page.tsx | homepage | 1 | verified build/homepage HTTP 200 |
| src/app/globals.css | global styles | 1 | complete |
| src/components/site-header.tsx | site header | 1 | complete |
| src/components/site-footer.tsx | site footer | 1 | complete |
| src/components/product-card.tsx | product card | 1 | complete |
| src/lib/sample-products.ts | clearly marked demo products | 1 | complete |
| public/manticore-mark.svg | brand mark | 1 | complete |
| .github/workflows/ci.yml | CI checks | 1 | workflow exists; run not yet verified |
| README.md | project overview/setup | 0/1 | complete |
| PROJECT_STATUS.md | status summary | 0 | complete |

## Stage 0 — Project control files
| Path | Purpose | Dependencies | Status |
|---|---|---|---|
| docs/BUILD_ROADMAP_AND_PROMPTS.md | user's detailed roadmap and prompts | supplied roadmap | planned |
| docs/PROJECT_SPEC.md | product requirements and constraints | user roadmap | in-progress |
| docs/PROJECT_MANIFEST.md | approved exact paths and batches | project spec | in-progress |
| docs/MASTER_STATE.md | verified milestone and next step | repository inspection | in-progress |
| docs/ARCHITECTURE.md | target system architecture | spec, approved stack | planned |
| docs/ARCHITECTURE_DECISIONS.md | record decisions and alternatives | architecture | planned |
| docs/DEPENDENCY_MAP.md | file/module dependency order | manifest | planned |
| docs/BATCH_LOG.md | batch history and verification evidence | master state | planned |
| docs/API_CONTRACTS.md | API conventions and contracts | architecture, feature stages | planned |
| docs/DATA_MODEL.md | database entities and relationships | database decision | planned |
| docs/AI_SEARCH_SPEC.md | grounded AI search contract | search stage | planned |
| docs/SECURITY_CHECKLIST.md | security controls and review checklist | architecture | planned |
| docs/QA_CHECKLIST.md | test strategy and acceptance checks | QA plan | planned |
| docs/RELEASE_CHECKLIST.md | pilot/launch readiness | hardening stage | planned |

## Stage 1 — Foundation and navigation
| Path | Purpose | Dependencies | Status |
|---|---|---|---|
| src/config/site.ts | centralized site metadata | existing app foundation | planned |
| src/components/layout/site-header.tsx | move/standardize shared header | existing header; careful migration | planned |
| src/components/layout/site-footer.tsx | move/standardize shared footer | existing footer; careful migration | planned |
| src/components/ui/button.tsx | reusable accessible button | UI conventions | planned |
| src/app/(storefront)/page.tsx | storefront homepage route group | homepage migration plan | planned |
| src/app/(storefront)/search/page.tsx | search results UI | search feature | planned |
| src/app/(storefront)/products/[slug]/page.tsx | product details UI | product model/service | planned |
| src/app/(storefront)/shops/[slug]/page.tsx | shop storefront UI | shop model/service | planned |
| src/app/(storefront)/categories/[slug]/page.tsx | category browse UI | category service | planned |
| src/app/not-found.tsx | global not-found page | app foundation | planned |
| src/app/error.tsx | global error boundary | app foundation | planned |

## Stage 2 — Database and server foundation
| Path | Purpose | Dependencies | Status |
|---|---|---|---|
| .env.example | documented environment variable names only | provider decisions | planned |
| src/server/database/connection.ts | safe database connection | DB/provider decision | planned |
| src/server/database/indexes.ts | database index setup | data model | planned |
| src/server/errors/app-error.ts | typed application errors | architecture | planned |
| src/server/logging/logger.ts | structured server logging | logging decision | planned |
| src/server/validation/parse.ts | shared Zod parsing helper | Zod dependency approval | planned |
| src/server/security/ | security modules; exact files to be added before each batch | security design | planned |
| tests/integration/database-smoke.test.ts | database connection smoke test | DB setup, test framework | planned |

## Later feature path families (not yet approved for generation)
- src/features/{home,search,products,categories,brands,shops,sellers,customers,auth,access-control,media,pricing,inventory,cart,checkout,orders,payments,shipping,returns,reviews,wishlist,promotions,notifications,support,moderation,admin,commissions,payouts,analytics,ai-search,localization}/
- src/server/{auth,permissions,validation,rate-limit,security,transactions,storage,email,payments,search,jobs}/
- src/models/, src/schemas/, src/types/, src/jobs/
- src/app/(account)/, src/app/(auth)/, src/app/seller/, src/app/admin/, src/app/delivery/, src/app/api/
- tests/{unit,integration,e2e,fixtures,helpers}/

Before any later file is generated, add its exact path, purpose, dependencies, batch and status to this manifest. Do not create all target folders or empty pages up front.

## Batch policy
- Maximum 1–3 files per code batch.
- Each batch must include complete files, commands, expected results, tests, limitations and a state update.
- Preserve existing paths; migrations/renames require an explicit safe plan.
- The owner must review and approve this draft manifest before the next application-code batch.

## Owner approval
- [ ] Reviewed exact paths and stage order
- [ ] Approved manifest for implementation
