import type { Page } from '@playwright/test';

/** Opens the styled select named `select` and picks `option`, as a user would. */
export async function chooseOption(page: Page, select: string, option: string): Promise<void> {
  await page.getByRole('combobox', { name: select }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}
