import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

import type { Account } from './accounts';

async function fillSignIn(page: Page, account: Account): Promise<void> {
  await page.getByLabel('Email').fill(account.email);
  await page.getByLabel('Password', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

/** Signs in to the store, landing on the account page. */
export async function signIn(page: Page, account: Account): Promise<void> {
  await page.goto('/en/login');
  await fillSignIn(page, account);
  await expect(page.getByRole('navigation', { name: 'Account' })).toBeVisible();
}

/** Signs in to the admin dashboard. */
export async function signInAdmin(page: Page, account: Account): Promise<void> {
  await page.goto('/admin/login');
  await fillSignIn(page, account);
  await expect(page).toHaveURL(/\/admin\/?$/);
}
