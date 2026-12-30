import { describe, expect, test } from 'vitest';

import { api, internal } from '../_generated/api';
import { asAdmin, asClient, createTestBackend, deriveRecords, firstPage } from './test.setup';
import type { TestBackend } from './test.setup';

// Pages Fixtures

const base = { starred: false, updated: 1 };
const person = { ...base, email: 'ana@example.com', name: 'Ána', surname: 'Pérez', avatar: '', onboarded: true };
const meeting = { ...base, name: 'Kickoff', note: '', end: 0, organizer: 'team@example.com', attendees: ['Ana@example.com'] };

async function seedRecords(t: TestBackend) {
  const ids = await t.run(async (ctx) => {
    const organizationId = await ctx.db.insert('organizations', { ...base, clerkId: 'org_a', name: 'Faro', slug: 'faro', logo: '', plan: 'inactive', onboarded: true });
    const clientId = await ctx.db.insert('clients', { ...person, clerkId: 'client_123' });
    const adminId = await ctx.db.insert('admins', { ...person, clerkId: 'admin_123' });
    const near = await ctx.db.insert('meetings', { ...meeting, calcomId: 'near', start: 200, status: 'scheduled', organizationId });
    const far = await ctx.db.insert('meetings', { ...meeting, calcomId: 'far', start: 300, status: 'scheduled', attendees: [] });
    const recent = await ctx.db.insert('meetings', { ...meeting, calcomId: 'recent', start: 150, status: 'finished', organizationId });
    const old = await ctx.db.insert('meetings', { ...meeting, calcomId: 'old', start: 100, status: 'cancelled', organizationId });
    await ctx.db.insert('invoices', { ...base, name: 'Scaling Plan', note: '', amount: 10, currency: 'usd', status: 'paid', date: '2026-12-30', organizationId });
    await ctx.db.insert('notifications', { ...base, name: 'Meeting Moved', note: '', read: false, content: 'To Monday', organizationId });
    return { organizationId, clientId, adminId, near, far, recent, old };
  });
  await deriveRecords(t);
  return ids;
}

// Pages Tests

