# Manticore — Master State

Last updated: 2026-11-29

## Verified application milestone
- Repository: https://github.com/anshumansukhija-design/Manticore
- Branch: main
- Next.js App Router, TypeScript and Tailwind CSS v4 foundation exists.
- User terminal output confirmed dependency installation completed after syncing from origin/main.
- User terminal output confirmed lint, TypeScript typecheck and production build passed.
- User terminal output showed dev server ready and homepage GET / returned HTTP 200.
- Batch 1A added the /products route in GitHub; owner-side route verification is pending.
- User also reported GET /categories returned 404 because no category route exists yet.
- GitHub Actions passed install, lint, typecheck and build on commit `65b78818490cfbf56b0d3beac3a7b7ba9bf81a0e` after removing npm caching. The package-lock file is still absent from the remote repository, so dependency resolution is not yet lockfile-reproducible.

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
- Several navigation destinations remain unimplemented, including product details (/products/[slug]), search, shops, categories, seller, login, cart and help routes. Implement them in small approved batches.
- The prior batch log incorrectly grouped four documentation files under a single batch. It is being corrected.

## Current status
- Stage 0 control docs: substantially initialized.
- Batch 1A's exact three application paths were approved by the owner and committed. Future batches require separate exact-path approval.
- Database/API/auth: not implemented.
- Product/shop database search: not implemented.
- AI search: not implemented.
- Seller/customer/admin workflows: not implemented beyond homepage foundation.
- Orders/payments: not implemented.

## Next step
1. Pull the latest main branch into Codespaces.
2. Run lint, typecheck and build; then test /products in the browser.
3. Follow docs/SELF_REVIEW_PROTOCOL.md for every task and record the observed results.

## Working rules
- User handles terminal commands; provide clear, beginner-friendly copy/paste steps.
- Work in batches of 1–3 files and only exact manifest-approved paths.
- Preserve existing work and behavior.
- Do not claim unrun tests/builds passed.
- Never commit secrets.
- Ask only for account verification, secrets, paid services, live transactions, legal/business choices or irreversible actions.


## Batch 1A implementation and review
- Committed: homepage demo disclosure/removal of unsupported category counts; product card removal of unverified sample ratings; /products demo catalogue route.
- Self-review found CI's setup-node npm cache failed because package-lock.json exists in the user's local Codespace but is not committed to the GitHub repository. Removed CI's npm cache configuration as a temporary unblock so npm install can run; commit the lockfile from Codespace for reproducible installs.
- Code was inspected via GitHub file fetch after commits. No local lint/typecheck/build or browser test was run by the assistant.
- Product-card links still target `/products/[slug]`, which is not implemented; product detail route is a known next feature and must be added before those links are considered functional.

## Mandatory continuous self-review
- `docs/SELF_REVIEW_PROTOCOL.md` is the active procedure for every task and batch.
- The assistant is responsible for understanding requirements, inspecting the repository, reviewing its own diff, finding/fixing defects, running available checks, and recording truthful evidence without being reminded.
- The owner provides product intent and runs only checks that require their Codespace, browser, account or environment. The owner is not expected to review code or diagnose errors.
