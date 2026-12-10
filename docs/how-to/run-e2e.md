# How to run the end-to-end tests

The Playwright tests in `e2e/` drive a running store through its main flows:

- a guest buys a physical item;
- a customer buys a digital item and downloads it;
- the admin adds a product and ships an order;
- the main pages are checked with axe for accessibility.

They place real orders and use stock. Run them against a local stack or staging, never production.

## Against a local stack

1. Start the API with the fake providers (the defaults: `PAYMENT_PROVIDER=fake`, `SHIPPING_PROVIDER=fake`, `EMAIL_PROVIDER=fake`).
   - With `NODE_ENV=development`, checkout opens the API's test payment page (`/dev/fake-payments/…`) instead of Xendit.
   - The tests click **Pay** there.
2. Seed the demo data with `DEMO_PASSWORD` set (server repo: `npm run seed:demo`). This creates `customer@demo.test` and `admin@demo.test`.
3. Start the store (`npm run dev`).
4. Install the browser once: `npx playwright install chromium`.
5. Run the tests:

   ```sh
   E2E_PASSWORD=<DEMO_PASSWORD> npm run e2e
   ```

| Variable | Default | What it is |
| --- | --- | --- |
| `BASE_URL` | `http://localhost:3000` | The store to test |
| `E2E_PASSWORD` | — | The demo logins' password (`DEMO_PASSWORD` in the API) |
| `E2E_CUSTOMER_EMAIL` | `customer@demo.test` | The customer account |
| `E2E_ADMIN_EMAIL` | `admin@demo.test` | The admin account |

When a test fails, Playwright keeps a trace. Open it with `npx playwright show-report`.

## Against staging

Staging uses Xendit's test mode, not the fake payment page, so the purchase flows can't pay there yet. Run only the tests that don't pay:

```sh
BASE_URL=https://staging.<domain> E2E_PASSWORD=<staging demo password> npx playwright test smoke accessibility
```
