# Client conventions

## Folder layout

```
src/
  app/
    [locale]/                    # id | en, Indonesian is the default
      (store)/                   # landing, products, product/[slug], cart, checkout, order lookup
      (account)/                 # login, register, forgot-password, account/*
      layout.tsx
    admin/                       # admin dashboard, not localized in the URL, noindex
      login/  orders/  products/  categories/  customers/  settings/  content/
    api/revalidate/route.ts      # called by the server to revalidate cache tags
    sitemap.ts  robots.ts
  features/
    cart/         components/, hooks/, cart.api.ts
    checkout/     …
    products/     …
    account/      …
    admin-orders/ …
  components/
    ui/           # shadcn/ui primitives (Button, Dialog, Input…)
    layout/       # Header, Footer, LanguageSwitcher
    seo/          # JsonLd, Breadcrumbs
  theme/
    theme.css     # ALL design tokens (the only place with raw values)
    presets/      # ready-made looks
    fonts.ts      # heading + body fonts
  config/
    brand.ts      # name, logos, SEO defaults; fallback contact and social links
  lib/
    api/          # typed API client (server + browser), error helper
    supabase/     # browser + server clients from @supabase/ssr
    format.ts     # formatRupiah, formatDate, formatPhone
    image-loader.ts
  i18n/           # next-intl routing + request config
  types/api.ts    # GENERATED from the server's openapi.json, never edit
messages/
  id.json  en.json
e2e/              # Playwright tests
```

Feature code (components, hooks and API calls for one feature) lives together in `src/features/<feature>/`. Shared, generic pieces go in `src/components/`.

## Naming

| Thing | Style | Example |
| --- | --- | --- |
| Component files and components | PascalCase | `AddToCartButton.tsx` |
| Hooks | `use` + camelCase | `useCart.ts` |
| Other files | kebab-case or `<feature>.<role>.ts` | `image-loader.ts`, `cart.api.ts` |
| Routes (folders) | kebab-case | `forgot-password/` |
| Translation keys | `area.camelCase` | `product.addToCart` |
| Env vars | UPPER_SNAKE, `NEXT_PUBLIC_` only if safe for the browser | `NEXT_PUBLIC_API_URL` |

## Code style

Rules marked **(lint)** are enforced by ESLint or the TypeScript compiler; the rest are checked in review.

**Reference features:** `src/features/admin-categories/` is the template for admin features, and the product pages (`src/features/products/`) for store pages. New features copy their structure.

### TypeScript

- `strict: true`. No `any` **(lint)**, no non-null `!` without a comment, no TypeScript `enum` **(lint)** (use string unions or `as const`).
- API types come only from `src/types/api.ts` (generated). Form types come from their zod schema (`z.infer`).
- Type-only imports use `import type` **(lint)**.

### Components

- One exported component per file, named like the file: `ProductCard.tsx` exports `ProductCard`. Small private helpers may live in the same file.
- Components are `function` declarations with named exports **(lint)**. The only default exports are the files Next.js requires (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `route.ts`, `sitemap.ts`, `robots.ts`).
- Props are a type named `<Component>Props` declared right above the component:
  ```tsx
  type ProductCardProps = { product: ProductSummary; priority?: boolean };

  export function ProductCard({ product, priority = false }: ProductCardProps) { … }
  ```
- Keep components under about 150 lines and files under 300 **(lint)**. Move logic into a hook (`useVariantPicker`) or a pure function in the feature folder.
- No hard-coded text in JSX **(lint)**; use translations.

### Hooks and state

- Custom hooks start with `use` and live in the feature's `hooks/` folder.
- Server data lives in TanStack Query, never copied into `useState`. Local UI state (open/closed, selected tab) uses `useState`.
- No global state library; the URL (search params) holds filters, sort and pagination so pages can be shared and indexed.

### Styling

- Tailwind classes only: no inline `style`, no CSS modules. Class order is sorted by prettier-plugin-tailwindcss **(lint)**.
- Only theme-token classes (`bg-primary`, `text-muted-foreground`, `rounded-lg`, `shadow-card`). No raw palette classes (`bg-blue-600`), hex/RGB values or arbitrary values (`p-[13px]`) **(lint: `theme:check`)**. See [theming](theming.md).
- Store name and logos come from `src/config/brand.ts`, never hard-coded. Contact details and social links come from the store profile the admin saves (`getStoreProfile()` in `src/features/store-profile`); `brand.ts` only fills in while the API can't be reached.
- Conditional classes use `cn()` from `src/lib/utils.ts`.
- Use semantic HTML first (`button`, `nav`, `main`, `label`), then shadcn/ui components.

### Modules and values

