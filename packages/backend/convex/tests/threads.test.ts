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
});
