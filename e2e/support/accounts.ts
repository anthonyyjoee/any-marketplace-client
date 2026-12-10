export type Account = { email: string; password: string };

function password(): string {
  const value = process.env.E2E_PASSWORD;
  if (!value) {
    throw new Error('Set E2E_PASSWORD to the demo logins’ password (DEMO_PASSWORD in the API).');
  }
  return value;
}

/** The demo customer the API's demo seed creates. */
export function customer(): Account {
  return { email: process.env.E2E_CUSTOMER_EMAIL ?? 'customer@demo.test', password: password() };
}

/** The demo admin the API's demo seed creates. */
export function admin(): Account {
  return { email: process.env.E2E_ADMIN_EMAIL ?? 'admin@demo.test', password: password() };
}
