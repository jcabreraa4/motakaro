import { type BrowserContextOptions, test as base, expect } from '@playwright/test';

import { type PersonOptions, type TestPerson, createPerson } from '@workspace/testing/utils/test-person';
import { removeRecords } from '@workspace/testing/utils/test-records';

export interface TestFixtures {
  errors: string[];
}

export interface WorkerFixtures {
  person: TestPerson;
  session: Exclude<BrowserContextOptions['storageState'], string>; // Signed In Once
}

const verificationCode = '424242'; // Of the Test Emails

// Fails When the Page Breaks
const withErrors = base.extend<TestFixtures>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true }
  ]
});

export { withErrors as visitorTest };

export function createTest(options: PersonOptions) {
  return withErrors.extend<object, WorkerFixtures>({
    person: [
      // eslint-disable-next-line no-empty-pattern
      async ({}, use) => {
        const person = await createPerson(options);
        await use(person);
        await removeRecords(person);
        await person.remove();
      },
      { scope: 'worker' }
    ],
    session: [
      async ({ browser, person }, use) => {
        const page = await browser.newPage({ baseURL: options.origin });

        // Sign In
        await page.goto('/sign-in');
        await page.getByLabel('Email').fill(person.email);
        await page.getByLabel('Password').fill(person.password);
        await page.getByRole('button', { name: 'Sign In' }).click();

        // Verify New Device
        await expect(page.getByText('Verify your Email')).toBeVisible();
        await page.getByRole('textbox').fill(verificationCode);
        await page.getByRole('button', { name: 'Sign In' }).click();
        await page.waitForURL(/overview/);

        await use(await page.context().storageState());
        await page.close();
      },
      { scope: 'worker' }
    ],
    storageState: async ({ session }, use) => use(session)
  });
}
