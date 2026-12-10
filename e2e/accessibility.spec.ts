import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { admin } from './support/accounts';
import { signInAdmin } from './support/auth';

/** WCAG 2.1 A and AA, the level the store aims for. */
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function expectNoViolations(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  const found = violations.map(({ id, impact, help, nodes }) => ({
    id,
    impact,
    help,
    targets: nodes.map((node) => node.target.join(' ')),
  }));
  expect(found).toEqual([]);
}

test.describe('store pages', () => {
  test('landing page', async ({ page }) => {
    await page.goto('/en');
    await expectNoViolations(page);
  });

  test('product page', async ({ page }) => {
    await page.goto('/en/products/gayo-arabica-coffee');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoViolations(page);
  });

  test('cart and checkout', async ({ page }) => {
    await page.goto('/en/products/lampung-robusta-coffee');
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByText('Added to your cart.')).toBeVisible();

    await page.goto('/en/cart');
    await expect(page.getByRole('link', { name: 'Continue to checkout' })).toBeVisible();
    await expectNoViolations(page);

    await page.goto('/en/checkout');
    await expect(page.getByLabel('Email')).toBeVisible();
    await expectNoViolations(page);
  });
});

test.describe('admin pages', () => {
  test.beforeEach(async ({ page }) => {
    await signInAdmin(page, admin());
  });

  for (const path of ['/admin', '/admin/products', '/admin/orders', '/admin/products/new']) {
    test(path, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expectNoViolations(page);
    });
  }
});
