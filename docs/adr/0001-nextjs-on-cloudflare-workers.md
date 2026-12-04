# 0001. Next.js on Cloudflare Workers

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

The landing page and catalog must rank well in search, so pages need server rendering, metadata and fast first loads, while the cart, checkout, account and admin areas are interactive. Hosting should be cheap or free at low traffic and fast for visitors in Indonesia.

## Decision

Use Next.js (App Router) and deploy it to Cloudflare Workers with the OpenNext adapter (`@opennextjs/cloudflare`).

- Store pages are Server Components, cached with ISR and revalidated by tag when the API changes data.
- The ISR cache and tag cache live in Cloudflare R2; the server calls `/api/revalidate` after product changes.
- Images are served from R2 through a custom `next/image` loader instead of Next.js image optimization.

## Consequences

- Pages are served from Cloudflare's edge, including locations in Jakarta, with a generous free tier.
- The Worker bundle has a size limit (3 MiB compressed on the free plan), so CI checks bundle size and heavy libraries stay out of server code.
- Some Node.js APIs are only available through the `nodejs_compat` flag; code is tested in the Workers runtime with `npm run preview` before release.
