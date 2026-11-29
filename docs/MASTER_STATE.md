# Manticore — Master State

Last updated: 2026-11-29

## Verified application milestone
- Repository: https://github.com/anshumansukhija-design/Manticore
- Branch: main
- Next.js App Router, TypeScript and Tailwind CSS v4 foundation exists.
- User terminal output confirmed dependency installation completed after syncing from origin/main.
- User terminal output confirmed lint, TypeScript typecheck and production build passed.
- User terminal output showed dev server ready and homepage GET / returned HTTP 200.
- GET /products returned 404 because no product route exists yet.
- User also reported GET /categories returned 404 because no category route exists yet.
- GitHub Actions workflow exists; its run status has not been verified.

## Project control documents
The following have been created on GitHub under docs/:
- PROJECT_SPEC.md
- PROJECT_MANIFEST.md
- MASTER_STATE.md
- ARCHITECTURE.md
- ARCHITECTURE_DECISIONS.md
- DEPENDENCY_MAP.md
- BATCH_LOG.md
- API_CONTRACTS.md
- DATA_MODEL.md
- AI_SEARCH_SPEC.md
- SECURITY_CHECKLIST.md
- QA_CHECKLIST.md
- RELEASE_CHECKLIST.md

The user-provided detailed build roadmap has now been copied verbatim to docs/BUILD_ROADMAP_AND_PROMPTS.md.

## Self-review findings
- The prior manifest contained wildcard/folder-family placeholders; these are not exact file paths. The manifest has been corrected to require individually listed files.
- The proposed homepage/header/footer route-group migration is unnecessary at this point; preserve existing paths unless an approved migration has clear value.
- Existing homepage category counts are static demo numbers and must not be treated as real marketplace metrics. Sample products must be visibly identified as demo data.
- Several navigation destinations are not implemented; /products was confirmed by the user's terminal to return 404. Build routes in small, approved batches rather than generating all future pages.
- The prior batch log incorrectly grouped four documentation files under a single batch. It is being corrected.

## Current status
- Stage 0 control docs: substantially initialized.
- Manifest: draft and requires owner review/approval before application-code generation.
- Database/API/auth: not implemented.
- Product/shop database search: not implemented.
- AI search: not implemented.
- Seller/customer/admin workflows: not implemented beyond homepage foundation.
- Orders/payments: not implemented.

## Next step
1. The owner has synced the latest control documents into Codespaces.
2. The owner should review and approve the manifest/batch as required by the roadmap.
3. Follow the mandatory self-review loop in docs/SELF_REVIEW_PROTOCOL.md for every task.
4. Begin only the exact approved application batch; then self-review, fix, verify and record results before requesting owner-side checks.

## Working rules
- User handles terminal commands; provide clear, beginner-friendly copy/paste steps.
- Work in batches of 1–3 files and only exact manifest-approved paths.
- Preserve existing work and behavior.
- Do not claim unrun tests/builds passed.
- Never commit secrets.
- Ask only for account verification, secrets, paid services, live transactions, legal/business choices or irreversible actions.


## Mandatory continuous self-review
- `docs/SELF_REVIEW_PROTOCOL.md` is the active procedure for every task and batch.
- The assistant is responsible for understanding requirements, inspecting the repository, reviewing its own diff, finding/fixing defects, running available checks, and recording truthful evidence without being reminded.
- The owner provides product intent and runs only checks that require their Codespace, browser, account or environment. The owner is not expected to review code or diagnose errors.
