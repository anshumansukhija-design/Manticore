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

## Current stage
The repository currently contains a Next.js App Router + TypeScript + Tailwind CSS v4 foundation, homepage/shared UI, sample product data and a demo `/products` route. It is not yet a production marketplace. Database, production APIs, authentication, search/AI search, seller/shop workflows, admin, inventory, orders, payments, shipping and integrations remain future work.

Sample catalogue content is demonstration data and must not be presented as real marketplace listings.

## Run in GitHub Codespaces
From the repository root:

```bash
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

The latest inspected GitHub Actions CI run passed on 2026-11-29. See the [CI run](https://github.com/anshumansukhija-design/Manticore/actions/runs/46246881941). Local browser checks must still be run in the owner's Codespace when requested.

## Engineering rules
- Read the operating blueprint, manifest, master state and self-review protocol before implementing.
- Exact-path manifest approval governs code changes.
- Work in batches of 1–3 code files and preserve existing paths unless a justified migration is approved.
- AI interprets typed search intent; database records supply product/shop facts.
- No OCR or text-to-speech.
- Every visible menu/button must perform a real workflow; do not create decorative placeholders.
- Never commit secrets or claim tests passed without evidence.
