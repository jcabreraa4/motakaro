import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { api } from '../_generated/api';
import { asAdmin, asClient, createTestBackend } from './test.setup';

const day = 24 * 60 * 60 * 1000;

// Analytics Tests

describe('Convex analytics', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('returns the opportunities of one organization, open or closed in the period', async () => {
    // Create Backend
    const t = createTestBackend();
    const [organizationId, otherId] = await t.run((ctx) => Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }))));
    const admin = asAdmin(t);

    // Create People
    const start = Date.now();
    const create = (name: string, id = organizationId) => admin.mutation(api.people.create, { name, value: 100, organizationId: id });
    const [won, lost, open, cold] = [await create('Won'), await create('Lost'), await create('Open'), await create('Cold')];
    await create('Other', otherId);
    vi.setSystemTime(start + day);
    for (const id of [won, lost, open]) await admin.mutation(api.people.update, { id, status: 'interested' });
    vi.setSystemTime(start + 11 * day);
    await admin.mutation(api.people.update, { id: won, status: 'won' });
    for (const id of [lost, cold]) await admin.mutation(api.people.update, { id, status: 'lost' });

    // Verify Period
    const toDay = (date: number) => Math.round((date - start) / day);
    const list = async (from: number) => (await admin.query(api.analytics.list, { from, organizationId })).map(({ _id, opened, closed }) => ({ _id, opened: toDay(opened), closed: closed && toDay(closed) }));
    expect(await list(start)).toEqual([
      { _id: open, opened: 1, closed: undefined },
      { _id: won, opened: 1, closed: 11 },
      { _id: lost, opened: 1, closed: 11 }
    ]);
    expect(await list(start + 12 * day)).toMatchObject([{ _id: open }]);

    // Verify Access
    await expect(asClient(t).query(api.analytics.list, { from: start, organizationId: otherId })).resolves.toHaveLength(3);
    await expect(asClient(t).query(api.stages.list, { personId: won })).resolves.toMatchObject([{ status: 'won', previous: 'interested' }, { status: 'interested' }, { status: 'new' }]);
    const foreign = await create('Foreign', otherId);
    await expect(asClient(t).query(api.stages.list, { personId: foreign })).resolves.toEqual([]);
  });
});
