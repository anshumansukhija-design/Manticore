# Manticore

Manticore — AI-powered multi-vendor marketplace

## One Marketplace. Endless Possibilities.

Manticore is being developed as a multi-vendor marketplace where customers discover products and shops, and sellers bring products to a wider audience.

## Current stage

**Stage 0 — Project planning and verified foundation**

- Next.js App Router with TypeScript
- Tailwind CSS v4
- Responsive marketplace homepage and shared UI
- Clearly labelled sample product data
- Project specification, architecture, data/API planning, AI search, security, QA and release documents under docs/
- Corrected draft manifest awaiting owner review before application-code batches

This is still a frontend foundation. Database, backend APIs, authentication, seller/admin workflows, AI search and payments are not implemented.

## Run in GitHub Codespaces

From the repository root:

```bash
npm install
npm run dev
```

Open port 3000 from the Codespaces Ports tab.

## Verify

```bash
npm run lint
npm run typecheck
npm run build
```

The user reported these checks passing on 2026-11-29. GitHub Actions status still needs to be checked separately.

Sample product data in src/lib/sample-products.ts is demonstration content, not real marketplace listings.

## Project documents

- docs/PROJECT_SPEC.md — requirements and constraints
- docs/PROJECT_MANIFEST.md — exact file paths and batch approval
- docs/MASTER_STATE.md — verified progress
- docs/ARCHITECTURE.md — architecture
- docs/ARCHITECTURE_DECISIONS.md — decisions and open choices
- docs/DEPENDENCY_MAP.md — build order
- docs/DATA_MODEL.md and docs/API_CONTRACTS.md — conceptual data/API plans
- docs/AI_SEARCH_SPEC.md — AI search must query real database records
- docs/SECURITY_CHECKLIST.md, docs/QA_CHECKLIST.md, docs/RELEASE_CHECKLIST.md — quality and launch controls

The detailed user-provided roadmap has been copied verbatim to docs/BUILD_ROADMAP_AND_PROMPTS.md.

## Important requirements

- AI interprets typed product requests; the database supplies all listing facts.
- AI must never invent products, shops, prices, stock, reviews or availability.
- No OCR or text-to-speech.
- Build in small, manifest-approved batches; preserve existing work and verify each batch. Sample listings and category counts must never be presented as live marketplace data.