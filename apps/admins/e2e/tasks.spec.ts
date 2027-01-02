import { expect } from '@playwright/test';

import { createName } from '@workspace/testing/utils/test-records';

import { test } from '@/e2e/test';

test('creates, changes and deletes a task', async ({ page }) => {
  const name = createName('Report');
  const sheet = page.getByRole('dialog');
  await page.goto('/motakaro/todolist');

  // Create Task
  await page.getByRole('button', { name: 'Create Task' }).first().click();
  await sheet.getByPlaceholder('Untitled Task').fill(name);
  await sheet.getByRole('button', { name: 'Create Task' }).click();
  await expect(page.getByText('Task created successfully.')).toBeVisible();

  // Update Task
  const row = page.getByRole('row').filter({ hasText: name });
  await row.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('menuitem', { name: 'Update Task' }).click();
  await sheet.getByPlaceholder('Untitled Task').fill(`${name} Final`);
  await sheet.getByRole('button', { name: 'Update Task' }).click();
  await expect(row).toContainText('Final');

  // Delete Task
  await row.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('menuitem', { name: 'Delete Task' }).click();
  await page.getByRole('dialog').or(page.getByRole('alertdialog')).getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Task deleted successfully.')).toBeVisible();
  await expect(row).toHaveCount(0);
});
