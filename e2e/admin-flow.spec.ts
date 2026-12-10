import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { admin } from './support/accounts';
import { signInAdmin } from './support/auth';
import { buyAsGuest } from './support/checkout';
import { chooseOption } from './support/select';

async function showLanguage(page: Page, field: string, language: string): Promise<void> {
  await page
    .getByRole('group', { name: field })
    .getByRole('tab', { name: new RegExp(`^${language}`) })
    .click();
}

test('the admin adds a product and the store shows it', async ({ page }) => {
  const stamp = Date.now().toString(36);
  await signInAdmin(page, admin());

  await page.goto('/admin/products/new');
  await page.getByLabel('Name (Bahasa Indonesia)').fill(`Kopi Uji ${stamp}`);
  await showLanguage(page, 'Name', 'English');
  await page.getByLabel('Name (English)').fill(`Test Coffee ${stamp}`);
  await chooseOption(page, 'Status', 'Active');
  await page.getByLabel('SKU', { exact: true }).fill(`E2E-${stamp}`.toUpperCase());
  await page.getByLabel('Price (Rp)', { exact: true }).fill('125.000');
  await page.getByLabel('Stock', { exact: true }).fill('10');
  await page.getByLabel('Weight (grams)').fill('250');
  await page.getByRole('button', { name: 'Create product' }).click();
  await expect(page).toHaveURL(/\/admin\/products\/[0-9a-f-]{36}$/);

  await page.goto(`/en/products?q=${stamp}`);
  await page
    .getByRole('link', { name: new RegExp(`Test Coffee ${stamp}`) })
    .first()
    .click();
  await expect(page.getByRole('heading', { level: 1, name: `Test Coffee ${stamp}` })).toBeVisible();
  await expect(page.getByText('Rp 125.000').first()).toBeVisible();
});

test('the admin ships a paid order with its tracking number', async ({ browser, page }) => {
  const guest = await browser.newPage();
  const number = await buyAsGuest(guest);
  await guest.close();

  await signInAdmin(page, admin());
  await page.goto(`/admin/orders/${number}`);
  await expect(page.getByRole('heading', { level: 1, name: new RegExp(number) })).toBeVisible();
  await page.getByRole('button', { name: 'Ship', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: `Ship order ${number}` });
  await dialog.getByLabel('Tracking number (resi)').fill('JNE0123456789');
  await dialog.getByRole('button', { name: 'Mark as shipped' }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText('Tracking number: JNE0123456789')).toBeVisible();
  await expect(page.getByText('Shipped', { exact: true }).first()).toBeVisible();
});
