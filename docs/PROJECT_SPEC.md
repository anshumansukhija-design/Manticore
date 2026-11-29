# Manticore — Project Specification

## Identity
- Product: Manticore
- Description: AI-powered multi-vendor marketplace
- Tagline: One Marketplace. Endless Possibilities.
- Repository: https://github.com/anshumansukhija-design/Manticore
- Initial market: India pilot; architecture should support international expansion without claiming launch readiness.

## Product goal
Build a reliable marketplace where customers discover products and shops, sellers manage their shops, listings and inventory, and administrators oversee marketplace quality and operations. Delivery workflows may be added later if the business operates delivery.

## Core roles
- Visitor/customer: browse and search public approved listings and shops; later manage account, wishlist, cart, checkout and orders.
- Seller: manage only their own shop, listings, stock and seller orders after appropriate approval.
- Admin: review sellers/listings, manage categories and marketplace settings, moderate activity, inspect reports and audit logs.
- Delivery operator: future role only if operationally required.

## Search and AI requirements
- Product and shop search must search actual stored, public, approved, currently available records.
- AI interprets typed natural-language product requests into a validated, constrained search query/filter structure.
- AI is not a product database and must never invent products, shops, prices, stock, reviews, ratings, delivery estimates or locations.
- Validate and normalize AI output; execute only allowlisted filters through the search service.
- Provide conventional search fallback when AI is unavailable, invalid or uncertain.
- No OCR and no text-to-speech. Product images are for display; do not build image text extraction or spoken output unless the owner explicitly changes this requirement.

## Technical principles
- Next.js App Router, TypeScript and Tailwind CSS v4 are the current installed foundation.
- Use a modular monolith first; do not start with microservices.
- Proposed database: MongoDB Atlas with Mongoose, pending review and approval in architecture decisions.
- Use Zod for validation when introduced.
- Choose authentication, object storage, email, payment and shipping providers only after requirements and costs are reviewed.
- Keep large media in object storage, not database documents.
- Pin dependencies and consult current official documentation before provider/version-sensitive implementation.
- Keep server-only secrets out of client bundles and Git.

## Quality and safety requirements
- Enforce authorization server-side for every private resource and mutation.
- Validate external and user input.
- Add rate limits to sensitive endpoints.
- Use consistent error, logging and audit patterns.
- Prevent overselling with documented stock reservation and concurrency rules.
- Verify payment webhooks, make them idempotent, and use provider sandbox before live transactions.
- Preserve immutable order-item snapshots.
- Add unit, integration and browser tests appropriate to each stage.
- Include loading, empty, error and success states; maintain accessibility and responsive behavior.
- Never claim tests pass unless a user supplies the result or a tool actually runs them.

## Delivery strategy
Build in staged, small batches. The manifest is the authority for exact paths and batch order. No application code should be generated for a path that is not approved in the manifest. Review and approve the manifest before beginning the next implementation batch.

## Out of scope until explicitly approved
- OCR or speech features
- Unverified AI-generated listing content
- Live payment or payout actions before legal/business/provider review
- Microservices before proven scaling need
- International launch before currency, tax, shipping, seller verification and legal requirements are reviewed

## Marketplace product operating direction (owner-confirmed)
The comprehensive product and operations requirements are defined in [MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md](./MARKETPLACE_PRODUCT_OPERATING_BLUEPRINT.md). It is the companion product source of truth and must be read before planning storefront, taxonomy, shop/business discovery, admin, integrations, advertising or internationalization work.

Key requirements:
- The homepage is the primary discovery experience; avoid redundant top-level Discover/Products destinations.
- Homepage modules must expose product categories, products, shops, brands and supported business profiles, while complete eligible catalogues and all approved active shops remain searchable/directory-accessible.
- Categories and category-specific attributes are admin-managed and expandable, not hardcoded as a fixed complete taxonomy.
- Admin is the marketplace control center, including homepage/content, theme/font tokens, navigation, catalogue, shops/sellers, orders, finance, advertising, Google/Meta/other integrations, markets, security and platform operations.
- Routine admin changes must be safe, permissioned, validated, auditable and reversible where appropriate.
- International readiness is implemented market by market; a country/currency selector alone is not international readiness.
- Every menu/action must have a defined, tested functional workflow.
