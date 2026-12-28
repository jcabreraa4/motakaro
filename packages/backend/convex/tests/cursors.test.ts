import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { api, internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import { asAdmin, asClient, createTestBackend } from './test.setup';

// Cursors Fixtures

async function seedDocument() {
  // Create Backend
  const t = createTestBackend();
  const organizationId = await t.run((ctx) => ctx.db.insert('organizations', { clerkId: 'org_a', name: 'Acme', slug: 'acme', logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }));

  // Create People
  const person = { email: 'person@example.com', avatar: '' };
  await t.mutation(internal.admins.internalUpsert, { clerkId: 'admin_123', name: 'Ada', surname: 'Lovelace', ...person });
  await t.mutation(internal.clients.internalUpsert, { clerkId: 'client_123', name: 'Grace', surname: 'Hopper', ...person });

  // Create Document
  const target = await asAdmin(t).mutation(api.documents.create, { organizationId });
  await asAdmin(t).mutation(api.documents.update, { id: target, clientVisible: true });

  // Return Helpers
  const move = (person: typeof t | ReturnType<typeof asAdmin>, sessionId: string, head = 1) => person.mutation(api.cursors.upsert, { target, sessionId, anchor: 1, head, version: 1 });
  const list = (person: typeof t | ReturnType<typeof asAdmin>, sessionId: string, id: Id<'documents'> = target) => person.query(api.cursors.list, { target: id, sessionId });
  return { t, target, move, list };
}

// Cursors Tests

describe('Convex cursors', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  test('shows each person the cursors of the others', async () => {
    const { t, target, move, list } = await seedDocument();
    await move(asAdmin(t), 'ada');
    await move(asClient(t), 'grace');
    await move(asClient(t), 'grace', 5);

    // Verify Cursors
    expect(await list(asAdmin(t), 'ada')).toEqual([{ id: expect.any(String), name: 'Grace Hopper', anchor: 1, head: 5, version: 1 }]);
    expect(await list(asClient(t), 'grace')).toMatchObject([{ name: 'Ada Lovelace', head: 1 }]);

    // Verify Remove
    await asClient(t).mutation(api.cursors.remove, { target, sessionId: 'grace' });
    expect(await list(asAdmin(t), 'ada')).toEqual([]);
  });

  test('removes the cursors that stop moving', async () => {
    const { t, move, list } = await seedDocument();
    await move(asAdmin(t), 'ada');
    await vi.advanceTimersByTimeAsync(20_000);
    await move(asAdmin(t), 'ada', 2);
    await vi.advanceTimersByTimeAsync(20_000);
    await t.finishInProgressScheduledFunctions();
    expect(await list(asClient(t), 'grace')).toHaveLength(1);

    // Verify Removed
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await list(asClient(t), 'grace')).toEqual([]);
  });

  test('shows what the agent writes for a moment', async () => {
    const { t, target, list } = await seedDocument();
    const write = (markdown: string) => asAdmin(t).mutation(api.texts.write, { id: target, markdown });
    await write('First');
    await write('Second');
    expect(await list(asAdmin(t), 'ada')).toEqual([{ id: expect.any(String), name: 'Agent', anchor: 7, head: 14, version: 2 }]);

    // Verify Removed
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await list(asAdmin(t), 'ada')).toEqual([]);
  });

  test('stays closed to the clients who can not open the text', async () => {
    const { t, target, move, list } = await seedDocument();
    await move(asAdmin(t), 'ada');
    await asAdmin(t).mutation(api.documents.update, { id: target, clientVisible: false });

    // Verify Access
    await move(asClient(t), 'grace');
    expect(await list(asClient(t), 'grace')).toEqual([]);
    expect(await list(asAdmin(t), 'other')).toHaveLength(1);
    await expect(list(t, 'visitor')).rejects.toThrow('Unauthorized');
  });
});
