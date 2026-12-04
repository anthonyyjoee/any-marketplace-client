# 0004. TanStack Query for interactive data

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

Store pages get their data on the server, but the cart, checkout, account pages and admin dashboard load and change data in the browser. They need caching, loading and error states, refetching after mutations, and pagination, without hand-rolled state for each screen.

## Decision

Use TanStack Query for data fetched in Client Components. Server Components keep using the server API client directly.

- Each feature has its query and mutation hooks in `src/features/<feature>/hooks/`.
- Mutations invalidate the related query keys.
- Errors are `ApiError`s with a translated message for each error code.

## Consequences

- One consistent pattern for loading, error and empty states across the admin dashboard.
- Server-rendered pages stay free of client data libraries, which keeps them small.
- Query keys must be named consistently per feature so invalidation hits the right data.