describe('Convex pages', () => {
  test('sorts every table by each of its columns', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId } = await seedRecords(t);

    // Verify Sorts
    const columns = {
      clients: ['name', 'email', '_creationTime', 'updated'],
      conversations: ['name', 'messages', '_creationTime', 'updated'],
      documents: ['name', '_creationTime', 'updated'],
      invoices: ['name', 'organization', 'amount', 'status', 'date', '_creationTime', 'updated'],
      meetings: ['name', 'organization', 'status', 'start'],
      tasks: ['name', 'assignees', 'status', 'due']
    };
    for (const [table, ids] of Object.entries(columns)) {
      for (const id of ids) {
        await expect(asAdmin(t).query(api[table as keyof typeof columns].browse, { ...firstPage, sort: { id, desc: true } })).resolves.toHaveProperty('page');
      }
    }

    // Verify Client Sorts
    for (const id of columns.documents) await expect(asClient(t).query(api.documents.clientBrowse, { ...firstPage, sort: { id, desc: false } })).resolves.toHaveProperty('page');
    for (const id of ['name', 'status', 'due']) await expect(asClient(t).query(api.tasks.clientBrowse, { ...firstPage, sort: { id, desc: false } })).resolves.toHaveProperty('page');

    // Verify Default Orders
    for (const { browse } of [api.resources, api.multimedia, api.notifications, api.posts, api.people, api.companies]) await expect(asAdmin(t).query(browse, firstPage)).resolves.toMatchObject({ page: [] });
    for (const { clientBrowse } of [api.meetings, api.multimedia, api.notifications, api.posts]) await expect(asClient(t).query(clientBrowse, firstPage)).resolves.toHaveProperty('page');
    await expect(asAdmin(t).query(api.invoices.list, { organizationId })).resolves.toHaveLength(1);
  });

  test('goes from the closest meeting to the past ones', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, clientId, near, far, recent, old } = await seedRecords(t);
    const browse = async (args = {}) => (await asAdmin(t).query(api.meetings.browse, { ...firstPage, ...args })).page.map(({ _id }) => _id);
    const list = async (args = {}) => (await asAdmin(t).query(api.meetings.list, args)).map(({ _id }) => _id);

    // Verify Pages
    expect(await browse()).toEqual([near, far, recent, old]);
    expect(await browse({ organizationId })).toEqual([near, recent, old]);
    expect(await browse({ status: 'cancelled' })).toEqual([old]);
    expect(await browse({ sort: { id: 'start', desc: false } })).toEqual([old, recent, near, far]);
    expect(await browse({ search: 'FARO ana kick', status: 'finished' })).toEqual([recent]);

    // Verify Lists
    expect(await list()).toEqual([near, far]);
    expect(await list({ clientId })).toEqual([near]);
    expect(await list({ organizationId, range: { from: 100, to: 200 } })).toEqual([old, recent]);
  });

  test('updates the fields that come from other records', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, adminId } = await seedRecords(t);
    await asAdmin(t).mutation(api.tasks.create, { name: 'Copy', note: '', status: 'pending', starred: false, clientVisible: true, clientStarred: false, adminIds: [adminId], organizationId });

    // Verify Organization
    await t.mutation(internal.organizations.internalUpsert, { clerkId: 'org_a', name: 'Nortia', slug: 'nortia', logo: '' });
    const invoices = await asAdmin(t).query(api.invoices.browse, { ...firstPage, search: 'nortia' });
    expect(invoices.page).toMatchObject([{ words: 'scaling plan nortia', organizationWords: 'nortia' }]);

    // Verify Assignees
    await t.mutation(internal.admins.internalUpsert, { clerkId: 'admin_123', email: 'ana@example.com', name: 'Eva', surname: 'Ruiz', avatar: '' });
    const { page: tasks } = await asAdmin(t).query(api.tasks.browse, { ...firstPage, organizationId });
    expect(tasks).toMatchObject([{ assigneeWords: 'eva ruiz' }]);
    const { page: visible } = await asClient(t).query(api.tasks.clientBrowse, firstPage);
    expect(visible[0]).not.toHaveProperty('assigneeWords');
  });

  test('derives the fields of older records, however long they are', async () => {
    // Create Backend
    const t = createTestBackend();
    const ids = await t.run(async (ctx) => {
      const document = { name: 'Long', note: 'a'.repeat(60_000), starred: false, updated: 1, clientVisible: false, clientStarred: false };
      const documentIds = await Promise.all(Array.from({ length: 200 }, () => ctx.db.insert('documents', document)));
      const taskId = await ctx.db.insert('tasks', { name: 'Last', note: '', status: 'pending', starred: false, updated: 1, clientVisible: false, clientStarred: false });
      return [documentIds[199]!, taskId];
    });

    // Verify Fields
    await deriveRecords(t);
    const records = await t.run(async (ctx) => await Promise.all(ids.map((id) => ctx.db.get(id))));
    expect(records).toMatchObject([{ words: 'long' }, { words: 'last' }]);
  });

  test('lists long documents in smaller parts', async () => {
    // Create Backend
    const t = createTestBackend();
    const document = { name: 'Long', note: 'a'.repeat(100_000), starred: false, updated: 1, clientVisible: false, clientStarred: false };
    const insert = async () => await t.run(async (ctx) => await Promise.all(Array.from({ length: 100 }, () => ctx.db.insert('documents', document))));
    await insert();
    await insert();

    // Verify Pages
    const browse = async (cursor: string | null) => await asAdmin(t).query(api.documents.browse, { search: '', paginationOpts: { numItems: 200, cursor } });
    let { page, isDone, continueCursor } = await browse(null);
    let total = page.length;
    while (!isDone) {
      ({ page, isDone, continueCursor } = await browse(continueCursor));
      total += page.length;
    }
    expect(total).toBe(200);
  });

  test('knows if there are notifications to read', async () => {
    // Create Backend
    const t = createTestBackend();
    await seedRecords(t);

    // Verify Notifications
    await expect(asClient(t).query(api.notifications.clientCheck, {})).resolves.toBe(true);
    await expect(asAdmin(t).query(api.notifications.check, {})).resolves.toBe(false);
    await expect(asClient(t).query(api.notifications.clientBrowse, { ...firstPage, kind: 'important' })).resolves.toMatchObject({ page: [] });
    await asClient(t).mutation(api.notifications.clientRead, {});
    await expect(asClient(t).query(api.notifications.clientCheck, {})).resolves.toBe(false);
    await expect(asClient(t, 'client_456', 'org_b').query(api.notifications.clientCheck, {})).rejects.toThrow('Organization not found');
  });
});
