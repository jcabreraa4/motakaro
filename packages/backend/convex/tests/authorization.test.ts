import { describe, expect, test } from 'vitest';

import { api, internal } from '../_generated/api';
import { asAdmin, asClient, createTestBackend } from './test.setup';
import type { TestBackend } from './test.setup';

// Authorization Fixtures

interface PublicFunction {
  isPublic?: true;
  _handler: (ctx: object, args: object) => Promise<unknown>; // Without Its Validators
}

const modules = import.meta.glob<Record<string, PublicFunction | undefined>>(['../*.ts', '!../convex.config.ts'], { eager: true });

// Functions That Do Anything Else Than Rejecting the Person, Those of the Clients App Aside
async function listOpen(person: Pick<TestBackend, 'run'>) {
  const open: string[] = [];
  for (const [path, module] of Object.entries(modules)) {
    for (const [name, definition] of Object.entries(module)) {
      if (!definition?.isPublic || name.startsWith('client')) continue;
      const error = await person.run((ctx) => definition._handler(ctx, {}).then(() => '', String));
      if (!error.includes('Unauthorized')) open.push(`${path.slice(3, -3)}.${name}`);
    }
  }
  return open.sort();
}

// Authorization Tests

describe('Convex authorization', () => {
  // A New Function Without Protection Appears Here, Add It to the List Only When That Is the Intention
  test('closes every function to visitors and clients, except the ones made for them', async () => {
    // Create Backend
    const t = createTestBackend();

    // Verify Functions
    const landing = ['conversations.append', 'resources.list', 'resources.open', 'resources.read', 'threads.get', 'throttler.bucketLimiter', 'throttler.dailyLimiter'];
    const shared = ['accounts.connect', 'accounts.get', 'accounts.list', 'accounts.remove', 'companies.browse', 'companies.create', 'companies.get', 'companies.insert', 'companies.remove', 'companies.update', 'cursors.list', 'cursors.remove', 'cursors.upsert', 'multimedia.sharedPrivateSync', 'multimedia.sharedPrivateUpload', 'multimedia.sharedPublicSync', 'multimedia.sharedPublicUpload', 'people.browse', 'people.create', 'people.get', 'people.insert', 'people.remove', 'people.update', 'prosemirror.getSnapshot', 'prosemirror.getSteps', 'prosemirror.latestVersion', 'prosemirror.submitSnapshot', 'prosemirror.submitSteps', 'texts.read', 'texts.write', 'threads.list', 'threads.remove', 'threads.update', 'threads.upsert', 'workflows.summarize'];
    expect(await listOpen(t)).toEqual(landing);
    expect(await listOpen(asClient(t))).toEqual([...landing, ...shared].sort());
  });

  test('does not expose a client through an admin identity', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Client
    await t.mutation(internal.clients.internalUpsert, {
      clerkId: 'client_123',
      email: 'client@example.com',
      name: 'Grace',
      surname: 'Hopper',
      avatar: 'https://example.com/client.png'
    });

    // Obtain Identities
    const withAdminIssuer = asAdmin(t, 'client_123');
    const withClientIssuer = asClient(t);

    // Verify Client
    await expect(withAdminIssuer.query(api.clients.clientGet, {})).resolves.toBeNull();
    await expect(withClientIssuer.query(api.clients.clientGet, {})).resolves.toMatchObject({
      clerkId: 'client_123',
      email: 'client@example.com'
    });
  });

  test('saves the location of the person who visits without marking them as updated', async () => {
    // Create Backend
    const t = createTestBackend();
    const location = { city: 'Madrid', country: 'ES', latitude: 40.4165, longitude: -3.7026 };

    // Create People
    const person = { email: 'person@example.com', name: 'Grace', surname: 'Hopper', avatar: '' };
    await t.mutation(internal.clients.internalUpsert, { clerkId: 'client_123', ...person });
    await t.mutation(internal.clients.internalUpsert, { clerkId: 'client_456', ...person });
    await t.mutation(internal.admins.internalUpsert, { clerkId: 'admin_123', ...person });
    const before = await asClient(t).query(api.clients.clientGet, {});

    // Verify Locations
    await asClient(t).mutation(api.clients.clientLocate, { location });
    await asAdmin(t).mutation(api.admins.locate, { location });
    await expect(asClient(t).query(api.clients.clientGet, {})).resolves.toMatchObject({ location, updated: before!.updated });
    await expect(asAdmin(t).query(api.admins.get, {})).resolves.toMatchObject({ location });
    expect((await asClient(t, 'client_456').query(api.clients.clientGet, {}))?.location).toBeUndefined();

    // Verify Access
    await expect(t.mutation(api.clients.clientLocate, { location })).rejects.toThrow('Unauthorized');
    await expect(asAdmin(t).mutation(api.clients.clientLocate, { location })).rejects.toThrow('Unauthorized');
    await expect(asClient(t).mutation(api.admins.locate, { location })).rejects.toThrow('Unauthorized');
    await expect(asClient(t, 'client_new').mutation(api.clients.clientLocate, { location })).resolves.toBeNull();
  });

  test('marks people as updated when they edit their data, not when they are connected', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create People
    const person = { email: 'person@example.com', name: 'Grace', surname: 'Hopper', avatar: '' };
    await t.mutation(internal.clients.internalUpsert, { clerkId: 'client_123', ...person });
    await t.mutation(internal.admins.internalUpsert, { clerkId: 'admin_123', ...person });
    await t.run(async (ctx) => {
      for (const { _id } of await ctx.db.query('clients').collect()) await ctx.db.patch(_id, { updated: 1 });
      for (const { _id } of await ctx.db.query('admins').collect()) await ctx.db.patch(_id, { updated: 1 });
    });

    // Verify Presence
    await asClient(t).mutation(api.clients.clientUpdate, {});
    await asAdmin(t).mutation(api.admins.update, {});
    await expect(asClient(t).query(api.clients.clientGet, {})).resolves.toMatchObject({ updated: 1, seen: expect.any(Number) });
    await expect(asAdmin(t).query(api.admins.get, {})).resolves.toMatchObject({ updated: 1, seen: expect.any(Number) });

    // Verify Edits
    await asClient(t).mutation(api.clients.clientUpdate, { phone: '123' });
    await asAdmin(t).mutation(api.admins.update, { phone: '123' });
    expect((await asClient(t).query(api.clients.clientGet, {}))!.updated).toBeGreaterThan(1);
    expect((await asAdmin(t).query(api.admins.get, {}))!.updated).toBeGreaterThan(1);
  });
});
