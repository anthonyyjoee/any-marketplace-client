# any-marketplace-client

Storefront and admin dashboard for **Any Marketplace**, a bilingual (Bahasa Indonesia / English) online store for an Indonesian business.

> **Status:** in active development. Setup instructions below apply once the initial project setup has landed.

The REST API lives in the separate `any-marketplace-server` repository.

## Features

- Server-rendered, SEO-ready landing page and catalog in two languages (localized URLs, hreflang, structured data, sitemap)
- Product pages with variant picker, cart for guests and signed-in customers, checkout with Indonesian shipping and payment methods
- Customer accounts: order history with tracking numbers, PDF invoices, saved addresses, digital library
- Admin dashboard: products and variants, prices and stock, orders and refunds, customers, settings and landing-page content, with bulk actions and two-step sign-in (authenticator app)
- Re-brandable: colours, radius, spacing, fonts, shadows and brand details come from design tokens and one brand config, with ready-made theme presets

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js (App Router), TypeScript (strict) |
| UI | Tailwind CSS, shadcn/ui |
| i18n | next-intl (`/id`, `/en`) |
| Data | Typed API client generated from the server's OpenAPI spec, TanStack Query |
| Forms | react-hook-form, zod |
| Auth | Supabase Auth (`@supabase/ssr`) |
| Testing | Vitest, Testing Library, Playwright, Lighthouse CI |
| Hosting | Cloudflare Workers (OpenNext adapter), Cloudflare R2 for images |

## Documentation

| Document | Contents |
| --- | --- |
| [Conventions](docs/conventions.md) | Folder layout, components, data fetching, i18n, SEO, tests |
| [Theming](docs/theming.md) | Design tokens, presets, brand config, and [how to rebrand](docs/how-to/rebrand.md) |
| [Git workflow](docs/git-workflow.md) | Branches, commits, pull requests, releases |
| [How-to guides](docs/how-to/) | Adding pages and translations, calling the API, releasing |
| [Architecture decisions](docs/adr/) | Why the main technical choices were made |

## Getting started

Requirements: Node.js 24 (`nvm use`), npm, and the server running locally.

```bash
npm ci
cp .dev.vars.example .dev.vars
npm run api:types            # generate API types from the server's openapi.json
npm run dev                  # http://localhost:3000
```

Run `npm run check` (lint, typecheck, unit tests, missing translations) before opening a pull request.

Admins turn on two-step sign-in under **Security** in the admin. It uses Supabase Auth's authenticator-app (TOTP) factors, which hosted Supabase projects allow by default; a local Supabase stack needs `auth.mfa.totp.enroll_enabled` and `verify_enabled` set in its config first.

## License

[MIT](LICENSE)
