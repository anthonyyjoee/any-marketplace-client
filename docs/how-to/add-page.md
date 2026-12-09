# How to add a page

Example: a public category page at `/[locale]/category/[slug]`.

1. **Branch:** `git checkout -b feat/category-page`.
2. **Route:** create `src/app/[locale]/(store)/category/[slug]/page.tsx` as a Server Component, and add its localized path to `pathnames` in `src/i18n/routing.ts` (`/category/[slug]` → `/id/kategori/[slug]`, `/en/category/[slug]`).
3. **Data:** fetch with `serverApi({ tags: ['products', `category:${id}`] })` from `lib/api/server.ts` ([how-to](call-the-api.md)). Return `notFound()` on a 404 from the API.
4. **Static params / ISR:** export `generateStaticParams` for known slugs if the list is small; otherwise rely on ISR with tags.
5. **Metadata:** export `generateMetadata` returning `pageMetadata()` from `lib/seo.ts` with a translated title and description; it sets the canonical URL, `hreflang` alternates for `id` and `en`, and the Open Graph and Twitter cards (pass `image` for a page-specific share image).
6. **Structured data:** render `<Breadcrumbs items={...} />` from `components/seo/Breadcrumbs` (visible trail plus `BreadcrumbList` JSON-LD); other schema.org data goes through `<JsonLd>` with the builders in `lib/structured-data.ts`.
7. **UI:** put feature components in `src/features/<feature>/components/`. Use `"use client"` only for the interactive parts.
8. **Text:** add every string to both `messages/id.json` and `messages/en.json` ([how-to](add-translation.md)).
9. **Sitemap:** if the page is public, add it to `src/app/sitemap.ts`. If it's private (account, admin), set `robots: { index: false }`.
10. **States:** handle loading (`loading.tsx`), empty and error states.
11. **Check:** `npm run check`, then `npm run preview` to see it in the Workers runtime, and a Lighthouse run on mobile for public pages.
12. **PR:** `feat(store): add category page`.

Admin pages: put them under `src/app/admin/`, protect them in the admin layout (redirect to `/admin/login` if the profile is not admin), and use TanStack Query for data.
