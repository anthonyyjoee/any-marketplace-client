# How to call the API

## Regenerate types after a server change

1. The server change is merged and deployed (it ships first and stays backward-compatible).
2. Run `npm run api:types`. It reads the server's `openapi.json` (from `API_SPEC_URL`, or `../any-marketplace-server/openapi.json` locally) and writes `src/types/api.ts`.
3. Run `npm run typecheck` and fix what the new types reveal.
4. Commit `src/types/api.ts` in its own commit: `chore(api): regenerate types`.

## From a Server Component (store pages, SEO)

```ts
import { serverApi } from '@/lib/api/server';

const { data, error } = await serverApi({ tags: [`product:${slug}`] }).GET('/products/{slug}', {
  params: { path: { slug }, query: { locale } },
});
if (error?.error.code === 'NOT_FOUND') notFound();
```

## From a Client Component (cart, account, admin)

Wrap calls in a TanStack Query hook in the feature folder:

```ts
// src/features/cart/hooks/useCart.ts
export function useCart() {
  return useQuery({ queryKey: ['cart'], queryFn: () => unwrap(browserApi.GET('/cart')) });
}
```

`unwrap()` (from `@/lib/api/api-error`) returns the response body (`{ data }` or `{ data, meta }`) or throws an `ApiError` with `code`, `status` and `details`. Without `unwrap()`, the error body follows the API contract: `error.error.code`.

## Errors

- Show the translated message for the code, never the API's `message`: `t(errorMessageKey(error))` (`@/lib/api/error-messages`). It also covers network failures and codes this build doesn't know yet.
- Forms: `toFormErrors(error)` (`@/lib/api/form-errors`) maps `VALIDATION_ERROR` issues on `body.<field>` to field errors and everything else to a form error, as translation keys.
- A new error code on the server: after `npm run api:types`, add it to `KNOWN_CODES` in `error-messages.ts` and to `errors` in both message files (typecheck points at it).
- `UNAUTHENTICATED` → the browser client signs out and redirects to login.

## Signed-in requests

Both clients send `Authorization: Bearer <access token>` when there is one: the browser client reads it from the Supabase session in the browser, and `serverApi({ accessToken })` takes it from the caller (`getServerAccessToken()` from `@/lib/supabase/server`). The browser client also sends cookies, for the guest cart.

## Rules

- Never call `fetch` to the API outside `src/lib/api/`.
- `NEXT_PUBLIC_API_URL` is the API's origin; generated paths already start with `/api/v1`.
- Never build request/response types by hand; use the generated ones.
- Mutations invalidate the related query keys; checkout sends an `Idempotency-Key`.
