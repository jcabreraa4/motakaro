import { expect } from '@playwright/test';

import { visitorTest as test } from '@workspace/testing/e2e/test';

test('opens every page from its links', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  // Navbar Pages
  for (const [link, selector] of [
    ['Contact', 'iframe[name*=cal-embed]'],
    ['Playbook', 'iframe[title="Motakaro Playbook"]'],
    ['Resources', 'h1:has-text("Resources")']
  ] as const) {
    await page.getByRole('link', { name: link, exact: true }).first().click();
    await expect(page.locator(selector)).toBeVisible();
  }

  // Footer Page
  await page.getByRole('link', { name: 'Privacy Policy' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Privacy');
});

test('gives the desktop app of each system', async ({ page, request }) => {
  await page.goto('/download');
  const links = await page.getByRole('link', { name: 'Download' }).evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')!));
  expect(links).toHaveLength(2);
  for (const link of links) expect((await request.head(link)).ok()).toBe(true);
});
