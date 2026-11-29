# Manticore — Project Status

Last reviewed: 2026-11-29

## Project identity

- Name: Manticore
- Description: AI-powered multi-vendor marketplace
- Tagline: One Marketplace. Endless Possibilities.
- Repository: https://github.com/anshumansukhija-design/Manticore
- Default branch: `main`

## Current verified repository state

The repository currently contains a Next.js App Router foundation using TypeScript and Tailwind CSS v4.

Implemented in the foundation:
- Responsive marketplace landing page
- Shared site header and footer
- Reusable product card
- Clearly labelled sample product data
- Basic project scripts for development, linting, type-checking and build

Not implemented yet:
- Product and shop detail/search pages
- Backend API and database
- Authentication and role-based access
- Seller/admin dashboards
- Inventory and order management
- AI search
- Payment processing

## Automated verification

GitHub Actions workflow added at `.github/workflows/ci.yml`. It is configured to install dependencies and run lint, TypeScript checks and production build on pushes to `main`, pull requests and manual dispatch.

The workflow has not yet been confirmed successful. Do not describe the application as build-verified until the Actions run succeeds.

## Current blocker

The developer reported an npm `ENOENT` error while running installation in Codespaces. The visible error excerpt does not include the missing path. The repository does contain `package.json` at its root, so the likely issue is that the terminal is currently in a different directory or the project folder has not been opened.

Expected project root contents include:
- `package.json`
- `README.md`
- `src/`
- `public/`
- `next.config.ts`

In Codespaces, change to the repository root before installing:
```bash
cd /workspaces/Manticore
npm install
```

If that folder path is not present, inspect `pwd` and `ls` to locate the opened workspace. Do not create a second project or replace existing files to work around this error.

## Next development sequence

1. Confirm dependency installation and CI checks.
2. Build customer-facing navigation and core browse/search/product/shop pages using clearly marked demo data.
3. Add seller dashboard screens and admin dashboard screens.
4. Design backend modules and database schemas.
5. Connect UI to real API/database records.
6. Add authentication, inventory/order safety, AI search, payments and production hardening in separate tested stages.

## Working rules

- Work in small batches and preserve existing files.
- Choose sensible defaults for routine decisions.
- Never invent test results or live marketplace data.
- Never commit secrets or credentials.
- Require user action for account verification, paid services, real transactions and irreversible actions.
