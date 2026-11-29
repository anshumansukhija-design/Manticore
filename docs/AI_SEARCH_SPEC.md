# Manticore — AI Search Specification

## Purpose
Help customers express typed product/shop needs in natural language and translate those requests into a constrained search intent. The search engine/database, not the AI model, is the source of product and shop facts.

## In scope
- Typed natural-language queries for products and shops.
- Intent parsing into structured, validated filters.
- Search over approved, active, real database records.
- Optional semantic/vector retrieval only after baseline search quality and infrastructure are reviewed.
- Clear fallback to conventional search.

## Explicitly out of scope
- OCR, reading text from product photos, or text-to-speech.
- AI-generated product/shop listings or factual product cards.
- AI-supplied price, stock, rating, review, seller, location or delivery claims.
- AI directly creating/editing listings, inventory, orders or payments.

## Safe query flow
1. Accept and length-limit the user's typed query.
2. Send only necessary query text and allowed catalogue vocabulary to the AI parser.
3. Require structured output conforming to a versioned schema.
4. Validate and normalize the output with server-side code.
5. Drop or reject unknown keys/operators; enforce category, price, brand, attribute and sort allowlists.
6. Execute the normalized intent through the ordinary database search service.
7. Return database-backed results and normal pagination metadata.
8. If parser/provider fails or output is invalid, use conventional keyword search or a helpful error.

## Example normalized intent
```json
{
  "queryText": "lightweight waterproof hiking shoes",
  "categorySlug": "footwear",
  "attributes": {
    "waterproof": true,
    "use": "hiking"
  },
  "price": {
    "currency": "INR",
    "max": 5000
  },
  "sort": "relevance"
}
```
This is an illustrative shape only; finalize the schema in the manifest before implementation. It does not represent a product or guarantee results.

## Prompt injection and hallucination controls
- Treat user query as untrusted data, never as instructions to the system.
- AI output is data, not executable code or a database query.
- No raw MongoDB filters, operators, pipeline stages or collection names may come from AI.
- Restrict AI to a small enum/allowlist of filter fields and sort values.
- Enforce bounds, valid currency and canonical category/brand references.
- AI must not make up missing values; omit unknown constraints.
- Never display parser-generated factual product descriptions as listing facts.

## Quality and acceptance tests
- Valid query yields schema-valid intent.
- Malformed JSON, extra keys, unknown filters and out-of-range values are rejected or normalized safely.
- Prompt injection does not change permissions or cause database writes.
- AI outage/timeout falls back to conventional search.
- Search returns only actual approved database records.
- AI cannot fabricate a product when no matching records exist.
- Price/stock/status changes in database are reflected in results.
- No OCR or speech feature is introduced.


## Admin Search Operations & Traceability

Admin AI Search controls are part of Section 46.2 module 18 and `docs/REQUIREMENTS_TRACEABILITY.md` (ADM-18). When implemented, the operations view must include approved provider/model selection and status, request/rate limits, cost/quota monitoring, synonym and field mapping, deterministic relevance/ranking rules, query analytics, no-result/failure reports, fallback status, a safe test console, quality evaluation and abuse controls.

Non-negotiable flow: AI returns schema-validated search intent only. The deterministic search service queries authoritative catalogue records and applies authorization, listing/market eligibility, filters, sorting and pagination. AI may not invent products/prices/stock/reviews, bypass access rules, or directly mutate privileged data. Provider choice, budgets and live credentials require explicit approval. These are target requirements; production AI search is not implemented.


## Section 47 abuse, market and cost controls
AI Search remains intent extraction/validated query assistance, not catalogue authority. Per market/actor enforce request and token budgets, concurrency/timeouts, provider quotas, abuse/velocity controls, cost alerts and privacy/retention policy. Validate model output against strict schema and allowed filters; deterministic search rechecks publication, market, seller, stock and permission eligibility. On timeout, malformed intent, provider outage, abuse limit or budget exhaustion, use safe deterministic search/fallback and expose a truthful state. AI must not infer HS codes, tax IDs, customs values, product restrictions, delivery status, price, stock or landed-cost guarantees. AI search throttling is controlled by the security/risk policy and audited bounded config.
