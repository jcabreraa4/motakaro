import { expect, test } from 'vitest';

import { api } from '../_generated/api';
import { asAdmin, asClient, createTestBackend } from './test.setup';

test('marks as read only the notifications of Motakaro or of the organization of the client', async () => {
  // Create Records
  const t = createTestBackend();
  await t.run(async (ctx) => {
    const [organizationA, organizationB] = await Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 })));
    for (const organizationId of [undefined, organizationA, organizationB]) {
      await ctx.db.insert('notifications', { name: 'Payment', note: '', content: 'Received', read: false, starred: false, updated: 1, organizationId });
    }
  });
  const read = () => t.run(async (ctx) => (await ctx.db.query('notifications').collect()).map((notification) => notification.read));

  // Verify Access
  await expect(asClient(t).mutation(api.notifications.read, {})).rejects.toThrow('Unauthorized');
  await expect(t.mutation(api.notifications.clientRead, {})).rejects.toThrow();
  expect(await read()).toEqual([false, false, false]);

  // Verify Update
  await asClient(t).mutation(api.notifications.clientRead, {});
  expect(await read()).toEqual([false, true, false]);
  await asAdmin(t).mutation(api.notifications.read, {});
  expect(await read()).toEqual([true, true, false]);
});
