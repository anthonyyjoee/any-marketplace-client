import { expect, test } from '@playwright/test';

import { customer } from './support/accounts';
import { signIn } from './support/auth';
import { addToCartAndCheckOut, placeOrderAndPay } from './support/checkout';

test('a customer buys a digital item and downloads it from the library', async ({ page }) => {
  await signIn(page, customer());

  // Start from an empty cart: the demo customer's cart is kept between visits.
  await page.goto('/en/cart');
  const removeButtons = page.getByRole('button', { name: /^Remove .* from the cart$/ });
  await expect(page.getByText(/Your cart is empty\.|Cart items/).first()).toBeVisible();
  while ((await removeButtons.count()) > 0) {
    const before = await removeButtons.count();
    await removeButtons.first().click();
    await expect(removeButtons).toHaveCount(before - 1);
  }

  await page.goto('/en/products/iced-coffee-recipes');
  await addToCartAndCheckOut(page);
  await expect(page.getByLabel('Email')).toHaveValue(customer().email);
  const phone = page.getByLabel('Phone number');
  if ((await phone.inputValue()) === '') await phone.fill('0812-3456-7890');
  await page.getByRole('button', { name: 'Continue' }).click();
  const number = await placeOrderAndPay(page);

  await page.goto('/en/account/library');
  const item = page.getByRole('listitem').filter({ hasText: number });
  await expect(item).toBeVisible();
  const download = page.waitForEvent('download');
  await item.getByRole('link', { name: /^Download / }).click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
});
