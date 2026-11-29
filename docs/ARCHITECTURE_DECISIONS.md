# Manticore — Architecture Decisions

This log records decisions and open choices. Update it when a decision changes; do not silently contradict it.

## ADR-001 — Modular monolith first
- Status: accepted
- Decision: build as a modular monolith using the existing Next.js application.
- Reason: simplest reliable starting point for a beginner-managed project; clearer testing and deployment than premature microservices.
- Revisit: only when measured scale or team boundaries require it.

## ADR-002 — AI is a query parser, not a source of product facts
- Status: accepted
- Decision: AI converts typed natural-language requests into a validated search intent/filter object. The database supplies all product/shop facts.
- Constraints: no AI-generated listing facts; allowlisted filters; validate structured output; fallback to conventional search.
- No OCR or text-to-speech.

## ADR-003 — TypeScript and Next.js App Router
- Status: accepted (existing foundation)
- Decision: continue the installed Next.js App Router + TypeScript + Tailwind CSS v4 stack.
- Reason: already installed and user verified lint, typecheck and production build.

## ADR-004 — MongoDB Atlas with Mongoose
- Status: proposed; owner approval required before implementation
- Decision proposal: MongoDB Atlas as managed database and Mongoose as the single data access/model approach.
- Reason: matches the supplied roadmap and provides managed hosting for initial marketplace data.
- Before implementation: confirm database account/region, cost tier, connection security, backup policy and environment secret setup. Never place connection strings in Git.

## ADR-005 — Validation with Zod
- Status: proposed; approve with database/server foundation
- Decision proposal: Zod for runtime validation of API inputs, AI parser output and environment configuration.
- Reason: typed validation at trust boundaries.

## ADR-006 — Authentication and external providers
- Status: undecided
- Do not choose or configure auth, image storage, email, payments or shipping provider until region, requirements, pricing and owner access are reviewed.
- Use adapter boundaries so provider decisions do not leak into business logic.

## ADR-007 — Small verified batches
- Status: accepted
- Decision: generate at most 1–3 files per batch, only exact manifest-approved paths; user runs terminal commands and reports actual results.
- Never mark tests or files verified without evidence.
