import { describe, expect, test } from 'vitest';

import { api } from '../_generated/api';
import { asAdmin, asClient, createTestBackend } from './test.setup';

// Threads Tests

describe('Agent threads', () => {
  test('are only listed for their owner in the same organization', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Threads
    await asAdmin(t).mutation(api.threads.upsert, { sessionId: 'session_admin', name: 'Admin' });
    await asClient(t).mutation(api.threads.upsert, { sessionId: 'session_client', name: 'Client' });

    // Verify Access
    await expect(asAdmin(t).query(api.threads.list, {})).resolves.toMatchObject([{ name: 'Admin' }]);
    await expect(asAdmin(t, 'admin_456').query(api.threads.list, {})).resolves.toEqual([]);
    await expect(asClient(t).query(api.threads.list, {})).resolves.toMatchObject([{ name: 'Client' }]);
    await expect(asClient(t, 'client_123', 'org_b').query(api.threads.list, {})).resolves.toEqual([]);
    await expect(asClient(t, 'client_456').mutation(api.threads.upsert, { sessionId: 'session_client', name: 'Hacked' })).rejects.toThrow('Unauthorized');
    await expect(t.query(api.threads.list, {})).rejects.toThrow('Unauthorized');
  });

  test('keep their first name and move to the top', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Threads
    await asAdmin(t).mutation(api.threads.upsert, { sessionId: 'session_a', name: 'First' });
    await asAdmin(t).mutation(api.threads.upsert, { sessionId: 'session_b', name: 'Second' });
    await new Promise((resolve) => setTimeout(resolve, 5));
    await asAdmin(t).mutation(api.threads.upsert, { sessionId: 'session_a', name: 'Changed' });

    // Verify Order
    await expect(asAdmin(t).query(api.threads.list, {})).resolves.toMatchObject([{ name: 'First' }, { name: 'Second' }]);
  });

  test('are only opened to the same organization once their owner shares them', async () => {
    // Create Backend
    const t = createTestBackend();
    const owner = asClient(t);
    const member = asClient(t, 'client_456');
    const stranger = asClient(t, 'client_789', 'org_b');
    const thread = { sessionId: 'session_client' };

    // Create Thread
    await owner.mutation(api.threads.upsert, { ...thread, name: 'Client' });
    await expect(member.query(api.threads.get, thread)).resolves.toBeNull();
    await expect(member.mutation(api.threads.update, { ...thread, shared: true })).rejects.toThrow('Unauthorized');

    // Share Thread
    await owner.mutation(api.threads.update, { ...thread, shared: true });
    await expect(owner.query(api.threads.list, {})).resolves.toMatchObject([{ name: 'Client', shared: true, owned: true }]);
    await expect(member.query(api.threads.list, {})).resolves.toMatchObject([{ name: 'Client', shared: true, owned: false }]);
    await expect(member.query(api.threads.get, thread)).resolves.toMatchObject({ name: 'Client' });
    await member.mutation(api.threads.upsert, { ...thread, name: 'Changed' });
    await expect(member.mutation(api.threads.update, { ...thread, shared: false })).rejects.toThrow('Unauthorized');

    // Verify Other Organizations
    for (const other of [stranger, asClient(t, 'client_123', 'org_b'), asClient(t, 'client_123', ''), asAdmin(t)]) {
      await expect(other.query(api.threads.get, thread)).resolves.toBeNull();
      await expect(other.mutation(api.threads.upsert, { ...thread, name: 'Hacked' })).rejects.toThrow('Unauthorized');
    }
    await expect(stranger.query(api.threads.list, {})).resolves.toEqual([]);
    await expect(asAdmin(t).query(api.threads.list, {})).resolves.toEqual([]);

    // Stop Sharing
    await owner.mutation(api.threads.update, { ...thread, shared: false });
    await expect(member.query(api.threads.list, {})).resolves.toEqual([]);
    await expect(member.query(api.threads.get, thread)).resolves.toBeNull();
  });

  test('shared by admins are only open to the team', async () => {
    // Create Backend
    const t = createTestBackend();
    const thread = { sessionId: 'session_admin' };

    // Share Thread
    await asAdmin(t).mutation(api.threads.upsert, { ...thread, name: 'Admin' });
    await asAdmin(t).mutation(api.threads.update, { ...thread, shared: true });

    // Verify Access
    await expect(asAdmin(t, 'admin_456').query(api.threads.list, {})).resolves.toMatchObject([{ name: 'Admin', owned: false }]);
    await expect(asClient(t).query(api.threads.list, {})).resolves.toEqual([]);
    await expect(asClient(t).query(api.threads.get, thread)).resolves.toBeNull();
    await expect(asClient(t, 'client_123', '').query(api.threads.get, thread)).resolves.toBeNull();
    await expect(asClient(t, 'client_123', '').query(api.threads.list, {})).rejects.toThrow('Unauthorized');
  });
});
