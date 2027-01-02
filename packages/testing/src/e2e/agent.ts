import { type Page, expect } from '@playwright/test';

import type { TestPerson } from '@workspace/testing/utils/test-person';
import { createDocument, createName, findDocuments } from '@workspace/testing/utils/test-records';

async function openAgent(page: Page) {
  await page.addInitScript(() => localStorage.setItem('agents', JSON.stringify({ state: { open: true }, version: 0 })));
  await page.goto('/');
  await expect(page.getByPlaceholder('Write a message...')).toBeVisible();
}

async function sendMessage(page: Page, text: string) {
  const input = page.getByPlaceholder('Write a message...');
  await input.fill(text);
  await input.press('Enter');
  await expect(page.locator('[data-slot=bubble]').getByText(text)).toBeVisible();
}

// From Its Toast
export async function approveHiddenThread({ page, person }: { page: Page; person: TestPerson }) {
  const name = createName('Contract');
  const readNames = async () => (await findDocuments(person)).map((document) => document.name);
  await createDocument(person, name, 'Signed in May.');
  await openAgent(page);

  // Leave the Thread
  await sendMessage(page, `Delete the document ${name}`);
  await page.getByRole('button', { name }).click();
  await expect(page.getByRole('status', { name: 'Working' }).first()).toBeVisible();

  // Come Back from the Toast
  await expect(page.getByText('Approval needed.')).toBeVisible();
  expect(await readNames()).toContain(name);
  await page.getByRole('button', { name: 'Open', exact: true }).click();

  // Approve It
  await page.getByRole('button', { name: 'Approve', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Copy' })).toBeVisible();
  expect(await readNames()).not.toContain(name);
}

// Same Right Edge
export async function sendFile({ page }: { page: Page }) {
  await openAgent(page);

  // Send File
  await page
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF') });
  await sendMessage(page, 'Only say hello, without opening the file');

  // Compare Sides
  const file = page.locator('[data-slot=attachment]').filter({ hasText: 'notes.pdf', has: page.locator('a') });
  await expect(file).toBeVisible();
  const [bubble, attachment] = await Promise.all([page.locator('[data-slot=bubble]').first().boundingBox(), file.boundingBox()]);
  expect(attachment!.x + attachment!.width).toBeCloseTo(bubble!.x + bubble!.width, 0);
}
