import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Adds the product on the current page to the cart and goes to checkout. */
export async function addToCartAndCheckOut(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Added to your cart.')).toBeVisible();
  await page.getByRole('link', { name: 'View cart' }).click();
  await page.getByRole('link', { name: 'Continue to checkout' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Checkout' })).toBeVisible();
}

/** Fills the shipping step with a Jakarta address and the first shipping service offered. */
export async function fillShipping(page: Page): Promise<void> {
  const recipient = page.getByLabel('Recipient name');
  if ((await recipient.inputValue()) === '') await recipient.fill('Budi Santoso');
  const phone = page.getByLabel('Recipient phone');
  if ((await phone.inputValue()) === '') await phone.fill('0812-3456-7890');
  await page.getByLabel('Area').fill('Jakarta');
  await page.getByRole('list', { name: 'Matching places' }).getByRole('button').first().click();
  await page.getByLabel('Street address').fill('Jl. Melati No. 7, RT 01/RW 02');
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Continue' }).click();
}

/**
 * Places the order and pays it on the fake provider's test page, then waits for the store to
 * show it paid. Returns the order number.
 */
export async function placeOrderAndPay(page: Page): Promise<string> {
  await page.getByRole('button', { name: /^Place order and pay/ }).click();
  await expect(page.getByRole('heading', { name: 'Test payment' })).toBeVisible();
  await page.getByRole('button', { name: 'Pay', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Thank you! Your payment arrived.' }),
  ).toBeVisible();
  const order = await page.getByText(/^Order INV-/).textContent();
  const number = /INV-\d{8}-\d{4}/.exec(order ?? '')?.[0];
  if (!number) throw new Error(`No order number in "${order}"`);
  return number;
}

/** A guest buys one Lampung Robusta and pays for it; returns the order number. */
export async function buyAsGuest(page: Page): Promise<string> {
  await page.goto('/en/products/lampung-robusta-coffee');
  await addToCartAndCheckOut(page);
  await page.getByLabel('Email').fill('guest-e2e@example.test');
  await page.getByLabel('Full name').fill('Tamu Uji');
  await page.getByLabel('Phone number').fill('0812-3456-7890');
  await page.getByRole('button', { name: 'Continue' }).click();
  await fillShipping(page);
  return placeOrderAndPay(page);
}
