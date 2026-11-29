# Manticore — Project Status

Last reviewed: 2026-11-29

## Project identity

- Name: Manticore
- Description: AI-powered multi-vendor marketplace
- Tagline: One Marketplace. Endless Possibilities.
- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: main

## Verified application state

- Next.js App Router, TypeScript and Tailwind CSS v4 foundation exists.
- Responsive homepage, shared header/footer, product card and clearly labelled sample data exist.
- User terminal output confirmed dependency installation completed after git pull origin main.
- User terminal output confirmed npm run lint, npm run typecheck and npm run build passed.
- User terminal output showed development server ready and homepage GET / returned HTTP 200.
- GET /products returned 404 because the product route has not been implemented.
- GitHub Actions CI workflow exists; its successful run has not yet been confirmed.

## Project planning documents

Control documents have been created under docs/, including PROJECT_SPEC.md, PROJECT_MANIFEST.md (draft, awaiting owner approval), MASTER_STATE.md, ARCHITECTURE.md, ARCHITECTURE_DECISIONS.md, DEPENDENCY_MAP.md, BATCH_LOG.md, API_CONTRACTS.md, DATA_MODEL.md, AI_SEARCH_SPEC.md, SECURITY_CHECKLIST.md, QA_CHECKLIST.md and RELEASE_CHECKLIST.md.

The detailed roadmap supplied by the user remains attached to the ChatGPT conversation; it is planned to be copied into docs/BUILD_ROADMAP_AND_PROMPTS.md.

## Not implemented

- Database and backend API
- Product/shop data search
- AI search
- Authentication and access control
- Seller/customer/admin workflows
- Inventory, cart, checkout and orders
- Payments, shipping and returns

## Next step

1. Pull the latest main branch into Codespaces.
2. Review docs/PROJECT_MANIFEST.md and approve its stage order and next batch.
3. Add the attached detailed roadmap file to docs/BUILD_ROADMAP_AND_PROMPTS.md.
4. Begin only the approved application batch and verify it with documented commands.

## Working rules

- Work in small batches and preserve existing files.
- User handles terminal commands; provide simple copy/paste steps.
- Never create application files outside the approved manifest.
- Never invent test results or marketplace data.
- Never commit secrets or credentials.
- Require user action for account verification, paid services, live transactions, legal/business decisions and irreversible actions.