# Manticore

**Manticore — AI-powered multi-vendor marketplace**

## One Marketplace. Endless Possibilities.

Manticore is being developed as a functional multi-vendor marketplace where customers discover products, categories, shops and brands; sellers manage storefronts and listings; and the platform owner operates the marketplace through a comprehensive control center.

## Product direction
The homepage is the primary discovery experience. We do not create redundant top-level Discover or Products pages merely to repeat a product grid. The complete eligible catalogue and all approved active shops must remain accessible through search and directories.

The long-term product and operations requirements are recorded in:
- [Marketplace Product & Operations Blueprint](docs/MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md)
- [Project Specification](docs/PROJECT_SPEC.md)
- [Build Roadmap](docs/BUILD_ROADMAP_AND_PROMPTS.md)

## Current demo stage
The current storefront includes a **synthetic test catalogue** with 720 generated records: 600 published demo listings, 60 drafts and 60 suspended records across 30 categories, 45 fictional shops, 30 fictional sellers and 24 demo brands. The catalogue supports query, category/shop/brand/stock/condition/price filters, sorting, pagination and published listing details.

All demo content is synthetic and cannot be purchased. There are no real ratings, reviews, shops, prices or stock values in this fixture. It is not a production database or a live marketplace.

## Run in GitHub Codespaces
From the repository root:

```bash
git pull origin main
npm ci
npm run dev
```

Open port 3000 from the Codespaces Ports tab.

## Verify
```bash
npm run lint
npm run typecheck
npm run build
```

DEMO-1 code CI passed install, lint, typecheck and build on 2026-11-29: [run 46250986602](https://github.com/anshumansukhija-design/Manticore/actions/runs/46250986602). Browser interaction checks still need to be performed in the owner's Codespace.

## Engineering rules
- Read the operating blueprint, manifest, master state and self-review protocol before implementing.
- Exact-path manifest approval governs code changes.
- Work in batches of 1–3 code files and preserve existing paths unless a justified migration is approved.
- AI interprets typed search intent; database records supply product/shop facts.
- No OCR or text-to-speech.
- Every visible menu/button must perform a real workflow; do not create decorative placeholders.
- Never commit secrets or claim tests passed without evidence.


## Product scope and implementation status

The detailed requirements and current readiness evidence are tracked in `docs/WEBSITE_REQUIREMENTS_AND_PROCESS.md` and `docs/REQUIREMENTS_TRACEABILITY.md`. Manticore currently contains a synthetic demo storefront; it is not yet a production multi-vendor marketplace. Admin, seller/customer accounts, live commerce, wallet, advertising, provider integrations and international market activation remain target scope.
