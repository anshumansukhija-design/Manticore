# Manticore — API Contracts (Initial Conventions)

No API endpoints are implemented by this document. Feature-specific routes are added to the manifest only when the supporting service is ready.

## General conventions
- Use Next.js App Router route handlers for server APIs where needed.
- Prefer resource-oriented paths and explicit HTTP methods.
- Validate all request parameters, body data and query filters at the server boundary.
- Return consistent JSON success/error envelopes; never expose stack traces, database internals or secrets.
- Use correct HTTP status codes and safe error messages.
- Authenticate private endpoints and authorize every object-level operation server-side.
- Apply rate limits to authentication, search abuse, uploads, checkout and sensitive mutations.
- Paginate collection endpoints; cap page size and use stable ordering.
- Use allowlists for filter and sort fields; never accept raw database query operators from clients.
- Use idempotency keys for order/payment-sensitive operations where appropriate.
- Log sensitive operations safely, excluding credentials and unnecessary personal data.

## Proposed response shape
Success:
```json
{
  "data": {},
  "meta": {}
}
```

Error:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request could not be processed.",
    "requestId": "..."
  }
}
```

These are conventions only; exact schemas will be defined and tested per endpoint.

## Initial public API families (future, not yet approved for implementation)
- GET /api/search/products
- GET /api/search/shops
- GET /api/products/[slug]
- GET /api/shops/[slug]
- GET /api/categories
- Later: auth/account, seller listings/inventory, cart, checkout/orders, admin moderation and webhooks.

## Search contract principles
- Query length, page size and filters are bounded.
- Sorting fields are allowlisted.
- Public results exclude inactive/unapproved listings and shops.
- Search response contains database-backed product/listing/shop values.
- AI search endpoint may return normalized search intent for diagnostics, but the final listing results must be executed by the regular search service.
