import { describe, expect, test } from 'vitest';

import { api } from '../_generated/api';
import { asAdmin, asClient, createTestBackend } from './test.setup';
import type { TestBackend } from './test.setup';

// Tasks Fixtures

const task = { name: 'Landing Copy', note: 'Internal summary', status: 'pending' as const, starred: true, clientVisible: true, clientStarred: false, due: '2026-12-31', adminIds: [] };

async function seedTasks(t: TestBackend) {
  // Create Records
  const { organizationA, organizationB, adminIds } = await t.run(async (ctx) => {
    const [organizationA, organizationB] = await Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 })));
    const adminIds = await Promise.all(['Ada', 'Grace'].map((name) => ctx.db.insert('admins', { clerkId: name, email: `${name}@example.com`, name, surname: 'Example', avatar: '', onboarded: true, starred: false, updated: 1 })));
    return { organizationA: organizationA!, organizationB: organizationB!, adminIds };
  });

  // Create Tasks
  const withAdmin = asAdmin(t);
  const visible = await withAdmin.mutation(api.tasks.create, { ...task, adminIds, organizationId: organizationA });
  const hidden = await withAdmin.mutation(api.tasks.create, { ...task, clientVisible: false, organizationId: organizationA });
  const foreign = await withAdmin.mutation(api.tasks.create, { ...task, organizationId: organizationB });
  const internal = await withAdmin.mutation(api.tasks.create, task);

  // Return Tasks
  return { visible, hidden, foreign, internal, organizationA };
}

// Tasks Tests

describe('Convex tasks', () => {
  test('separates the tasks of Motakaro from the ones of each organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visible, hidden, internal, organizationA } = await seedTasks(t);

    // Verify Tasks
    const own = await asAdmin(t).query(api.tasks.list, { organizationId: organizationA });
    expect(own.map((task) => task._id).sort()).toEqual([visible, hidden].sort());
    expect((await asAdmin(t).query(api.tasks.list, {})).map((task) => task._id)).toEqual([internal]);
  });

  test('shows clients only the visible tasks of their organization, without the internal fields', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visible } = await seedTasks(t);

    // Verify Tasks
    const tasks = (await asClient(t).query(api.tasks.clientList, {}))!;
    expect(tasks.map((task) => task._id)).toEqual([visible]);
    expect(tasks[0]).toMatchObject({ name: 'Landing Copy', status: 'pending', due: '2026-12-31' });
    expect(tasks[0]).not.toHaveProperty('note');
    expect(tasks[0]).not.toHaveProperty('starred');
    expect(tasks[0]).not.toHaveProperty('adminIds');
  });

  test('lets clients star only the tasks they can see', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visible, hidden, foreign, internal } = await seedTasks(t);

    // Verify Update
    await asClient(t).mutation(api.tasks.clientUpdate, { id: visible, clientStarred: true });
    await expect(asClient(t).query(api.tasks.clientList, {})).resolves.toMatchObject([{ clientStarred: true }]);
    for (const id of [hidden, foreign, internal]) {
      await expect(asClient(t).mutation(api.tasks.clientUpdate, { id, clientStarred: true })).rejects.toThrow('Unauthorized');
    }

    // Verify Access
    await expect(asClient(t).query(api.tasks.list, {})).rejects.toThrow('Unauthorized');
    await expect(asClient(t).mutation(api.tasks.create, task)).rejects.toThrow('Unauthorized');
    await expect(asClient(t).mutation(api.tasks.update, { id: visible, name: 'Hacked' })).rejects.toThrow('Unauthorized');
    await expect(asClient(t).mutation(api.tasks.remove, { id: visible })).rejects.toThrow('Unauthorized');
  });

  test('removes the date and the assignees only when they are cleared', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visible: id } = await seedTasks(t);
    const read = () => t.run((ctx) => ctx.db.get(id));

    // Verify Update
    await asAdmin(t).mutation(api.tasks.update, { id, status: 'finished' });
    expect(await read()).toMatchObject({ status: 'finished', due: '2026-12-31', adminIds: [expect.any(String), expect.any(String)] });
    await asAdmin(t).mutation(api.tasks.update, { id, due: null, adminIds: [] });
    expect(await read()).not.toHaveProperty('due');
    expect(await read()).toMatchObject({ adminIds: [] });
  });
});
