# 0002. next-intl with localized routes

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

The store serves Bahasa Indonesia (default) and English. Search engines need a separate, crawlable URL for each language, and Indonesian visitors expect Indonesian paths.

## Decision

Use next-intl with a `[locale]` route segment and localized pathnames.

- Every store and account URL starts with `/id` or `/en`, and paths are translated (`/id/produk/…`, `/en/products/…`).
- Pages declare `hreflang` alternates and a canonical URL for each language.
- UI text lives in `messages/id.json` and `messages/en.json`; a check fails CI when a key is missing in either file.
- The admin dashboard is not localized in the URL and is never indexed.

## Consequences

- Each page exists twice in the sitemap, which is what search engines expect for multilingual sites.
- Hard-coded text in components is a lint error; every string goes through the message files.
- The language switcher has to map the current path to its translated equivalent, including product and category slugs.