- Imports: packages, then `@/` (maps to `src/`), then relative **(lint)**. Features import each other only through their public entries, never deep paths: `@/features/<name>` (components, hooks, types; safe in client components) and `@/features/<name>/server` (server-only data functions for pages, marked `import 'server-only'`).
- No magic numbers or strings: name them in `<feature>.constants.ts`.
- Booleans read as questions (`isOpen`, `hasStock`). Event handler props start with `on` (`onAddToCart`), and the handlers with `handle` (`handleSubmit`).
- `async`/`await` only, and no floating promises **(lint)**.

### Comments and tests

- Comments explain *why*, not *what*. `TODO` comments name an issue: `// TODO(#42): …`.
- Tests follow `describe('<unit>')` / `it('<does something> when <condition>')`. Component tests query by role and label (as a user would), not by class or test id.

## Server vs client components

- Server Components fetch data, render SEO content and read the session through the Supabase server client.
- Client Components handle interaction: cart, checkout form, account forms, admin tables. Keep them small and pass data down from a Server Component.
- Never import server-only code (`lib/supabase/server.ts`, secrets) into a client component. Mark such files with `import 'server-only'`.

## Data fetching

- **Store pages (SEO):** fetch in Server Components with `serverApi({ tags })` from `lib/api/server.ts`, which tags each request for revalidation. Static or ISR; the server calls `/api/revalidate` when data changes.
- **Interactive data (cart, account, admin):** TanStack Query hooks in the feature folder, using `lib/api/browser.ts`. Query keys: `['cart']`, `['orders', page]`, `['admin', 'orders', filters]`.
- After a mutation, invalidate the related query keys; don't refetch by hand.
- The API client attaches the Supabase access token automatically when signed in.

## Images

- Use `next/image`. The custom loader (`src/lib/image-loader.ts`) serves R2 images in the sizes the server stores: the API returns a base URL such as `https://images.<domain>/uploads/<uploadId>`, and the loader requests `<base>-<width>.webp` for 320, 640, 960 or 1280 px.
- Pass `sizes` on responsive images (`sizes="(min-width: 1024px) 25vw, 50vw"`) so phones download the small files.
- Local files (`/brand/...`) are served as they are.

## Forms

- react-hook-form + zod. The zod schema mirrors the API's request schema; error messages are translation keys.
- Show field errors from the API's `VALIDATION_ERROR` details next to the matching fields.
- Disable the submit button while submitting; never allow double submit on checkout (send an `Idempotency-Key`).

## i18n

- URLs: `/id/...` and `/en/...`. Path segments are localized with next-intl `pathnames` in `src/i18n/routing.ts` (route `/products/[slug]` → `/id/produk/kopi-gayo`, `/en/products/gayo-coffee`), and product slugs come from the API in each language.
- Add every key to both `id.json` and `en.json`. `npm run i18n:check` (part of `npm run check`) fails on a missing key.
- Indonesian is the default and the fallback.

## Formatting

- Money: `formatRupiah(150000)` → `Rp 150.000`. The API sends whole rupiah as numbers.
- Dates: `formatDate(iso, locale)` in `Asia/Jakarta`, e.g. `4 Des 2026, 10.15 WIB`.
- Phone: stored and sent as `+62…`, shown as `0812-3456-7890`.

## SEO

- `generateMetadata` on every public page: title, description, canonical, `alternates.languages` (id, en, x-default), Open Graph image.
- JSON-LD: `Product` + `Offer` (price in IDR, `availability` InStock/OutOfStock) on product pages, `BreadcrumbList` on category and product pages, `Organization` on the landing page.
- `/admin`, `/account`, `/cart` and `/checkout` are `noindex`.
- Lighthouse target: 90+ for Performance, SEO and Accessibility on mobile.

## Design system and accessibility

- The site must be re-brandable by editing `src/theme/theme.css`, `src/theme/fonts.ts`, `src/config/brand.ts` and `public/brand/` only ([theming](theming.md), [rebrand how-to](how-to/rebrand.md)). A component that would need editing for a rebrand is a bug.
- A missing value becomes a new token in `theme.css` and every preset, never a one-off value in a component.
- shadcn/ui components are copied into `components/ui` and may be edited there; they are the only primitives (buttons, inputs, dialogs).
- Mobile first: design at 360 px wide, then add `md:` and `lg:` styles.
- Every interactive element is reachable by keyboard and has a visible focus state and an accessible name. Images have meaningful `alt` text (empty `alt` only when decorative).

## Tests

- Vitest + Testing Library for components and hooks with logic (cart totals, variant picker, formatters).
- Playwright in `e2e/` for the main flows: guest buys a physical item, customer buys a digital item and downloads it, admin adds a product and ships an order. Runs against a local stack whose API pays through its fake payment page ([run the end-to-end tests](how-to/run-e2e.md)).

## Git

Full rules: [git-workflow.md](git-workflow.md).
In short: one branch per deliverable, Conventional Commits that are atomic and green, PR into `main` with CI passing, "Rebase and merge". When the API changed, the server ships first; then this repo runs `npm run api:types` in its own commit.
