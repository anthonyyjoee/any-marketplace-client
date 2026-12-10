import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

import type { Account } from './accounts';

async function fillSignIn(page: Page, account: Account): Promise<void> {
  await page.getByLabel('Email').fill(account.email);
  await page.getByLabel('Password', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

/** Signs in to the store; it goes back to the landing page. */
export async function signIn(page: Page, account: Account): Promise<void> {
  await page.goto('/en/login');
  await fillSignIn(page, account);
  await expect(page).not.toHaveURL(/\/login/);
}

/** Signs in to the admin dashboard, in English (it starts in Bahasa Indonesia). */
export async function signInAdmin(page: Page, account: Account): Promise<void> {
  await page.goto('/admin/login');
  const english = page.getByRole('button', { name: 'English' });
  if ((await english.getAttribute('aria-pressed')) !== 'true') {
    await english.click();
    await expect(english).toHaveAttribute('aria-pressed', 'true');
  }
  await fillSignIn(page, account);
  await expect(page).toHaveURL(/\/admin\/?$/);
}
