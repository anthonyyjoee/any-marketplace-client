# 0003. API types generated from the OpenAPI spec

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

The API lives in a separate repository, so the client can't import its types. Hand-written request and response types drift from the real API and hide breaking changes until runtime.

## Decision

Generate TypeScript types from the server's `openapi.json` with openapi-typescript, and call the API through openapi-fetch clients typed with them.

- `npm run api:types` writes `src/types/api.ts`; the file is committed in its own commit.
- A server client (for Server Components, with cache tags) and a browser client (with the Supabase access token) live in `src/lib/api/`.
- Raw `fetch` calls to the API outside `src/lib/api/` are a lint error.

## Consequences

- A changed API shape becomes a type error at build time instead of a bug in production.
- After every server API change, the client regenerates its types ([how-to](../how-to/call-the-api.md)).
- openapi-fetch adds almost nothing to the bundle, which matters for the Worker size limit.
