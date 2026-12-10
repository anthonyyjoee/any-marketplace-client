import { expect, test } from '@playwright/test';

import { buyAsGuest } from './support/checkout';

test('a guest buys a physical item, pays and sees the order paid', async ({ page }) => {
  const number = await buyAsGuest(page);

  await page.goto('/en/orders/lookup');
  await page.getByLabel('Order number').fill(number);
  await page.getByLabel('Email').fill('guest-e2e@example.test');
  await page.getByRole('button', { name: 'Find order' }).click();
  await expect(page.getByText(number).first()).toBeVisible();
  await expect(page.getByText('Lampung Robusta Coffee').first()).toBeVisible();
  await expect(page.getByText('Paid', { exact: true }).first()).toBeVisible();
});
