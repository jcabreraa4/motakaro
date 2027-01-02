import { type Page, expect } from '@playwright/test';

// All of the Sidebar
export async function openSections({ page }: { page: Page }) {
  const sidebar = page.locator('[data-sidebar=content]');
  await page.goto('/');
  await expect(sidebar).toBeVisible();
  const names = await sidebar.getByRole('link').allInnerTexts();
  expect(names).toContain('Overview');

  for (const name of names) {
    await sidebar.getByRole('link', { name, exact: true }).click();

    // Wait for Its Data
    const main = page.locator('main').first();
    await expect(main.locator('header').getByText(new RegExp(`^${name}$`, 'i'))).toBeVisible();
    await expect(main.getByRole('status', { name: 'Loading' }).first()).not.toBeInViewport(); // Long Lists Keep One Below
    await expect(main.getByText('Something Went Wrong')).toHaveCount(0);
  }
}
