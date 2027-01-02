import { expect } from '@playwright/test';

import { createName } from '@workspace/testing/utils/test-records';

import { test } from '@/e2e/test';

test('creates, opens and deletes a prospect', async ({ page }) => {
  const name = createName('Laura');
  await page.goto('/prospects');

  // Create Prospect
  const sheet = page.getByRole('dialog');
  await page.getByRole('button', { name: 'Create Prospect' }).first().click();
  await sheet.getByPlaceholder('John').fill(name);
  await sheet.getByRole('button', { name: 'Create Prospect' }).click();
  await expect(page.getByText('Prospect created successfully.')).toBeVisible();

  // Open Its Page
  const row = page.getByRole('row').filter({ hasText: name });
  await row.getByText(name).click();
  await expect(page).toHaveURL(/prospects\/.+/);
  await expect(page.getByText(name).first()).toBeVisible();
  await page.goBack();

  // Delete Prospect
  await row.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('menuitem', { name: 'Delete Prospect' }).click();
  await page.getByRole('dialog').or(page.getByRole('alertdialog')).getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Prospect deleted successfully.')).toBeVisible();
  await expect(row).toHaveCount(0);
});
