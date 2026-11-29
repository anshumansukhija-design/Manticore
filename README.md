# Manticore
Manticore — AI-powered multi-vendor marketplace

## One Marketplace. Endless Possibilities.

Manticore is being developed as a multi-vendor marketplace where customers can discover products and shops, and sellers can bring their products to a wider audience.

## Current stage

**Stage 1 — Foundation**

- Next.js App Router with TypeScript
- Tailwind CSS v4 integration
- ESLint and TypeScript checks
- Responsive marketplace landing page
- Reusable site header, footer and product card
- Clearly labelled sample product data

This stage is a frontend foundation only. Product and shop pages, backend APIs, database, authentication, AI search and payment processing are not implemented yet.

## Run in GitHub Codespaces

Use the terminal in your Codespace:

```bash
npm install
npm run dev
```

Open port **3000** from the Codespaces **Ports** tab.

## Verify

```bash
npm run lint
npm run typecheck
npm run build
```

The sample product data is stored in `src/lib/sample-products.ts`. It is demonstration content, not real listings.

## Project structure

```text
src/
  app/
    globals.css
    layout.tsx
    page.tsx
  components/
    product-card.tsx
    site-footer.tsx
    site-header.tsx
  lib/
    sample-products.ts
public/
  manticore-mark.svg
```
