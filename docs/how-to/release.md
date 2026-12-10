# How to release the client

| Environment | API | Deploys |
| --- | --- | --- |
| Local | `http://localhost:4000` | `npm run dev` (Next.js) or `npm run preview` (Workers runtime, reads `.dev.vars`) |
| Staging | Staging API | Automatically from `main` to the Worker environment `staging` |
| Production | Production API | From a release tag to the Worker environment `production` |

## Staging

1. Merge the PR into `main` (CI green: lint, typecheck, unit tests, i18n check, build, bundle size).
2. CI builds with `opennextjs-cloudflare build` and deploys with `npm run deploy -- --env staging`.
3. Run the Playwright tests that don't pay against staging ([run the end-to-end tests](run-e2e.md#against-staging)), and Lighthouse on the landing and product pages.

## Production

1. release-please keeps a release PR open (`chore(main): release x.y.z`) with the version bump and `CHANGELOG.md` built from the commits.
2. Merging it creates the tag `vx.y.z` and a GitHub Release, and the release workflow deploys with `npm run deploy -- --env production`.
3. Check production: the landing page loads, a product page shows the right price, the language switch works, and sign-in works.

## Rollback

`npx wrangler rollback --env production` returns production to the previous Worker version. Alternatively, re-run the deploy workflow on the previous tag.

## One-time setup

Create the ISR cache buckets before the first deploy of each environment (the Durable Objects are created by the deploy itself):

```bash
npx wrangler r2 bucket create any-marketplace-client-cache-staging
npx wrangler r2 bucket create any-marketplace-client-cache-production
```

## Configuration

Public values go in `wrangler.jsonc` `vars` per environment, secrets in `wrangler secret put <NAME> --env <env>`, and local values in `.dev.vars` (git-ignored). `.dev.vars.example` lists every variable. Only `NEXT_PUBLIC_*` values reach the browser, and they are never secrets.

Browser errors go to Sentry once `NEXT_PUBLIC_SENTRY_DSN` is set for an environment (a Sentry DSN is public by design); without it no Sentry code loads. Events carry no user, cookies, headers or URL query strings, and the security headers allow the DSN's host automatically.
